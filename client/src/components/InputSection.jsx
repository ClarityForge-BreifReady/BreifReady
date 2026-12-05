import { useState, useRef } from 'react';

const EXAMPLE = `Build a modern website for our restaurant quickly. We need an online menu, reservation system, and photo gallery. The design should be clean and professional. We want it done ASAP because we're opening next month. It should work on mobile too. We might need a blog section later.`;

export default function InputSection({ onAnalyse, loading }) {
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef(null);

  const handleExample = () => {
    setText(EXAMPLE);
    textareaRef.current?.focus();
  };

  const charColor = text.length > 4500 ? '#ef4444' : text.length > 3500 ? '#f59e0b' : 'var(--text-muted)';

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem', animation: 'fadeInUp 0.5s ease' }}>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Paste Your Project Request
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Paste any project brief, client email, or Slack message. We'll do the rest.
        </p>
      </div>

      {/* Textarea card */}
      <div className="glass" style={{
        padding: '1.5rem', marginBottom: '1rem',
        border: focused ? '1px solid rgba(233,69,96,0.5)' : '1px solid rgba(255,255,255,0.08)',
        boxShadow: focused ? '0 0 30px rgba(233,69,96,0.1)' : 'none',
        transition: 'all 0.3s ease',
      }}>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Paste your project request here...

Example: 'Build a modern e-commerce website quickly. We need product listings, a cart, and payment integration. The design should be clean and mobile-friendly.'"
          style={{
            width: '100%', minHeight: 220, background: 'transparent',
            border: 'none', outline: 'none', color: 'var(--text)',
            fontFamily: 'inherit', fontSize: '0.95rem', lineHeight: 1.7,
            resize: 'vertical',
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between',
                      alignItems: 'center', paddingTop: '0.75rem',
                      borderTop: '1px solid var(--border)', marginTop: '0.5rem' }}>
          <button onClick={handleExample} style={{
            background: 'transparent', border: 'none', color: '#533483',
            fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline',
          }}>
            Load example request
          </button>
          <span style={{ fontSize: '0.8rem', color: charColor }}>
            {text.length} / 5000
          </span>
        </div>
      </div>

      {/* Tips */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
                    gap: '0.75rem', marginBottom: '1.5rem' }}>
        {[
          { icon: '💬', text: 'Works with any format — email, chat, bullet points' },
          { icon: '🔒', text: 'Your request is never stored or logged' },
          { icon: '⚡', text: 'Results in under 10 seconds' },
        ].map((tip, i) => (
          <div key={i} style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '0.75rem', display: 'flex', gap: 8, alignItems: 'flex-start',
          }}>
            <span style={{ fontSize: '1rem' }}>{tip.icon}</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{tip.text}</span>
          </div>
        ))}
      </div>

      {/* Analyse button */}
      <button
        className="btn-primary"
        onClick={() => onAnalyse(text)}
        disabled={loading || text.trim().length < 10}
        style={{
          width: '100%', fontSize: '1rem', padding: '16px',
          opacity: text.trim().length < 10 ? 0.5 : 1,
          cursor: text.trim().length < 10 ? 'not-allowed' : 'pointer',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {loading ? '⏳ Analysing...' : '✦ Generate Brief'}
        </span>
      </button>
    </div>
  );
}