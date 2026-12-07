import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defaultData, normalizeKid } from '../profiles/model';
import { reducer } from '../profiles/reducer';
import { COURSES, READY } from './courses';
import { dayKey, emptyProgress, finishNode, kidProgress, normalizeProgress, totals, type PathInfo } from './progress';

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date(2026, 11, 7, 15, 0).getTime();
const A: PathInfo = { key: 'test:a', ids: ['a1', 'a2'], xpFor: () => 10 };
const B: PathInfo = { key: 'test:b', ids: ['b1'], xpFor: () => 20 };

test('each course keeps its own lessons; XP and the streak add the courses together', () => {
  const a = finishNode(emptyProgress(), A, 'kid', 'a1', NOW - DAY).data;
  const b = finishNode(emptyProgress(), B, 'kid', 'b1', NOW).data;
  assert.deepEqual(Object.keys(kidProgress(a, 'kid').done), ['a1']);
  assert.deepEqual(Object.keys(kidProgress(b, 'kid').done), ['b1']);
  assert.deepEqual(totals([a, b], 'kid', NOW), { xp: 30, streak: 2 }, 'yesterday in one course + today in another = 2 days');
  assert.deepEqual(totals([a, b], 'other', NOW), { xp: 0, streak: 0 });
  assert.deepEqual(kidProgress(a, 'kid').days, [dayKey(NOW - DAY)]);
});

test('a course only keeps buttons that are on its own path', () => {
  const fixed = normalizeProgress({ kids: { kid: { done: { a1: 2, b1: 1 }, xp: 7, days: [] } } }, A);
  assert.deepEqual(fixed.kids.kid.done, { a1: 2 });
});

test('four courses, with separate storage keys; Python is ready', () => {
  assert.deepEqual(COURSES.map((c) => c.id), ['python', 'html', 'sql', 'design']);
  assert.ok(READY.some((c) => c.id === 'python'));
  const keys = READY.map((c) => c.path.key);
  assert.equal(new Set(keys).size, keys.length);
  assert.equal(READY.find((c) => c.id === 'python')!.path.key, 'bumbly:python:v1', 'Python progress stays where it was');
});

test('a kid saved on the Python tab opens on Coding with Python picked', () => {
  const old = { id: 'a', name: 'Ava', grade: 'g2', color: 'blue', subject: 'python' };
  const k = normalizeKid(old, 0)!;
  assert.equal(k.subject, 'coding');
  assert.equal(k.coding.course, 'python');
  assert.equal(normalizeKid({ ...old, subject: 'math' }, 0)!.coding.course, '', 'other kids start at the course cards');
  assert.equal(normalizeKid({ ...old, subject: 'coding', coding: { course: 'nope' } }, 0)!.coding.course, '');
});

test('picking a course and going back to the cards', () => {
  let d = defaultData();
  d = reducer(d, { type: 'setSubject', subject: 'coding' });
  d = reducer(d, { type: 'setCourse', course: 'python' });
  assert.equal(d.kids[1].coding.course, 'python');
  assert.equal(d.kids[0].coding.course, '', 'the other kid is not changed');
  d = reducer(d, { type: 'setCourse', course: '' });
  assert.equal(d.kids[1].coding.course, '');
});
