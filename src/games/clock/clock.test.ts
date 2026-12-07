import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { GradeId } from '../../curriculum';
import { seededRng, type Rng } from '../../math/random';
import { PACE, fits, fromMinutes, gameRounds, nextCard, pickLane, toMinutes, type Card, type Target } from './rules';

const GRADES: GradeId[] = ['prek', 'k', 'g1', 'g2', 'g3', 'g4', 'g5'];

/** Every target in a game: 3 rounds, `n` targets each, as the screen makes them. */
function targets(g: GradeId, rng: Rng, n = 6): Target[] {
  const out: Target[] = [];
  for (const plan of gameRounds(g, rng)) {
    let prev: Target | undefined;
    for (let i = 0; i < n; i++) {
      prev = plan.next(rng, prev);
      out.push(prev);
    }
  }
  return out;
}

/** What a card shows, as minutes after 12 (from the clock's hands or the digital text). */
function shown(c: Card): number | undefined {
  if (c.clock) return toMinutes(c.clock.h, c.clock.m);
  if (c.time) {
    const [h, m] = c.time.split(':').map(Number);
    assert.ok(h >= 1 && h <= 12 && m >= 0 && m <= 59 && /^\d{1,2}:\d\d$/.test(c.time), c.time);
    return toMinutes(h, m);
  }
  return undefined;
}

test('a game is 3 rounds, the same for the same seed', () => {
  for (const g of GRADES) {
    for (let seed = 1; seed <= 30; seed++) {
      assert.equal(gameRounds(g, seededRng(seed)).length, 3);
      const a = targets(g, seededRng(seed)).map((t) => t.text + t.label);
      const b = targets(g, seededRng(seed)).map((t) => t.text + t.label);
      assert.deepEqual(a, b, `${g} seed ${seed}`);
      const r1 = seededRng(seed * 3);
      const r2 = seededRng(seed * 3);
      const t1 = targets(g, r1)[0];
      const t2 = targets(g, r2)[0];
      const run = (t: Target, r: Rng) => Array.from({ length: 12 }, (_, i) => nextCard(t, r, PACE[g].rightShare, i % 3, []).key);
      assert.deepEqual(run(t1, r1), run(t2, r2), 'cards too');
    }
  }
});

test('right cards fit the target, wrong cards really are wrong, and cards show what they mean', () => {
  for (const g of GRADES) {
    for (let seed = 1; seed <= 40; seed++) {
      const rng = seededRng(seed * 11);
      for (const t of targets(g, rng)) {
        if (t.clock) assert.equal(toMinutes(t.clock.h, t.clock.m), t.want.kind === 'time' ? t.want.minutes : -1, `${g} ${t.label}: the target clock shows the target`);
        for (let i = 0; i < 25; i++) {
          const y = t.yes(rng);
          const n = t.no(rng);
          assert.ok(y.right && fits(t, y), `${g} ${t.label}: ${y.key} should fit`);
          assert.ok(!n.right && !fits(t, n), `${g} ${t.label}: ${n.key} should not fit`);
          assert.notEqual(y.key, n.key);
          for (const c of [y, n]) {
            assert.ok(c.time || c.clock || c.caption, 'shows something');
            if (c.minutes !== undefined && (c.clock || c.time)) assert.equal(shown(c), c.minutes, `${c.key} shows its time`);
          }
          // A wrong time card never shows the right time.
          if (t.want.kind === 'time') assert.notEqual(shown(n), t.want.minutes, `${g} ${t.label}: ${n.time ?? JSON.stringify(n.clock)}`);
        }
      }
    }
  }
});

test('what each grade sees', () => {
  const all = (g: GradeId) => targets(g, seededRng(7), 8).concat(...Array.from({ length: 20 }, (_, s) => targets(g, seededRng(s + 100))));
  // Pre-K: morning and night only, pictures; K adds afternoon.
  for (const t of all('prek')) assert.ok(t.want.kind === 'part' && t.want.part !== 'afternoon');
  assert.ok(all('k').some((t) => t.want.kind === 'part' && t.want.part === 'afternoon'));
  for (const g of ['prek', 'k'] as const) {
    const rng = seededRng(3);
    for (const t of all(g)) {
      const c = t.no(rng);
      assert.ok(c.emoji && c.caption && !c.time && !c.clock, 'pictures, not clocks');
      assert.match(c.why ?? '', /^That's .+ — that's (in the morning|in the afternoon|at night)\.$/);
    }
  }
  // 1st: a digital target; clock cards to the hour and half hour.
  const rng = seededRng(5);
  for (const t of all('g1')) {
    assert.ok(!t.clock && /^Catch \d{1,2}:(00|30)$/.test(t.text), t.text);
    for (const c of [t.yes(rng), t.no(rng)]) assert.ok(c.clock && (c.clock.m === 0 || c.clock.m === 30));
  }
  // 2nd: a clock target to 5 minutes, digital cards; sometimes a.m. and p.m.
  let ampm = 0;
  for (const t of all('g2')) {
    if (t.want.kind === 'ampm') {
      ampm++;
      continue;
    }
    assert.ok(t.clock && t.clock.m % 5 === 0);
    for (const c of [t.yes(rng), t.no(rng)]) assert.ok(c.time && !c.clock && Number(c.time.split(':')[1]) % 5 === 0);
  }
  assert.ok(ampm > 0);
  // 3rd: to the minute, and elapsed time.
  const g3 = all('g3');
  assert.ok(g3.some((t) => t.clock && t.clock.m % 5 !== 0), 'to the minute');
  assert.ok(g3.some((t) => /Catch the time .* later\.$/.test(t.text)), 'elapsed time');
});

test('2nd grade wrong cards are near misses: hands swapped, or a few minutes off', () => {
  const rng = seededRng(9);
  let swapped = 0;
  let close = 0;
  let n = 0;
  for (let s = 0; s < 30; s++)
    for (const t of targets('g2', rng)) {
      if (t.want.kind !== 'time' || !t.clock) continue;
      const { h, m } = t.clock;
      for (let i = 0; i < 10; i++) {
        const c = t.no(rng);
        const d = Math.abs(c.minutes! - t.want.minutes);
        n++;
        if (d === 5 || d === 10 || d === 715 || d === 710) close++;
        if (m > 0 && c.minutes === toMinutes(m / 5, (h % 12) * 5)) swapped++;
      }
    }
  assert.ok(swapped > n * 0.05, `swapped ${swapped} of ${n}`);
  assert.ok(close > n * 0.25, `close ${close} of ${n}`);
});

test('elapsed time: the right card is the start plus the minutes', () => {
  const rng = seededRng(4);
  let seen = 0;
  for (let s = 0; s < 40; s++)
    for (const t of targets('g3', rng)) {
      const m = t.text.match(/at (\d+):(\d\d)\. Catch the time (?:(\d) hours?)? ?(?:(\d+) minutes)? later/);
      if (!m) continue;
      seen++;
      const start = toMinutes(Number(m[1]), Number(m[2]));
      const plus = Number(m[3] ?? 0) * 60 + Number(m[4] ?? 0);
      assert.equal(t.yes(rng).minutes, (start + plus) % 720, t.text);
    }
  assert.ok(seen > 20);
});

test('no two of the same card on screen; the right card comes soon and in different spots', () => {
  for (const g of GRADES) {
    const rng = seededRng(21);
    const firstRight = new Set<number>();
    const lanes = new Set<number>();
    for (const t of targets(g, rng, 10)) {
      // Fill the screen the way the game does.
      const on: Card[] = [];
      const busy: number[] = [];
      let run = 0;
      let last = -1;
      let first = -1;
      for (let i = 0; i < PACE[g].maxOnScreen; i++) {
        const c = nextCard(t, rng, PACE[g].rightShare, run, on.map((x) => x.key));
        assert.ok(!on.some((x) => x.key === c.key), `${g}: ${c.key} twice`);
        assert.equal(c.right, fits(t, c));
        run = c.right ? 0 : run + 1;
        assert.ok(run <= 2 || on.some((x) => x.right), 'never three wrong in a row (unless the right one is already falling)');
        const lane = pickLane(rng, PACE[g].lanes, busy, last);
        assert.ok(!busy.includes(lane) || busy.length >= PACE[g].lanes);
        busy.push(lane);
        last = lane;
        if (c.right) {
          if (first < 0) first = on.length;
          lanes.add(lane);
        }
        on.push(c);
      }
      firstRight.add(first);
      assert.ok(on.some((c) => c.right), `${g} ${t.label}: a right card among the first ${on.length}`);
    }
    assert.ok(firstRight.size >= 2, `${g}: the right card is not always first (${[...firstRight]})`);
    assert.equal(lanes.size, PACE[g].lanes, `${g}: right cards fall in every lane`);
  }
});

test('Pre-K is slowest and simplest', () => {
  assert.ok(PACE.prek.fallMs > PACE.k.fallMs && PACE.k.fallMs > PACE.g3.fallMs);
  assert.ok(PACE.prek.maxOnScreen <= 3 && PACE.k.maxOnScreen <= 3);
  assert.deepEqual(fromMinutes(0), [12, 0]);
  assert.deepEqual(fromMinutes(-30), [11, 30]);
});
