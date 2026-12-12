import { useMemo } from 'react';
import { buildSegments } from '../utils/highlight';

export default function HighlightedRequest({ text, confirmed, unclear, onPick }) {
  const segs = useMemo(
    () =>
      buildSegments(text || '', [
        ...confirmed.map((c) => ({ source: c.source, kind: 'confirmed' })),
        ...unclear.map((u) => ({ source: u.source, kind: 'unclear' })),
      ]),
    [text, confirmed, unclear]
  );
  return (
    <div>
      <div className="hl-wrap">
        <p className="hl-text">
          {segs.map((s, i) =>
            s.kind ? (
              <mark
                key={i}
                className={`hl hl-${s.kind}`}
                role="button"
                tabIndex={0}
                title={`Jump to ${s.kind} items`}
                onClick={() => onPick?.(s.kind)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPick?.(s.kind);
                  }
                }}
              >
                {s.text}
              </mark>
            ) : (
              <span key={i}>{s.text}</span>
            )
          )}
        </p>
      </div>
      <div className="hl-legend">
        <span><i style={{ background: 'rgba(16,185,129,.5)' }} />confirmed</span>
        <span><i style={{ background: 'rgba(245,158,11,.5)' }} />unclear</span>
        <span>Click a highlight to jump to it.</span>
      </div>
    </div>
  );
}