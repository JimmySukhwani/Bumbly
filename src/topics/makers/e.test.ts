// Correctness checks for grades 4–5 (upper.ts): every answer is worked out again from what the
// child sees.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seededRng } from '../../math/random';
import type { TopicQuestion } from '../types';
import { evaluate } from './sentences';
import { makers } from './upper';

const many = (id: string, n = 400, seed = 21): TopicQuestion[] => {
  const rng = seededRng(seed);
  return Array.from({ length: n }, () => makers[id](rng));
};
const right = (q: TopicQuestion) => (q.kind === 'pick' ? q.options[q.answer].text! : String(q.answer));
const num = (s: string) => Number(s.replace(/,/g, ''));
/** "1 3/4" -> 1.75, "3/4" -> 0.75, "0.45" -> 0.45, "2" -> 2 */
function value(s: string): number {
  const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s.trim());
  if (m) return Number(m[1] ?? 0) + Number(m[2]) / Number(m[3]);
  return num(s);
}
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;

test('place value, comparing and rounding to the hundred thousands', () => {
  for (const q of many('pv-100k')) {
    if (q.kind !== 'number') continue;
    const m = /^In ([\d,]+), what is the value of the (\d) in the (.+) place\?$/.exec(q.prompt.text);
    if (m) {
      const places = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
      const p = places.indexOf(m[3]);
      const n = num(m[1]);
      assert.equal(Math.floor(n / 10 ** p) % 10, Number(m[2]), q.prompt.text);
      assert.equal(q.answer, Number(m[2]) * 10 ** p);
    } else if (q.visual?.kind === 'pvchart') assert.equal(q.answer, Number(q.visual.counts.join('')));
    else assert.equal(q.answer, 10);
  }
  for (const q of many('compare-100k')) {
    const [a, b] = q.prompt.text.split(' ? ').map(num);
    assert.equal(right(q), a > b ? '>' : a < b ? '<' : '=');
  }
  for (const q of many('round-big')) {
    const [, n, to] = /^Round ([\d,]+) to the nearest ([\d,]+)\.$/.exec(q.prompt.text)!;
    assert.equal(q.kind === 'number' && q.answer, Math.round(num(n) / num(to)) * num(to));
  }
  for (const q of many('powers-10')) {
    const t = q.prompt.text.replace(/ = \?$/, '').replace('10¹', '10').replace('10²', '100').replace('10³', '1000');
    assert.ok(close(value(right(q)), evaluate(t)!), q.prompt.text);
  }
});

test('multiplying with the area model and dividing with remainders', () => {
  for (const id of ['mult-4x1', 'mult-2x2', 'mult-3x2']) {
    for (const q of many(id)) {
      if (q.kind !== 'number' || q.visual?.kind !== 'areamodel') continue;
      const v = q.visual;
      const m = /: what goes in the \? part/.test(q.prompt.text);
      if (m) {
        const j = v.cells.findIndex((row) => row.includes('?'));
        const i = v.cells[j].indexOf('?');
        assert.equal(q.answer, v.rows[j] * v.cols[i]);
      } else {
        const [a, b] = q.prompt.text.replace(' = ?', '').split(' × ').map(num);
        assert.equal(q.answer, a * b);
        assert.equal(v.cols.reduce((x, y) => x + y, 0), a);
        assert.equal(v.rows.reduce((x, y) => x + y, 0), b);
      }
    }
  }
  for (const q of many('divide-rem')) {
    if (q.kind !== 'number') continue;
    const [, n, d, qq, r] = /([\d,]+) ÷ (\d+) = ([\d,]+) R (\d+)/.exec(q.summary) ?? [];
    if (n) assert.equal(num(qq) * Number(d) + Number(r), num(n));
    if (n) assert.ok(Number(r) < Number(d));
    if (q.prompt.text.includes('vans')) {
      const [, kids, bus] = /^(\d+) kids.*holds (\d+) kids/.exec(q.prompt.text)!;
      assert.equal(q.answer, Math.ceil(Number(kids) / Number(bus)));
    }
  }
  for (const q of many('divide-2digit')) {
    const [n, d] = q.prompt.text.replace(' = ?', '').split(' ÷ ').map(num);
    assert.equal(q.kind === 'number' && q.answer * d, n);
  }
});

test('factors, multiples and primes', () => {
  for (const q of many('factor-pairs')) {
    const n = Number(/(\d+)/.exec(q.prompt.text)![1]);
    if (q.kind === 'pick') {
      assert.equal(n % Number(right(q)), 0);
      for (const [i, o] of q.options.entries()) if (i !== q.answer) assert.notEqual(n % Number(o.text), 0, `${o.text} is a factor of ${n}`);
    } else assert.equal(q.answer, Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0).length);
  }
  for (const q of many('multiples')) {
    const m = Number(/of (\d+)\?$/.exec(q.prompt.text)![1]);
    if (q.kind !== 'pick') continue;
    q.options.forEach((o, i) => assert.equal(Number(o.text) % m === 0, i === q.answer, `${o.text} and ${m}`));
  }
  for (const q of many('prime-composite')) {
    const n = Number(/Is (\d+)/.exec(q.prompt.text)![1]);
    const prime = n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);
    assert.equal(right(q), prime ? 'prime' : 'composite');
  }
});

test('fractions: equivalent, compare, add and subtract, times a whole, division', () => {
  for (const q of many('equiv-4')) {
    const [, n, d, D] = /^(\d+)\/(\d+) = \?\/(\d+)$/.exec(q.prompt.text)!.map(Number);
    assert.equal(q.kind === 'number' && q.answer * d, n * D);
  }
  for (const q of many('compare-frac-4')) {
    const [a, b] = q.prompt.text.split(' ? ').map(value);
    assert.equal(right(q), a > b ? '>' : a < b ? '<' : '=');
  }
  for (const id of ['add-like', 'add-unlike', 'frac-times-whole']) {
    for (const q of many(id)) {
      const m = /^(.+) ([+−×]) (.+) = \?$/.exec(q.prompt.text)!;
      const [a, b] = [value(m[1]), value(m[3])];
      const want = m[2] === '+' ? a + b : m[2] === '−' ? a - b : a * b;
      assert.ok(close(value(right(q)), want), `${id}: ${q.prompt.text} -> ${right(q)}`);
      if (q.kind === 'pick') q.options.forEach((o, i) => i !== q.answer && assert.ok(!close(value(o.text!), want), `${id}: wrong ${o.text} equals the answer`));
    }
  }
  for (const q of many('frac-division')) {
    let m = /^(\d+) pizzas are shared equally by (\d+) friends/.exec(q.prompt.text);
    if (m) {
      const want = Number(m[1]) / Number(m[2]);
      assert.ok(close(value(right(q)), want));
      if (q.kind === 'pick') q.options.forEach((o, i) => i !== q.answer && assert.ok(!close(value(o.text!), want), `wrong ${o.text}`));
      continue;
    }
    m = /^(\d+)\/(\d+) ÷ (\d+) = \?$/.exec(q.prompt.text) ?? /^(\d+) ÷ (\d+)\/(\d+) = \?$/.exec(q.prompt.text);
    const t = q.prompt.text.replace(' = ?', '');
    const [l, r] = t.split(' ÷ ');
    assert.ok(close(value(right(q)), value(l) / value(r)), q.prompt.text);
  }
});

test('decimals, expressions, coordinates, conversions, angles and volume', () => {
  for (const q of many('tenths-hundredths')) {
    const t = q.prompt.text;
    let m = /^Write (\d+)\/100 as a decimal\.$/.exec(t);
    if (m) assert.ok(close(value(right(q)), Number(m[1]) / 100));
    m = /^(\d+)\/10 = \?\/100$/.exec(t);
    if (m) assert.equal(Number(right(q)), Number(m[1]) * 10);
    if (t.includes(' ? ')) {
      const [a, b] = t.split(' ? ').map(Number);
      assert.equal(right(q), a > b ? '>' : '<');
    }
  }
  for (const q of many('thousandths')) {
    const m = /^Round ([\d.]+) to the nearest (.+)\.$/.exec(q.prompt.text);
    if (m) {
      const f = m[2] === 'whole number' ? 1 : m[2] === 'tenth' ? 10 : 100;
      assert.ok(close(value(right(q)), Math.round(Number(m[1]) * f) / f), q.prompt.text);
    }
    if (q.prompt.text.includes(' ? ')) {
      const [a, b] = q.prompt.text.split(' ? ').map(Number);
      assert.equal(right(q), a > b ? '>' : '<');
    }
  }
  for (const q of many('add-decimals')) {
    const m = /^([\d.]+) ([+−]) ([\d.]+) = \?$/.exec(q.prompt.text)!;
    const want = m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3]);
    assert.ok(close(Number(right(q)), Math.round(want * 100) / 100), q.prompt.text);
  }
  for (const q of many('evaluate-expr')) assert.equal(q.kind === 'number' && q.answer, evaluate(q.prompt.text.replace(' = ?', '')));
  for (const q of many('in-out')) {
    const m = /^In: ([\d, ]+) → Out: ([\d, ]+)\. What comes out for (\d+)\?$/.exec(q.prompt.text)!;
    const ins = m[1].split(', ').map(Number);
    const outs = m[2].split(', ').map(Number);
    const rules = [(x: number) => x + (outs[0] - ins[0]), (x: number) => (x * outs[0]) / ins[0]];
    const rule = rules.find((r) => ins.every((x, i) => r(x) === outs[i]))!;
    assert.ok(rule, q.prompt.text);
    assert.equal(q.kind === 'number' && q.answer, rule(Number(m[3])));
  }
  for (const q of many('coordinates')) {
    if (q.visual?.kind !== 'coords') continue;
    const label = /point (\w)\?$/.exec(q.prompt.text)![1];
    const p = q.visual.points.find((x) => x.label === label)!;
    assert.equal(right(q), `(${p.x}, ${p.y})`);
  }
  for (const id of ['convert-metric', 'convert-5']) {
    const f: Record<string, number> = { 'km m': 1000, 'm cm': 100, 'kg g': 1000, 'L mL': 1000, 'feet inches': 12, 'yards feet': 3, 'pounds ounces': 16, 'gallons quarts': 4, 'hours minutes': 60 };
    for (const q of many(id)) {
      const m = /^(\d+) (\w+)(?: (\d+) \w+)? = \? (\w+)$/.exec(q.prompt.text)!;
      assert.equal(q.kind === 'number' && q.answer, Number(m[1]) * f[`${m[2]} ${m[4]}`] + Number(m[3] ?? 0), q.prompt.text);
    }
  }
  for (const q of many('angle-types')) {
    const deg = q.visual?.kind === 'angle' ? q.visual.deg : 0;
    assert.equal(right(q), deg === 90 ? 'right' : deg < 90 ? 'acute' : 'obtuse');
  }
  for (const q of many('measure-angle')) {
    if (q.kind !== 'number') continue;
    if (q.visual?.kind === 'angle') assert.equal(q.answer, q.visual.deg);
    else {
      const [a, b] = q.prompt.text.match(/\d+/g)!.map(Number);
      assert.equal(q.answer, a + b);
    }
  }
  for (const q of many('volume-cubes')) if (q.visual?.kind === 'prism' && q.kind === 'number') assert.equal(q.answer, q.visual.l * q.visual.w * q.visual.h);
  for (const q of many('volume-formula')) {
    const ns = q.prompt.text.match(/\d+/g)!.map(Number);
    assert.equal(q.kind === 'number' && q.answer, ns.reduce((a, b) => a * b, 1));
  }
});
