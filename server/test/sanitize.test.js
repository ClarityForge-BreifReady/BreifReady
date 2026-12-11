const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitizeRequest } = require('../utils/sanitize');

test('rejects non-strings, tiny and single-word input', () => {
  assert.equal(sanitizeRequest(undefined).ok, false);
  assert.equal(sanitizeRequest({}).ok, false);
  assert.equal(sanitizeRequest('hi').ok, false);
  assert.equal(sanitizeRequest('aaaaaaaaaaaa').ok, false);
  assert.equal(sanitizeRequest('two words here ok').ok, true);
});

test('rejects over-long input', () => {
  assert.equal(sanitizeRequest('word '.repeat(1100)).ok, false);
});

test('strips control characters and normalises newlines', () => {
  assert.equal(sanitizeRequest('Build a site\u0000 for\r\nme please').request, 'Build a site for\nme please');
});