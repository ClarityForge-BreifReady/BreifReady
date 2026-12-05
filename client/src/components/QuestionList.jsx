import { useState } from 'react';
import { copyToClipboard } from '../utils/copyToClipboard';

export default function QuestionList({ questions }) {
  const [localQ, setLocalQ] = useState(questions);

  const updateQ = (i, val) => {
    const updated = [...localQ];
    updated[i] = { ...updated[i], question: val };
    setLocalQ(updated);
  };

  const copyAll = () => {
    const text = localQ.map((q, i) => `${i+1}. ${q.question}`).join('\n');
    copyToClipboard(text, 'Questions copied! Ready to send to your client.');
  };

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sorted = [...localQ].sort((a,b) => (priorityOrder[a.priority]||1) - (priorityOrder[b.priority]||1));

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between',
                    alignItems:'center', marginBottom:'1rem' }}>
        <p style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>
          {localQ.length} questions · ordered by impact
        </p>
        <button className="copy-btn" onClick={copyAll}
                style={{ background:'rgba(233,69,96,0.1)', borderColor:'rgba(233,69,96,0.3)',
                         color:'#e94560', padding:'8px 20px', borderRadius:10, fontWeight:600 }}>
          📋 Copy all questions
        </button>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {sorted.map((q, i) => (
          <div key={i} style={{
            padding:'1rem', borderRadius:12,
            background: q.priority==='high' ? 'rgba(239,68,68,0.05)'
                      : q.priority==='medium' ? 'rgba(245,158,11,0.05)' : 'rgba(16,185,129,0.05)',
            border: `1px solid ${q.priority==='high' ? 'rgba(239,68,68,0.2)'
                   : q.priority==='medium' ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)'}`,
            transition:'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.transform='translateX(4px)'}
          onMouseLeave={e => e.currentTarget.style.transform='translateX(0)'}>
            <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
              <span style={{
                width:28, height:28, borderRadius:'50%', flexShrink:0,
                background: q.priority==='high' ? '#ef4444' : q.priority==='medium' ? '#f59e0b' : '#10b981',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'0.8rem', fontWeight:800, color:'white',
              }}>{i+1}</span>

              <div style={{ flex:1 }}>
                <div contentEditable suppressContentEditableWarning
                     onBlur={e => updateQ(i, e.target.textContent)}
                     style={{ fontSize:'0.92rem', lineHeight:1.6, outline:'none',
                              fontWeight:500, marginBottom:6 }}>
                  {q.question}
                </div>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span className={`badge badge-${q.priority}`}>{q.priority} priority</span>
                  {q.reason && (
                    <span style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>
                      {q.reason}
                    </span>
                  )}
                </div>
              </div>

              <button onClick={() => copyToClipboard(q.question)} className="copy-btn">📋</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}