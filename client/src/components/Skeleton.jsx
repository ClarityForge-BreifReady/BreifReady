export function SkeletonLine({ w = '60%' }) {
  return <div className="skel-line" style={{ width: w }} aria-hidden="true" />;
}

export function SkeletonCards({ count = 3 }) {
  return (
    <div className="skel-list" aria-label="Loading" role="status">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skel-card" style={{ animationDelay: `${i * 0.12}s` }}>
          <div className="skel-line" style={{ width: '72%' }} />
          <div className="skel-line" style={{ width: '42%' }} />
        </div>
      ))}
    </div>
  );
}