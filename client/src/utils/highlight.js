const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function toRegex(fragment) {
  const f = String(fragment || '')
    .trim()
    .replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, '')
    .replace(/[.,;:!?]+$/, '');
  if (f.length < 2) return null;
  const pattern = esc(f)
    .replace(/\s+/g, '\\s+')
    .replace(/['’‘]/g, "['’‘]")
    .replace(/["“”]/g, '["“”]');
  try {
    return new RegExp(pattern, 'i');
  } catch {
    return null;
  }
}

// marks: [{ source, kind }]  ->  [{ text, kind? }] covering the whole text, no overlaps
export function buildSegments(text, marks) {
  const ranges = [];
  for (const m of marks) {
    for (const part of String(m.source || '').split(/\.\.\.|\u2026/)) {
      const re = toRegex(part);
      const hit = re ? re.exec(text) : null;
      if (hit && hit[0].length) ranges.push({ start: hit.index, end: hit.index + hit[0].length, kind: m.kind });
    }
  }
  ranges.sort((a, b) => a.start - b.start || b.end - a.end);
  const clean = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.start < cursor) continue;
    clean.push(r);
    cursor = r.end;
  }
  const segs = [];
  let pos = 0;
  for (const r of clean) {
    if (r.start > pos) segs.push({ text: text.slice(pos, r.start) });
    segs.push({ text: text.slice(r.start, r.end), kind: r.kind });
    pos = r.end;
  }
  if (pos < text.length) segs.push({ text: text.slice(pos) });
  return segs.length ? segs : [{ text }];
}