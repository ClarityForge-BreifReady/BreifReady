import { useEffect, useState } from 'react';

export function useCountUp(target, duration = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setV(target);
      return undefined;
    }
    let raf;
    let start;
    const step = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

export function ClarityRing({ value, title }) {
  const R = 34;
  const C = 2 * Math.PI * R;
  const shown = useCountUp(value ?? 0);
  const color = value == null ? '#475569' : value >= 70 ? '#10b981' : value >= 40 ? '#f59e0b' : '#ef4444';
  const offset = value == null ? C : C * (1 - value / 100);
  return (
    <div className="ring" title={title || 'Clarity score'}>
      <svg viewBox="0 0 80 80" width="92" height="92" aria-hidden="true">
        <circle cx="40" cy="40" r={R} className="ring-track" />
        <circle cx="40" cy="40" r={R} className="ring-bar" transform="rotate(-90 40 40)"
          style={{ stroke: color, strokeDasharray: C, strokeDashoffset: offset }} />
      </svg>
      <div className="ring-text">
        <strong>{value == null ? '—' : `${shown}%`}</strong>
        <span>ready</span>
      </div>
    </div>
  );
}

export function RiskMeter({ level, reason, pending }) {
  const pos = { low: 16, medium: 50, high: 84 }[level];
  const color = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' }[level] || '#475569';
  return (
    <div className="risk">
      <div className="risk-top">
        <span className="eyebrow">Risk</span>
        <strong style={{ color }}>{level ? level.toUpperCase() : pending ? '…' : 'N/A'}</strong>
      </div>
      <div className="risk-track">
        <span className="risk-marker" style={{ left: `${pos ?? 50}%`, background: color, opacity: level ? 1 : 0.3 }} />
      </div>
      {reason ? (
        <p className="risk-reason">{reason}</p>
      ) : !level && !pending ? (
        <p className="risk-reason">The AI did not rate the risk for this request.</p>
      ) : null}
    </div>
  );
}