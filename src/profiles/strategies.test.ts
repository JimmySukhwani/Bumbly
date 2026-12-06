import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assignStrategies, startSession } from '../practice/session';
import { mathWorksheet } from '../worksheet/worksheet';
import { mathSummary } from './summary';
import { defaultData, normalizeData, normalizeMath, pickedStrategies, strategyLabel, toggleStrategy, type MathSettings } from './model';
import { reducer } from './reducer';

const base: MathSettings = { topic: 'addsub', focus: '', operation: 'add', level: 'easy', regroup: 'off', strategy: 'frame', mixOf: [], count: 20 };

test('old saved settings (one strategy, no mixOf) still load the same', () => {
  const d = normalizeData({ version: 1, activeKidId: 'a', kids: [{ id: 'a', name: 'A', grade: 'g1', math: { level: 'easy', strategy: 'line', regroup: 'off', count: 20 } }] });
  assert.equal(d.kids[0].math.strategy, 'line');
  assert.deepEqual(d.kids[0].math.mixOf, []);
  const mix = normalizeMath({ ...base, strategy: 'mix', mixOf: undefined }, 'g1');
  assert.equal(pickedStrategies(mix), 'all', 'old "Mix" means every strategy');
});

test('tapping chips: add, take away, Mixed, never none', () => {
  let m: Pick<MathSettings, 'strategy' | 'mixOf'> = { strategy: 'frame', mixOf: [] };
  m = toggleStrategy(m, 'line');
  assert.deepEqual(m, { strategy: 'mix', mixOf: ['frame', 'line'] });
  m = toggleStrategy(m, 'word');
  assert.deepEqual(pickedStrategies(m), ['frame', 'line', 'word']);
  m = toggleStrategy(m, 'frame');
  m = toggleStrategy(m, 'word');
  assert.deepEqual(m, { strategy: 'line', mixOf: [] }, 'one left: back to a single strategy');
  assert.deepEqual(toggleStrategy(m, 'line'), m, 'the last one stays');
  assert.deepEqual(toggleStrategy(m, 'mix'), { strategy: 'mix', mixOf: [] });
  assert.deepEqual(toggleStrategy({ strategy: 'mix', mixOf: [] }, 'bond'), { strategy: 'bond', mixOf: [] }, 'from Mixed, a tap picks just that one');
});

test('picked strategies that stop fitting the level are dropped', () => {
  const hard = normalizeMath({ ...base, level: 'hard', strategy: 'mix', mixOf: ['frame', 'bond', 'line', 'stack'] }, 'g2');
  assert.deepEqual(hard.mixOf, ['line', 'stack'], 'ten frames and bonds do not fit Hard');
  const one = normalizeMath({ ...base, level: 'hard', strategy: 'mix', mixOf: ['frame', 'line'] }, 'g2');
  assert.equal(one.strategy, 'line');
  assert.deepEqual(one.mixOf, []);
  const none = normalizeMath({ ...base, level: 'hard', strategy: 'mix', mixOf: ['frame', 'bond'] }, 'g2');
  assert.notEqual(none.strategy, 'mix', 'none fit: falls back to one strategy, not to all');
  const k = normalizeMath({ ...base, strategy: 'mix', mixOf: ['frame', 'stack', 'line'] }, 'k');
  assert.deepEqual(k.mixOf, ['frame', 'line'], 'no stacking in K');
  let d = defaultData();
  d = reducer(d, { type: 'updateMath', patch: { strategy: 'mix', mixOf: ['bond', 'blocks'] } });
  assert.deepEqual(d.kids[1].math.mixOf, ['bond', 'blocks']);
});

test('questions are spread evenly over the picked strategies only', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const list = assignStrategies('mix', 'easy', 20, seed, 'g1', ['frame', 'line', 'word']);
    const counts = new Map<string, number>();
    for (const s of list) counts.set(s, (counts.get(s) ?? 0) + 1);
    assert.deepEqual([...counts.keys()].sort(), ['frame', 'line', 'word']);
    const n = [...counts.values()];
    assert.ok(Math.max(...n) - Math.min(...n) <= 1, `even: ${n}`);
  }
  const s = startSession({ ...base, strategy: 'mix', mixOf: ['bond', 'blocks'], count: 10 }, 7, 'g1');
  assert.deepEqual([...new Set(s.items.map((i) => i.strategy))].sort(), ['blocks', 'bond']);
});

test('worksheet and labels show the picked strategies', () => {
  const kid = { ...defaultData().kids[1], grade: 'g2' as const, math: { ...base, level: 'medium' as const, strategy: 'mix' as const, mixOf: ['bond' as const, 'stack' as const, 'word' as const] } };
  const w = mathWorksheet(kid, 3);
  const kinds = w.items.map((i) => (i.kind === 'math' ? i.strategy : ''));
  assert.deepEqual([...new Set(kinds)].sort(), ['bond', 'stack', 'word']);
  assert.match(w.detail, /Number bonds \+ Stacking \+ Word problems/);
  assert.equal(strategyLabel({ strategy: 'mix', mixOf: [] }), 'Mixed');
  assert.match(mathSummary(kid.math).detail, /Strategies: Number bonds \+ Stacking \+ Word problems/);
  assert.match(mathSummary(base).detail, /Strategy: Ten frames/);
});
