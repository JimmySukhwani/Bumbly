// Correctness checks for multiply, fractions, area and round: the math in every
// question is right, not just well-formed (topics.test.ts checks the shape).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seededRng } from '../../math/random';
import type { TopicPick, TopicQuestion } from '../types';
import { makers as area } from './area';
import { makers as fractions } from './fractions';
import { makers as multiply } from './multiply';
import { makers as round, roundTo } from './round';

const ALL = { ...multiply, ...fractions, ...area, ...round };

function many(id: string, n = 400, seed = 42): TopicQuestion[] {
  const rng = seededRng(seed);
  return Array.from({ length: n }, () => ALL[id](rng));
}

/** The right answer as a string: the typed number, or the right option's id. */
const rightId = (q: TopicQuestion) => (q.kind === 'number' ? String(q.answer) : q.options[q.answer].id);
const rightNum = (q: TopicQuestion) => Number(rightId(q));
const frac = (s: string) => s.split('/').map(Number) as [number, number];
const value = (s: string) => {
  const [n, d] = frac(s);
  return n / d;
};

test('batch C: every focus id is implemented', () => {
  const ids = ['equal-groups', 'facts-2-5-10', 'facts-3-4', 'facts-6-9', 'divide', 'times-ten', 'mult-story', 'name-fraction', 'number-line-frac', 'compare-frac', 'equivalent', 'count-squares', 'area-multiply', 'perimeter', 'missing-side', 'round-10', 'round-100', 'estimate'];
  for (const id of ids) assert.ok(ALL[id], id);
});

test('multiplication facts are right and use the named family', () => {
  const families: Record<string, number[]> = { 'facts-2-5-10': [2, 5, 10], 'facts-3-4': [3, 4], 'facts-6-9': [6, 7, 8, 9] };
  for (const [id, fam] of Object.entries(families)) {
    let missing = 0;
    for (const q of many(id)) {
      assert.equal(q.kind, 'number');
      const t = q.prompt.text;
      let m = /^(\d+) × (\d+) = \?$/.exec(t);
      if (m) {
        const [a, b] = [Number(m[1]), Number(m[2])];
        assert.equal(rightNum(q), a * b, t);
        assert.ok(fam.includes(a) || fam.includes(b), `${id}: ${t}`);
        assert.ok(a <= 10 && b <= 10);
        continue;
      }
      m = /^(\?|\d+) × (\?|\d+) = (\d+)$/.exec(t);
      assert.ok(m, `${id}: odd prompt ${t}`);
      missing++;
      const known = Number(m[1] === '?' ? m[2] : m[1]);
      assert.equal(known * rightNum(q), Number(m[3]), t);
      assert.ok(fam.includes(known), `${id}: ${t}`);
    }
    assert.ok(missing > 20, `${id}: missing-factor questions show up`);
  }
});

test('division, times ten and equal groups are right', () => {
  for (const q of many('divide')) {
    const m = /^(\d+) ÷ (\d+) = (\d+)$/.exec(q.summary);
    assert.ok(m, q.summary);
    assert.equal(Number(m[1]), Number(m[2]) * Number(m[3]));
    assert.equal(rightNum(q), Number(m[3]));
    assert.ok(Number(m[1]) <= 100 && Number(m[3]) >= 1 && Number(m[3]) <= 10);
  }
  for (const q of many('times-ten')) {
    const m = /^(\d+) × (\d+) = \?$/.exec(q.prompt.text)!;
    const [a, b] = [Number(m[1]), Number(m[2])];
    assert.equal(rightNum(q), a * b);
    assert.ok((a < 10 && b % 10 === 0 && b <= 90) || (b < 10 && a % 10 === 0 && a <= 90), q.prompt.text);
  }
  for (const q of many('equal-groups')) {
    const v = q.visual!;
    const [g, e] = v.kind === 'array' ? [v.rows, v.cols] : v.kind === 'equalgroups' ? [v.groups, v.each] : [0, 0];
    assert.ok(g > 0 && e > 0, 'picture shows groups or an array');
    if (q.kind === 'number') assert.equal(q.answer, g * e);
    else assert.equal(q.options[q.answer].text, `${g} × ${e}`);
  }
});

test('word problems: the answer matches the worked fact', () => {
  for (const q of many('mult-story')) {
    const m = /^(\d+) (×|÷) (\d+) = (\d+) /.exec(q.summary);
    assert.ok(m, q.summary);
    const [a, b, c] = [Number(m[1]), Number(m[3]), Number(m[4])];
    assert.equal(m[2] === '×' ? a * b : a / b, c, q.summary);
    assert.equal(rightNum(q), c);
    assert.ok(c <= 100 && a <= 100);
  }
});

test('fractions: named, read off the line, compared and made equal correctly', () => {
  for (const q of many('name-fraction') as TopicPick[]) {
    const right = q.options[q.answer];
    const v = right.visual ?? q.visual!;
    assert.equal(v.kind, 'parts');
    if (v.kind === 'parts') assert.equal(right.id, `${v.shaded}/${v.parts}`);
    for (const o of q.options) if (o !== right) assert.notEqual(o.id, right.id);
  }
  for (const q of many('number-line-frac') as TopicPick[]) {
    const v = q.visual!;
    assert.ok(v.kind === 'numberline' && v.denom && v.point !== undefined);
    if (v.kind !== 'numberline') continue;
    const [n, d] = frac(q.options[q.answer].id);
    assert.equal(d, v.denom);
    assert.ok(Math.abs(n / d - v.point!) < 1e-9);
    assert.ok(v.point! > 0 && v.point! < v.max);
    for (const o of q.options) if (o !== q.options[q.answer]) assert.ok(Math.abs(value(o.id) - v.point!) > 1e-9, o.id);
  }
  const signs = new Set<string>();
  for (const q of many('compare-frac') as TopicPick[]) {
    const m = /^(\d+\/\d+) ([<=>]) (\d+\/\d+)$/.exec(q.summary)!;
    assert.ok(m, q.summary);
    const [a, b] = [frac(m[1]), frac(m[3])];
    assert.ok(a[0] === b[0] || a[1] === b[1], `same top or bottom: ${q.summary}`);
    const cmp = value(m[1]) - value(m[3]);
    assert.equal(m[2], cmp < 0 ? '<' : cmp > 0 ? '>' : '=', q.summary);
    const right = q.options[q.answer].id;
    if (['<', '=', '>'].includes(right)) {
      assert.equal(right, m[2]);
      assert.deepEqual(
        q.options.map((o) => o.id),
        ['<', '=', '>'],
      );
    } else {
      assert.equal(right, m[2] === '>' ? m[1] : m[3]);
    }
    signs.add(m[2]);
  }
  assert.equal(signs.size, 3, 'all three signs show up');
  for (const q of many('equivalent')) {
    const m = /^(\d+\/\d+) = (\d+\/\d+|\d+)$/.exec(q.summary)!;
    assert.ok(m, q.summary);
    const rhs = m[2].includes('/') ? value(m[2]) : Number(m[2]);
    assert.ok(Math.abs(value(m[1]) - rhs) < 1e-9, q.summary);
    if (q.kind === 'pick') {
      const right = q.options[q.answer].id;
      for (const o of q.options) {
        const same = Math.abs(value(o.id) - value(m[1])) < 1e-9;
        assert.equal(same, o.id === right, `${q.summary}: choice ${o.id}`);
      }
    } else {
      const whole = !m[2].includes('/');
      assert.equal(q.answer, whole ? rhs : frac(m[2])[0]);
    }
  }
});

test('area: counted squares, length × width, perimeter and missing sides are right', () => {
  let shapes = 0;
  for (const q of many('count-squares')) {
    const v = q.visual!;
    assert.equal(v.kind, 'grid');
    if (v.kind !== 'grid') continue;
    const count = v.cells ? new Set(v.cells.map(String)).size : v.w * v.h;
    assert.equal(rightNum(q), count);
    for (const [c, r] of v.cells ?? []) assert.ok(c >= 0 && r >= 0 && c < v.w && r < v.h, 'cell inside the grid');
    if (q.key.startsWith('L')) shapes++;
  }
  assert.ok(shapes > 20, 'L-shapes show up');
  for (const q of many('area-multiply')) {
    const v = q.visual!;
    assert.ok(v.kind === 'rect' && v.hide === undefined);
    if (v.kind === 'rect') {
      assert.equal(rightNum(q), v.w * v.h);
      assert.ok(v.w >= 2 && v.w <= 10 && v.h >= 2 && v.h <= 10);
    }
  }
  for (const q of many('perimeter')) {
    const v = q.visual!;
    if (v.kind === 'rect') assert.equal(rightNum(q), 2 * (v.w + v.h));
    else if (v.kind === 'polygon') {
      assert.equal(rightNum(q), v.sides.reduce((a, b) => a + b, 0));
      assert.ok(v.sides.length >= 3 && v.sides.length <= 6);
      assert.ok(Math.max(...v.sides) * 2 < v.sides.reduce((a, b) => a + b, 0), 'a real polygon');
    } else assert.fail(`perimeter picture ${v.kind}`);
  }
  for (const q of many('missing-side')) {
    const v = q.visual!;
    assert.ok(v.kind === 'rect' && v.hide);
    if (v.kind !== 'rect') continue;
    const [missing, known] = v.hide === 'w' ? [v.w, v.h] : [v.h, v.w];
    assert.equal(rightNum(q), missing);
    const given = Number(/is (\d+)/.exec(q.prompt.text)![1]);
    if (q.prompt.text.includes('area')) assert.equal(known * rightNum(q), given);
    else assert.equal(2 * (known + rightNum(q)), given);
  }
});

test('rounding: nearest 10 and 100, halfway rounds up, estimates round first', () => {
  assert.equal(roundTo(45, 10), 50);
  assert.equal(roundTo(44, 10), 40);
  assert.equal(roundTo(250, 100), 300);
  assert.equal(roundTo(249, 100), 200);
  assert.equal(roundTo(951, 100), 1000);
  for (const [id, unit] of [['round-10', 10], ['round-100', 100]] as const) {
    let halves = 0;
    for (const q of many(id)) {
      const v = q.visual!;
      assert.ok(v.kind === 'numberline' && v.point !== undefined);
      if (v.kind !== 'numberline') continue;
      const n = v.point!;
      assert.ok(n % unit !== 0, 'not already rounded');
      assert.ok(v.min <= n && n <= v.max && v.max - v.min === unit);
      const expect = n % unit >= unit / 2 ? Math.ceil(n / unit) * unit : Math.floor(n / unit) * unit;
      assert.equal(rightNum(q), expect, `${n} to the nearest ${unit}`);
      if (n % unit === unit / 2) halves++;
      if (q.kind === 'pick') {
        const ns = q.options.map((o) => Number(o.id));
        assert.deepEqual(ns, [...ns].sort((a, b) => a - b), 'choices small to big');
      }
    }
    assert.ok(halves > 30, `${id}: halfway numbers show up`);
  }
  for (const q of many('estimate') as TopicPick[]) {
    const m = /^([\d,]+) ([+−]) ([\d,]+) → /.exec(q.summary)!;
    assert.ok(m, q.summary);
    const [a, b] = [Number(m[1].replace(/,/g, '')), Number(m[3].replace(/,/g, ''))];
    const unit = a >= 100 ? 100 : 10;
    const expect = m[2] === '+' ? roundTo(a, unit) + roundTo(b, unit) : roundTo(a, unit) - roundTo(b, unit);
    assert.equal(rightNum(q), expect, q.summary);
    assert.ok(expect >= 0);
    for (const o of q.options) assert.ok(Number(o.id) >= 0);
  }
});
