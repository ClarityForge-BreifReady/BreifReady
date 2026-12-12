const LISTS = ['confirmed', 'unclear', 'missing', 'checklist', 'questions', 'vagueTerms'];

// Guarantees the shape the UI relies on, so old or corrupted data can never crash a render
export function ensureBriefShape(raw) {
  const b = raw && typeof raw === 'object' ? raw : {};
  const out = { ...b };
  for (const k of LISTS) {
    out[k] = Array.isArray(b[k]) ? b[k].filter((x) => x && typeof x === 'object') : [];
  }
  out.projectTitle = typeof b.projectTitle === 'string' && b.projectTitle ? b.projectTitle : 'Untitled project';
  out.summary = typeof b.summary === 'string' ? b.summary : '';
  out.riskLevel = ['low', 'medium', 'high'].includes(b.riskLevel) ? b.riskLevel : 'medium';
  out.riskReason = typeof b.riskReason === 'string' ? b.riskReason : '';
  return out;
}