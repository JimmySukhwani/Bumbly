// Rounding (3rd grade): to the nearest 10 and 100 on a number line, and estimating
// sums and differences by rounding first. Georgia: 3.NR.1.3, 3.PAR.2.

import { fmt, nums, numberQ, pick, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicPick, TopicQuestion, Visual } from '../types';

/** Round half up: 45 -> 50, 250 -> 300. */
export const roundTo = (n: number, unit: number) => Math.floor((n + unit / 2) / unit) * unit;

export { inOrder } from '../helpers';
import { inOrder } from '../helpers';

/** Number choices, smallest first. */
const ascending = (q: TopicPick) => inOrder(q, Number);

/** A number to round that is not already a multiple of unit; about 1 in 4 lands exactly halfway. */
function toRound(rng: Rng, min: number, max: number, unit: number): number {
  const lo = Math.floor(randInt(rng, min, max) / unit) * unit;
  if (rng() < 0.25) return lo + unit / 2;
  return lo + randInt(rng, 1, unit - 1);
}

function roundQ(rng: Rng, n: number, unit: 10 | 100): TopicQuestion {
  const lo = Math.floor(n / unit) * unit;
  const hi = lo + unit;
  const answer = roundTo(n, unit);
  const name = unit === 10 ? 'ten' : 'hundred';
  const digit = unit === 10 ? 'ones' : 'tens';
  const half = lo + unit / 2;
  const visual: Visual = { kind: 'numberline', min: lo, max: hi, step: unit / 10, labels: [lo, half, hi], point: n };
  const hint = `Is ${fmt(n)} closer to ${fmt(lo)} or ${fmt(hi)}? Look at the ${digit} digit: 5 or more rounds up.`;
  const summary = n === half ? `${fmt(n)} is halfway, so it rounds up to ${fmt(answer)}` : `${fmt(n)} rounds to ${fmt(answer)}`;
  const key = `r${unit}-${n}`;
  if (rng() < 0.5) {
    return numberQ({ key, prompt: `Round ${fmt(n)} to the nearest ${name}.`, hint, summary, visual, answer });
  }
  const wrong = [answer === lo ? hi : lo];
  // Rounding to the wrong place is the usual slip; otherwise a ten/hundred too far.
  const other = unit === 100 ? roundTo(n, 10) : roundTo(n, 100);
  if (other > 0 && other !== answer && other !== lo && other !== hi) wrong.push(other);
  else wrong.push(answer === lo && lo - unit > 0 ? lo - unit : hi + unit);
  return ascending(
    pick(rng, {
      key,
      prompt: `What is ${fmt(n)} rounded to the nearest ${name}?`,
      hint,
      summary,
      visual,
      right: { id: String(answer), text: fmt(answer) },
      wrong: nums(...wrong),
    }),
  );
}

export const makers: Record<string, Maker> = {
  'round-10': (rng) => {
    const n = rng() < 0.5 ? toRound(rng, 10, 99, 10) : toRound(rng, 100, 999, 10);
    return roundQ(rng, n, 10);
  },

  'round-100': (rng) => roundQ(rng, toRound(rng, 100, 999, 100), 100),

  estimate: (rng) => {
    const big = rng() < 0.5;
    const unit = big ? 100 : 10;
    const add = rng() < 0.6;
    let a = big ? toRound(rng, 100, 899, 100) : toRound(rng, 11, 89, 10);
    let b = big ? toRound(rng, 100, 899, 100) : toRound(rng, 11, 89, 10);
    if (!add && a < b) [a, b] = [b, a];
    if (!add && roundTo(a, unit) === roundTo(b, unit)) a += unit;
    const ra = roundTo(a, unit);
    const rb = roundTo(b, unit);
    const right = add ? ra + rb : ra - rb;
    const sign = add ? '+' : '−';
    const opWord = add ? 'plus' : 'minus';
    const exactOp = (x: number, y: number) => (add ? x + y : x - y);
    const down = (n: number) => Math.floor(n / unit) * unit;
    const up = (n: number) => Math.ceil(n / unit) * unit;
    // Kid slips: chopping both down, rounding both up, a step off, the exact answer.
    const candidates = [exactOp(down(a), down(b)), exactOp(up(a), up(b)), right + unit, right - unit, exactOp(a, b)];
    const wrong = candidates.filter((x, i, all) => x >= 0 && x !== right && all.indexOf(x) === i).slice(0, 3);
    const name = big ? 'hundred' : 'ten';
    return ascending(
      pick(rng, {
        key: `e${a}${add ? '+' : '-'}${b}`,
        prompt: `Round each number to the nearest ${name}. What is the best estimate of ${fmt(a)} ${sign} ${fmt(b)}?`,
        say: `Round each number to the nearest ${name}. What is the best estimate of ${a} ${opWord} ${b}?`,
        hint: `Round ${fmt(a)} to the nearest ${name}. Round ${fmt(b)} to the nearest ${name}. Then ${add ? 'add' : 'subtract'} the rounded numbers.`,
        summary: `${fmt(a)} ${sign} ${fmt(b)} → ${fmt(ra)} ${sign} ${fmt(rb)} = ${fmt(right)}`,
        right: { id: String(right), text: fmt(right) },
        wrong: nums(...wrong),
      }),
    );
  },
};
