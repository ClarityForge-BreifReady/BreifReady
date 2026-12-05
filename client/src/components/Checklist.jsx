import { useState } from 'react';
import { copyToClipboard } from '../utils/copyToClipboard';

export default function Checklist({ items }) {
  const [checked, setChecked] = useState({});
  const [localItems, setLocalItems] = useState(items);

  const toggle = (i) => setChecked(p => ({ ...p, [i]: !p[i] }));
  const updateItem = (i, val) => {
    const updated = [...localItems];
    updated[i] = { ...updated[i], task: val };
    setLocalItems(updated);
  };

  const copyAll = () => {
    const text = localItems.map((it, i) => `[${checked[i] ? 'x' : ' '}] ${it.task} (${it.status})`).join('\n');
    copyToClipboard(text, 'Checklist copied!');
  };

  const catColors = { design:'#533483', development:'#0f3460', content:'#e94560', testing:'#10b981', deployment:'#f59e0b' };
  const done = Object.values(checked).filter(Boolean).length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            {done}/{localItems.length} completed
          </span>
          <div style={{ marginTop: 6, background: 'rgba(255,255,255,0.05)',
                        borderRadius: 4, height: 4, width: 160, overflow: 'hidden' }}>
            <div style={{
              height: '100%', background: 'linear-gradient(90deg,#10b981,#533483)',
              width: `${(done/localItems.length)*100}%`, transition: 'width 0.3s',
            }} />
          </div>
        </div>
        <button className="copy-btn" onClick={copyAll}>📋 Copy all</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {localItems.map((item, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'flex-start', gap: 12,
            padding: '0.85rem 1rem',
            background: checked[i] ? 'rgba(16,185,129,0.05)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${checked[i] ? 'rgba(16,185,129,0.2)' : 'var(--border)'}`,
            borderRadius: 10, transition: 'all 0.2s',
          }}
          onMouseEnter={e => { if (!checked[i]) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
          onMouseLeave={e => { if (!checked[i]) e.currentTarget.style.borderColor = 'var(--border)'; }}>
            {/* Checkbox */}
            <div onClick={() => toggle(i)} style={{
              width: 20, height: 20, borderRadius: 6, flexShrink: 0, cursor: 'pointer',
              border: `2px solid ${checked[i] ? '#10b981' : 'var(--border)'}`,
              background: checked[i] ? '#10b981' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s', marginTop: 2,
            }}>
              {checked[i] && <span style={{ color: 'white', fontSize: '0.7rem' }}>✓</span>}
            </div>

            {/* Content */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div contentEditable suppressContentEditableWarning
                   onBlur={e => updateItem(i, e.target.textContent)}
                   style={{
                     fontSize: '0.9rem', lineHeight: 1.5, outline: 'none',
                     textDecoration: checked[i] ? 'line-through' : 'none',
                     color: checked[i] ? 'var(--text-muted)' : 'var(--text)',
                     transition: 'color 0.2s',
                   }}>
                {item.task}
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                <span style={{
                  fontSize: '0.72rem', padding: '1px 8px', borderRadius: 20,
                  background: `${catColors[item.category] || '#533483'}20`,
                  color: catColors[item.category] || '#533483',
                  border: `1px solid ${catColors[item.category] || '#533483'}40`,
                }}>
                  {item.category}
                </span>
                {item.status === 'tbc' && (
                  <span className="badge badge-unclear" style={{ fontSize: '0.68rem' }}>TBC</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}