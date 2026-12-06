import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PATH } from './course';
import { currentNode, dayKey, emptyPython, finishLesson, isUnlocked, kidPython, loadPython, normalizePython, savePython, streak } from './progress';

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date(2026, 11, 6, 15, 0).getTime();

test('buttons open in order; the current one is the first not done', () => {
  let d = emptyPython();
  const k0 = kidPython(d, 'a');
  assert.equal(currentNode(k0), PATH[0].id);
  assert.ok(isUnlocked(k0, PATH[0].id));
  assert.ok(!isUnlocked(k0, PATH[1].id));
  d = finishLesson(d, 'a', PATH[0].id, NOW).data;
  const k1 = kidPython(d, 'a');
  assert.ok(isUnlocked(k1, PATH[1].id));
  assert.ok(!isUnlocked(k1, PATH[2].id));
  assert.equal(currentNode(k1), PATH[1].id);
  assert.equal(kidPython(d, 'b').xp, 0, 'other kids are separate');
});

test('XP: full the first time, half when practicing again; reviews give more', () => {
  let d = emptyPython();
  let r = finishLesson(d, 'a', 'bee-1', NOW);
  assert.equal(r.xp, 10);
  d = r.data;
  r = finishLesson(d, 'a', 'bee-1', NOW);
  assert.equal(r.xp, 5);
  assert.equal(kidPython(r.data, 'a').xp, 15);
  assert.equal(kidPython(r.data, 'a').done['bee-1'], 2);
  assert.equal(finishLesson(emptyPython(), 'a', 'bee-review', NOW).xp, 20);
  assert.deepEqual(kidPython(r.data, 'a').days, [dayKey(NOW)], 'today counted once');
});

test('streak: days in a row, still alive until today ends', () => {
  const k = (offsets: number[]) => offsets.map((o) => dayKey(NOW - o * DAY));
  assert.equal(streak([], NOW), 0);
  assert.equal(streak(k([0]), NOW), 1);
  assert.equal(streak(k([0, 1, 2]), NOW), 3);
  assert.equal(streak(k([1, 2]), NOW), 2, 'not played yet today');
  assert.equal(streak(k([0, 2, 3]), NOW), 1, 'a missed day breaks it');
  assert.equal(streak(k([2, 3]), NOW), 0);
});

test('storage: survives a round trip and repairs junk', () => {
  const mem = new Map<string, string>();
  const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  const d = finishLesson(emptyPython(), 'a', 'bee-1', NOW).data;
  assert.ok(savePython(store, d));
  assert.deepEqual(loadPython(store), d);
  mem.set('bumbly:python:v1', '{bad json');
  assert.deepEqual(loadPython(store), emptyPython());
  const fixed = normalizePython({ kids: { a: { done: { 'bee-1': 1, nope: 3, 'print-1': -1 }, xp: -5, days: ['2026-12-01', 'x', '2026-12-01'] }, b: null } });
  assert.deepEqual(fixed, { version: 1, kids: { a: { done: { 'bee-1': 1 }, xp: 0, days: ['2026-12-01'] } } });
});
