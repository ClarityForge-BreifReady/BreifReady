import { motion } from 'framer-motion';
import AutoTextarea from './AutoTextarea';
import { listVariants, itemVariants } from '../utils/motion';
import { copyToClipboard } from '../utils/copyToClipboard';
import { questionsToEmail } from '../utils/exporters';

export default function QuestionList({ items, title, onChange }) {
  const numbered = () => items.map((q, i) => `${i + 1}. ${q.question}`).join('\n');

  return (
    <div>
      <div className="q-top">
        <p className="muted">{items.length} questions · ordered by impact</p>
        <div className="q-actions">
          <button className="copy-btn" onClick={() => copyToClipboard(numbered(), 'Questions copied. Ready to send.')}>
            📋 Copy all questions
          </button>
          <button className="copy-btn" onClick={() => copyToClipboard(questionsToEmail(items, title), 'Email text copied.')}>
            ✉️ Copy as email
          </button>
        </div>
      </div>

      <motion.ol className="card-list" variants={listVariants} initial="hidden" animate="show">
        {items.map((q, i) => (
          <motion.li key={i} variants={itemVariants} className={`q-item q-${q.priority || 'medium'}`}>
            <span className="q-num">{i + 1}</span>
            <div className="q-body">
              <AutoTextarea
                value={q.question || ''}
                onChange={(v) => onChange(i, { question: v, edited: true })}
                aria-label={`Question ${i + 1}`}
              />
              <div className="chips">
                <span className={`badge badge-${q.priority || 'medium'}`}>{q.priority || 'medium'} priority</span>
                {q.reason && <span className="muted small">{q.reason}</span>}
                {q.edited && <span className="pill">edited</span>}
              </div>
            </div>
            <button className="copy-btn" aria-label={`Copy question ${i + 1}`} onClick={() => copyToClipboard(q.question || '')}>
              📋
            </button>
          </motion.li>
        ))}
      </motion.ol>
    </div>
  );
}