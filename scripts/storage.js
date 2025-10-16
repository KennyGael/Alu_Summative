// storage.js - localStorage wrapper
export const STORAGE_KEY = "sft_transactions_v1";

export function saveAll(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to parse storage", e);
    return null;
  }
}

export function clearAll() {
  localStorage.removeItem(STORAGE_KEY);
}
