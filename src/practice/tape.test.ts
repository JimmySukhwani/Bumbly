import assert from 'node:assert/strict';
import test from 'node:test';
import { generateSet, formatNumber } from '../math/generator';
import { strategiesFor } from './session';
import { tapeFor } from './tape';

test('tape diagram: one "?" and the known numbers match the question', () => {
  for (const level of ['easy', 'medium', 'hard', 'impossible', 'super'] as const) {
    for (let seed = 1; seed <= 30; seed++) {
      for (const q of generateSet({ operation: 'mix', level, regroup: 'mix', count: 10, seed })) {
        const t = tapeFor(q);
        const texts = [...t.rows[0].parts.map((p) => p.text), t.total];
        assert.equal(texts.filter((x) => x === '?').length, 1, q.key);
        if (q.op === '+') assert.deepEqual(texts, [formatNumber(q.a), formatNumber(q.b), '?']);
        else assert.deepEqual(texts, [formatNumber(q.b), '?', formatNumber(q.a)]);
        // No part is drawn so thin that its number cannot fit.
        const sum = t.rows[0].parts.reduce((a, p) => a + p.n, 0);
        for (const p of t.rows[0].parts) assert.ok(p.n / sum >= 0.24, `${q.key} part too thin`);
      }
    }
  }
});

test('tape diagram is offered from Easy, and to grades 1–5 only', () => {
  assert.ok(!strategiesFor('starter').includes('tape'));
  for (const g of ['g1', 'g2', 'g3', 'g4', 'g5'] as const) assert.ok(strategiesFor('hard', g).includes('tape'), g);
  for (const g of ['prek', 'k'] as const) assert.ok(!strategiesFor('easy', g).includes('tape'), g);
});
