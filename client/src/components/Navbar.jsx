import { useState, useEffect } from 'react';

export default function Navbar({ onReset, hasResult }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      padding: '0 2rem',
      height: '64px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: scrolled ? 'rgba(15,15,26,0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : 'none',
      transition: 'all 0.3s ease',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
           onClick={onReset}>
        <div style={{
          width: 36, height: 36, borderRadius: '10px',
          background: 'linear-gradient(135deg, #e94560, #533483)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.1rem', fontWeight: 900, color: 'white',
          boxShadow: '0 0 20px rgba(233,69,96,0.4)',
        }}>B</div>
        <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>
          Brief<span style={{ color: '#e94560' }}>Ready</span>
        </span>
      </div>

      {/* Nav items */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {hasResult && (
          <button onClick={onReset} style={{
            background: 'rgba(233,69,96,0.1)',
            border: '1px solid rgba(233,69,96,0.3)',
            color: '#e94560', padding: '8px 20px',
            borderRadius: '10px', cursor: 'pointer',
            fontSize: '0.875rem', fontWeight: 600,
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.target.style.background = 'rgba(233,69,96,0.2)'}
          onMouseLeave={e => e.target.style.background = 'rgba(233,69,96,0.1)'}>
            ← New Brief
          </button>
        )}
        <div style={{
          padding: '6px 14px', borderRadius: '20px',
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.3)',
          color: '#10b981', fontSize: '0.78rem', fontWeight: 600,
        }}>
          🏆 Round 2 — ClarityForge
        </div>
      </div>
    </nav>
  );
}