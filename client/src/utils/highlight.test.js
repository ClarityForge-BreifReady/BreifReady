import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSegments } from './highlight.js';

const TEXT = 'Build a modern website for our restaurant. We need an online menu and a reservation system.';

test('highlights phrases case/whitespace-insensitively and keeps every character', () => {
  const segs = buildSegments(TEXT, [
    { source: 'an ONLINE   menu', kind: 'confirmed' },
    { source: 'modern website', kind: 'unclear' },
  ]);
  assert.equal(segs.map((s) => s.text).join(''), TEXT);
  assert.deepEqual(segs.filter((s) => s.kind).map((s) => [s.kind, s.text]), [
    ['unclear', 'modern website'],
    ['confirmed', 'an online menu'],
  ]);
});

test('overlapping quotes keep the earliest/longest one', () => {
  const segs = buildSegments(TEXT, [
    { source: 'modern website for our restaurant', kind: 'unclear' },
    { source: 'website', kind: 'confirmed' },
  ]);
  assert.equal(segs.filter((s) => s.kind).length, 1);
});

test('unknown quotes produce plain text', () => {
  assert.deepEqual(buildSegments(TEXT, [{ source: 'loyalty program', kind: 'confirmed' }]), [{ text: TEXT }]);
});

test('ellipsis quotes highlight each part', () => {
  const segs = buildSegments(TEXT, [{ source: 'We need ... reservation system', kind: 'confirmed' }]);
  assert.equal(segs.filter((s) => s.kind).length, 2);
});