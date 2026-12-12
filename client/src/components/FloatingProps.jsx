import { FEATURES } from '../config/features';

const S = { width: 54, height: 54, viewBox: '0 0 64 64' };
const Note = () => (<svg {...S}><path d="M8 8h48v36L44 56H8z" fill="#fde68a" /><path d="M44 56V44h12z" fill="#f59e0b" /><rect x="16" y="18" width="32" height="4" rx="2" fill="#b45309" opacity=".5" /><rect x="16" y="28" width="26" height="4" rx="2" fill="#b45309" opacity=".5" /></svg>);
const Bubble = () => (<svg {...S}><rect x="4" y="6" width="56" height="38" rx="10" fill="#a78bfa" /><path d="M16 44l-4 14 18-14z" fill="#a78bfa" /><text x="32" y="36" textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff">?</text></svg>);
const Check = () => (<svg {...S}><circle cx="32" cy="32" r="26" fill="#10b981" /><path d="M19 33l9 9 18-20" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>);
const Clock = () => (<svg {...S}><circle cx="32" cy="32" r="26" fill="#1e293b" stroke="#e94560" strokeWidth="4" /><path className="prop-hand" d="M32 32V15" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M32 32l11 6" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></svg>);
const Plane = () => (<svg {...S}><path d="M4 30L60 6 44 58 32 38z" fill="#3b82f6" /><path d="M32 38L60 6 28 32z" fill="#60a5fa" /></svg>);
const Pencil = () => (<svg {...S}><g transform="rotate(45 32 32)"><rect x="26" y="6" width="12" height="38" rx="2" fill="#f59e0b" /><path d="M26 44h12l-6 14z" fill="#fde68a" /><rect x="26" y="6" width="12" height="8" rx="2" fill="#e94560" /></g></svg>);
const Lens = () => (<svg {...S}><circle cx="26" cy="26" r="16" fill="rgba(168,85,247,.15)" stroke="#a855f7" strokeWidth="5" /><path d="M38 38l18 18" stroke="#a855f7" strokeWidth="7" strokeLinecap="round" /></svg>);

const PROPS = [
  { C: Note, left: '3%', top: '16%', dur: 9, delay: 0, rot: -8 },
  { C: Lens, left: '10%', top: '38%', dur: 11, delay: 1.2, rot: 6 },
  { C: Check, left: '4%', top: '62%', dur: 8, delay: 0.6, rot: -5 },
  { C: Bubble, left: '9%', top: '80%', dur: 10, delay: 2, rot: 7 },
  { C: Clock, right: '5%', top: '18%', dur: 10, delay: 0.4, rot: 5 },
  { C: Plane, right: '10%', top: '42%', dur: 9, delay: 1.6, rot: -9 },
  { C: Pencil, right: '4%', top: '66%', dur: 11, delay: 0.9, rot: 8 },
  { C: Check, right: '9%', top: '84%', dur: 8, delay: 2.4, rot: -6 },
];

export default function FloatingProps() {
  if (!FEATURES.floatingProps) return null;
  return (
    <div className="props" aria-hidden="true">
      {PROPS.map(({ C, left, right, top, dur, delay, rot }, i) => (
        <span key={i} className="prop" style={{ left, right, top, '--dur': `${dur}s`, '--delay': `${delay}s`, '--rot': `${rot}deg` }}>
          <C />
        </span>
      ))}
    </div>
  );
}