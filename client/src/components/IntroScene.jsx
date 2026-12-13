import { useCallback, useEffect, useRef, useState } from 'react';
import Mascot from './Mascot';

// x / y are the "messy" positions in vw / vh (kept inside the screen). col / row are the sorted slots.
const NOTES = [
  { t: 'make it modern', k: 'unclear', col: 1, row: 0, x: -30, y: -22, r: -9 },
  { t: 'ASAP!!', k: 'unclear', col: 1, row: 1, x: 28, y: -24, r: 8 },
  { t: 'online menu', k: 'confirmed', col: 0, row: 0, x: -10, y: -26, r: 5 },
  { t: 'reservation system', k: 'confirmed', col: 0, row: 1, x: 31, y: -4, r: -7 },
  { t: 'works on mobile', k: 'confirmed', col: 0, row: 2, x: -32, y: 4, r: 10 },
  { t: 'budget is flexible', k: 'unclear', col: 1, row: 2, x: 9, y: 24, r: -6 },
  { t: 'deadline?', k: 'missing', col: 2, row: 0, x: -23, y: 24, r: 7 },
  { t: 'how many pages?', k: 'missing', col: 2, row: 1, x: 30, y: 17, r: -10 },
  { t: 'who writes content?', k: 'missing', col: 2, row: 2, x: -4, y: 12, r: 4 },
  { t: 'clean & simple', k: 'unclear', col: 1, row: 3, x: 20, y: 4, r: -4 },
];

const CAPTION = {
  chaos: 'Client requests arrive messy…',
  scan: 'Brie reads every single line…',
  sort: '…and separates what is clear from what is not.',
  logo: '',
};
const MOOD = { chaos: 'oops', scan: 'thinking', sort: 'thinking', logo: 'happy' };
const KIND = {
  confirmed: ['Confirmed', '✓'],
  unclear: ['Unclear', '?'],
  missing: ['Missing', '!'],
};

export default function IntroScene({ onFinish, leaving }) {
  const [phase, setPhase] = useState('chaos');
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onFinish();
  }, [onFinish]);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase('scan'), 1200),
      setTimeout(() => setPhase('sort'), 2300),
      setTimeout(() => setPhase('logo'), 3400),
      setTimeout(finish, 4300),
      setTimeout(finish, 7000), // failsafe: the intro can never trap the user
    ];
    const onKey = (e) => {
      if (!e.metaKey && !e.ctrlKey && !e.altKey) finish();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', onKey);
    };
  }, [finish]);

  return (
    <div
      className={`intro i-${phase} ${leaving ? 'leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="BriefReady intro animation. Press any key or click to skip."
      onClick={finish}
    >
      <div className="i-orb i-orb1" />
      <div className="i-orb i-orb2" />
      <div className="i-grid" />
      <div className="i-beam" />

      <div className="i-hint">Click anywhere or press any key to skip</div>
      <button
        type="button"
        className="i-skip"
        autoFocus
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
      >
        Skip ›
      </button>

      <div className="i-caption" key={phase}>{CAPTION[phase]}</div>

      {['confirmed', 'unclear', 'missing'].map((k, col) => (
        <div key={k} className={`i-head k-${k}`} style={{ '--col': col }}>
          {KIND[k][1]} {KIND[k][0]}
        </div>
      ))}

      {NOTES.map((n, i) => (
        <div
          key={n.t}
          className={`i-note k-${n.k}`}
          style={{
            '--cx': `${n.x}vw`,
            '--cy': `${n.y}vh`,
            '--cr': `${n.r}deg`,
            '--col': n.col,
            '--row': n.row,
            '--d': `${(i * 0.05).toFixed(2)}s`,
            // lets the scanner beam "trigger" each note as it passes over it
            '--sd': `${(((50 + n.y) / 100) * 1.1).toFixed(2)}s`,
          }}
        >
          {n.t}
          <i className="i-badge">{KIND[n.k][1]}</i>
        </div>
      ))}

      <div className="i-logo-wrap" aria-hidden="true">
        <div className="i-logo-mark">B</div>
        <div className="i-logo-text">Brief<span>Ready</span></div>
        <div className="i-tag">Vague in. Clear out.</div>
      </div>

      <div className="i-mascot" aria-hidden="true">
        <Mascot mood={MOOD[phase]} size={96} />
      </div>

      <div className="i-progress" aria-hidden="true"><i /></div>
    </div>
  );
}