import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addNote,
  emptyFeedback,
  feedbackReport,
  loadFeedback,
  normalizeFeedback,
  rate,
  ratingsByTopic,
  removeNote,
  saveFeedback,
  GROWN_UP,
} from './feedback';

const T = new Date(2026, 11, 4, 12, 0, 0).getTime();

const note = { from: 'kid-1', fromName: 'Ava', kind: 'idea' as const, text: '  More animal stories!  ', spoken: true, context: 'English · Reading · Main idea' };
const rating = (id: string, face: 'loved' | 'ok' | 'easy' | 'hard', topic = 'add:medium', label = 'Addition · Medium') => ({
  id,
  kidId: 'kid-2',
  kidName: 'Mia',
  subject: 'math' as const,
  topic,
  label,
  face,
});

test('notes are trimmed, empty ones are not saved, and can be removed', () => {
  let f = addNote(emptyFeedback(), note, T);
  assert.equal(f.notes.length, 1);
  assert.equal(f.notes[0].text, 'More animal stories!');
  assert.equal(addNote(f, { ...note, text: '   ' }, T), f, 'blank note is ignored');
  f = addNote(f, { ...note, from: GROWN_UP, fromName: 'Grown-up', kind: 'problem', text: 'Sound is quiet on iPad' }, T + 1);
  assert.equal(f.notes.length, 2);
  assert.equal(removeNote(f, f.notes[0].id).notes.length, 1);
});

test('rating the same set again replaces the first rating', () => {
  let f = rate(emptyFeedback(), rating('set-1', 'ok'), T);
  f = rate(f, rating('set-1', 'loved'), T + 1);
  f = rate(f, rating('set-2', 'hard'), T + 2);
  assert.deepEqual(f.ratings.map((r) => r.face), ['loved', 'hard']);
  assert.equal(rate(f, { ...rating('x', 'ok'), face: 'meh' as never }, T), f, 'unknown face is ignored');
});

test('ratings group by topic, most rated first', () => {
  let f = emptyFeedback();
  f = rate(f, rating('a', 'hard', 'sub:hard', 'Subtraction · Hard'), T);
  f = rate(f, rating('b', 'loved'), T + 1);
  f = rate(f, rating('c', 'easy'), T + 2);
  const t = ratingsByTopic(f.ratings);
  assert.deepEqual(t.map((x) => [x.label, x.total]), [['Addition · Medium', 2], ['Subtraction · Hard', 1]]);
  assert.equal(t[0].counts.loved, 1);
  assert.equal(t[0].counts.easy, 1);
});

test('report reads well for pasting into a chat', () => {
  let f = addNote(emptyFeedback(), note, T);
  f = rate(f, rating('a', 'loved'), T);
  f = rate(f, rating('b', 'hard'), T);
  const text = feedbackReport(f, T);
  assert.match(text, /## Notes \(1\)/);
  assert.match(text, /Ava · Dec 4, 2026 · Idea · spoken · while on English · Reading · Main idea/);
  assert.match(text, /More animal stories!/);
  assert.match(text, /Math · Addition · Medium: Loved it 1, Too hard 1/);
  assert.match(text, /- Mia: Loved it 1, Too hard 1/);
  assert.match(feedbackReport(emptyFeedback(), T), /None yet/);
});

test('feedback survives bad storage and drops broken entries', () => {
  const mem = new Map<string, string>();
  const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  assert.deepEqual(loadFeedback(store), emptyFeedback());
  mem.set('bumbly:feedback:v1', '{oops');
  assert.deepEqual(loadFeedback(store), emptyFeedback());
  const f = rate(addNote(emptyFeedback(), note, T), rating('a', 'ok'), T);
  assert.ok(saveFeedback(store, f));
  assert.deepEqual(loadFeedback(store), f);
  const messy = normalizeFeedback({ notes: [null, { id: 'x' }, ...f.notes], ratings: 'nope' });
  assert.equal(messy.notes.length, 1);
  assert.equal(messy.ratings.length, 0);
});
