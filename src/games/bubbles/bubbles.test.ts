import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { GradeId } from '../../curriculum';
import { seededRng } from '../../math/random';
import { PACE, fits, gameRules, nextBubble } from './rules';

const GRADES: GradeId[] = ['prek', 'k', 'g1', 'g2', 'g3', 'g4', 'g5'];

test('every game has 3 different rules', () => {
  for (const g of GRADES) {
    for (let seed = 1; seed <= 40; seed++) {
      const rules = gameRules(g, seededRng(seed));
      assert.equal(rules.length, 3, `${g} seed ${seed}`);
      assert.equal(new Set(rules.map((r) => r.id)).size, 3, `${g} seed ${seed}`);
    }
  }
});

test('right bubbles fit the rule and wrong ones do not', () => {
  for (const g of GRADES) {
    for (let seed = 1; seed <= 60; seed++) {
      const rng = seededRng(seed * 7);
      for (const rule of gameRules(g, rng)) {
        for (let i = 0; i < 30; i++) {
          const y = rule.yes(rng);
          const n = rule.no(rng);
          assert.ok(y.right && fits(rule, y), `${g} ${rule.id}: ${y.label || y.dots} should fit`);
          assert.ok(!n.right && !fits(rule, n), `${g} ${rule.id}: ${n.label || n.dots} should not fit`);
          for (const b of [y, n]) {
            assert.ok(b.label !== '' || (b.dots ?? 0) > 0, 'shows something');
            assert.ok(!/-\d|NaN/.test(b.label), `${rule.id}: no negatives: ${b.label}`);
          }
        }
      }
    }
  }
});

test('numbers fit the grade', () => {
  const biggest = (g: GradeId) => {
    let max = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const rng = seededRng(seed);
      for (const rule of gameRules(g, rng))
        for (let i = 0; i < 20; i++)
          for (const b of [rule.yes(rng), rule.no(rng)]) max = Math.max(max, b.dots ?? 0, ...(b.label.match(/\d+/g) ?? ['0']).map(Number));
    }
    return max;
  };
  assert.ok(biggest('prek') <= 5, 'Pre-K stays within 5');
  assert.ok(biggest('k') <= 10, 'K stays within 10');
  assert.ok(biggest('g1') <= 99);
});

test('Pre-K: no plus or minus, only numbers and dots', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const rng = seededRng(seed);
    for (const rule of gameRules('prek', rng)) assert.ok(/^(find|dots)-/.test(rule.id));
  }
});

test('never three wrong bubbles in a row; Pre-K is slowest', () => {
  const rng = seededRng(3);
  const rule = gameRules('g2', rng)[0];
  let run = 0;
  for (let i = 0; i < 500; i++) {
    const b = nextBubble(rule, rng, PACE.g2.rightShare, run);
    run = b.right ? 0 : run + 1;
    assert.ok(run <= 2);
  }
  assert.ok(PACE.prek.riseMs > PACE.g3.riseMs);
});

test('grades 4 and 5: factors, primes and decimals rules are right', async () => {
  const { gameRules, fits, nextBubble } = await import('./rules');
  const { seededRng } = await import('../../math/random');
  for (const grade of ['g4', 'g5'] as const) {
    const rng = seededRng(5);
    for (let g = 0; g < 40; g++)
      for (const rule of gameRules(grade, rng))
        for (let i = 0; i < 30; i++) {
          const b = nextBubble(rule, rng, 0.5, 0);
          assert.equal(fits(rule, b), b.right, `${rule.id}: ${b.label}`);
        }
  }
});
