import { useEffect, useMemo, useState } from 'react';
import { FEATURES } from '../config/features';

const COLORS = ['#e94560', '#a855f7', '#3b82f6', '#10b981', '#f59e0b', '#fde68a'];

export default function Confetti({ fire }) {
  const [on, setOn] = useState(false);
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        x: `${((Math.random() - 0.5) * 90).toFixed(1)}vw`,
        y: `${(55 + Math.random() * 45).toFixed(0)}vh`,
        r: `${Math.round((Math.random() - 0.5) * 1000)}deg`,
        d: `${(1.4 + Math.random() * 0.9).toFixed(2)}s`,
        delay: `${(Math.random() * 0.25).toFixed(2)}s`,
        s: `${6 + Math.round(Math.random() * 7)}px`,
        c: COLORS[i % COLORS.length],
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fire]
  );

  useEffect(() => {
    if (!fire || !FEATURES.confetti || reduce) return undefined;
    setOn(true);
    const t = setTimeout(() => setOn(false), 2800);
    return () => clearTimeout(t);
  }, [fire, reduce]);

  if (!on) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <i key={p.id} style={{ '--x': p.x, '--y': p.y, '--r': p.r, '--d': p.d, '--delay': p.delay, '--s': p.s, '--c': p.c }} />
      ))}
    </div>
  );
}