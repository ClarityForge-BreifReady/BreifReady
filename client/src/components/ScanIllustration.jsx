import { useId } from 'react';
import { FEATURES } from '../config/features';

const LINES = [[120, 'g'], [140, 'g'], [96, 'a'], [132, 'g'], [110, 'a'], [128, 'g'], [84, 'a']];

export default function ScanIllustration() {
  const uid = useId().replace(/:/g, '');
  if (!FEATURES.scanIllustration) return null;
  const clip = `sc${uid}`;
  const grad = `sg${uid}`;
  return (
    <svg className="scan" viewBox="0 0 230 210" width="230" height="210" role="img" aria-label="A document being scanned for requirements">
      <defs>
        <clipPath id={clip}><rect x="14" y="8" width="150" height="192" rx="14" /></clipPath>
        <linearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(168,85,247,0)" />
          <stop offset="100%" stopColor="rgba(168,85,247,0.55)" />
        </linearGradient>
      </defs>
      <rect x="14" y="8" width="150" height="192" rx="14" fill="#f1f5f9" />
      <g clipPath={`url(#${clip})`}>
        <rect x="28" y="24" width="80" height="10" rx="5" fill="#334155" />
        {LINES.map(([w, c], i) => (
          <g key={i}>
            <rect className={`scan-hl scan-hl-${c}`} style={{ animationDelay: `${i * 0.55}s` }} x="26" y={48 + i * 21} width={w + 8} height="16" rx="5" />
            <rect x="30" y={52 + i * 21} width={w} height="8" rx="4" fill="#64748b" />
          </g>
        ))}
        <rect className="scan-bar" x="14" y="8" width="150" height="34" fill={`url(#${grad})`} />
      </g>
      <g className="scan-lens">
        <circle r="22" fill="rgba(168,85,247,0.12)" stroke="#a78bfa" strokeWidth="5" />
        <line x1="16" y1="16" x2="34" y2="34" stroke="#a78bfa" strokeWidth="7" strokeLinecap="round" />
      </g>
      <g className="scan-tag"><circle cx="196" cy="54" r="15" fill="#10b981" /><path d="M189 54l5 5 9-10" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></g>
      <g className="scan-tag" style={{ animationDelay: '0.5s' }}><circle cx="200" cy="104" r="15" fill="#f59e0b" /><text x="200" y="111" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">?</text></g>
      <g className="scan-tag" style={{ animationDelay: '1s' }}><circle cx="194" cy="154" r="15" fill="#ef4444" /><text x="194" y="161" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">!</text></g>
    </svg>
  );
}