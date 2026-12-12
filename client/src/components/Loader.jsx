import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function Loader({ slow, onCancel }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t0 = Date.now();
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="loader-wrap" role="status" aria-live="polite">
      <div className="orbit">
        <span className="orbit-core">B</span>
        <i />
        <i />
        <i />
      </div>
      <h2>Connecting to the analysis server…</h2>
      <p className="muted">{elapsed}s elapsed</p>
      {slow && (
        <motion.div className="cold-note" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <strong>The server is waking up.</strong> It runs on a free tier that sleeps when idle, so the first request
          can take 30–60 seconds. Later ones take only a few seconds. Please keep this tab open.
        </motion.div>
      )}
      <button className="ghost-btn" onClick={onCancel}>Cancel</button>
    </div>
  );
}