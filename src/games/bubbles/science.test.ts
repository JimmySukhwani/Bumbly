import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { GradeId } from '../../curriculum';
import { seededRng } from '../../math/random';
import { gameInfo, gamesFor } from '../games';
import { gameRules } from './rules';
import { MAX_NAME, SCIENCE_RULES, SCIENCE_SETS, fitsScience, ruleBins } from './science';

const GRADES: GradeId[] = ['prek', 'k', 'g1', 'g2', 'g3', 'g4', 'g5'];
const games = (g: GradeId, n = 40) => Array.from({ length: n }, (_, i) => gameRules(g, seededRng(i + 1), SCIENCE_RULES));

test('Science Bubbles: every set has at least one bin that can be a rule', () => {
  for (const set of SCIENCE_SETS) assert.ok(ruleBins(set).length > 0, set);
});

test('Science Bubbles: every game has 3 different rules, from different sets', () => {
  for (const g of GRADES)
    for (const rules of games(g)) {
      assert.equal(rules.length, 3, g);
      assert.equal(new Set(rules.map((r) => r.id.split('-')[0])).size, 3, `${g}: ${rules.map((r) => r.id)}`);
    }
});

test('Science Bubbles: right bubbles fit the rule, wrong ones do not, and every name fits in a bubble', () => {
  for (const g of GRADES) {
    const rng = seededRng(7);
    for (const rules of games(g, 60))
      for (const rule of rules)
        for (let i = 0; i < 25; i++) {
          const y = rule.yes(rng);
          const n = rule.no(rng);
          assert.ok(y.right && fitsScience(rule, y), `${g} ${rule.id}: ${y.say} should fit`);
          assert.ok(!n.right && !fitsScience(rule, n), `${g} ${rule.id}: ${n.say} should not fit`);
          for (const b of [y, n]) {
            assert.ok(b.emoji && b.label, `${rule.id}: ${b.say} has a picture and a name`);
            assert.ok(b.label.length <= MAX_NAME, `${rule.id}: "${b.label}" is too long for a bubble`);
          }
        }
  }
});

test('Science Bubbles: "Pop the living things" pops the dog, not the rock', () => {
  for (const rules of games('prek', 80))
    for (const rule of rules)
      if (rule.id === 'living-0') {
        assert.ok(fitsScience(rule, { label: 'dog', say: 'dog', right: true }));
        assert.ok(!fitsScience(rule, { label: 'rock', say: 'rock', right: false }));
        return;
      }
  assert.fail('no living-0 rule in 80 games');
});

test('Science has its own game on the picker, recorded under Science', () => {
  const list = gamesFor('science');
  assert.deepEqual(
    list.map((x) => x.id),
    ['scibubbles'],
  );
  assert.equal(gameInfo('scibubbles').subject, 'science');
});
