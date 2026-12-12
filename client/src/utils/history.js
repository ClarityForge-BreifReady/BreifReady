export const HISTORY_KEY = 'briefready.history.v1';
export const MAX_ENTRIES = 10;

const isEntry = (e) =>
  e && typeof e.id === 'string' && e.brief && typeof e.brief === 'object' && typeof e.updatedAt === 'number';

export function loadHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isEntry).slice(0, MAX_ENTRIES) : [];
  } catch {
    return [];
  }
}

export function persistHistory(list) {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false; // private mode or quota exceeded
  }
}

export function upsertEntry(list, entry) {
  const prev = list.find((e) => e.id === entry.id);
  const merged = { ...entry, createdAt: prev?.createdAt ?? entry.createdAt ?? Date.now() };
  return [merged, ...list.filter((e) => e.id !== entry.id)].slice(0, MAX_ENTRIES);
}

export const removeEntry = (list, id) => list.filter((e) => e.id !== id);

export function clearStoredHistory() {
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    /* ignore */
  }
}