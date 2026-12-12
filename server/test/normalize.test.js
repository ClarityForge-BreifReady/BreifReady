const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeBrief, verifySource } = require('../utils/normalize');

test('verifySource matches quotes case- and whitespace-insensitively', () => {
  const req = 'We need an online menu,  and a Reservation system.';
  assert.equal(verifySource('an online menu', req), true);
  assert.equal(verifySource('"a reservation   system."', req), true);
  assert.equal(verifySource('a loyalty program', req), false);
  assert.equal(verifySource('', req), false);
});

test('verifySource supports ellipsis quotes', () => {
  assert.equal(verifySource('we need ... reservation system', 'We need an online menu and a reservation system'), true);
});

test('normalizeBrief repairs junk, clamps enums and sorts by priority', () => {
  const out = normalizeBrief(
    {
      confirmed: [{ item: ' Cart ', source: 'a cart', category: 'WEIRD' }, { item: '' }, 'Plain string item'],
      questions: [
        { question: 'Q low', priority: 'low' },
        { question: 'Q high', priority: 'HIGH' },
      ],
      riskLevel: 'extreme',
    },
    'We want a cart'
  );
  assert.equal(out.confirmed.length, 2);
  assert.equal(out.confirmed[0].item, 'Cart');
  assert.equal(out.confirmed[0].category, 'feature');
  assert.equal(out.confirmed[0].verified, true);
  assert.equal(out.confirmed[1].verified, false);
  assert.equal(out.questions[0].question, 'Q high');
  assert.equal(out.riskLevel, 'medium');
  assert.deepEqual(out.unclear, []);
  assert.equal(out.projectTitle, 'Untitled project');
});

test('normalizeBrief survives null and non-object input', () => {
  assert.deepEqual(normalizeBrief(null, 'x').confirmed, []);
  assert.deepEqual(normalizeBrief('nonsense', 'x').missing, []);
});

test('normalizeBrief keeps the richer fields and clamps coverage', () => {
  const out = normalizeBrief(
    {
      projectType: ' Website ',
      coverage: [{ area: 'Timeline', status: 'PARTIAL', note: 'Says ASAP' }, { area: '', status: 'x' }, 'Budget'],
      confirmed: [{ item: 'Menu', detail: 'Show dishes', source: 'a menu', acceptance: 'Dishes listed' }],
      unclear: [{ item: 'Modern', interpretations: ['Minimal', '', 'Bold'], askClient: 'Which sites do you like?' }],
      missing: [{ item: 'Pages', options: ['3 pages', '8 pages'], priority: 'high' }],
      questions: [{ question: 'When?' }],
    },
    'a menu'
  );
  assert.equal(out.projectType, 'website');
  assert.equal(out.coverage.length, 2);
  assert.equal(out.coverage[0].status, 'partial');
  assert.equal(out.confirmed[0].acceptance, 'Dishes listed');
  assert.deepEqual(out.unclear[0].interpretations, ['Minimal', 'Bold']);
  assert.equal(out.missing[0].options.length, 2);
  assert.equal(out.questions[0].answer, '');
});