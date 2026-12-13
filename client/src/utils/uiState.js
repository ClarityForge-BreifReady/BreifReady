const KEY = 'briefready.ui.v1';

export function readUi() {
  try {
    const v = JSON.parse(window.sessionStorage.getItem(KEY) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

export function writeUi(patch) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ ...readUi(), ...patch }));
  } catch {
    /* ignore */
  }
}

export function clearUi() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}