import { useEffect, useState } from 'react';

const STATUS = {
  checking: { cls: 'idle', label: 'Connecting…' },
  waking: { cls: 'warn', label: 'Server waking up (~30s)' },
  ready: { cls: 'ok', label: 'AI ready' },
  offline: { cls: 'bad', label: 'Server unreachable' },
};

export default function Navbar({ serverStatus, hasBrief, historyCount, onHome, onOpenHistory }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const st = STATUS[serverStatus] || STATUS.checking;

  return (
    <header className={`nav ${scrolled ? 'nav-scrolled' : ''}`}>
      <button className="nav-logo" onClick={onHome} aria-label="BriefReady home">
        <span className="logo-mark">B</span>
        <span className="logo-text">
          Brief<span>Ready</span>
        </span>
      </button>

      <div className="nav-right">
        {hasBrief && (
          <button className="nav-btn" onClick={onHome}>
            ← New brief
          </button>
        )}
        <button className="nav-btn" onClick={onOpenHistory} aria-label="Open saved briefs">
          🕘 History
          {historyCount > 0 && (
            <span key={historyCount} className="count-badge">
              {historyCount}
            </span>
          )}
        </button>
        <div className={`status-pill ${st.cls}`} role="status" aria-live="polite">
          <i />
          <span>{st.label}</span>
        </div>
      </div>
    </header>
  );
}