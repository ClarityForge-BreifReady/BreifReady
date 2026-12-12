import test from 'node:test';
import assert from 'node:assert/strict';
import { briefToMarkdown, slugify, questionsToEmail } from './exporters.js';

const BRIEF = {
  projectTitle: 'Cafe Site',
  summary: 'A site.',
  riskLevel: 'high',
  riskReason: 'No deadline.',
  confirmed: [{ item: 'Menu | gallery', source: 'an online menu', category: 'feature', verified: true }],
  unclear: [{ item: 'Modern look', reason: 'subjective', suggestion: 'ask for references' }],
  missing: [{ item: 'Deadline', impact: 'cannot plan', priority: 'high' }],
  checklist: [
    { task: 'Build menu', status: 'confirmed', done: true },
    { task: 'Hosting', status: 'tbc', done: false },
  ],
  questions: [{ question: 'When is the deadline?', priority: 'high' }],
  vagueTerms: [{ term: 'modern', suggestion: 'define it' }],
};

test('markdown has every section, escapes pipes and keeps checklist state', () => {
  const md = briefToMarkdown(BRIEF, 'We need an online menu');
  assert.ok(md.startsWith('# Cafe Site'));
  assert.ok(md.includes('## Confirmed requirements'));
  assert.ok(md.includes('Menu \\| gallery'));
  assert.ok(md.includes('- [x] Build menu'));
  assert.ok(md.includes('- [ ] Hosting'));
  assert.ok(md.includes('(to be confirmed)'));
  assert.ok(md.includes('1. When is the deadline?'));
  assert.ok(md.includes('> We need an online menu'));
});

test('markdown handles an empty brief without throwing', () => {
  const md = briefToMarkdown({}, '');
  assert.ok(md.includes('# Project Brief'));
  assert.ok(md.includes('Nothing could be confirmed'));
});

test('slugify makes safe file names', () => {
  assert.equal(slugify('Café Site!'), 'cafe-site');
  assert.equal(slugify('!!!'), 'brief');
});

test('email text numbers the questions', () => {
  assert.ok(questionsToEmail([{ question: 'A?' }, { question: 'B?' }], 'X').includes('2. B?'));
});