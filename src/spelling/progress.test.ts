import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SPELL_PATH } from './course';
import {
  currentNode,
  currentUnit,
  dueWords,
  emptySpelling,
  finishLesson,
  finishQuiz,
  isUnlocked,
  kidSpelling,
  loadSpelling,
  masteredWords,
  nextRank,
  normalizeSpelling,
  rankFor,
  saveSpelling,
} from './progress';

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date(2026, 11, 6, 15, 0).getTime();

test('buttons open in order; XP is full the first time, half after; the Bee round gives more', () => {
  let d = emptySpelling();
  assert.equal(currentNode(kidSpelling(d, 'a')), SPELL_PATH[0].id);
  assert.ok(!isUnlocked(kidSpelling(d, 'a'), SPELL_PATH[1].id));
  let r = finishLesson(d, 'a', 'first-1', NOW, []);
  assert.equal(r.xp, 10);
  d = r.data;
  assert.ok(isUnlocked(kidSpelling(d, 'a'), 'first-2'));
  r = finishLesson(d, 'a', 'first-1', NOW, []);
  assert.equal(r.xp, 5);
  assert.equal(finishLesson(emptySpelling(), 'a', 'first-bee', NOW, []).xp, 20);
  assert.equal(finishLesson(emptySpelling(), 'a', 'first-bee', NOW, [], 3).xp, 35, 'challenge words right: +5 XP each');
  assert.equal(kidSpelling(r.data, 'b').xp, 0, 'other kids are separate');
});

test('honeycomb: a word is mastered after 3 different days, not 3 times in one day', () => {
  let d = emptySpelling();
  for (let i = 0; i < 3; i++) d = finishLesson(d, 'a', 'cvc-3', NOW, [{ w: 'cat', ok: true }]).data;
  assert.deepEqual(kidSpelling(d, 'a').words.cat.days.length, 1, 'same day counts once');
  assert.deepEqual(masteredWords(kidSpelling(d, 'a')), []);
  let r = finishLesson(d, 'a', 'cvc-3', NOW + DAY, [{ w: 'cat', ok: true }]);
  assert.deepEqual(r.gained, ['cat']);
  assert.deepEqual(r.mastered, []);
  r = finishLesson(r.data, 'a', 'cvc-3', NOW + 2 * DAY, [{ w: 'cat', ok: true }, { w: 'zzz', ok: true }]);
  assert.deepEqual(r.mastered, ['cat']);
  assert.deepEqual(masteredWords(kidSpelling(r.data, 'a')), ['cat']);
  assert.equal(kidSpelling(r.data, 'a').words.zzz, undefined, 'only words on the path are kept');
  r = finishLesson(r.data, 'a', 'cvc-3', NOW + 3 * DAY, [{ w: 'cat', ok: true }]);
  assert.deepEqual(r.gained, [], 'a full cell stays full');
});

test('a missed word is due until it is spelled right on the first try', () => {
  let d = finishLesson(emptySpelling(), 'a', 'cvc-3', NOW, [{ w: 'dog', ok: false }, { w: 'sun', ok: true }]).data;
  assert.deepEqual(dueWords(kidSpelling(d, 'a')), ['dog']);
  d = finishLesson(d, 'a', 'cvc-3', NOW, [{ w: 'dog', ok: true }]).data;
  assert.deepEqual(dueWords(kidSpelling(d, 'a')), []);
  assert.equal(kidSpelling(d, 'a').words.dog.days.length, 1);
  d = finishLesson(d, 'a', 'cvc-3', NOW + DAY, [{ w: 'dog', ok: false }]).data;
  assert.equal(kidSpelling(d, 'a').words.dog.days.length, 1, 'a miss does not take honey away');
  assert.deepEqual(dueWords(kidSpelling(d, 'a')), ['dog']);
});

test('skip ahead: passing opens every button before the level; failing changes no buttons', () => {
  const fail = finishQuiz(emptySpelling(), 'a', 4, false, NOW, [{ w: 'cat', ok: true }]);
  assert.equal(fail.xp, 0);
  assert.equal(currentUnit(kidSpelling(fail.data, 'a')), 0);
  assert.equal(kidSpelling(fail.data, 'a').words.cat.days.length, 1, 'the words still count');
  const pass = finishQuiz(emptySpelling(), 'a', 4, true, NOW, []);
  const k = kidSpelling(pass.data, 'a');
  assert.equal(pass.xp, 20);
  assert.equal(currentUnit(k), 4);
  assert.equal(currentNode(k), 'magic-e-1');
  assert.ok(SPELL_PATH.filter((n) => n.unitIndex < 4).every((n) => k.done[n.id] === 1));
  assert.deepEqual(k.days.length, 1);
});

test('storage: survives a round trip and repairs junk', () => {
  const mem = new Map<string, string>();
  const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  const d = finishLesson(emptySpelling(), 'a', 'cvc-3', NOW, [{ w: 'cat', ok: true }, { w: 'dog', ok: false }]).data;
  assert.ok(saveSpelling(store, d));
  assert.deepEqual(loadSpelling(store), d);
  mem.set('bumbly:spelling:v1', 'not json');
  assert.deepEqual(loadSpelling(store), emptySpelling());
  const fixed = normalizeSpelling({ kids: { a: { done: { 'cvc-1': 2, nope: 1 }, xp: -3, days: ['2026-12-01', 'x'], words: { cat: { days: ['2026-12-01', '2026-12-01', 'bad'] }, zzz: { days: ['2026-12-01'] }, dog: { days: [], due: true }, sun: { days: [] } } }, b: 7 } });
  assert.deepEqual(fixed, { version: 1, kids: { a: { done: { 'cvc-1': 2 }, xp: 0, days: ['2026-12-01'], words: { cat: { days: ['2026-12-01'] }, dog: { days: [], due: true } } } } });
});

test('bee ranks grow with the honeycomb, and a lesson says when a new rank is reached', () => {
  assert.equal(rankFor(0).name, 'Egg');
  assert.equal(rankFor(2).name, 'Egg');
  assert.equal(rankFor(3).name, 'Larva');
  assert.equal(rankFor(100).name, 'Queen Bee');
  assert.equal(nextRank(5)?.name, 'Busy Bee');
  assert.equal(nextRank(100), null);
  const words = ['cat', 'dog', 'sun'];
  let d = emptySpelling();
  for (let day = 0; day < 2; day++) d = finishLesson(d, 'a', 'cvc-3', NOW + day * DAY, words.map((w) => ({ w, ok: true }))).data;
  const r = finishLesson(d, 'a', 'cvc-3', NOW + 2 * DAY, words.map((w) => ({ w, ok: true })));
  assert.equal(r.mastered.length, 3);
  assert.equal(r.rankUp?.name, 'Larva');
  assert.equal(finishLesson(r.data, 'a', 'cvc-3', NOW + 3 * DAY, [{ w: 'cat', ok: true }]).rankUp, null);
});
