import { useId } from 'react';
import { motion } from 'framer-motion';
import { FEATURES } from '../config/features';

const BULB = { idle: '#10b981', thinking: '#f59e0b', happy: '#10b981', sleepy: '#475569', oops: '#ef4444' };
const LABEL = {
  idle: 'Brie, the BriefReady helper, waving',
  thinking: 'Brie is reading your request',
  happy: 'Brie is celebrating',
  sleepy: 'Brie is asleep, waiting for the server',
  oops: 'Brie looks worried',
};
const INK = '#e2e8f0';
const SPARK = 'M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z';

function Eyes({ mood }) {
  if (mood === 'happy')
    return (
      <g>
        <path d="M72 90 Q82 76 92 90" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M108 90 Q118 76 128 90" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    );
  if (mood === 'sleepy')
    return (
      <g>
        <path d="M72 88 H92" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M108 88 H128" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      </g>
    );
  const ry = mood === 'oops' ? 8 : 10;
  return (
    <g className="mascot-eyes">
      <ellipse className="mascot-eye" cx="82" cy="86" rx="8" ry={ry} fill={INK} />
      <ellipse className="mascot-eye" cx="118" cy="86" rx="8" ry={ry} fill={INK} />
      {mood === 'oops' && (
        <>
          <path d="M70 70 L92 76" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M130 70 L108 76" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

function Mouth({ mood }) {
  switch (mood) {
    case 'happy': return <path d="M78 100 Q100 126 122 100 Z" fill={INK} />;
    case 'thinking': return <circle cx="100" cy="106" r="4.5" fill="none" stroke={INK} strokeWidth="3.5" />;
    case 'sleepy': return <path d="M92 106 H108" stroke={INK} strokeWidth="4" strokeLinecap="round" />;
    case 'oops': return <path d="M82 110 Q91 100 100 110 T118 110" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />;
    default: return <path d="M84 104 Q100 118 116 104" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />;
  }
}

function MoodProps({ mood }) {
  if (mood === 'thinking')
    return (
      <g fill="#f59e0b">
        <circle className="mascot-dot" cx="152" cy="34" r="3" />
        <circle className="mascot-dot" style={{ animationDelay: '0.2s' }} cx="164" cy="22" r="4.5" />
        <circle className="mascot-dot" style={{ animationDelay: '0.4s' }} cx="180" cy="10" r="6.5" />
      </g>
    );
  if (mood === 'happy')
    return (
      <g>
        {[[30, 44], [172, 56], [22, 124], [178, 130]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path className="mascot-spark" style={{ animationDelay: `${i * 0.3}s` }} d={SPARK} fill="#fbbf24" />
          </g>
        ))}
      </g>
    );
  if (mood === 'sleepy')
    return (
      <g fill="#a78bfa" fontWeight="800">
        <text className="mascot-z" x="150" y="38" fontSize="16">z</text>
        <text className="mascot-z" style={{ animationDelay: '0.9s' }} x="164" y="26" fontSize="20">Z</text>
        <text className="mascot-z" style={{ animationDelay: '1.8s' }} x="180" y="14" fontSize="14">z</text>
      </g>
    );
  if (mood === 'oops')
    return (
      <g transform="translate(154 62)">
        <path className="mascot-sweat" d="M0 -8 Q7 2 0 7 Q-7 2 0 -8Z" fill="#60a5fa" />
      </g>
    );
  return null;
}

export default function Mascot({ mood = 'idle', size = 140, className = '' }) {
  const uid = useId().replace(/:/g, '');
  if (!FEATURES.mascot) return null;
  const grad = `mh${uid}`;
  const bulb = BULB[mood] || BULB.idle;

  return (
    <motion.svg
      key={mood}
      className={`mascot mascot-${mood} ${className}`}
      viewBox="0 0 200 230"
      width={size}
      height={Math.round(size * 1.15)}
      role="img"
      aria-label={LABEL[mood] || LABEL.idle}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
    >
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e94560" />
          <stop offset="100%" stopColor="#533483" />
        </linearGradient>
      </defs>
      <ellipse className="mascot-shadow" cx="100" cy="222" rx="46" ry="6" fill="#000" opacity="0.35" />
      <g className="mascot-float">
        <line x1="100" y1="42" x2="100" y2="20" stroke="#a78bfa" strokeWidth="4" strokeLinecap="round" />
        <circle className="mascot-bulb" cx="100" cy="14" r="14" fill={bulb} opacity="0.18" />
        <circle className="mascot-bulb" cx="100" cy="14" r="8" fill={bulb} />
        <rect x="30" y="70" width="12" height="32" rx="6" fill="#a78bfa" />
        <rect x="158" y="70" width="12" height="32" rx="6" fill="#a78bfa" />
        <rect x="40" y="40" width="120" height="92" rx="26" fill={`url(#${grad})`} />
        <rect x="54" y="56" width="92" height="62" rx="16" fill="#12162b" />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
        {mood === 'happy' && (
          <>
            <circle cx="68" cy="104" r="6" fill="#fb7185" opacity="0.5" />
            <circle cx="132" cy="104" r="6" fill="#fb7185" opacity="0.5" />
          </>
        )}
        <rect x="88" y="130" width="24" height="10" rx="4" fill="#475569" />
        <rect x="58" y="138" width="84" height="72" rx="12" fill="#f1f5f9" />
        <rect x="80" y="132" width="40" height="14" rx="6" fill="#334155" />
        {[['#10b981', 156, 52], ['#f59e0b', 172, 44], ['#ef4444', 188, 36]].map(([c, y, w], i) => (
          <g key={i}>
            <circle cx="72" cy={y + 3} r="4" fill={c} />
            <rect className="mascot-line" style={{ animationDelay: `${i * 0.4}s` }} x="82" y={y} width={w} height="6" rx="3" fill={c} />
          </g>
        ))}
        <rect x="36" y="148" width="16" height="46" rx="8" fill="#a78bfa" />
        <rect className="mascot-wave" x="148" y="148" width="16" height="46" rx="8" fill="#a78bfa" />
        <MoodProps mood={mood} />
      </g>
    </motion.svg>
  );
}

export function SpeechBubble({ children, tone = 'default' }) {
  return (
    <motion.div
      key={String(children)}
      className={`bubble bubble-${tone}`}
      initial={{ opacity: 0, y: 6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.div>
  );
}