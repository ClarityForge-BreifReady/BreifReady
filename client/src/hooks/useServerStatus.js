import { useEffect, useState } from 'react';
import { pingServer } from '../utils/api';

// Wakes the free-tier server while the user reads the page, and reports real status.
export function useServerStatus() {
  const [status, setStatus] = useState('checking'); // checking | waking | ready | offline

  useEffect(() => {
    let cancelled = false;
    let timer;
    const started = Date.now();
    const wakingTimer = setTimeout(() => {
      if (!cancelled) setStatus((s) => (s === 'checking' ? 'waking' : s));
    }, 3500);

    const check = async () => {
      const controller = new AbortController();
      const abortTimer = setTimeout(() => controller.abort(), 70000);
      try {
        await pingServer(controller.signal);
        if (cancelled) return;
        setStatus('ready');
        timer = setTimeout(check, 5 * 60 * 1000);
      } catch {
        if (cancelled) return;
        setStatus(Date.now() - started > 120000 ? 'offline' : 'waking');
        timer = setTimeout(check, 4000);
      } finally {
        clearTimeout(abortTimer);
      }
    };
    check();

    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearTimeout(wakingTimer);
    };
  }, []);

  return status;
}