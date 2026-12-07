import { test } from 'node:test';
import assert from 'node:assert/strict';
import { curriculum } from '../curriculum';
import { seededRng } from '../math/random';
import { makeKid } from '../profiles/model';
import { checkStroke, followed, TOLERANCE } from './check';
import { GLYPHS, layoutText, sampleStroke, type Pt } from './glyphs';
import { currentTrace, FILL_AFTER, HELP_AFTER, itemDone, needsHelp, retryTrace, startTrace, traceReducer, traceResult } from './session';
import { isTraceFocus, makeTraceSet, missingGlyphs, nameWord, TRACE_FOCUSES, tracePool, traceSetupOf } from './set';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const TOLS = [TOLERANCE.prek, TOLERANCE.k];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const strokesOf = (ch: string) => GLYPHS[ch].strokes.map((ops) => sampleStroke(ops));

/** A hand-drawn copy: the guide with a little wobble, and points spaced like a real swipe. */
function wobbly(guide: Pt[], amount: number, seed: number): Pt[] {
  const rng = seededRng(seed);
  return guide.filter((_, i) => i % 3 === 0 || i === guide.length - 1).map(([x, y]) => [x + (rng() - 0.5) * 2 * amount, y + (rng() - 0.5) * 2 * amount] as Pt);
}

test('every letter and number has strokes that stay on the writing lines', () => {
  for (const ch of CHARS) {
    const g = GLYPHS[ch];
    assert.ok(g, `no strokes for ${ch}`);
    assert.ok(g.strokes.length >= 1 && g.strokes.length <= 4, `${ch}: ${g.strokes.length} strokes`);
    for (const pts of strokesOf(ch)) {
      for (const [x, y] of pts) {
        assert.ok(x >= -2 && x <= g.w + 2, `${ch}: x ${x.toFixed(1)} outside 0–${g.w}`);
        assert.ok(y >= -2 && y <= 142, `${ch}: y ${y.toFixed(1)} off the lines`);
      }
      for (let i = 1; i < pts.length; i++) assert.ok(dist(pts[i - 1], pts[i]) < 3, `${ch}: a gap in a stroke`);
    }
  }
});

test('capitals and numbers sit between the top and base lines; small letters start at the middle line or above', () => {
  const ys = (ch: string) => strokesOf(ch).flat().map((p) => p[1]);
  for (const ch of 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789') {
    assert.ok(Math.min(...ys(ch)) < 3, `${ch} reaches the top line`);
    assert.ok(Math.max(...ys(ch)) > 97 && Math.max(...ys(ch)) < 103, `${ch} sits on the base line`);
  }
  for (const ch of 'acemnorsuvwxz') assert.ok(Math.min(...ys(ch)) > 47, `${ch} is a short letter`);
  for (const ch of 'bdfhklt') assert.ok(Math.min(...ys(ch)) < 15, `${ch} is a tall letter`);
  for (const ch of 'gjpqy') assert.ok(Math.max(...ys(ch)) > 120, `${ch} has a tail`);
});

test('tracing right on the dots passes every stroke, in Pre-K and K', () => {
  for (const ch of CHARS) for (const tol of TOLS) for (const g of strokesOf(ch)) assert.deepEqual(checkStroke(g, g, tol), { ok: true }, `${ch} tol ${tol}`);
});

test('a wobbly trace still passes', () => {
  let seed = 1;
  for (const ch of CHARS) {
    for (const g of strokesOf(ch)) {
      assert.deepEqual(checkStroke(g, wobbly(g, TOLERANCE.prek * 0.6, seed++), TOLERANCE.prek), { ok: true }, `${ch} Pre-K`);
      assert.deepEqual(checkStroke(g, wobbly(g, TOLERANCE.k * 0.6, seed++), TOLERANCE.k), { ok: true }, `${ch} K`);
    }
  }
});

test('starting at the wrong end fails', () => {
  for (const ch of CHARS) {
    for (const g of strokesOf(ch)) {
      if (g.length < 2 || dist(g[0], g[g.length - 1]) < TOLERANCE.prek * 2) continue; // loops end where they start
      const v = checkStroke(g, [...g].reverse(), TOLERANCE.prek);
      assert.deepEqual(v, { ok: false, why: 'start' }, `${ch} backwards`);
    }
  }
});

test('going round a loop the wrong way fails', () => {
  for (const ch of 'Oo0') {
    const g = strokesOf(ch)[0];
    const backwards = [g[0], ...[...g].reverse()];
    assert.equal(checkStroke(g, backwards, TOLERANCE.prek).ok, false, ch);
    assert.equal(followed(g, backwards, TOLERANCE.prek) < 0.5, true, ch);
  }
});

test('stopping halfway is "keep going"; wandering off is "stay on the dots"', () => {
  const [stem] = strokesOf('L');
  const half = stem.slice(0, Math.floor(stem.length / 2));
  assert.deepEqual(checkStroke(stem, half, TOLERANCE.prek), { ok: false, why: 'short' });
  const off = stem.map(([x, y], i) => [x + (i > stem.length / 3 ? 45 : 0), y] as Pt);
  assert.deepEqual(checkStroke(stem, off, TOLERANCE.prek), { ok: false, why: 'off' });
  const swipe: Pt[] = [stem[0], stem[stem.length - 1]]; // two points: start and end, very fast
  assert.equal(checkStroke(stem, swipe, TOLERANCE.prek).ok, false, 'a straight jump across an L is not the L');
});

test('a straight line drawn quickly with few points still passes', () => {
  const g = strokesOf('l')[0];
  assert.deepEqual(checkStroke(g, [g[0], g[Math.floor(g.length / 2)], g[g.length - 1]], TOLERANCE.k), { ok: true });
});

test('the wrong stroke of a letter fails', () => {
  const [stem, bar] = strokesOf('T').reverse(); // T is across, then down
  assert.equal(checkStroke(bar, stem, TOLERANCE.prek).ok, false);
  const [a1, a2] = strokesOf('A');
  assert.equal(checkStroke(a1, a2, TOLERANCE.k).ok, false);
});

test('dots are a tap near the dot', () => {
  const dot = strokesOf('i')[1];
  assert.equal(dot.length, 1);
  assert.deepEqual(checkStroke(dot, [[dot[0][0] + 5, dot[0][1] - 4]], TOLERANCE.k), { ok: true });
  assert.deepEqual(checkStroke(dot, [[dot[0][0], dot[0][1] + 60]], TOLERANCE.k), { ok: false, why: 'start' });
  assert.deepEqual(checkStroke(dot, [], TOLERANCE.k), { ok: false, why: 'start' });
});

test('words lay out letter after letter, strokes in order', () => {
  const l = layoutText('cat');
  assert.deepEqual(l.strokes.map((s) => [s.char, s.num]), [[0, 1], [1, 1], [1, 2], [2, 1], [2, 2]]);
  const xs = (c: number) => l.strokes.filter((s) => s.char === c).flatMap((s) => s.pts.map((p) => p[0]));
  assert.ok(Math.max(...xs(0)) < Math.min(...xs(1)) && Math.max(...xs(1)) < Math.min(...xs(2)), 'letters do not overlap');
  assert.ok(l.w > Math.max(...xs(2)));
  assert.throws(() => layoutText('c@t'));
});

test('every focus makes a set with no repeats and only traceable characters', () => {
  for (const focus of TRACE_FOCUSES) {
    for (const count of [10, 20, 40]) {
      const set = makeTraceSet({ focus, count, seed: count, kidName: 'Georgia' });
      assert.equal(set.length, count, `${focus} ${count}`);
      const pool = tracePool(focus, 'Georgia').length;
      const firstRound = set.slice(0, Math.min(count, pool)).map((t) => t.key);
      assert.equal(new Set(firstRound).size, firstRound.length, `${focus}: repeats before the pool runs out`);
      for (const t of set) assert.deepEqual(missingGlyphs(t), [], t.key);
    }
  }
  assert.equal(tracePool('trace-numbers').length, 11);
  assert.equal(tracePool('trace-letters').length, 52);
});

test('letters: capitals first; words: the name first; paper never repeats', () => {
  const set = makeTraceSet({ focus: 'trace-letters', count: 10, seed: 3 });
  assert.ok(set.slice(0, 5).every((t) => /[A-Z]/.test(t.text)) && set.slice(5).every((t) => /[a-z]/.test(t.text)));
  assert.equal(makeTraceSet({ focus: 'trace-words', count: 10, seed: 3, kidName: 'georgia' })[0].text, 'Georgia');
  assert.equal(makeTraceSet({ focus: 'trace-numbers', count: 20, seed: 3, repeats: false }).length, 11);
  assert.equal(nameWord('Kid 1'), null);
  assert.equal(nameWord('Mary Ann'), null);
  assert.equal(nameWord('ZOE'), 'Zoe');
  assert.ok(!tracePool('trace-words', 'Kid 2').some((t) => t.key === 'word-name'));
});

test('a set: right strokes earn a star per item; misses bring help, then the bee fills a stroke', () => {
  let s = startTrace({ focus: 'trace-numbers', count: 2, seed: 9 });
  const tol = TOLERANCE.prek;
  const traceAll = () => {
    for (const st of currentTrace(s).layout.strokes) s = traceReducer(s, { type: 'stroke', pts: st.pts, tol });
  };
  traceAll();
  assert.ok(itemDone(currentTrace(s)));
  assert.equal(s.stars, 1);
  assert.deepEqual(s.last, { kind: 'ok' });
  assert.equal(traceReducer(s, { type: 'stroke', pts: [[0, 0]], tol }), s, 'a done item takes no more strokes');
  s = traceReducer(s, { type: 'next' });
  assert.equal(s.index, 1);

  const far: Pt[] = [[500, 500], [520, 520]];
  for (let i = 1; i <= FILL_AFTER; i++) {
    s = traceReducer(s, { type: 'stroke', pts: far, tol });
    assert.equal(needsHelp(currentTrace(s)) || itemDone(currentTrace(s)), i >= HELP_AFTER, `help after ${HELP_AFTER} misses (${i})`);
  }
  assert.equal(currentTrace(s).done, 1, 'the bee filled the stroke in');
  assert.equal(currentTrace(s).filled, 1);
  assert.deepEqual(s.last, { kind: 'filled' });
  while (!itemDone(currentTrace(s))) s = traceReducer(s, { type: 'stroke', pts: currentTrace(s).layout.strokes[currentTrace(s).done].pts, tol });
  s = traceReducer(s, { type: 'next' });
  assert.ok(s.finished);
  const r = traceResult(s);
  assert.equal(r.total, 2);
  assert.equal(r.firstTry, 1);
  assert.equal(r.stars, 2);
  const again = retryTrace(s, 1)!;
  assert.equal(again.items.length, 1);
  assert.equal(again.items[0].misses, 0);
});

test('Next waits until the item is traced', () => {
  const s = startTrace({ focus: 'trace-letters', count: 3, seed: 1 });
  assert.equal(traceReducer(s, { type: 'next' }), s);
});

test('the curriculum offers tracing in Pre-K and K only, and settings find it', () => {
  const letters = curriculum.english.skills.find((x) => x.id === 'letters')!;
  for (const g of ['prek', 'k'] as const) {
    const ids = letters.focus[g]!.map((f) => f.id);
    assert.ok(ids.includes('trace-letters') && ids.includes('trace-words'), g);
    const count = curriculum.math.topics.find((t) => t.id === 'count')!;
    assert.ok(count.focus![g]!.some((f) => f.id === 'trace-numbers'), g);
  }
  for (const skill of curriculum.english.skills) {
    for (const [g, list] of Object.entries(skill.focus)) if (g !== 'prek' && g !== 'k') assert.ok(!(list ?? []).some((f) => isTraceFocus(f.id)), `${g} ${skill.id}`);
  }
  for (const t of curriculum.math.topics) {
    for (const [g, list] of Object.entries(t.focus ?? {})) if (g !== 'prek' && g !== 'k') assert.ok(!(list ?? []).some((f) => isTraceFocus(f.id)), `${g} ${t.id}`);
  }

  const kid = makeKid('Georgia', 'prek', 'orange');
  assert.equal(traceSetupOf(kid), null);
  assert.deepEqual(traceSetupOf({ ...kid, subject: 'english', english: { ...kid.english, skill: 'letters', focus: 'trace-words', count: 20 } }), {
    focus: 'trace-words',
    count: 20,
    grade: kid.english.grade,
  });
  assert.deepEqual(traceSetupOf({ ...kid, subject: 'math', math: { ...kid.math, topic: 'count', focus: 'trace-numbers', count: 10 } }), {
    focus: 'trace-numbers',
    count: 10,
    grade: 'prek',
  });
});
