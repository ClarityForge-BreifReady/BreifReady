import { useRef } from 'react';
import { motion } from 'framer-motion';
import AutoTextarea from './AutoTextarea';
import { itemVariants } from '../utils/motion';
import { copyToClipboard } from '../utils/copyToClipboard';

const THEME = {
  confirmed: { accent: '#10b981', bg: 'rgba(16,185,129,0.06)', border: 'rgba(16,185,129,0.18)' },
  unclear: { accent: '#f59e0b', bg: 'rgba(245,158,11,0.06)', border: 'rgba(245,158,11,0.18)' },
  missing: { accent: '#ef4444', bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.18)' },
};

function Ask({ text }) {
  return (
    <div className="ask-line">
      <span>💬 <b>Ask the client:</b> {text}</span>
      <button type="button" className="copy-btn" aria-label="Copy question" onClick={() => copyToClipboard(text, 'Question copied')}>📋</button>
    </div>
  );
}

export default function BriefCard({ item, type, compact, onChange }) {
  const taRef = useRef(null);
  const t = THEME[type] || THEME.confirmed;

  return (
    <motion.div variants={itemVariants} whileHover={{ x: 4 }} className="brief-card"
      style={{ background: t.bg, border: `1px solid ${t.border}`, borderLeft: `3px solid ${t.accent}` }}>
      <div className="brief-card-top">
        <AutoTextarea inputRef={taRef} className="brief-text" value={item.item || ''} onChange={(v) => onChange({ item: v })} aria-label="Edit text" />
        <div className="brief-card-actions">
          <button type="button" className="copy-btn" title="Edit" aria-label="Edit text" onClick={() => taRef.current?.focus()}>✏️</button>
          <button type="button" className="copy-btn" title="Copy" aria-label="Copy text" onClick={() => copyToClipboard(item.item || '')}>📋</button>
        </div>
      </div>

      {!compact && item.detail && <p className="detail-line">{item.detail}</p>}

      {item.source ? (
        <div className="source-box" style={{ borderLeft: `2px solid ${t.accent}` }}>
          <span className="muted">Source: </span>
          <span className="mono" style={{ color: t.accent }}>“{item.source}”</span>
          {item.verified === true && <span className="verify ok" title="Found in your original request">✓ verified</span>}
          {item.verified === false && <span className="verify bad" title="This quote was not found word-for-word in your request. Check it.">⚠ not found in request</span>}
        </div>
      ) : null}

      {!compact && type === 'confirmed' && item.acceptance && <p className="done-line"><b>Done when:</b> {item.acceptance}</p>}

      <div className="chips">
        {item.category && <span className="chip">{item.category}</span>}
        {item.priority && <span className={`badge badge-${item.priority}`}>{item.priority}</span>}
        {item.edited && <span className="pill">edited</span>}
      </div>

      {item.reason && <p className="meta-line">⚠️ {item.reason}</p>}
      {item.impact && <p className="meta-line">💥 {item.impact}</p>}

      {!compact && item.interpretations?.length > 0 && (
        <div className="reads">
          <span className="eyebrow">Could mean</span>
          <div className="chips">{item.interpretations.map((r, i) => <span key={i} className="read-chip">{r}</span>)}</div>
        </div>
      )}
      {!compact && item.options?.length > 0 && (
        <div className="reads">
          <span className="eyebrow">Options to offer the client</span>
          <div className="chips">{item.options.map((o, i) => <span key={i} className="opt-chip">{o}</span>)}</div>
        </div>
      )}
      {!compact && item.suggestion && <p className="suggestion">💡 {item.suggestion}</p>}
      {!compact && item.askClient && <Ask text={item.askClient} />}
    </motion.div>
  );
}