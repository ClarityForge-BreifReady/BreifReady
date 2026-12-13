const SESSION_KEY = 'briefready.session.v1';
const PENDING_KEY = 'briefready.pending.v1';

// The brief currently on screen, so a refresh brings it back (this tab only).
export function loadSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (s && typeof s.id === 'string' && s.brief && typeof s.brief === 'object' && !Array.isArray(s.brief)) {
      return {
        id: s.id,
        request: typeof s.request === 'string' ? s.request : '',
        brief: s.brief,
        updatedAt: Number(s.updatedAt) || 0,
      };
    }
  } catch {
    /* corrupted: ignore */
  }
  return null;
}

export function saveSession(snapshot) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function clearSession() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

// "A generation was running" marker, so a refresh mid-generation can explain itself.
export function setPending() {
  try {
    window.sessionStorage.setItem(PENDING_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}
export function hasPending() {
  try {
    return window.sessionStorage.getItem(PENDING_KEY) !== null;
  } catch {
    return false;
  }
}
export function clearPending() {
  try {
    window.sessionStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore */
  }
}