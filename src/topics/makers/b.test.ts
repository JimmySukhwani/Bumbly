// Topic checks for shapes, measuring, graphs and patterns: the right answer really is
// right for the picture, and no wrong choice is also right.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seededRng } from '../../math/random';
import type { Maker } from '../registry';
import type { ShapeId, TopicOption, TopicPick, TopicQuestion, Visual } from '../types';
import { makers as graphs } from './graphs';
import { makers as measure, quartersText } from './measure';
import { makers as patterns } from './patterns';
import { LINES_OF_SYMMETRY, makers as shapes, SHAPE_NAME, SIDES, SYMMETRIC, type FlatId } from './shapes';

function sample(make: Maker, n = 500, seed = 11): TopicQuestion[] {
  const rng = seededRng(seed);
  return Array.from({ length: n }, () => make(rng));
}
const picks = (qs: TopicQuestion[]) => qs.filter((q): q is TopicPick => q.kind === 'pick');
const rightOf = (q: TopicPick) => q.options[q.answer];
const wrongOf = (q: TopicPick) => q.options.filter((_, i) => i !== q.answer);
const vis = <K extends Visual['kind']>(v: Visual | undefined, kind: K) => {
  assert.ok(v && v.kind === kind, `expected a ${kind} picture`);
  return v as Extract<Visual, { kind: K }>;
};
const shapeOf = (o: TopicOption): ShapeId => vis(o.visual, 'shape').shape;

// ---------- Shapes ----------

test('shapes: "Which one is a …?" has exactly that shape right, and "What shape is this?" names the picture', () => {
  for (const id of ['flat-shapes', 'flat-shapes-k', 'solid-shapes']) {
    for (const q of picks(sample(shapes[id]))) {
      const which = /^Which one is an? (.+)\?$/.exec(q.prompt.text);
      if (which) {
        assert.equal(SHAPE_NAME[shapeOf(rightOf(q))], which[1], q.key);
        for (const w of wrongOf(q)) assert.notEqual(SHAPE_NAME[shapeOf(w)], which[1], q.key);
        assert.ok(rightOf(q).text === undefined, 'the shape picture must not carry its name');
      }
      if (q.prompt.text === 'What shape is this?') assert.equal(rightOf(q).text!.toLowerCase(), SHAPE_NAME[vis(q.visual, 'shape').shape], q.key);
    }
  }
});

test('sides and corners: the count matches the shape, and only one shape has the asked number', () => {
  for (const q of picks(sample(shapes['sides-corners']))) {
    const count = /^How many (sides|corners)/.exec(q.prompt.text);
    if (count) assert.equal(Number(rightOf(q).text), SIDES[vis(q.visual, 'shape').shape as FlatId], q.key);
    const has = /^Which shape has (\d+) (sides|corners)\?$/.exec(q.prompt.text);
    if (has) {
      assert.equal(SIDES[shapeOf(rightOf(q)) as FlatId], Number(has[1]), q.key);
      for (const w of wrongOf(q)) assert.notEqual(SIDES[shapeOf(w) as FlatId], Number(has[1]), q.key);
    }
    if (q.prompt.text === 'Which shape has no corners?') {
      assert.equal(shapeOf(rightOf(q)), 'circle');
      for (const w of wrongOf(q)) assert.ok(SIDES[shapeOf(w) as FlatId] > 0);
    }
  }
});

test('equal parts: counts, names and "which shows" match the picture', () => {
  for (const id of ['halves-fourths', 'thirds']) {
    for (const q of sample(shapes[id])) {
      if (q.kind === 'number') {
        assert.equal(q.answer, vis(q.visual, 'parts').parts, q.key);
        continue;
      }
      if (q.prompt.text === 'How many equal parts?') assert.equal(Number(rightOf(q).text), vis(q.visual, 'parts').parts);
      if (q.prompt.text === 'Are these equal parts?') assert.equal(rightOf(q).text, vis(q.visual, 'parts').equal ? 'Yes' : 'No');
      const which = /^Which \w+ shows (halves|thirds|fourths)\?$/.exec(q.prompt.text);
      if (which) {
        const n = { halves: 2, thirds: 3, fourths: 4 }[which[1] as 'halves'];
        const ok = (o: TopicOption) => {
          const p = vis(o.visual, 'parts');
          return p.equal && p.parts === n;
        };
        assert.ok(ok(rightOf(q)), q.key);
        for (const w of wrongOf(q)) assert.ok(!ok(w), q.key);
      }
      if (q.prompt.text.startsWith('How much') && q.visual?.kind === 'parts') {
        const p = q.visual;
        const words = rightOf(q).text!;
        if (id === 'halves-fourths') assert.equal(words, p.parts === 2 ? 'one half' : 'one fourth');
        else assert.ok(words.startsWith(`${p.shaded} `) && words.includes(p.parts === 2 ? 'hal' : p.parts === 3 ? 'third' : 'fourth'), `${q.key}: ${words}`);
        assert.ok(!/\d\/\d/.test(words), 'words, not fraction symbols');
      }
    }
  }
});

test('symmetry: "yes" exactly when the dashed line folds evenly', () => {
  for (const q of picks(sample(shapes.symmetry))) {
    const check = (o: TopicOption | TopicQuestion) => {
      const v = vis(o.visual, 'symmetry');
      if (v.fold) assert.ok(SYMMETRIC[v.shape as FlatId][v.line], `${v.shape} ${v.line} does not fold evenly`);
      return v.fold;
    };
    if (q.visual) assert.equal(rightOf(q).text, check(q) ? 'Yes' : 'No', q.key);
    else {
      assert.ok(check(rightOf(q)), q.key);
      for (const w of wrongOf(q)) assert.ok(!check(w), q.key);
    }
  }
  for (const q of picks(sample(shapes['symmetry-3']))) {
    if (q.visual) {
      const n = LINES_OF_SYMMETRY[vis(q.visual, 'shape').shape as FlatId];
      assert.equal(rightOf(q).text, n === 'many' ? 'Too many to count' : String(n), q.key);
    } else {
      const n = /no lines/.test(q.prompt.text) ? '0' : /exactly (\d+)/.exec(q.prompt.text)![1];
      assert.equal(String(LINES_OF_SYMMETRY[shapeOf(rightOf(q)) as FlatId]), n);
      for (const w of wrongOf(q)) assert.notEqual(String(LINES_OF_SYMMETRY[shapeOf(w) as FlatId]), n);
    }
  }
});

test('polygons and quadrilaterals: names follow the number of sides; properties are right', () => {
  const POLY: Record<number, string> = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon' };
  for (const q of picks(sample(shapes.polygons))) {
    if (q.prompt.text === 'What is this shape called?') assert.equal(rightOf(q).text, POLY[SIDES[vis(q.visual, 'shape').shape as FlatId]]);
  }
  const RIGHT: Partial<Record<ShapeId, number>> = { square: 4, rectangle: 4, rhombus: 0, parallelogram: 0, trapezoid: 0 };
  const PAR: Partial<Record<ShapeId, number>> = { square: 2, rectangle: 2, rhombus: 2, parallelogram: 2, trapezoid: 1 };
  for (const q of picks(sample(shapes.quadrilaterals))) {
    if (q.prompt.text.startsWith('How many right angles')) assert.equal(Number(rightOf(q).text), RIGHT[vis(q.visual, 'shape').shape]);
    if (q.prompt.text.startsWith('How many pairs')) assert.equal(Number(rightOf(q).text), PAR[vis(q.visual, 'shape').shape]);
    if (q.prompt.text.startsWith('What is the best name')) assert.equal(rightOf(q).text, vis(q.visual, 'shape').shape);
  }
});

// ---------- Measuring ----------

test('lengths: the answer is the longest, shortest or tallest bar', () => {
  for (const id of ['longer-taller', 'compare-size']) {
    for (const q of picks(sample(measure[id]))) {
      if (q.visual?.kind !== 'lengths') continue;
      const lens = q.visual.items.map((i) => i.length);
      assert.equal(new Set(lens).size, lens.length, 'no ties');
      const big = /longer|longest|taller|tallest/.test(q.prompt.text);
      const want = q.visual.items[lens.indexOf(big ? Math.max(...lens) : Math.min(...lens))].label;
      assert.ok(rightOf(q).text!.startsWith(want), `${q.key}: ${rightOf(q).text} vs ${want}`);
    }
  }
});

test('cubes, clips and inch rulers: the answer is the length of the bar', () => {
  for (const q of sample(measure.units)) {
    if (q.kind === 'number') assert.equal(q.answer, vis(q.visual, 'units').length);
  }
  for (const q of sample(measure.inches)) {
    const r = vis(q.visual, 'ruler');
    assert.equal(r.bars[0].start ?? 0, 0);
    assert.ok(r.bars[0].length <= r.inches);
    assert.equal(q.kind === 'number' && q.answer, r.bars[0].length);
  }
  for (const q of sample(measure['how-much-longer'])) {
    const r = vis(q.visual, 'ruler');
    const [a, b] = r.bars.map((x) => x.length);
    for (const bar of r.bars) assert.ok((bar.start ?? 0) + bar.length <= r.inches);
    assert.equal(q.kind === 'number' && q.answer, Math.abs(a - b));
  }
  for (const q of picks(sample(measure['half-quarter-inch']))) {
    const r = vis(q.visual, 'ruler');
    const bar = r.bars[0];
    assert.ok((bar.start ?? 0) + bar.length <= r.inches, 'bar fits on the ruler');
    assert.ok(Number.isInteger(bar.length * r.denom) && Number.isInteger((bar.start ?? 0) * r.denom), 'bar ends on a ruler mark');
    assert.equal(rightOf(q).text, quartersText(bar.length * 4), q.key);
    assert.match(rightOf(q).text!, /^(\d+ )?(\d\/\d )?inch(es)?$/);
  }
});

test('unit choice: everyday sizes use the sensible unit', () => {
  for (const q of picks(sample(measure['unit-choice']))) {
    if (/football field|swimming pool|track/.test(q.prompt.text)) assert.match(rightOf(q).text!, /yards/);
    if (/pencil|crayon|paper clip/.test(q.prompt.text)) assert.match(rightOf(q).text!, /inches/);
    if (/door/.test(q.prompt.text)) assert.match(rightOf(q).text!, /feet/);
  }
  for (const q of picks(sample(measure['volume-mass']))) {
    if (/bike/.test(q.prompt.text)) assert.equal(rightOf(q).text, '30 pounds');
    if (/pool|bathtub/.test(q.prompt.text)) assert.match(rightOf(q).text!, /gallons/);
  }
});

// ---------- Graphs ----------

test('graphs: answers match the data in the picture', () => {
  for (const id of ['picture-graph', 'picture-graph-2', 'bar-graph', 'scaled']) {
    for (const q of sample(graphs[id])) {
      const v = q.visual;
      assert.ok(v && (v.kind === 'picgraph' || v.kind === 'bargraph'), id);
      const rows = v.kind === 'picgraph' ? v.rows : v.bars;
      const val = (label: string) => rows.find((r) => r.label === label)!.n;
      if (v.kind === 'picgraph') for (const r of v.rows) assert.equal(r.n % (v.each ?? 1), 0, 'whole pictures only');
      if (v.kind === 'bargraph') for (const r of v.bars) assert.ok(r.n > 0 && r.n <= v.max && r.n % (v.step === 10 ? 5 : v.step) === 0, `${id}: bar ${r.n}`);
      const [head, , , a, b] = q.key.split('|');
      const ask = /(how|more|fewer|total|most|fewest|all)$/.exec(head)![1];
      if (q.kind === 'pick') {
        const ns = rows.map((r) => r.n);
        const best = ask === 'most' ? Math.max(...ns) : Math.min(...ns);
        assert.equal(ns.filter((n) => n === best).length, 1, 'one clear winner');
        assert.equal(val(rightOf(q).text!), best, q.key);
        continue;
      }
      const want = ask === 'how' ? val(a) : ask === 'all' ? rows.reduce((s, r) => s + r.n, 0) : ask === 'total' ? val(a) + val(b) : val(a) - val(b);
      assert.equal(q.answer, want, q.key);
      assert.ok(q.answer >= 0);
      if (ask === 'more' || ask === 'fewer') assert.ok(q.answer > 0);
    }
  }
});

test('sort and count: the answer is the size of the asked group', () => {
  for (const id of ['sort-count', 'sort-count-k']) {
    for (const q of picks(sample(graphs[id]))) {
      const groups = vis(q.visual, 'objects').groups;
      if (id === 'sort-count') for (const g of groups) assert.ok(g.n <= 5);
      const m = /^k?count-(.+?)-/.exec(q.key);
      if (m) assert.equal(Number(rightOf(q).text), groups.find((g) => g.emoji === m[1])!.n, q.key);
      else {
        const most = q.key.startsWith('most');
        const ns = groups.map((g) => g.n);
        assert.equal(groups.find((g) => g.emoji === rightOf(q).id)!.n, most ? Math.max(...ns) : Math.min(...ns), q.key);
      }
    }
  }
});

// ---------- Patterns ----------

test('repeating patterns: the answer continues the pattern, and only one choice does', () => {
  for (const id of ['ab', 'repeat-4']) {
    for (const q of picks(sample(patterns[id]))) {
      const items = vis(q.visual, 'sequence').items;
      assert.equal(items[items.length - 1], '?');
      const shown = items.slice(0, -1);
      // The smallest repeat that explains what is shown, seen at least once in full plus more.
      const p = [1, 2, 3, 4].find((k) => shown.every((x, i) => i < k || x === shown[i - k]))!;
      assert.ok(p >= 2 && shown.length > p, q.key);
      assert.equal(rightOf(q).id, shown[shown.length - p], q.key);
      if (id === 'ab') assert.equal(p, 2);
    }
  }
});

test('number patterns: the answer keeps the same rule', () => {
  const filled = (q: TopicQuestion) => {
    const items = vis(q.visual, 'sequence').items;
    return items.map((x) => (x === '?' ? (q.kind === 'number' ? q.answer : NaN) : Number(x.replace(/,/g, ''))));
  };
  const steps = (xs: number[]) => xs.slice(1).map((x, i) => x - xs[i]);
  const fits = (rule: string, xs: number[]) => {
    const m = /^(Add|Subtract|Multiply by) (\d+)$/.exec(rule.replace(/,/g, ''))!;
    const k = Number(m[2]);
    return xs.slice(1).every((x, i) => (m[1] === 'Add' ? x === xs[i] + k : m[1] === 'Subtract' ? x === xs[i] - k : x === xs[i] * k));
  };
  for (const id of ['grow', 'add-patterns', 'mult-patterns']) {
    for (const q of sample(patterns[id])) {
      if (!q.visual) {
        // Odd or even product.
        const [a, b] = /(\d+) × (\d+)/.exec(q.prompt.text)!.slice(1).map(Number);
        assert.equal((q as TopicPick).options[(q as TopicPick).answer].text, (a * b) % 2 === 0 ? 'Even' : 'Odd');
        continue;
      }
      const xs = filled(q);
      for (const x of xs) assert.ok(x >= 0 && x <= 1000, `${id}: ${x}`);
      if (q.kind === 'number') {
        const d = steps(xs);
        const doubling = q.key.startsWith('dbl');
        assert.ok(doubling ? xs.slice(1).every((x, i) => x === 2 * xs[i]) : d.every((s) => s === d[0]), `${q.key}: ${xs}`);
      } else if (q.prompt.text === 'What is the rule?') {
        assert.ok(fits(rightOf(q).text!, xs), q.key);
        for (const w of wrongOf(q)) assert.ok(!fits(w.text!, xs), `${q.key}: ${w.text} also fits`);
      } else {
        const by = /Count (up|down) by (\d+)s/.exec(rightOf(q).text!)!;
        const step = Number(by[2]) * (by[1] === 'up' ? 1 : -1);
        assert.ok(steps(xs).every((s) => s === step), q.key);
      }
    }
  }
});

test('the place of the right choice does not give it away', () => {
  const all = { ...shapes, ...measure, ...graphs, ...patterns };
  for (const [id, make] of Object.entries(all)) {
    // Questions with the same choices (Yes/No, inches/feet/yards) but different answers
    // must not always put the answer in the same place.
    const groups = new Map<string, { rights: Set<string>; spots: Set<number>; n: number }>();
    for (const q of picks(sample(make, 600))) {
      const k = q.options.map((o) => o.id).sort().join('|');
      const g = groups.get(k) ?? { rights: new Set(), spots: new Set(), n: 0 };
      g.n++;
      g.rights.add(rightOf(q).id);
      g.spots.add(q.answer);
      groups.set(k, g);
    }
    for (const [k, g] of groups) if (g.rights.size > 1 && g.n >= 10) assert.ok(g.spots.size > 1, `${id}: choices ${k} always have the answer in place ${[...g.spots]}`);
  }
});
