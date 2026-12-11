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