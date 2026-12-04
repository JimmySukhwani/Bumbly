import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { LevelId, OperationId, RegroupId } from '../curriculum';
import { columnInfo, digitsOf } from './columns';
import { formatNumber, generateSet, makeQuestion, rangeFor, type MathQuestion } from './generator';
import { seededRng } from './random';

const LEVELS: LevelId[] = ['easy', 'medium', 'hard', 'impossible'];
const OPS: OperationId[] = ['add', 'sub', 'mix'];
const REGROUPS: RegroupId[] = ['off', 'on', 'mix'];
const COUNTS = [10, 20, 30, 40];
const SEEDS = [1, 2, 3, 42, 1234, 99999, 0xdeadbeef];

const digitCount = (n: number) => String(n).length;

function everyCombo(fn: (o: { level: LevelId; operation: OperationId; regroup: RegroupId; count: number; seed: number }, set: MathQuestion[]) => void) {
  for (const level of LEVELS)
    for (const operation of OPS)
      for (const regroup of REGROUPS)
        for (const count of COUNTS)
          for (const seed of SEEDS) {
            const o = { level, operation, regroup, count, seed };
            fn(o, generateSet(o));
          }
}

// ---------- Column checks (how a child works the problem) ----------

test('columnInfo finds making a ten', () => {
  assert.deepEqual(columnInfo(47, 38, '+').regroupPlaces, [0]);
  assert.deepEqual(columnInfo(368, 257, '+').regroupPlaces, [0, 1]);
  assert.deepEqual(columnInfo(42, 35, '+').regroupPlaces, []);
  assert.deepEqual(columnInfo(7, 5, '+').regroupPlaces, [0]);
  assert.deepEqual(columnInfo(5, 5, '+').regroupPlaces, [0]); // 5 + 5 makes a ten
});

test('columnInfo finds breaking a ten, and breaking across a zero', () => {
  assert.deepEqual(columnInfo(52, 17, '-'), { regroupPlaces: [0], acrossZero: false });
  assert.deepEqual(columnInfo(58, 17, '-'), { regroupPlaces: [], acrossZero: false });
  assert.deepEqual(columnInfo(503, 186, '-'), { regroupPlaces: [0, 1], acrossZero: true });
  assert.deepEqual(columnInfo(4507, 2689, '-'), { regroupPlaces: [0, 1, 2], acrossZero: true });
  assert.equal(columnInfo(13, 5, '-').acrossZero, false); // borrows from 1 ten, not a zero
  assert.equal(columnInfo(1000, 1, '-').acrossZero, true);
  assert.equal(columnInfo(605, 102, '-').acrossZero, false); // 0 is there but no ten is broken across it
});

test('digitsOf lists ones first', () => {
  assert.deepEqual(digitsOf(503), [3, 0, 5]);
  assert.deepEqual(digitsOf(0), [0]);
});

// ---------- Every setting combination ----------

test('every set has the asked-for count, right answers and no negatives', () => {
  everyCombo((o, set) => {
    assert.equal(set.length, o.count);
    for (const q of set) {
      assert.equal(q.answer, q.op === '+' ? q.a + q.b : q.a - q.b);
      assert.ok(q.answer >= 0, `${q.key} is negative`);
      assert.ok(Number.isInteger(q.a) && Number.isInteger(q.b));
    }
  });
});

test('no question repeats in a set', () => {
  everyCombo((o, set) => {
    const keys = set.map((q) => q.key);
    assert.equal(new Set(keys).size, keys.length, `repeat in ${JSON.stringify(o)}`);
  });
});

test('"On" means every question makes or breaks a ten, "Off" means none, "Mixed" about half', () => {
  everyCombo((o, set) => {
    const n = set.filter((q) => q.regroup).length;
    if (o.regroup === 'on') assert.equal(n, o.count, JSON.stringify(o));
    if (o.regroup === 'off') assert.equal(n, 0, JSON.stringify(o));
    if (o.regroup === 'mix') assert.equal(n, Math.ceil(o.count / 2), JSON.stringify(o));
  });
});

test('operation setting is followed; Mixed is half and half', () => {
  everyCombo((o, set) => {
    const plus = set.filter((q) => q.op === '+').length;
    if (o.operation === 'add') assert.equal(plus, o.count);
    if (o.operation === 'sub') assert.equal(plus, 0);
    if (o.operation === 'mix') assert.equal(plus, Math.ceil(o.count / 2));
  });
});

test('numbers have the right number of digits for each level', () => {
  everyCombo((o, set) => {
    for (const q of set) {
      if (o.level === 'easy') {
        assert.equal(digitCount(q.b), 1, q.key);
        assert.ok(q.op === '+' ? q.a <= 9 && q.answer <= 18 : q.a <= 18, q.key);
        if (!q.regroup) assert.ok(Math.max(q.a, q.answer) <= 9, `${q.key}: Off stays within 9`);
      } else {
        const want = { medium: 2, hard: 3, impossible: 4 }[o.level as 'medium' | 'hard' | 'impossible'];
        assert.equal(digitCount(q.a), want, q.key);
        assert.equal(digitCount(q.b), want, q.key);
        assert.ok(q.answer <= { medium: 99, hard: 999, impossible: 9999 }[o.level as 'medium' | 'hard' | 'impossible'], q.key);
        if (q.op === '-') assert.ok(q.answer > 0, `${q.key}: answer is not zero above Easy`);
      }
    }
  });
});

test('Hard and Impossible subtraction always includes breaking across a zero', () => {
  for (const level of ['hard', 'impossible'] as LevelId[])
    for (const operation of ['sub', 'mix'] as OperationId[])
      for (const regroup of ['on', 'mix'] as RegroupId[])
        for (const count of COUNTS)
          for (const seed of SEEDS) {
            const set = generateSet({ level, operation, regroup, count, seed });
            const n = set.filter((q) => q.acrossZero).length;
            assert.ok(n >= 1, `none across zero: ${level} ${operation} ${regroup} ${count} ${seed}`);
          }
});

test('acrossZero is only set where it is true', () => {
  everyCombo((_o, set) => {
    for (const q of set) assert.equal(q.acrossZero, columnInfo(q.a, q.b, q.op).acrossZero, q.key);
  });
});

// ---------- Seeds ----------

test('the same seed gives the same set; a different seed gives a different set', () => {
  const o = { level: 'medium' as const, operation: 'mix' as const, regroup: 'mix' as const, count: 20 };
  assert.deepEqual(generateSet({ ...o, seed: 7 }), generateSet({ ...o, seed: 7 }));
  assert.notDeepEqual(generateSet({ ...o, seed: 7 }), generateSet({ ...o, seed: 8 }));
});

test('seeded random numbers repeat for a seed and stay between 0 and 1', () => {
  const a = seededRng(5);
  const b = seededRng(5);
  for (let i = 0; i < 1000; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
});

test('Starter stays within 5 and never makes a ten, even when asked to', () => {
  for (const operation of OPS)
    for (const regroup of REGROUPS)
      for (const count of COUNTS)
        for (const seed of SEEDS) {
          const set = generateSet({ level: 'starter', operation, regroup, count, seed });
          assert.equal(set.length, count);
          for (const q of set) {
            assert.ok(q.a <= 5 && q.b <= 5 && q.answer <= 5 && q.answer >= 0, q.key);
            assert.equal(q.regroup, false, q.key);
          }
          // Only 15 additions fit within 5, so a 10-question set has no repeats.
          if (count === 10) assert.equal(new Set(set.map((q) => q.key)).size, 10, `${operation} ${seed}`);
        }
});

test('Easy sets use a good spread of numbers, not the same few', () => {
  const set = generateSet({ level: 'easy', operation: 'add', regroup: 'on', count: 40, seed: 3 });
  assert.ok(new Set(set.map((q) => q.a)).size >= 7);
});

// ---------- Small helpers ----------

test('makeQuestion and formatNumber', () => {
  assert.deepEqual(makeQuestion(47, 38, '+'), { key: '47+38', a: 47, b: 38, op: '+', answer: 85, regroup: true, acrossZero: false });
  assert.equal(formatNumber(4786), '4,786');
  assert.equal(formatNumber(85), '85');
});

test('ranges match the setup screen labels', () => {
  assert.equal(rangeFor('starter', '+', false).max, 5); // "within 5"
  assert.equal(rangeFor('easy', '+', true).max, 18); // "within 20"
  assert.equal(rangeFor('medium', '+', true).max, 99); // "within 100"
  assert.equal(rangeFor('hard', '-', true).max, 999); // "within 1,000"
  assert.equal(rangeFor('impossible', '+', false).max, 9999); // "to 10,000"
});
