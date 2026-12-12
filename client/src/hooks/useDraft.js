import { useEffect, useState } from 'react';

const KEY = 'briefready.draft';

// Keeps the pasted text across refreshes and failed requests (this tab only)
export function useDraft() {
  const [text, setText] = useState(() => {
    try {
      return window.sessionStorage.getItem(KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      if (text) window.sessionStorage.setItem(KEY, text);
      else window.sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, [text]);

  return [text, setText];
}