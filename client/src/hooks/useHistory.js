import { useCallback, useEffect, useRef, useState } from 'react';
import { HISTORY_KEY, loadHistory, persistHistory, upsertEntry, removeEntry } from '../utils/history';

export function useHistory() {
  const [entries, setEntries] = useState(() => loadHistory());
  const [storageOk, setStorageOk] = useState(true);
  const ref = useRef(entries);

  const commit = useCallback((next) => {
    ref.current = next;
    setEntries(next);
    setStorageOk(persistHistory(next));
  }, []);

  const upsert = useCallback((entry) => commit(upsertEntry(ref.current, entry)), [commit]);
  const remove = useCallback((id) => commit(removeEntry(ref.current, id)), [commit]);
  const clear = useCallback(() => commit([]), [commit]);

  // Keep several open tabs in sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === HISTORY_KEY || e.key === null) {
        ref.current = loadHistory();
        setEntries(ref.current);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return { entries, storageOk, upsert, remove, clear };
}