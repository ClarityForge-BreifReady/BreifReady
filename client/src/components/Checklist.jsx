import { motion } from 'framer-motion';
import AutoTextarea from './AutoTextarea';
import { listVariants, itemVariants } from '../utils/motion';
import { copyToClipboard } from '../utils/copyToClipboard';

const CAT_COLORS = {
  design: '#a78bfa',
  development: '#3b82f6',
  content: '#e94560',
  testing: '#10b981',
  deployment: '#f59e0b',
};

export default function Checklist({ items, onChange }) {
  const total = items.length;
  const done = items.filter((i) => i.done).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const copyAll = () =>
    copyToClipboard(
      items.map((it) => `[${it.done ? 'x' : ' '}] ${it.task}${it.status === 'tbc' ? ' (TBC)' : ''}`).join('\n'),
      'Checklist copied!'
    );

  return (
    <div>
      <div className="check-top">
        <div className="check-progress">
          <span>{done}/{total} done</span>
          <div className="bar">
            <motion.div className="bar-fill" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>
        <button className="copy-btn" onClick={copyAll}>📋 Copy all</button>
      </div>

      <motion.ul className="card-list" variants={listVariants} initial="hidden" animate="show">
        {items.map((it, i) => {
          const color = CAT_COLORS[it.category] || '#a78bfa';
          return (
            <motion.li key={i} variants={itemVariants} className={`check-item ${it.done ? 'is-done' : ''}`}>
              <button
                type="button"
                role="checkbox"
                aria-checked={!!it.done}
                aria-label={`Mark "${it.task}" as ${it.done ? 'not done' : 'done'}`}
                className={`checkbox ${it.done ? 'checked' : ''}`}
                onClick={() => onChange(i, { done: !it.done })}
              >
                {it.done && (
                  <motion.svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                    <motion.path
                      d="M5 13l4 4L19 7"
                      fill="none"
                      stroke="white"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.25 }}
                    />
                  </motion.svg>
                )}
              </button>
              <div className="check-body">
                <AutoTextarea
                  className={it.done ? 'struck' : ''}
                  value={it.task || ''}
                  onChange={(v) => onChange(i, { task: v, edited: true })}
                  aria-label="Checklist task"
                />
                <div className="chips">
                  <span className="chip" style={{ color, borderColor: `${color}55`, background: `${color}18` }}>
                    {it.category}
                  </span>
                  {it.status === 'tbc' && <span className="badge badge-unclear">TBC</span>}
                  {it.edited && <span className="pill">edited</span>}
                </div>
              </div>
            </motion.li>
          );
        })}
      </motion.ul>
    </div>
  );
}