import { useLayoutEffect, useRef } from 'react';

// A textarea that looks like text and grows with its content (reliable inline editing)
export default function AutoTextarea({ value, onChange, className = '', inputRef, ...rest }) {
  const local = useRef(null);
  const ref = inputRef || local;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value, ref]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`auto-ta ${className}`}
      {...rest}
    />
  );
}