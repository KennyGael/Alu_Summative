import {
  initState,
  listTxns,
  addTxn,
  updateTxn,
  deleteTxn,
  setSettings,
  all,
  importState,
} from "./state.js";
import { validate } from "./validators.js";

let currentSort = { by: "date", dir: "desc" };

function qs(sel) {
  return document.querySelector(sel);
}

function renderRecords(searchText = "") {
  const container = qs("#records");
  let txns = listTxns();

  // Filter by search (case-insensitive, matches description or category)
  if (searchText) {
    const lowerSearch = searchText.toLowerCase();
    txns = txns.filter(
      (t) =>
        t.description.toLowerCase().includes(lowerSearch) ||
        t.category.toLowerCase().includes(lowerSearch)
    );
  }

  // sort
  txns.sort((a, b) => {
    let v = 0;
    if (currentSort.by === "date") v = new Date(a.date) - new Date(b.date);
    if (currentSort.by === "amount") v = a.amount - b.amount;
    if (currentSort.by === "description")
      v = a.description.localeCompare(b.description);
    return currentSort.dir === "asc" ? v : -v;
  });
  container.innerHTML = "";
  txns.forEach((t) => {
    const div = document.createElement("div");
    div.className = "record";
    // add positive/negative class
    if (Number(t.amount) < 0) div.classList.add("negative");
    else div.classList.add("positive");

    const desc = document.createElement("div");
    desc.className = "meta";
    desc.innerHTML = `<strong>${t.description}</strong><small>${t.category} · ${t.date}</small>`;

    const amt = document.createElement("div");
    amt.className = "amount";
    const sign = Number(t.amount) < 0 ? "-" : "+";
    amt.innerHTML = `<span aria-label="amount">${sign}${Math.abs(
      Number(t.amount)
    ).toFixed(2)}</span>`;

    const actions = document.createElement("div");
    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.className = "btn";
    edit.addEventListener("click", () => populateForm(t));
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "btn";
    del.addEventListener("click", () => {
      if (confirm("Delete this record?")) {
        deleteTxn(t.id);
        refreshAll();
      }
    });
    actions.append(edit, del);
    div.append(desc, amt, actions);
    container.append(div);
  });
}

function populateForm(t) {
  qs("#txn-id").value = t.id;
  qs("#description").value = t.description;
  qs("#amount").value = t.amount;
  qs("#date").value = t.date;
  qs("#category").value = t.category;
  qs("#add").scrollIntoView({ behavior: "smooth" });
}

function clearForm() {
  qs("#txn-id").value = "";
  qs("#description").value = "";
  qs("#amount").value = "";
  qs("#date").value = "";
  qs("#category").value = "";
}

function renderStats() {
  const s = all();
  const txns = s.txns || [];
  const totalRecords = txns.length;
  const totalSpending = txns
    .filter((t) => t.amount < 0)
    .reduce((a, b) => a + Number(b.amount), 0);
  // top category
  const catMap = {};
  txns.forEach((t) => {
    catMap[t.category] = (catMap[t.category] || 0) + Number(t.amount);
  });
  const top =
    Object.keys(catMap).sort(
      (a, b) => Math.abs(catMap[b]) - Math.abs(catMap[a])
    )[0] || "—";
  const stats = qs("#stats");
  stats.innerHTML = "";
  const nodes = [
    { label: "Total records", value: totalRecords },
    { label: "Total spending", value: totalSpending.toFixed(2) },
    { label: "Top category", value: top },
  ];
  nodes.forEach((n) => {
    const d = document.createElement("div");
    d.className = "stat";
    d.innerHTML = `<div>${n.label}</div><div><strong>${n.value}</strong></div>`;
    stats.append(d);
  });
  renderTrend(txns);
  renderCapAlert(totalSpending);
}

function renderTrend(txns) {
  const chart = qs("#trend-chart");
  // build last 7 days sums
  const days = Array.from({ length: 7 }).map((_, i) => {
    const dt = new Date();
    dt.setDate(dt.getDate() - (6 - i));
    return dt.toISOString().slice(0, 10);
  });
  const sums = days.map((d) =>
    txns.filter((t) => t.date === d).reduce((a, b) => a + Number(b.amount), 0)
  );

  const max = Math.max(1, ...sums.map(Math.abs));
  chart.innerHTML = "";

  days.forEach((d, i) => {
    const wrapper = document.createElement("div");
    wrapper.className = "chart-bar-wrapper";

    const bar = document.createElement("div");
    bar.className = "chart-bar";

    const label = document.createElement("div");
    label.className = "chart-label";
    const date = new Date(d);
    label.textContent = date.toLocaleDateString("en-US", {
      weekday: "short",
    });

    const barFill = document.createElement("div");
    barFill.className = "bar-fill";
    const sum = sums[i];
    const height = (Math.abs(sum) / max) * 100;
    barFill.style.height = `${Math.max(height, 4)}px`;

    if (sum >= 0) {
      barFill.classList.add("positive");
      barFill.title = `+$${sum.toFixed(2)}`;
    } else {
      barFill.classList.add("negative");
      barFill.title = `-$${Math.abs(sum).toFixed(2)}`;
    }

    bar.append(label, barFill);
    wrapper.append(bar);
    chart.append(wrapper);
  });
}

function renderCapAlert(totalSpending) {
  const alert = qs("#cap-alert");
  const cap = all().settings.cap;
  if (!cap) {
    alert.textContent = "No cap set.";
    return;
  }
  const under = Math.abs(totalSpending) < Number(cap);
  alert.setAttribute("aria-live", under ? "polite" : "assertive");
  alert.textContent = under
    ? `Under cap: ${Math.abs(totalSpending).toFixed(2)} of ${cap}`
    : `Cap exceeded: ${Math.abs(totalSpending).toFixed(2)} of ${cap}`;
}

function refreshAll() {
  const input = qs("#search");
  renderRecords(input.value.trim());
  renderStats();
}

function wire() {
  document.addEventListener("submit", (e) => {
    if (e.target.id === "txn-form") {
      e.preventDefault();
      const id = qs("#txn-id").value;
      const data = {
        description: qs("#description").value.trim(),
        amount: Number(qs("#amount").value),
        date: qs("#date").value,
        category: qs("#category").value.trim(),
      };
      const v = validate(data);
      if (!v.ok) {
        alert("Validation errors: " + v.errors.join(", "));
        return;
      }
      if (id) {
        updateTxn(id, data);
      } else {
        addTxn(data);
      }
      clearForm();
      refreshAll();
    }
  });

  qs("#reset-form").addEventListener("click", () => clearForm());
  qs("#sort-by").addEventListener("change", (e) => {
    currentSort.by = e.target.value;
    refreshAll();
  });
  qs("#sort-dir").addEventListener("click", (e) => {
    currentSort.dir = currentSort.dir === "asc" ? "desc" : "asc";
    e.target.textContent = currentSort.dir === "asc" ? "Asc" : "Desc";
    refreshAll();
  });
  qs("#search").addEventListener("input", () => refreshAll());
  qs("#clear-search").addEventListener("click", () => {
    qs("#search").value = "";
    refreshAll();
  });

  // export/import
  qs("#export-json").addEventListener("click", () => {
    const data = all();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sft_export.json";
    a.click();
    URL.revokeObjectURL(url);
  });
  qs("#import-json").addEventListener("click", () => qs("#file-input").click());
  qs("#file-input").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const text = await f.text();
    try {
      const json = JSON.parse(text);
      importState(json);
      refreshAll();
      alert("Imported");
    } catch (err) {
      alert("Import failed: " + err.message);
    }
  });

  qs("#save-settings").addEventListener("click", (e) => {
    e.preventDefault();
    const s = {
      base: qs("#base-currency").value,
      alt1: qs("#alt1").value,
      rate1: Number(qs("#rate1").value) || 0,
      alt2: qs("#alt2").value,
      rate2: Number(qs("#rate2").value) || 0,
      cap: qs("#cap").value ? Number(qs("#cap").value) : null,
    };
    setSettings(s);
    refreshAll();
    alert("Settings saved");
  });

  qs("#import-seed").addEventListener("click", async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("seed.json");
      const json = await res.json();
      importState(json);
      refreshAll();
      alert("Seed loaded");
    } catch (err) {
      alert("Failed to load seed");
    }
  });

  // keyboard: Esc clears form
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      clearForm();
      qs("#search").value = "";
    }
  });
}

// init
document.addEventListener("DOMContentLoaded", () => {
  initState();
  wire();
  refreshAll();
});
