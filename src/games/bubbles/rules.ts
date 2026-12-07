// Bubble Pop: bubbles float up, the child pops the ones that fit the rule.
// Each rule makes right and wrong bubbles for one grade; a game plays 3 rules.

import type { GradeId } from '../../curriculum';
import { randInt, shuffle, type Rng } from '../../math/random';

export interface Bubble {
  /** What the bubble shows: "7", "3 + 7", "4 × 6" (empty when it shows dots) */
  label: string;
  /** Dots instead of a number (Pre-K counting) */
  dots?: number;
  /** A picture (Letter Bubbles: "Pop pictures that start with M") */
  emoji?: string;
  /** Read when popped, for the youngest */
  say: string;
  right: boolean;
}

export interface Rule {
  id: string;
  /** On screen: "Pop the number 4" */
  text: string;
  /** For the voice, when it differs */
  say?: string;
  /** A bubble that fits the rule */
  yes: (rng: Rng) => Bubble;
  /** A bubble that does not */
  no: (rng: Rng) => Bubble;
}

export type RuleMaker = (rng: Rng) => Rule;

const num = (n: number, right: boolean): Bubble => ({ label: String(n), say: String(n), right });
const dots = (n: number, right: boolean): Bubble => ({ label: '', dots: n, say: n === 1 ? '1 dot' : `${n} dots`, right });
const expr = (a: number, op: '+' | '−' | '×', b: number, right: boolean): Bubble => ({
  label: `${a} ${op} ${b}`,
  say: `${a} ${op === '+' ? 'plus' : op === '−' ? 'minus' : 'times'} ${b}`,
  right,
});

/** A number in [min, max] that is not `not` (or fails `ok`). */
function other(rng: Rng, min: number, max: number, ok: (n: number) => boolean): number {
  for (let i = 0; i < 200; i++) {
    const n = randInt(rng, min, max);
    if (ok(n)) return n;
  }
  throw new Error('no number fits');
}

// ---------- rules ----------

const findNumber =
  (max: number): RuleMaker =>
  (rng) => {
    const t = randInt(rng, 1, max);
    return {
      id: `find-${t}`,
      text: `Pop the number ${t}`,
      yes: () => num(t, true),
      no: (r) => num(other(r, max <= 5 ? 1 : 0, max, (n) => n !== t), false),
    };
  };

const countDots =
  (max: number): RuleMaker =>
  (rng) => {
    const t = randInt(rng, 1, max);
    return {
      id: `dots-${t}`,
      text: `Pop the bubbles with ${t} ${t === 1 ? 'dot' : 'dots'}`,
      yes: () => dots(t, true),
      no: (r) => dots(other(r, 1, max, (n) => n !== t), false),
    };
  };

/** "Pop the ones that make 10": a + b = target. */
const makes =
  (min: number, max: number, step = 1): RuleMaker =>
  (rng) => {
    const t = randInt(rng, min / step, max / step) * step;
    return {
      id: `make-${t}`,
      text: `Pop the ones that make ${t}`,
      yes: (r) => {
        const a = randInt(r, 0, t / step) * step;
        return expr(a, '+', t - a, true);
      },
      no: (r) => {
        const a = randInt(r, 0, t / step) * step;
        const off = step * (r() < 0.5 ? -1 : 1) * randInt(r, 1, 2);
        const b = Math.max(0, t - a + off);
        return a + b === t ? expr(a, '+', b + step, false) : expr(a, '+', b, false);
      },
    };
  };

/** "Pop the ones that equal 6": a mix of + and − facts. */
const equals =
  (min: number, max: number, within: number): RuleMaker =>
  (rng) => {
    const t = randInt(rng, min, max);
    const fact = (r: Rng, v: number, right: boolean) => {
      if (r() < 0.5 && v >= 1) {
        const a = randInt(r, 0, v);
        return expr(a, '+', v - a, right);
      }
      const a = randInt(r, v, Math.max(v, within));
      return expr(a, '−', a - v, right);
    };
    return {
      id: `equal-${t}`,
      text: `Pop the ones that equal ${t}`,
      yes: (r) => fact(r, t, true),
      no: (r) => fact(r, other(r, Math.max(0, t - 3), t + 3, (n) => n !== t), false),
    };
  };

const bigger =
  (than: number, max: number): RuleMaker =>
  () => ({
    id: `bigger-${than}`,
    text: `Pop numbers bigger than ${than}`,
    yes: (r) => num(randInt(r, than + 1, max), true),
    no: (r) => num(randInt(r, 0, than), false),
  });

const even =
  (min: number, max: number): RuleMaker =>
  (rng) => {
    const odd = rng() < 0.35;
    const want = odd ? 1 : 0;
    return {
      id: odd ? 'odd' : 'even',
      text: `Pop the ${odd ? 'odd' : 'even'} numbers`,
      yes: (r) => num(other(r, min, max, (n) => n % 2 === want), true),
      no: (r) => num(other(r, min, max, (n) => n % 2 !== want), false),
    };
  };

/** "Pop numbers with 4 tens" (or hundreds). */
const placeDigit =
  (place: 'tens' | 'hundreds'): RuleMaker =>
  (rng) => {
    const d = randInt(rng, 1, 9);
    const unit = place === 'tens' ? 10 : 100;
    const digit = (n: number) => Math.floor(n / unit) % 10;
    const [min, max] = place === 'tens' ? [10, 99] : [100, 999];
    return {
      id: `${place}-${d}`,
      text: `Pop numbers with ${d} ${place}`,
      yes: (r) => num(other(r, min, max, (n) => digit(n) === d), true),
      no: (r) => num(other(r, min, max, (n) => digit(n) !== d), false),
    };
  };

/** "Pop numbers you say counting by 5s". */
const skipCount =
  (steps: number[], max: number): RuleMaker =>
  (rng) => {
    const s = steps[randInt(rng, 0, steps.length - 1)];
    return {
      id: `skip-${s}`,
      text: `Pop numbers you say counting by ${s}s`,
      yes: (r) => num(randInt(r, 1, max / s) * s, true),
      no: (r) => num(other(r, 1, max, (n) => n % s !== 0), false),
    };
  };

/** "Pop the ones that equal 24": times facts. */
const timesEquals: RuleMaker = (rng) => timesOf(rng, [12, 16, 18, 20, 24, 30, 36]);
const timesBig: RuleMaker = (rng) => timesOf(rng, [24, 36, 48, 54, 56, 63, 72]);
function timesOf(rng: Rng, products: number[]): Rule {
  const t = products[randInt(rng, 0, products.length - 1)];
  const pairs: [number, number][] = [];
  for (let a = 2; a <= 10; a++) if (t % a === 0 && t / a <= 10) pairs.push([a, t / a]);
  return {
    id: `times-${t}`,
    text: `Pop the ones that equal ${t}`,
    yes: (r) => {
      const [a, b] = pairs[randInt(r, 0, pairs.length - 1)];
      return expr(a, '×', b, true);
    },
    no: (r) => {
      for (;;) {
        const a = randInt(r, 2, 9);
        const b = randInt(r, 2, 9);
        if (a * b !== t) return expr(a, '×', b, false);
      }
    },
  };
}

/** "Pop the factors of 24" (4.PAR.3). */
const factorsOf: RuleMaker = (rng) => {
  const t = [12, 18, 20, 24, 30, 36, 48][randInt(rng, 0, 6)];
  const fs: number[] = [];
  for (let d = 1; d <= t; d++) if (t % d === 0) fs.push(d);
  return {
    id: `factor-${t}`,
    text: `Pop the factors of ${t}`,
    say: `Pop numbers that divide ${t} with nothing left over`,
    yes: (r) => num(fs[randInt(r, 0, fs.length - 1)], true),
    no: (r) => num(other(r, 2, t, (n) => t % n !== 0), false),
  };
};

const isPrime = (n: number) => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every((d) => n % d !== 0);

/** "Pop the prime numbers" (4.PAR.3). */
const primes: RuleMaker = () => ({
  id: 'prime-0',
  text: 'Pop the prime numbers',
  say: 'Pop the prime numbers: numbers with exactly two factors, 1 and itself',
  yes: (r) => num(other(r, 2, 50, isPrime), true),
  no: (r) => num(other(r, 4, 50, (n) => !isPrime(n)), false),
});

/** "Pop numbers that round to 600" (nearest hundred). */
const roundsTo100: RuleMaker = (rng) => {
  const t = randInt(rng, 2, 9) * 100;
  return {
    id: `round100-${t}`,
    text: `Pop numbers that round to ${t}`,
    say: `Pop numbers that round to ${t}, to the nearest hundred`,
    yes: (r) => num(randInt(r, t - 50, t + 49), true),
    no: (r) => num(other(r, Math.max(1, t - 250), t + 250, (n) => Math.round(n / 100) * 100 !== t), false),
  };
};

/** "Pop decimals greater than 0.5" (4.NR.5, 5.NR.4). */
const decimalsOver: RuleMaker = (rng) => {
  const t = randInt(rng, 3, 7);
  const dec = (r: Rng, lo: number, hi: number) => {
    const n = randInt(r, lo, hi);
    return n % 10 === 0 ? (n / 100).toFixed(1) : (n / 100).toFixed(2);
  };
  return {
    id: `dec-${t}`,
    text: `Pop decimals greater than 0.${t}`,
    say: `Pop decimals greater than ${t} tenths`,
    yes: (r) => {
      const s = dec(r, t * 10 + 1, 99);
      return { label: s, say: s, right: true };
    },
    no: (r) => {
      const s = dec(r, 1, t * 10);
      return { label: s, say: s, right: false };
    },
  };
};

/** "Pop numbers that round to 50" (nearest ten). */
const roundsTo: RuleMaker = (rng) => {
  const t = randInt(rng, 2, 9) * 10;
  return {
    id: `round-${t}`,
    text: `Pop numbers that round to ${t}`,
    say: `Pop numbers that round to ${t}, to the nearest ten`,
    yes: (r) => num(randInt(r, t - 5, t + 4), true),
    no: (r) => num(other(r, t - 25, t + 25, (n) => Math.round(n / 10) * 10 !== t && n >= 0), false),
  };
};

const RULES: Record<GradeId, RuleMaker[]> = {
  prek: [findNumber(5), countDots(5), findNumber(5), countDots(5)],
  k: [findNumber(10), countDots(6), makes(4, 5), bigger(5, 10)],
  g1: [makes(10, 10), equals(5, 12, 18), placeDigit('tens'), bigger(50, 99)],
  g2: [even(10, 99), makes(20, 100, 10), skipCount([5, 10], 100), placeDigit('hundreds'), equals(8, 18, 20)],
  g3: [timesEquals, skipCount([3, 4, 6], 60), roundsTo, even(100, 999), makes(100, 100, 5)],
  g4: [timesBig, factorsOf, primes, skipCount([6, 7, 8, 9], 90), roundsTo100],
  g5: [decimalsOver, timesBig, factorsOf, primes, roundsTo100],
};

/** Three different rules for one game (math rules unless another set is given, such as Letter Bubbles). */
export function gameRules(grade: GradeId, rng: Rng, set: Record<GradeId, RuleMaker[]> = RULES): Rule[] {
  const out: Rule[] = [];
  const kindOf = (r: Rule) => r.id.split('-')[0];
  // Different kinds of rule first; then, for Pre-K's short list, new numbers.
  for (let pass = 0; pass < 2 && out.length < 3; pass++) {
    for (let tries = 0; tries < 40 && out.length < 3; tries++) {
      const rule = shuffle(rng, set[grade])[0](rng);
      if (out.some((r) => r.id === rule.id)) continue;
      if (pass === 0 && out.some((r) => kindOf(r) === kindOf(rule))) continue;
      out.push(rule);
    }
  }
  return out;
}

/** How fast and how many, by grade: Pre-K bubbles drift slowly and there are fewer. */
export const PACE: Record<GradeId, { riseMs: number; everyMs: number; maxOnScreen: number; rightShare: number; goal: number }> = {
  prek: { riseMs: 11000, everyMs: 1500, maxOnScreen: 5, rightShare: 0.45, goal: 6 },
  k: { riseMs: 10000, everyMs: 1300, maxOnScreen: 6, rightShare: 0.4, goal: 7 },
  g1: { riseMs: 9000, everyMs: 1100, maxOnScreen: 7, rightShare: 0.38, goal: 8 },
  g2: { riseMs: 8500, everyMs: 1000, maxOnScreen: 7, rightShare: 0.38, goal: 8 },
  g3: { riseMs: 8000, everyMs: 950, maxOnScreen: 8, rightShare: 0.36, goal: 8 },
  g4: { riseMs: 7600, everyMs: 900, maxOnScreen: 8, rightShare: 0.35, goal: 9 },
  g5: { riseMs: 7200, everyMs: 850, maxOnScreen: 8, rightShare: 0.35, goal: 9 },
};

/** The next bubble: right about `share` of the time, and never three wrong in a row. */
export function nextBubble(rule: Rule, rng: Rng, share: number, wrongRun: number): Bubble {
  return wrongRun >= 2 || rng() < share ? rule.yes(rng) : rule.no(rng);
}

/** Does a bubble really fit the rule? Used by tests to check every rule. */
export function fits(rule: Rule, b: Bubble): boolean {
  const n = b.dots ?? evaluate(b.label);
  const id = rule.id;
  const [kind, arg] = [id.split('-')[0], Number(id.split('-')[1])];
  switch (kind) {
    case 'find':
    case 'dots':
    case 'make':
    case 'equal':
    case 'times':
      return n === arg;
    case 'bigger':
      return n > arg;
    case 'even':
      return n % 2 === 0;
    case 'odd':
      return n % 2 === 1;
    case 'tens':
      return Math.floor(n / 10) % 10 === arg;
    case 'hundreds':
      return Math.floor(n / 100) % 10 === arg;
    case 'skip':
      return n % arg === 0;
    case 'round':
      return Math.round(n / 10) * 10 === arg;
    case 'round100':
      return Math.round(n / 100) * 100 === arg;
    case 'factor':
      return Number.isInteger(n) && n > 0 && arg % n === 0;
    case 'prime':
      return isPrime(n);
    case 'dec':
      return n > arg / 10;
    default:
      throw new Error(`unknown rule ${id}`);
  }
}

function evaluate(label: string): number {
  const m = label.match(/^(\d+) ([+−×]) (\d+)$/);
  if (!m) return Number(label);
  const a = Number(m[1]);
  const b = Number(m[3]);
  return m[2] === '+' ? a + b : m[2] === '−' ? a - b : a * b;
}
