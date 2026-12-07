// Correctness checks for Part 0 (number sentences and story problems): every answer is worked
// out again here from what the child sees, so a wrong answer can never ship.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seededRng } from '../../math/random';
import type { TopicQuestion } from '../types';
import { evaluate, makers as sentences } from './sentences';
import { makers as stories } from './stories';

const ALL = { ...sentences, ...stories };
function many(id: string, n = 500, seed = 7): TopicQuestion[] {
  const rng = seededRng(seed);
  return Array.from({ length: n }, () => ALL[id](rng));
}

/** "8 + ? = 13" with the answer put in is a true sentence. */
function checkSentence(text: string, answer: number, unknown: string, where: string) {
  const filled = text.replace(unknown, String(answer));
  const [l, r] = filled.split(' = ');
  const lv = evaluate(l);
  const rv = evaluate(r);
  assert.ok(lv !== null && rv !== null, `${where}: cannot read "${filled}"`);
  assert.equal(lv, rv, `${where}: "${filled}" is not true`);
}

test('the little expression reader works', () => {
  assert.equal(evaluate('5 × 4'), 20);
  assert.equal(evaluate('(2 × 3) × 4'), 24);
  assert.equal(evaluate('2 × (3 × 4)'), 24);
  assert.equal(evaluate('1,200 − 45'), 1155);
  assert.equal(evaluate('24 ÷ 6 + 2'), 6);
  assert.equal(evaluate('4 + 4 + 4'), 12);
  assert.equal(evaluate('alert(1)'), null);
  assert.equal(evaluate('5 ×'), null);
});

test('missing numbers: the answer makes the sentence true, in range, and the unknown moves around', () => {
  for (const [id, max] of [
    ['missing-20', 20],
    ['missing-100', 999],
    ['tens-add', 100],
  ] as const) {
    const places = new Set<number>();
    for (const q of many(id)) {
      assert.equal(q.kind, 'number');
      if (q.kind !== 'number') continue;
      checkSentence(q.prompt.text, q.answer, '?', id);
      places.add(q.prompt.text.split(' ').indexOf('?'));
      for (const n of q.prompt.text.match(/\d[\d,]*/g)!.map((x) => Number(x.replace(/,/g, '')))) assert.ok(n <= max, `${id}: ${n} too big`);
    }
    assert.ok(places.size >= 2, `${id}: the unknown is in ${places.size} places only`);
  }
});

test('a letter for the unknown: the answer makes the sentence true', () => {
  for (const q of many('letter-unknown')) {
    if (q.kind !== 'number') continue;
    const m = /^(.*)\. What is ([a-z])\?$/.exec(q.prompt.text);
    assert.ok(m, q.prompt.text);
    checkSentence(m![1], q.answer, m![2], 'letter-unknown');
  }
});

test('true or false is judged right, and both answers come up', () => {
  for (const id of ['true-false-1', 'true-false-2', 'true-false-3']) {
    const seen = new Set<string>();
    for (const q of many(id)) {
      assert.equal(q.kind, 'pick');
      if (q.kind !== 'pick') continue;
      const [l, r] = q.prompt.text.replace('True or false? ', '').split(' = ');
      const truth = evaluate(l) === evaluate(r);
      assert.ok(evaluate(l) !== null && evaluate(r) !== null, `${id}: ${q.prompt.text}`);
      assert.equal(q.options[q.answer].id, truth ? 'True' : 'False', `${id}: ${q.prompt.text}`);
      seen.add(q.options[q.answer].id);
    }
    assert.deepEqual([...seen].sort(), ['False', 'True'], id);
  }
});

test('three and four addends, related facts, fact families and break apart are right', () => {
  for (const id of ['three-addends', 'add-four']) for (const q of many(id)) if (q.kind === 'number') checkSentence(q.prompt.text, q.answer, '?', id);
  let tenPairs = 0;
  for (const q of many('three-addends')) {
    const p = q.prompt.text.split(' = ')[0].split(' + ').map(Number);
    if (p.some((x, i) => p.some((y, j) => i !== j && x + y === 10))) tenPairs++;
  }
  assert.ok(tenPairs > 300, 'most three-addend sums have a pair that makes ten');
  for (const id of ['related-facts', 'fact-families', 'distribute']) {
    for (const q of many(id)) {
      if (q.kind !== 'number') continue;
      const parts = q.prompt.text.split('. So ');
      for (const given of parts.length > 1 ? parts[0].split(' and ') : []) checkSentence(given, 0, '#', `${id} given`);
      checkSentence(parts.at(-1)!, q.answer, '?', id);
    }
  }
});

test('one-step stories: the sentence is true and holds the answer; the tape shows one "?"', () => {
  for (const [id, max] of [
    ['stories-20', 20],
    ['stories-100', 100],
    ['stories-1000', 999],
  ] as const) {
    const kinds = new Set<string>();
    for (const q of many(id)) {
      if (q.kind !== 'number') continue;
      kinds.add(q.key.split(':')[0]);
      const sentence = id === 'stories-1000' ? q.summary.split(', n = ')[0].replace('n', String(q.answer)) : q.summary;
      const [l, r] = sentence.split(' = ');
      assert.equal(evaluate(l), evaluate(r), `${id}: ${sentence}`);
      assert.ok(sentence.match(/\d+/g)!.map(Number).includes(q.answer), `${id}: answer not in ${sentence}`);
      assert.ok(q.answer >= 0 && q.answer <= max, `${id}: answer ${q.answer}`);
      const v = q.visual;
      assert.ok(v && v.kind === 'tape', id);
      if (v?.kind === 'tape') {
        const marks = [...v.rows.flatMap((row) => row.parts.map((p) => p.text)), v.total ?? ''].filter((t) => t === '?');
        assert.equal(marks.length, 1, `${id}: ${marks.length} unknowns in the tape`);
      }
    }
    assert.ok(kinds.size >= 6, `${id}: only ${kinds.size} kinds of story`);
  }
});

test('two-step stories: each step is right and the last one is the answer', () => {
  for (const q of many('two-step-2')) {
    if (q.kind !== 'number') continue;
    const steps = q.summary.split(', ');
    assert.equal(steps.length, 2);
    for (const s of steps) {
      const [l, r] = s.split(' = ');
      assert.equal(evaluate(l), Number(r), s);
    }
    assert.equal(Number(steps[1].split(' = ')[1]), q.answer);
    assert.ok(q.answer >= 0);
  }
  for (const q of many('two-step-3')) {
    if (q.kind !== 'number') continue;
    const [expr, ans] = q.summary.split(' = n, n = ');
    assert.equal(evaluate(expr), q.answer, q.summary);
    assert.equal(Number(ans), q.answer);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0);
  }
});

// ---------- the smaller gaps (gaps.ts) ----------
import { makers as gaps, numberWords } from './gaps';
const G = (id: string, n = 300, seed = 11) => {
  const rng = seededRng(seed);
  return Array.from({ length: n }, () => gaps[id](rng));
};
const rightText = (q: TopicQuestion) => (q.kind === 'pick' ? q.options[q.answer].text ?? q.options[q.answer].id : String(q.answer));

test('gaps: counting across a hundred, ordering, unit form and the four forms', () => {
  for (const q of G('count-across')) {
    if (q.visual?.kind !== 'sequence' || q.kind !== 'number') continue;
    const items = q.visual.items;
    const i = items.indexOf('?');
    const known = items.map((x, k) => [k, Number(x)] as const).filter(([, v]) => !Number.isNaN(v));
    const [[k0, v0], [k1, v1]] = known;
    const step = (v1 - v0) / (k1 - k0);
    assert.equal(Math.abs(step), 1);
    assert.equal(q.answer, v0 + (i - k0) * step);
  }
  for (const q of G('order-3')) {
    const ns = rightText(q).split(', ').map((x) => Number(x.replace(/,/g, '')));
    assert.deepEqual(ns, [...ns].sort((a, b) => a - b));
  }
  for (const q of G('unit-form')) {
    if (q.kind !== 'number') continue;
    const m = /^(\d+) hundreds? (?:(\d+) tens? )?(?:(\d+) ones?)? ?=/.exec(q.prompt.text)!;
    assert.equal(q.answer, Number(m[1]) * 100 + Number(m[2] ?? 0) * 10 + Number(m[3] ?? 0), q.prompt.text);
  }
  assert.equal(numberWords(4305), 'four thousand, three hundred five');
  assert.equal(numberWords(7016), 'seven thousand sixteen');
  assert.equal(numberWords(2990), 'two thousand, nine hundred ninety');
});

test('gaps: units, hours and start times are right', () => {
  for (const q of G('customary')) {
    if (q.kind !== 'number') continue;
    const each: Record<string, number> = { 'foot inches': 12, 'yard feet': 3, 'pint cups': 2, 'quart pints': 2, 'quart cups': 4, 'gallon quarts': 4, 'pound ounces': 16 };
    const m = /^(\d+) (\w+) = \? (\w+)$/.exec(q.prompt.text)!;
    const big = { feet: 'foot', yards: 'yard', pints: 'pint', quarts: 'quart', gallons: 'gallon', pounds: 'pound' }[m[2]] ?? m[2];
    assert.equal(q.answer, Number(m[1]) * each[`${big} ${m[3]}`], q.prompt.text);
  }
  for (const q of G('elapsed-hours')) {
    const [s, e] = [...q.prompt.text.matchAll(/(\d+):00/g)].map((x) => Number(x[1]));
    if (q.kind === 'number') assert.equal(q.answer, e - s);
  }
  for (const q of G('start-time')) {
    const m = /ended at (\d+):(\d+)\. It lasted (\d+) minutes/.exec(q.prompt.text)!;
    const at = (h: number, mm: number) => (h <= 6 ? h + 12 : h) * 60 + mm;
    const end = at(Number(m[1]), Number(m[2]));
    const [h, mm] = rightText(q).split(':').map(Number);
    assert.equal(end - at(h, mm), Number(m[3]), q.prompt.text);
  }
});

test('gaps: tally charts, line plots, area and perimeter are right', () => {
  for (const q of G('tally')) {
    if (q.visual?.kind !== 'tally' || q.kind !== 'number') continue;
    const rows = q.visual.rows;
    const t = q.prompt.text;
    if (t === 'How many in all?') assert.equal(q.answer, rows.reduce((s, r) => s + r.n, 0));
    else if (t.startsWith('How many more')) {
      const [, a, b] = /chose (\w+) than (\w+)\?/.exec(t)!;
      assert.equal(q.answer, rows.find((r) => r.label === a)!.n - rows.find((r) => r.label === b)!.n);
    } else assert.equal(q.answer, rows.find((r) => t.includes(r.label))!.n);
  }
  for (const q of G('line-plot')) {
    if (q.visual?.kind !== 'lineplot' || q.kind !== 'number') continue;
    if (q.prompt.text.startsWith('How many things')) assert.equal(q.answer, q.visual.marks.length);
  }
  for (const q of G('composite-area')) {
    if (q.visual?.kind !== 'lshape' || q.kind !== 'number') continue;
    const { w, h, cw, ch } = q.visual;
    assert.equal(q.answer, w * h - cw * ch);
    assert.ok(cw < w && ch < h);
  }
  for (const q of G('same-perimeter')) {
    if (q.kind === 'number') continue;
    const [w1, h1, w2, h2] = q.prompt.text.match(/\d+/g)!.map(Number);
    assert.equal(w1 + h1, w2 + h2, 'same perimeter');
    assert.equal(rightText(q), `Rectangle ${w1 * h1 > w2 * h2 ? 'A' : 'B'}`);
    assert.notEqual(w1 * h1, w2 * h2);
  }
});

test('gaps: fractions, fewest coins and shrinking patterns are right', () => {
  for (const q of G('fraction-set')) {
    if (q.visual?.kind !== 'objects') continue;
    const [a, b] = q.visual.groups;
    assert.equal(rightText(q), `${a.n}/${a.n + b.n}`);
  }
  for (const q of G('whole-fractions')) {
    if (q.kind !== 'number') continue;
    const t = q.prompt.text;
    let m = /^(\d+) = \?\/1$/.exec(t);
    if (m) assert.equal(q.answer, Number(m[1]));
    m = /^(\d+)\/(\d+) = \?$/.exec(t);
    if (m) assert.equal(q.answer, Number(m[1]) / Number(m[2]));
  }
  const cents: Record<string, number> = { penny: 1, nickel: 5, dime: 10, quarter: 25 };
  for (const q of G('fewest-coins')) {
    if (q.kind !== 'pick') continue;
    const target = Number(/(\d+)¢/.exec(q.prompt.text)![1]);
    const sets = q.options.map((o) => (o.visual?.kind === 'money' ? o.visual.coins : []));
    for (const s of sets) assert.equal(s.reduce((t, c) => t + cents[c], 0), target, 'every choice makes the amount');
    const fewest = Math.min(...sets.map((s) => s.length));
    assert.equal(sets[q.answer].length, fewest);
    assert.equal(sets.filter((s) => s.length === fewest).length, 1, 'only one choice has the fewest');
  }
  for (const q of G('shrink')) {
    if (q.visual?.kind !== 'sequence' || q.kind !== 'number') continue;
    const items = q.visual.items.map((x) => (x === '?' ? q.answer : Number(x)));
    const d = items[0] - items[1];
    assert.ok(d > 0);
    for (let i = 1; i < items.length; i++) assert.equal(items[i - 1] - items[i], d);
  }
});
