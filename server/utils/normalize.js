const PRIORITIES = ['high', 'medium', 'low'];
const RANK = { high: 0, medium: 1, low: 2 };
const CONFIRMED_CATEGORIES = ['deliverable', 'feature', 'constraint', 'responsibility', 'timeline'];
const CHECK_CATEGORIES = ['design', 'development', 'content', 'testing', 'deployment'];
const RISKS = ['low', 'medium', 'high'];
const COVERAGE_STATUS = ['covered', 'partial', 'missing'];

const SECTION_ORDER = [
  'projectTitle', 'projectType', 'summary', 'coverage', 'confirmed', 'unclear',
  'missing', 'checklist', 'questions', 'vagueTerms', 'riskLevel', 'riskReason',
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
const strList = (v, max, len = 160) =>
  (Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : []).map((x) => text(x, len)).filter(Boolean).slice(0, max);
// The model sometimes returns plain strings instead of objects
const obj = (x) =>
  typeof x === 'string' ? { item: x, task: x, question: x, term: x } : x && typeof x === 'object' ? x : {};
const byPriority = (a, b) => RANK[a.priority] - RANK[b.priority];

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
    case 'projectType':
      return text(value, 40).toLowerCase() || 'other';
    case 'summary':
      return text(value, 900);
    case 'coverage':
      return list(value, 10)
        .map(obj)
        .map((x) => ({
          area: text(x.area || x.item, 40),
          status: oneOf(x.status, COVERAGE_STATUS, 'partial'),
          note: text(x.note || x.reason, 220),
        }))
        .filter((x) => x.area);
    case 'confirmed':
      return list(value, 14)
        .map(obj)
        .map((x) => ({
          item: text(x.item),
          detail: text(x.detail, 420),
          source: text(x.source),
          category: oneOf(x.category, CONFIRMED_CATEGORIES, 'feature'),
          acceptance: text(x.acceptance, 320),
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
          interpretations: strList(x.interpretations, 4),
          suggestion: text(x.suggestion),
          askClient: text(x.askClient, 320),
        }))
        .filter((x) => x.item)
        .map((x) => ({ ...x, verified: x.source ? verifySource(x.source, request) : null }));
    case 'missing':
      return list(value, 14)
        .map(obj)
        .map((x) => ({
          item: text(x.item),
          impact: text(x.impact),
          options: strList(x.options, 5, 120),
          askClient: text(x.askClient, 320),
          priority: oneOf(x.priority, PRIORITIES, 'medium'),
        }))
        .filter((x) => x.item)
        .sort(byPriority);
    case 'checklist':
      return list(value, 18)
        .map(obj)
        .map((x) => ({
          task: text(x.task || x.item),
          status: text(x.status, 20).toLowerCase() === 'confirmed' ? 'confirmed' : 'tbc',
          category: oneOf(x.category, CHECK_CATEGORIES, 'development'),
          done: false,
        }))
        .filter((x) => x.task);
    case 'questions':
      return list(value, 14)
        .map(obj)
        .map((x) => ({
          question: text(x.question || x.item),
          priority: oneOf(x.priority, PRIORITIES, 'medium'),
          reason: text(x.reason),
          answer: '',
        }))
        .filter((x) => x.question)
        .sort(byPriority);
    case 'vagueTerms':
      return list(value, 12)
        .map(obj)
        .map((x) => ({ term: text(x.term || x.item, 60), foundIn: text(x.foundIn), suggestion: text(x.suggestion) }))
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