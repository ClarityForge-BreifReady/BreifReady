import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Mascot from './Mascot';
import ScanIllustration from './ScanIllustration';
import { FEATURES } from '../config/features';

export default function Loader({ slow, onCancel }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="loader-wrap" role="status" aria-live="polite">
      <div className="loader-art">
        <Mascot mood={slow ? 'sleepy' : 'thinking'} size={120} />
        <ScanIllustration />
        {!FEATURES.mascot && !FEATURES.scanIllustration && (
          <div className="orbit"><span className="orbit-core">B</span><i /><i /><i /></div>
        )}
      </div>
      <div className="scan-legend">
        <span><i style={{ background: '#10b981' }} />confirmed</span>
        <span><i style={{ background: '#f59e0b' }} />unclear</span>
        <span><i style={{ background: '#ef4444' }} />missing</span>
      </div>
      <h2>{slow ? 'Waking up the server…' : 'Connecting to the analysis server…'}</h2>
      <p className="muted">{elapsed}s elapsed</p>
      {slow && (
        <motion.div className="cold-note" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <strong>The server is waking up.</strong> It runs on a free tier that sleeps when idle, so the first request can take 30–60 seconds. Later ones are much faster. Please keep this tab open.
        </motion.div>
      )}
      <button className="ghost-btn" onClick={onCancel}>Cancel</button>
    </div>
  );
}