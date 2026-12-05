import { useState } from 'react';
import { copyToClipboard } from '../utils/copyToClipboard';

export default function BriefCard({ item, type }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(item.item || item.task || '');

  const colors = {
    confirmed: { accent: '#10b981', bg: 'rgba(16,185,129,0.05)', border: 'rgba(16,185,129,0.15)' },
    unclear:   { accent: '#f59e0b', bg: 'rgba(245,158,11,0.05)',  border: 'rgba(245,158,11,0.15)' },
    missing:   { accent: '#ef4444', bg: 'rgba(239,68,68,0.05)',   border: 'rgba(239,68,68,0.15)' },
  };
  const c = colors[type] || colors.confirmed;

  return (
    <div style={{
      background: c.bg, border: `1px solid ${c.border}`,
      borderRadius: 12, padding: '1rem',
      transition: 'all 0.2s ease',
      borderLeft: `3px solid ${c.accent}`,
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = 'translateX(4px)'; e.currentTarget.style.boxShadow = `0 4px 20px ${c.bg}`; }}
    onMouseLeave={e => { e.currentTarget.style.transform = 'translateX(0)'; e.currentTarget.style.boxShadow = 'none'; }}>

      {/* Main text */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        {editing ? (
          <textarea value={value} onChange={e => setValue(e.target.value)}
            onBlur={() => setEditing(false)} autoFocus
            className="editable" rows={2} style={{ flex: 1 }} />
        ) : (
          <p style={{ flex: 1, fontSize: '0.9rem', lineHeight: 1.6, fontWeight: 500 }}>{value}</p>
        )}
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <button onClick={() => setEditing(!editing)} className="copy-btn" title="Edit">✏️</button>
          <button onClick={() => copyToClipboard(value)} className="copy-btn" title="Copy">📋</button>
        </div>
      </div>

      {/* Source quote */}
      {item.source && (
        <div style={{ marginTop: 8, padding: '6px 10px',
                      background: 'rgba(255,255,255,0.03)', borderRadius: 6,
                      borderLeft: `2px solid ${c.accent}` }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Source: </span>
          <span style={{ fontSize: '0.78rem', color: c.accent, fontFamily: 'JetBrains Mono, monospace' }}>
            "{item.source}"
          </span>
        </div>
      )}

      {/* Meta: category, reason, impact */}
      {(item.category || item.reason || item.impact) && (
        <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {item.category && (
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)',
                           background: 'rgba(255,255,255,0.05)', padding: '2px 8px',
                           borderRadius: 20, border: '1px solid var(--border)' }}>
              {item.category}
            </span>
          )}
          {item.reason && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              ⚠️ {item.reason}
            </span>
          )}
          {item.impact && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              💥 {item.impact}
            </span>
          )}
          {item.priority && (
            <span className={`badge badge-${item.priority}`}>{item.priority}</span>
          )}
        </div>
      )}

      {/* Suggestion */}
      {item.suggestion && (
        <div style={{ marginTop: 8, fontSize: '0.8rem', color: '#f59e0b',
                      display: 'flex', alignItems: 'flex-start', gap: 5 }}>
          <span>💡</span> <span>{item.suggestion}</span>
        </div>
      )}
    </div>
  );
}