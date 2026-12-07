import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { GradeId } from '../../curriculum';
import { seededRng } from '../../math/random';
import { LETTER_RULES, fitsLetter } from './letters';
import { gameRules } from './rules';

const GRADES: GradeId[] = ['prek', 'k', 'g1', 'g2', 'g3', 'g4', 'g5'];
const games = (g: GradeId, n = 40) => Array.from({ length: n }, (_, i) => gameRules(g, seededRng(i + 1), LETTER_RULES));

test('Letter Bubbles: every game has 3 different rules', () => {
  for (const g of GRADES)
    for (const rules of games(g)) {
      assert.equal(rules.length, 3, g);
      assert.equal(new Set(rules.map((r) => r.id)).size, 3, g);
    }
});

test('Letter Bubbles: right bubbles fit the rule, wrong ones do not', () => {
  for (const g of GRADES) {
    const rng = seededRng(11);
    for (const rules of games(g, 60))
      for (const rule of rules)
        for (let i = 0; i < 25; i++) {
          const y = rule.yes(rng);
          const n = rule.no(rng);
          assert.ok(y.right && fitsLetter(rule, y), `${g} ${rule.id}: ${y.say} should fit`);
          assert.ok(!n.right && !fitsLetter(rule, n), `${g} ${rule.id}: ${n.say} should not fit`);
          for (const b of [y, n]) assert.ok(b.label || b.emoji, `${rule.id}: ${b.say} shows something`);
        }
  }
});

test('Pre-K and K see pictures and letters, never words to read (except K sight words)', () => {
  const rng = seededRng(5);
  for (const rules of games('prek')) {
    for (const rule of rules) {
      assert.match(rule.id, /^(upper|start)-/);
      const b = rule.yes(rng);
      if (rule.id.startsWith('start')) assert.ok(b.emoji && !b.label, 'Pre-K pictures have no words');
      else assert.match(b.label, /^[A-Z]$/);
    }
  }
  for (const rules of games('k'))
    for (const rule of rules) if (/^(start|rhyme)/.test(rule.id)) assert.equal(rule.yes(rng).label, '', 'K pictures have no words');
});

test('first sounds: "start with M" pops the monkey, not the apple', () => {
  for (const rules of games('prek', 80))
    for (const rule of rules)
      if (rule.id === 'start-m') {
        assert.ok(fitsLetter(rule, { label: '', say: 'monkey', right: true }));
        assert.ok(!fitsLetter(rule, { label: '', say: 'apple', right: false }));
        return;
      }
  assert.fail('no start-m rule in 80 games');
});
