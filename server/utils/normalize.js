const PRIORITIES = ['high', 'medium', 'low'];
const RANK = { high: 0, medium: 1, low: 2 };
const CONFIRMED_CATEGORIES = ['deliverable', 'feature', 'constraint', 'responsibility', 'timeline'];
const CHECK_CATEGORIES = ['design', 'development', 'content', 'testing', 'deployment'];
const RISKS = ['low', 'medium', 'high'];

const SECTION_ORDER = [
  'projectTitle', 'summary', 'confirmed', 'unclear', 'missing',
  'checklist', 'questions', 'vagueTerms', 'riskLevel', 'riskReason',
];
const REQUIRED_KEYS = ['confirmed', 'unclear', 'missing', 'checklist', 'questions'];

const text = (v, max = 400) => {
  if (v === null || v === undefined) return '';
  const s = typeof v === 'string' ? v : typeof v === 'number' || typeof v === 'boolean' ? String(v) : '';
  return s.replace(/\s+/g, ' ').trim().slice(0, max);
};
const oneOf = (v, allowed, fallback) => {
  const s = text(v, 40).toLowerCase();
  return allowed.includes(s) ? s : fallback;
};
const list = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);
// The model sometimes returns plain strings instead of objects
const obj = (x) =>
  typeof x === 'string' ? { item: x, task: x, question: x, term: x } : x && typeof x === 'object' ? x : {};
const byPriority = (a, b) => RANK[a.priority] - RANK[b.priority];

// Does the quoted source really appear in the user's request?
const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["'`\s]+|["'`\s]+$/g, '');

function verifySource(source, request) {
  const s = norm(source);
  if (!s) return false;
  const r = norm(request);
  const parts = s
    .split(/\.\.\.|\u2026/)
    .map((p) => p.trim().replace(/[.,;:!?]+$/, ''))
    .filter((p) => p.length >= 2);
  if (!parts.length) return false;
  return parts.every((p) => r.includes(p));
}

function normalizeSection(key, value, request) {
  switch (key) {
    case 'projectTitle':
      return text(value, 120) || 'Untitled project';
    case 'summary':
      return text(value, 800);
    case 'confirmed':
      return list(value, 12)
        .map(obj)
        .map((x) => ({
          item: text(x.item),
          source: text(x.source),
          category: oneOf(x.category, CONFIRMED_CATEGORIES, 'feature'),
        }))
        .filter((x) => x.item)
        .map((x) => ({ ...x, verified: verifySource(x.source, request) }));
    case 'unclear':
      return list(value, 10)
        .map(obj)
        .map((x) => ({
          item: text(x.item),
          source: text(x.source),
          reason: text(x.reason),
          suggestion: text(x.suggestion),
        }))
        .filter((x) => x.item)
        .map((x) => ({ ...x, verified: x.source ? verifySource(x.source, request) : null }));
    case 'missing':
      return list(value, 12)
        .map(obj)
        .map((x) => ({
          item: text(x.item),
          impact: text(x.impact),
          priority: oneOf(x.priority, PRIORITIES, 'medium'),
        }))
        .filter((x) => x.item)
        .sort(byPriority);
    case 'checklist':
      return list(value, 15)
        .map(obj)
        .map((x) => ({
          task: text(x.task || x.item),
          status: text(x.status, 20).toLowerCase() === 'confirmed' ? 'confirmed' : 'tbc',
          category: oneOf(x.category, CHECK_CATEGORIES, 'development'),
          done: false,
        }))
        .filter((x) => x.task);
    case 'questions':
      return list(value, 12)
        .map(obj)
        .map((x) => ({
          question: text(x.question || x.item),
          priority: oneOf(x.priority, PRIORITIES, 'medium'),
          reason: text(x.reason),
        }))
        .filter((x) => x.question)
        .sort(byPriority);
    case 'vagueTerms':
      return list(value, 12)
        .map(obj)
        .map((x) => ({
          term: text(x.term || x.item, 60),
          foundIn: text(x.foundIn),
          suggestion: text(x.suggestion),
        }))
        .filter((x) => x.term);
    case 'riskLevel':
      return oneOf(value, RISKS, 'medium');
    case 'riskReason':
      return text(value, 300);
    default:
      return undefined;
  }
}

function normalizeBrief(raw, request) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const out = {};
  for (const key of SECTION_ORDER) out[key] = normalizeSection(key, src[key], request);
  return out;
}

module.exports = { normalizeSection, normalizeBrief, verifySource, SECTION_ORDER, REQUIRED_KEYS };