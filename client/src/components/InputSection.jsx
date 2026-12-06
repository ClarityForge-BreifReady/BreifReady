import { useState, useRef, useEffect } from 'react';

const EXAMPLE = `Build a modern website for our restaurant quickly. We need an online menu, a reservation system, and a photo gallery. The design should be clean and professional. We want it done ASAP because we are opening next month. It should work on mobile too. We might add online ordering later. The budget is flexible.`;

export default function InputSection({ onAnalyse, loading }) {
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef(null);

  // Auto-focus on load — judge can paste immediately
  useEffect(() => {
  const timer = setTimeout(() => {
    textareaRef.current?.focus({ preventScroll: true });
  }, 300);

  return () => clearTimeout(timer);
}, []);

  // Canvas particles
  useEffect(() => {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, pts = [], animId;

    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const COLS = ['#E94560','#533483','#0F3460','#10B981','#A855F7'];
    for (let i = 0; i < 50; i++) {
      pts.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.6 + 0.3,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        op: Math.random() * 0.35 + 0.07,
        c: COLS[Math.floor(Math.random() * COLS.length)],
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = p.op;
        ctx.fill();
      });
      pts.forEach((a, i) => {
        pts.slice(i + 1).forEach(b => {
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(233,69,96,${0.05 * (1 - d / 100)})`;
            ctx.globalAlpha = 1;
            ctx.lineWidth = 0.4;
            ctx.stroke();
          }
        });
      });
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleSubmit = (e) => {
    if (text.trim().length < 10) return;
    const btn = e.currentTarget;
    const span = document.createElement('span');
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    span.style.cssText = `
      position:absolute;border-radius:50%;
      background:rgba(255,255,255,0.25);
      animation:ripple 0.6s linear;
      pointer-events:none;
      width:${size}px;height:${size}px;
      left:${e.clientX - rect.left - size / 2}px;
      top:${e.clientY - rect.top - size / 2}px;
    `;
    btn.appendChild(span);
    setTimeout(() => span.remove(), 600);
    onAnalyse(text);
  };

  const charColor = text.length > 4500
    ? '#ef4444'
    : text.length > 3500
    ? '#f59e0b'
    : '#94a3b8';

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '5rem 1.5rem 2rem',
        position: 'relative',
        zIndex: 1,
      }}
    >
      {/* Background blobs */}
      <div style={{
        position: 'absolute', top: '15%', left: '5%',
        width: 380, height: 380, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(233,69,96,0.09), transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none',
        animation: 'blobFloat 9s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', top: '20%', right: '5%',
        width: 300, height: 300, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(83,52,131,0.12), transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none',
        animation: 'blobFloat 11s ease-in-out infinite reverse',
      }} />
      <div style={{
        position: 'absolute', bottom: '15%', left: '35%',
        width: 220, height: 220, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(16,185,129,0.07), transparent 70%)',
        filter: 'blur(50px)', pointerEvents: 'none',
        animation: 'blobFloat 8s ease-in-out infinite 2s',
      }} />

      {/* Small label above input */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 16px',
          borderRadius: 24,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.09)',
          marginBottom: '1.2rem',
          fontSize: '0.78rem',
          color: '#94a3b8',
          fontWeight: 500,
          animation: 'fadeInUp 0.5s ease both',
        }}
      >
        <span style={{
          width: 7, height: 7, borderRadius: '50%',
          background: '#10b981',
          boxShadow: '0 0 8px #10b981',
          display: 'inline-block',
        }} />
        Paste a project request · get a structured brief in seconds
      </div>

      {/* Title — small, above input, not a hero */}
      <h1
        style={{
          fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)',
          fontWeight: 900,
          letterSpacing: '-0.03em',
          lineHeight: 1.1,
          marginBottom: '1.6rem',
          textAlign: 'center',
          animation: 'fadeInUp 0.5s ease 0.05s both',
        }}
      >
        Brief
        <span style={{
          background: 'linear-gradient(135deg, #e94560, #a855f7)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>Ready</span>
        {' '}— Project Brief Generator
      </h1>

      {/* THE INPUT — this is the product */}
      <div
        style={{
          width: '100%',
          maxWidth: 780,
          background: 'rgba(22, 33, 62, 0.88)',
          border: focused
            ? '1px solid rgba(233,69,96,0.55)'
            : '1px solid rgba(45,55,72,0.9)',
          borderRadius: 20,
          padding: '1.75rem',
          backdropFilter: 'blur(20px)',
          boxShadow: focused
            ? '0 0 0 4px rgba(233,69,96,0.09), 0 24px 60px rgba(0,0,0,0.3)'
            : '0 20px 60px rgba(0,0,0,0.25)',
          transition: 'all 0.3s ease',
          animation: 'fadeInUp 0.55s ease 0.1s both',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Animated top border when focused */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          height: 2,
          background: focused
            ? 'linear-gradient(90deg, #e94560, #533483, #10b981)'
            : 'transparent',
          transition: 'all 0.3s',
        }} />

        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Paste your project request here — a client email, Slack message, or any description of the work you need to do..."
          style={{
            width: '100%',
            minHeight: 240,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#f1f5f9',
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.97rem',
            lineHeight: 1.8,
            resize: 'none',
            caretColor: '#e94560',
          }}
        />

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '0.9rem',
          marginTop: '0.3rem',
          borderTop: '1px solid rgba(45,55,72,0.7)',
        }}>
          <button
            onClick={() => { setText(EXAMPLE); textareaRef.current?.focus(); }}
            style={{
              background: 'none',
              border: 'none',
              color: '#533483',
              fontSize: '0.8rem',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontFamily: 'inherit',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.target.style.color = '#e94560'}
            onMouseLeave={e => e.target.style.color = '#533483'}
          >
            ⚡ Load example request
          </button>
          <span style={{ fontSize: '0.78rem', color: charColor, transition: 'color 0.2s' }}>
            {text.length} / 5000
          </span>
        </div>
      </div>

      {/* 3 trust chips */}
      <div style={{
        display: 'flex',
        gap: 10,
        marginTop: '1rem',
        flexWrap: 'wrap',
        justifyContent: 'center',
        animation: 'fadeInUp 0.55s ease 0.15s both',
      }}>
        {[
          { icon: '🔒', text: 'Never stored' },
          { icon: '⚡', text: 'Under 10 seconds' },
          { icon: '✏️', text: 'Fully editable output' },
          { icon: '📋', text: 'Copy-ready questions' },
        ].map((chip, i) => (
          <div key={i} style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 14px',
            borderRadius: 20,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            fontSize: '0.78rem',
            color: '#94a3b8',
          }}>
            <span>{chip.icon}</span> {chip.text}
          </div>
        ))}
      </div>

      {/* Generate button */}
      <button
        onClick={handleSubmit}
        disabled={loading || text.trim().length < 10}
        style={{
          marginTop: '1.2rem',
          width: '100%',
          maxWidth: 780,
          padding: '16px',
          background: text.trim().length < 10
            ? 'rgba(233,69,96,0.25)'
            : 'linear-gradient(135deg, #e94560, #533483)',
          border: 'none',
          borderRadius: 14,
          color: 'white',
          fontSize: '1rem',
          fontWeight: 700,
          cursor: text.trim().length < 10 ? 'not-allowed' : 'pointer',
          fontFamily: 'inherit',
          transition: 'all 0.25s',
          position: 'relative',
          overflow: 'hidden',
          animation: 'fadeInUp 0.55s ease 0.2s both',
        }}
        onMouseEnter={e => {
          if (text.trim().length >= 10) {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 12px 36px rgba(233,69,96,0.35)';
          }
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        ✦ Generate Brief
      </button>
    </div>
  );
}