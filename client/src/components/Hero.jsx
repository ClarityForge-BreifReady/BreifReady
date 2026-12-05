import { useEffect, useRef } from 'react';

export default function Hero({ onStart }) {
  const canvasRef = useRef(null);

  // Particle animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 0.5,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.5 + 0.1,
      color: ['#e94560','#533483','#0f3460','#10b981'][Math.floor(Math.random()*4)],
    }));

    let animId;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.speedX; p.y += p.speedY;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fill();
      });
      // Draw connections
      ctx.globalAlpha = 1;
      particles.forEach((a, i) => {
        particles.slice(i+1).forEach(b => {
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(233,69,96,${0.08 * (1 - dist/100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      animId = requestAnimationFrame(animate);
    };
    animate();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  const stats = [
    { value: '71%', label: 'of freelancers face scope creep' },
    { value: '39%', label: 'of projects fail from vague specs' },
    { value: '10s', label: 'to generate a full brief' },
  ];

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex',
                  flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  padding: '6rem 2rem 4rem', textAlign: 'center', overflow: 'hidden' }}>
      <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />

      {/* Glow blobs */}
      <div style={{ position: 'absolute', top: '20%', left: '10%', width: 300, height: 300,
                    background: 'radial-gradient(circle, rgba(233,69,96,0.15) 0%, transparent 70%)',
                    borderRadius: '50%', filter: 'blur(40px)', animation: 'float 6s ease-in-out infinite' }} />
      <div style={{ position: 'absolute', top: '30%', right: '10%', width: 250, height: 250,
                    background: 'radial-gradient(circle, rgba(83,52,131,0.2) 0%, transparent 70%)',
                    borderRadius: '50%', filter: 'blur(40px)', animation: 'float 8s ease-in-out infinite reverse' }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 800 }}>
        {/* Badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8,
                      background: 'rgba(233,69,96,0.1)', border: '1px solid rgba(233,69,96,0.3)',
                      borderRadius: 20, padding: '6px 16px', marginBottom: '1.5rem',
                      animation: 'fadeInUp 0.5s ease forwards' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981',
                         boxShadow: '0 0 8px #10b981', display: 'inline-block',
                         animation: 'pulse-glow 2s infinite' }} />
          <span style={{ color: '#e94560', fontSize: '0.8rem', fontWeight: 600 }}>
            ClarityForge · CodeCrafters India 2026 · Round 2
          </span>
        </div>

        {/* Headline */}
        <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 900,
                     lineHeight: 1.1, marginBottom: '1rem',
                     animation: 'fadeInUp 0.6s ease 0.1s both' }}>
          Turn Vague Requests Into{' '}
          <span className="gradient-text">Clear Briefs</span>
        </h1>

        <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)', maxWidth: 600,
                    margin: '0 auto 2.5rem', lineHeight: 1.7,
                    animation: 'fadeInUp 0.6s ease 0.2s both' }}>
          Paste any project request and get a structured brief instantly.
          Confirmed requirements, missing details, and client questions —
          <strong style={{ color: 'var(--text)' }}> generated in seconds.</strong>
        </p>

        {/* CTA */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center',
                      flexWrap: 'wrap', marginBottom: '3rem',
                      animation: 'fadeInUp 0.6s ease 0.3s both' }}>
          <button className="btn-primary" onClick={onStart}
                  style={{ fontSize: '1rem', padding: '14px 36px' }}>
            <span>✦ Analyse My Request</span>
          </button>
          <button onClick={onStart} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)',
            color: 'var(--text)', padding: '14px 32px', borderRadius: '12px',
            fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.target.style.background = 'rgba(255,255,255,0.1)'; e.target.style.borderColor = 'rgba(255,255,255,0.2)'; }}
          onMouseLeave={e => { e.target.style.background = 'rgba(255,255,255,0.05)'; e.target.style.borderColor = 'var(--border)'; }}>
            See Example →
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
                      gap: '1rem', maxWidth: 600, margin: '0 auto',
                      animation: 'fadeInUp 0.6s ease 0.4s both' }}>
          {stats.map((s, i) => (
            <div key={i} className="glass" style={{ padding: '1rem', textAlign: 'center',
                  transition: 'all 0.3s', cursor: 'default' }}
                 onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                 onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#e94560',
                            marginBottom: '0.25rem' }}>{s.value}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Scroll indicator */}
        <div style={{ marginTop: '3rem', animation: 'float 2s ease-in-out infinite' }}
             onClick={onStart}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 4 }}>Scroll to begin</div>
          <div style={{ color: 'var(--accent)', fontSize: '1.2rem' }}>↓</div>
        </div>
      </div>
    </div>
  );
}