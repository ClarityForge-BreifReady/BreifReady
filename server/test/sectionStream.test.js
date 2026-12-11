const test = require('node:test');
const assert = require('node:assert/strict');
const { createSectionStream, parseLooseJson } = require('../utils/sectionStream');

const SAMPLE = {
  projectTitle: 'Shop',
  summary: 'A "quoted" {brace} summary',
  confirmed: [{ item: 'Cart', source: 'a cart', category: 'feature' }],
  unclear: [],
  missing: [{ item: 'Deadline', impact: 'x', priority: 'high' }],
  riskLevel: 'high',
};
const KEYS = ['projectTitle', 'summary', 'confirmed', 'unclear', 'missing', 'riskLevel'];

test('emits each top-level section once, in order, ignoring braces inside strings', () => {
  const got = [];
  createSectionStream((k, v) => got.push([k, v])).push(JSON.stringify(SAMPLE));
  assert.deepEqual(got.map((g) => g[0]), KEYS);
  assert.equal(got[1][1], 'A "quoted" {brace} summary');
  assert.deepEqual(got[3][1], []);
});

test('works with one-character chunks and code fences around the JSON', () => {
  const got = [];
  const s = createSectionStream((k) => got.push(k));
  for (const ch of '```json\n' + JSON.stringify(SAMPLE, null, 2) + '\n```') s.push(ch);
  assert.deepEqual(got, KEYS);
});

test('does not emit a section before it is complete', () => {
  const got = [];
  const s = createSectionStream((k) => got.push(k));
  const full = JSON.stringify(SAMPLE);
  const mid = full.indexOf('"confirmed"') + 20; // inside the confirmed array
  s.push(full.slice(0, mid));
  assert.deepEqual(got, ['projectTitle', 'summary']);
  s.push(full.slice(mid));
  assert.deepEqual(got, KEYS);
});

test('parseLooseJson strips fences and chatter', () => {
  assert.deepEqual(parseLooseJson('Sure! ```json\n{"a":1}\n``` hope that helps'), { a: 1 });
});

test('parseLooseJson returns null for garbage or truncated JSON', () => {
  assert.equal(parseLooseJson('no json here'), null);
  assert.equal(parseLooseJson('{"a": '), null);
  assert.equal(parseLooseJson(undefined), null);
});