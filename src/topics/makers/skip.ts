// Skip counting, odd and even, arrays (1st and 2nd grade).
// Georgia: 1.PAR.3.2, 2.NR.1.2, 2.NR.3.1, 2.NR.3.2.

import { fmt, numberQ, opt, pick, pickOne, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicOption } from '../types';
import { inOrder } from './compare';
import { THINGS } from './count';

/** A row of 5 numbers counting by `step` (back when step < 0) with one blank. */
function skipRow(rng: Rng, start: number, step: number) {
  const row = Array.from({ length: 5 }, (_, i) => start + i * step);
  // The blank is never the first number: there must be two to see the step.
  const blank = randInt(rng, 2, 4);
  const answer = row[blank];
  const by = Math.abs(step);
  const back = step < 0;
  return numberQ({
    key: `${step}:${start}:${blank}`,
    prompt: `Count ${back ? 'back ' : ''}by ${by}s. What number goes in the box?`,
    say: `Count ${back ? 'back ' : ''}by ${by}s. What number is missing?`,
    hint: back ? `Each number is ${by} less than the one before it.` : `Each number is ${by} more than the one before it.`,
    summary: row.map(fmt).join(', '),
    visual: { kind: 'sequence', items: row.map((n, i) => (i === blank ? '?' : fmt(n))) },
    answer,
  });
}

const ODD_EVEN: TopicOption[] = [opt('even'), opt('odd')];

const oddEvenSummary = (n: number) =>
  n % 2 === 0
    ? `${n} is even: ${n / 2} pairs, none left over`
    : `${n} is odd: ${(n - 1) / 2} pair${n === 3 ? '' : 's'} and 1 left over`;

export const makers: Record<string, Maker> = {
  'skip-2-5-10': (rng) => {
    const step = pickOne(rng, [2, 5, 10]);
    // Up to 120 (1.NR.1.1); 10s also from numbers like 3: 3, 13, 23.
    const top = 120 - 4 * step;
    const start = step === 10 && rng() < 0.25 ? randInt(rng, 1, 9) + 10 * randInt(rng, 0, 7) : step * randInt(rng, 0, top / step);
    return skipRow(rng, start, step);
  },

  'skip-5-10-25-100': (rng) => {
    const step = pickOne(rng, [5, 10, 25, 100]);
    const back = rng() < 0.2;
    // 10s and 100s can start anywhere (340, 350… or 125, 225…); 5s and 25s from a multiple.
    const anyStart = step >= 10 && rng() < 0.5;
    const maxStart = 1000 - 4 * step;
    let start = anyStart ? randInt(rng, 1, maxStart) : step * randInt(rng, 0, Math.floor(maxStart / step));
    if (back) start += 4 * step; // counting back from the top of the same row
    return skipRow(rng, start, back ? -step : step);
  },

  'odd-even': (rng) => {
    const r = rng();
    if (r < 0.65) {
      const n = randInt(rng, 1, 20);
      const pictures = r < 0.4;
      const t = pickOne(rng, THINGS);
      const q = pick(rng, {
        key: `${pictures ? 'pairs' : 'num'}${n}`,
        prompt: pictures ? `Is the number of ${t.many} odd or even?` : `Is ${n} odd or even?`,
        hint: pictures
          ? 'Put them in pairs. If one is left alone, the number is odd.'
          : 'Even numbers end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9.',
        summary: oddEvenSummary(n),
        visual: pictures ? { kind: 'pairs', n, emoji: t.emoji } : undefined,
        right: ODD_EVEN[n % 2],
        wrong: [ODD_EVEN[1 - (n % 2)]],
      });
      return inOrder(q, ['even', 'odd']);
    }
    // An even number as a sum of two equal addends (doubles).
    const half = randInt(rng, 1, 10);
    const n = half * 2;
    return numberQ({
      key: `dbl${n}`,
      prompt: `${n} is even. ${n} = ? + ?  Both numbers are the same. What is the number?`,
      say: `${n} is even. It is the same number plus the same number. What is that number?`,
      hint: 'Split the dots into two equal rows. Count one row.',
      summary: `${half} + ${half} = ${n}`,
      visual: { kind: 'pairs', n },
      answer: half,
    });
  },

  arrays: (rng) => {
    const rows = randInt(rng, 2, 5);
    const cols = randInt(rng, 2, 5);
    const total = rows * cols;
    const adds = Array(rows).fill(cols).join(' + ');
    const t = pickOne(rng, THINGS);
    const visual = { kind: 'array' as const, rows, cols, ...(rng() < 0.5 ? { emoji: t.emoji } : {}) };
    const r = rng();
    if (r < 0.4) {
      return numberQ({
        key: `all${rows}x${cols}`,
        prompt: `${rows} rows of ${cols}. How many in all?`,
        hint: `Count by ${cols}s, one row at a time.`,
        summary: `${adds} = ${total}`,
        visual,
        answer: total,
      });
    }
    if (r < 0.7) {
      return numberQ({
        key: `add${rows}x${cols}`,
        prompt: `${adds} = ?`,
        say: `${adds.replace(/\+/g, 'plus')} is what number?`,
        hint: `Add one row at a time: ${cols}, then ${cols} more…`,
        summary: `${adds} = ${total}`,
        visual,
        answer: total,
      });
    }
    // Which addition matches the rows? (Not the columns: the prompt says rows.)
    const asAdd = (n: number, times: number) => Array(times).fill(n).join(' + ');
    const wrong = [asAdd(cols, rows + 1), asAdd(cols, rows - 1), `${rows} + ${cols}`, asAdd(cols + 1, rows)].filter(
      (w, i, a) => w !== adds && w.includes('+') && a.indexOf(w) === i,
    );
    return pick(rng, {
      key: `match${rows}x${cols}`,
      prompt: `There are ${rows} rows. Which addition matches the rows?`,
      hint: 'Count how many in one row. Add that number once for every row.',
      summary: `${rows} rows of ${cols}: ${adds} = ${total}`,
      visual,
      right: opt(adds, adds.replace(/\+/g, 'plus')),
      wrong: wrong.map((w) => opt(w, w.replace(/\+/g, 'plus'))).slice(0, 3),
    });
  },
};
