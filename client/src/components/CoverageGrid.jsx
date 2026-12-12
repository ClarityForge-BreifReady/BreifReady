import { motion } from 'framer-motion';

const ICON = { covered: '✓', partial: '◐', missing: '✕' };
const LABEL = { covered: 'Settled', partial: 'Partly settled', missing: 'Not mentioned' };

export default function CoverageGrid({ items }) {
  if (!items?.length) return null;
  return (
    <motion.section className="coverage glass" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} aria-label="Brief coverage">
      <div className="coverage-head">
        <h3>What this request settles</h3>
        <div className="cov-legend"><span>✓ settled</span><span>◐ partly</span><span>✕ not mentioned</span></div>
      </div>
      <div className="cov-grid">
        {items.map((c, i) => (
          <motion.div key={`${c.area}-${i}`} className={`cov-tile cov-${c.status}`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
            <span className="cov-icon">{ICON[c.status]}</span>
            <div>
              <strong>{c.area}</strong>
              <span className="cov-note">{c.note || LABEL[c.status]}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}