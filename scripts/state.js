import { saveAll, loadAll } from "./storage.js";

function uid(prefix = "txn") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

const defaultState = {
  txns: [],
  settings: {
    base: "USD",
    alt1: "EUR",
    rate1: 0.92,
    alt2: "GBP",
    rate2: 0.78,
    cap: null,
  },
};

let state = defaultState;

export function initState(seed) {
  const stored = loadAll();
  if (stored) state = stored;
  else state = seed || defaultState;
}

export function all() {
  return state;
}

export function listTxns() {
  return state.txns.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
}

export function addTxn(txn) {
  const now = new Date().toISOString();
  const rec = Object.assign({}, txn, {
    id: uid(),
    createdAt: now,
    updatedAt: now,
  });
  state.txns.push(rec);
  saveAll(state);
  return rec;
}

export function updateTxn(id, patch) {
  const idx = state.txns.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  state.txns[idx] = {
    ...state.txns[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  saveAll(state);
  return state.txns[idx];
}

export function deleteTxn(id) {
  state.txns = state.txns.filter((t) => t.id !== id);
  saveAll(state);
}

export function setSettings(s) {
  state.settings = { ...state.settings, ...s };
  saveAll(state);
}

export function importState(json) {
  // Expect object with txns array
  if (!json || !Array.isArray(json.txns)) throw new Error("Invalid structure");
  // Basic normalization
  state.txns = json.txns.map((t) => ({
    ...t,
    id: t.id || uid(),
    createdAt: t.createdAt || new Date().toISOString(),
    updatedAt: t.updatedAt || new Date().toISOString(),
  }));
  if (json.settings) state.settings = { ...state.settings, ...json.settings };
  saveAll(state);
}
