// Story problems of every kind (grades 1–3), each with a tape diagram: add to and take from with
// the result, the change or the start unknown; put together with a part unknown; compare with the
// difference, the bigger or the smaller number unknown; and two-step problems.
// Georgia: 1.NR.2.1–2.2, 2.NR.2.3, 3.PAR.2.2, 3.PAR.3.6–3.7. Hints follow Read, Draw, Write.

import { fmt, numberQ, pickOne, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicQuestion, Visual } from '../types';

const NAMES = ['Ava', 'Leo', 'Mia', 'Sam', 'Zoe', 'Max', 'Ivy', 'Ben', 'Nora', 'Eli', 'Ruby', 'Omar'];
const THINGS = ['shells', 'stickers', 'marbles', 'apples', 'books', 'blocks', 'cards', 'beads', 'crayons', 'rocks', 'acorns', 'leaves'];
const RDW = 'Read it, draw a tape diagram, then write a number sentence.';

type Kind = 'add-result' | 'add-change' | 'add-start' | 'take-change' | 'take-start' | 'part-unknown' | 'compare-diff' | 'compare-bigger' | 'compare-smaller';

interface Made {
  text: string;
  answer: number;
  /** The number sentence with the answer filled in */
  sentence: string;
  tape: Visual;
  hint: string;
  key: string;
}

const part = (n: number, text: string | number, gap = false) => ({ n, text: typeof text === 'number' ? fmt(text) : text, ...(gap && { gap }) });

/** One story of a kind, with a small (s), a big (b) and their difference or total. */
function oneStep(rng: Rng, kind: Kind, max: number, min: number): Made {
  const name = pickOne(rng, NAMES);
  const other = pickOne(rng, NAMES.filter((n) => n !== name));
  const t = pickOne(rng, THINGS);
  const total = randInt(rng, Math.max(min * 2, Math.round(max / 3)), max);
  const a = randInt(rng, min, total - min);
  const b = total - a;
  const tapeTotal = (p1: string | number, p2: string | number, tot: string | number): Visual => ({ kind: 'tape', rows: [{ parts: [part(a, p1), part(b, p2)] }], total: typeof tot === 'number' ? fmt(tot) : tot });
  switch (kind) {
    case 'add-result':
      return {
        text: `${name} has ${a} ${t}. ${name} gets ${b} more. How many ${t} does ${name} have now?`,
        answer: total,
        sentence: `${a} + ${b} = ${total}`,
        tape: tapeTotal(a, b, '?'),
        hint: `${RDW} The parts are ${a} and ${b}. Put them together.`,
        key: `ar:${a},${b}`,
      };
    case 'add-change':
      return {
        text: `${name} had ${a} ${t}. ${name} found some more. Now ${name} has ${total}. How many ${t} did ${name} find?`,
        answer: b,
        sentence: `${a} + ${b} = ${total}`,
        tape: tapeTotal(a, '?', total),
        hint: `${RDW} You know one part, ${a}, and the total, ${total}. Count on from ${a} to ${total}.`,
        key: `ac:${a},${b}`,
      };
    case 'add-start':
      return {
        text: `Some ${t} were in a box. ${name} put in ${b} more. Now there are ${total}. How many ${t} were in the box at first?`,
        answer: a,
        sentence: `${a} + ${b} = ${total}`,
        tape: tapeTotal('?', b, total),
        hint: `${RDW} The start is missing. Take the ${b} back out: ${total} − ${b}.`,
        key: `as:${a},${b}`,
      };
    case 'take-change':
      return {
        text: `${name} had ${total} ${t}. ${name} gave some to ${other}. Now ${name} has ${a}. How many ${t} did ${name} give away?`,
        answer: b,
        sentence: `${total} − ${b} = ${a}`,
        tape: tapeTotal(a, '?', total),
        hint: `${RDW} Start with ${total}. What was taken away to leave ${a}? Count up from ${a} to ${total}.`,
        key: `tc:${a},${b}`,
      };
    case 'take-start':
      return {
        text: `${name} had some ${t}. ${name} gave ${b} to ${other}. Now ${name} has ${a}. How many ${t} did ${name} have at first?`,
        answer: total,
        sentence: `${total} − ${b} = ${a}`,
        tape: tapeTotal(a, b, '?'),
        hint: `${RDW} The start is missing. Put back what was given away: ${a} + ${b}.`,
        key: `ts:${a},${b}`,
      };
    case 'part-unknown':
      return {
        text: `There are ${total} ${t}. ${a} are big and the rest are small. How many ${t} are small?`,
        answer: b,
        sentence: `${a} + ${b} = ${total}`,
        tape: tapeTotal(a, '?', total),
        hint: `${RDW} The total is ${total} and one part is ${a}. Find the other part.`,
        key: `pu:${a},${b}`,
      };
    case 'compare-diff':
    case 'compare-bigger':
    case 'compare-smaller': {
      const big = Math.max(a, b) + Math.min(a, b);
      const small = Math.min(a, b) === 0 ? 1 : Math.min(a, b);
      const diff = big - small;
      const rows = (bigText: string, smallText: string, diffText: string): Visual => ({
        kind: 'tape',
        rows: [
          { label: name, parts: [part(big, bigText)] },
          { label: other, parts: [part(small, smallText), part(diff, diffText, true)] },
        ],
      });
      if (kind === 'compare-diff')
        return {
          text: `${name} has ${big} ${t}. ${other} has ${small} ${t}. How many more ${t} does ${name} have than ${other}?`,
          answer: diff,
          sentence: `${big} − ${small} = ${diff}`,
          tape: rows(fmt(big), fmt(small), '?'),
          hint: `${RDW} Line up the two tapes. The extra part of ${name}'s tape is the difference.`,
          key: `cd:${big},${small}`,
        };
      if (kind === 'compare-bigger')
        return {
          text: `${other} has ${small} ${t}. ${name} has ${diff} more ${t} than ${other}. How many ${t} does ${name} have?`,
          answer: big,
          sentence: `${small} + ${diff} = ${big}`,
          tape: rows('?', fmt(small), fmt(diff)),
          hint: `${RDW} ${name} has as many as ${other} and ${diff} more: ${small} + ${diff}.`,
          key: `cb:${big},${small}`,
        };
      return {
        text: `${name} has ${big} ${t}. ${other} has ${diff} fewer ${t} than ${name}. How many ${t} does ${other} have?`,
        answer: small,
        sentence: `${big} − ${diff} = ${small}`,
        tape: rows(fmt(big), '?', fmt(diff)),
        hint: `${RDW} ${other} has ${diff} fewer, so take ${diff} away from ${big}.`,
        key: `cs:${big},${small}`,
      };
    }
  }
}

function story(made: Made, letter = false): TopicQuestion {
  return numberQ({
    key: made.key,
    prompt: made.text,
    hint: made.hint,
    summary: letter ? `${made.sentence.replace(new RegExp(`\b${made.answer}\b`), 'n')}, n = ${made.answer}` : made.sentence,
    visual: made.tape,
    answer: made.answer,
  });
}

const G1_KINDS: Kind[] = ['add-result', 'add-change', 'add-start', 'take-change', 'take-start', 'part-unknown', 'compare-diff'];
const G2_KINDS: Kind[] = ['add-change', 'add-start', 'take-start', 'part-unknown', 'compare-diff', 'compare-bigger', 'compare-smaller'];

// ---------- two-step ----------

function twoStep2(rng: Rng): TopicQuestion {
  const name = pickOne(rng, NAMES);
  const t = pickOne(rng, THINGS);
  const k = randInt(rng, 0, 3);
  if (k === 0) {
    const a = randInt(rng, 20, 60);
    const b = randInt(rng, 10, 30);
    const c = randInt(rng, 5, a + b - 5);
    return numberQ({
      key: `t2a:${a},${b},${c}`,
      prompt: `${name} had ${a} ${t}. ${name} got ${b} more, then gave ${c} away. How many ${t} does ${name} have now?`,
      hint: `Two steps. First: ${a} + ${b}. Then take away ${c}.`,
      summary: `${a} + ${b} = ${a + b}, ${a + b} − ${c} = ${a + b - c}`,
      answer: a + b - c,
    });
  }
  if (k === 1) {
    const total = randInt(rng, 50, 100);
    const a = randInt(rng, 10, Math.round(total / 2));
    const b = randInt(rng, 5, total - a - 5);
    return numberQ({
      key: `t2b:${total},${a},${b}`,
      prompt: `A book has ${total} pages. ${name} read ${a} pages on Monday and ${b} pages on Tuesday. How many pages are left to read?`,
      hint: `Two steps. Add the pages read: ${a} + ${b}. Then take that from ${total}.`,
      summary: `${a} + ${b} = ${a + b}, ${total} − ${a + b} = ${total - a - b}`,
      answer: total - a - b,
    });
  }
  if (k === 2) {
    const a = randInt(rng, 12, 40);
    const d = randInt(rng, 3, 20);
    return numberQ({
      key: `t2c:${a},${d}`,
      prompt: `${name} has ${a} ${t}. ${pickOne(rng, NAMES.filter((n) => n !== name))} has ${d} more than ${name}. How many ${t} do they have together?`,
      hint: `Two steps. First find the second amount: ${a} + ${d}. Then add both amounts.`,
      summary: `${a} + ${d} = ${a + d}, ${a} + ${a + d} = ${a + a + d}`,
      answer: a + a + d,
    });
  }
  const r = randInt(rng, 10, 40);
  const bl = randInt(rng, 10, 40);
  const pop = randInt(rng, 3, Math.min(25, r + bl - 5));
  return numberQ({
    key: `t2d:${r},${bl},${pop}`,
    prompt: `There are ${r} red balloons and ${bl} blue balloons. ${pop} balloons pop. How many balloons are left?`,
    hint: `Two steps. Add the red and blue balloons, then take away ${pop}.`,
    summary: `${r} + ${bl} = ${r + bl}, ${r + bl} − ${pop} = ${r + bl - pop}`,
    answer: r + bl - pop,
  });
}

/** Two steps with all four operations; the answer is written with a letter, as in class. */
function twoStep3(rng: Rng): TopicQuestion {
  const name = pickOne(rng, NAMES);
  const k = randInt(rng, 0, 4);
  const say = (s: string, n: number) => ({ summary: `${s} = n, n = ${n}`, answer: n });
  if (k === 0) {
    const g = randInt(rng, 3, 9);
    const e = randInt(rng, 3, 9);
    const eat = randInt(rng, 2, g * e - 2);
    return numberQ({
      key: `t3a:${g},${e},${eat}`,
      prompt: `${name} has ${g} bags with ${e} apples in each bag. ${name} gives away ${eat} apples. How many apples are left?`,
      hint: `Two steps. First ${g} × ${e} (equal groups). Then take away ${eat}.`,
      ...say(`${g} × ${e} − ${eat}`, g * e - eat),
    });
  }
  if (k === 1) {
    const kids = randInt(rng, 2, 9);
    const each = randInt(rng, 2, 9);
    const more = randInt(rng, 2, 9);
    return numberQ({
      key: `t3b:${kids},${each},${more}`,
      prompt: `${kids * each} stickers are shared equally by ${kids} friends. Then each friend gets ${more} more stickers. How many stickers does each friend have now?`,
      hint: `Two steps. First ${kids * each} ÷ ${kids}. Then add ${more}.`,
      ...say(`${kids * each} ÷ ${kids} + ${more}`, each + more),
    });
  }
  if (k === 2) {
    const boxes = randInt(rng, 2, 9);
    const per = randInt(rng, 4, 10);
    const loose = randInt(rng, 2, 9);
    return numberQ({
      key: `t3c:${boxes},${per},${loose}`,
      prompt: `${name} has ${boxes} boxes of crayons with ${per} crayons in each box, and ${loose} more crayons. How many crayons in all?`,
      hint: `Two steps. First ${boxes} × ${per}. Then add the ${loose} extra crayons.`,
      ...say(`${boxes} × ${per} + ${loose}`, boxes * per + loose),
    });
  }
  if (k === 3) {
    const week = randInt(rng, 3, 9);
    const weeks = randInt(rng, 3, 8);
    const spent = randInt(rng, 5, week * weeks - 3);
    return numberQ({
      key: `t3d:${week},${weeks},${spent}`,
      prompt: `${name} saves $${week} each week for ${weeks} weeks, then spends $${spent} on a game. How many dollars are left?`,
      hint: `Two steps. First ${week} × ${weeks}. Then take away ${spent}.`,
      ...say(`${week} × ${weeks} − ${spent}`, week * weeks - spent),
      before: '$',
    });
  }
  const rows = randInt(rng, 3, 8);
  const per = randInt(rng, 3, 9);
  const extra = randInt(rng, 2, 5);
  return numberQ({
    key: `t3e:${rows},${per},${extra}`,
    prompt: `${rows * per} chairs are set out in rows of ${per}. Then ${extra} more rows of ${per} are added. How many rows are there now?`,
    hint: `Two steps. First ${rows * per} ÷ ${per} rows. Then add ${extra} rows.`,
    ...say(`${rows * per} ÷ ${per} + ${extra}`, rows + extra),
  });
}

export const makers: Record<string, Maker> = {
  'stories-20': (rng) => story(oneStep(rng, pickOne(rng, G1_KINDS), 20, 1)),
  'stories-100': (rng) => story(oneStep(rng, pickOne(rng, G2_KINDS), 100, 10)),
  'two-step-2': twoStep2,
  'stories-1000': (rng) => story(oneStep(rng, pickOne(rng, G2_KINDS), 999, 100), true),
  'two-step-3': twoStep3,
};
