import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import AutoTextarea from './AutoTextarea';
import { listVariants, itemVariants } from '../utils/motion';
import { copyToClipboard } from '../utils/copyToClipboard';
import { questionsToEmail } from '../utils/exporters';

const isAnswered = (q) => Boolean(q.answer && q.answer.trim());

function AnswerBox({ value, onChange }) {
  const [open, setOpen] = useState(Boolean(value));
  if (!open) return <button type="button" className="mini-btn add-answer" onClick={() => setOpen(true)}>＋ Add client’s answer</button>;
  return (
    <div className="answer-box">
      <span className="eyebrow">Client’s answer</span>
      <AutoTextarea value={value || ''} onChange={onChange} placeholder="Type or paste the client’s reply…" aria-label="Client’s answer" />
    </div>
  );
}

export default function QuestionList({ items, title, onChange }) {
  const answered = items.filter(isAnswered).length;
  const unanswered = items.filter((q) => !isAnswered(q));
  const pct = items.length ? Math.round((answered / items.length) * 100) : 0;

  const copyOpenAsEmail = () => {
    if (!unanswered.length) return toast.success('Every question is answered 🎉');
    return copyToClipboard(questionsToEmail(unanswered, title), 'Email text copied (unanswered questions only).');
  };

  return (
    <div>
      <div className="q-top">
        <div className="q-progress">
          <span className="muted">{answered}/{items.length} answered · ordered by impact</span>
          <div className="bar"><motion.div className="bar-fill" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }} /></div>
        </div>
        <div className="q-actions">
          <button className="copy-btn" onClick={() => copyToClipboard(items.map((q, i) => `${i + 1}. ${q.question}`).join('\n'), 'Questions copied.')}>📋 Copy all questions</button>
          <button className="copy-btn" onClick={copyOpenAsEmail}>✉️ Copy unanswered as email</button>
        </div>
      </div>

      <motion.ol className="card-list" variants={listVariants} initial="hidden" animate="show">
        {items.map((q, i) => (
          <motion.li key={i} variants={itemVariants} className={`q-item q-${q.priority || 'medium'} ${isAnswered(q) ? 'answered' : ''}`}>
            <span className="q-num">{isAnswered(q) ? '✓' : i + 1}</span>
            <div className="q-body">
              <AutoTextarea value={q.question || ''} onChange={(v) => onChange(i, { question: v, edited: true })} aria-label={`Question ${i + 1}`} />
              <div className="chips">
                <span className={`badge badge-${q.priority || 'medium'}`}>{q.priority || 'medium'} priority</span>
                {q.reason && <span className="muted small">{q.reason}</span>}
                {q.edited && <span className="pill">edited</span>}
              </div>
              <AnswerBox value={q.answer} onChange={(v) => onChange(i, { answer: v })} />
            </div>
            <button className="copy-btn" aria-label={`Copy question ${i + 1}`} onClick={() => copyToClipboard(q.question || '')}>📋</button>
          </motion.li>
        ))}
      </motion.ol>
    </div>
  );
}