// Multiply and divide (3rd grade): equal groups and arrays, facts by family,
// division facts, one-digit × multiples of 10, and word problems.
// Georgia: 3.PAR.3.1–3.PAR.3.7.

import { numberQ, opt, pick, pickOne, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicQuestion } from '../types';

const GROUP_THINGS = [
  { emoji: '🍎', many: 'apples' },
  { emoji: '⭐', many: 'stars' },
  { emoji: '🍪', many: 'cookies' },
  { emoji: '🐟', many: 'fish' },
  { emoji: '🌸', many: 'flowers' },
  { emoji: '🎈', many: 'balloons' },
  { emoji: '🍓', many: 'strawberries' },
  { emoji: '🐞', many: 'ladybugs' },
] as const;

/** "7 × 4" for the screen, "7 times 4" for the voice. */
const times = (a: number | string, b: number | string) => `${a} × ${b}`;
const timesSay = (a: number | string, b: number | string) => `${a} times ${b}`;
const tens = (n: number) => `${n} ${n === 1 ? 'ten' : 'tens'}`;

/** A strategy for one fact family, never the answer. */
function factHint(f: number, other: number): string {
  if (other === 0 || f === 0) return 'Any number times 0 is 0: zero groups, or groups with nothing in them.';
  if (other === 1 || f === 1) return 'Any number times 1 is that same number: one group.';
  switch (f) {
    case 2:
      return `Times 2 is a double: ${other} + ${other}.`;
    case 3:
      return `Skip count by 3s, ${other} times: 3, 6, 9…`;
    case 4:
      return `Times 4 is double, then double again: double ${other}, then double that.`;
    case 5:
      return `Skip count by 5s, ${other} times: 5, 10, 15…`;
    case 6:
      return `Use a fact you know: 5 × ${other}, then add one more ${other}.`;
    case 7:
      return `Break it apart: 5 × ${other} plus 2 × ${other}.`;
    case 8:
      return `Times 8 is double times 4: find 4 × ${other}, then double it.`;
    case 9:
      return `Use 10s: find 10 × ${other}, then take away one ${other}.`;
    case 10:
      return `Times 10: count by 10s, ${other} times.`;
    default:
      return `Skip count by ${f}s, ${other} times.`;
  }
}

/** One fact with a factor from the family, the other 0–10, either order; sometimes a missing factor. */
function fact(rng: Rng, family: readonly number[]): TopicQuestion {
  const f = pickOne(rng, family);
  if (rng() < 0.25) {
    // Missing factor: "? × 4 = 28" (no zeros: 0 × ? = 0 has many answers).
    const other = randInt(rng, 1, 10);
    const product = f * other;
    const blankFirst = rng() < 0.5;
    const text = blankFirst ? `${times('?', f)} = ${product}` : `${times(f, '?')} = ${product}`;
    return numberQ({
      key: `miss${blankFirst ? `?x${f}` : `${f}x?`}=${product}`,
      prompt: text,
      say: blankFirst ? `What number times ${f} equals ${product}?` : `${f} times what number equals ${product}?`,
      hint: `Skip count by ${f}s until you reach ${product}. How many ${f}s did you count?`,
      summary: blankFirst ? `${times(other, f)} = ${product}` : `${times(f, other)} = ${product}`,
      answer: other,
    });
  }
  const other = randInt(rng, 0, 10);
  const [a, b] = rng() < 0.5 ? [f, other] : [other, f];
  return numberQ({
    key: `${a}x${b}`,
    prompt: `${times(a, b)} = ?`,
    say: `${timesSay(a, b)} equals what?`,
    hint: factHint(f, other),
    summary: `${times(a, b)} = ${a * b}`,
    answer: a * b,
  });
}

interface Story {
  /** Unit word typed after the answer */
  unit: string;
  text: (a: number, b: number) => string;
  hint: (a: number, b: number) => string;
  /** a and b ranges */
  a: [number, number];
  b: [number, number];
}

// a × b = total. Multiplication stories ask for the total; division stories give the
// total and ask for b (how many in each group) or a (how many groups).
const MULT: Story[] = [
  { unit: 'crayons', a: [2, 9], b: [4, 10], text: (a, b) => `There are ${a} boxes of crayons. Each box has ${b} crayons. How many crayons are there in all?`, hint: (a, b) => `Draw ${a} boxes with ${b} in each, or skip count by ${b}s ${a} times.` },
  { unit: 'chairs', a: [3, 10], b: [3, 9], text: (a, b) => `The class set up ${a} rows of chairs with ${b} chairs in each row. How many chairs are there?`, hint: (a, b) => `It is an array: ${a} rows of ${b}. Skip count by ${b}s for each row.` },
  { unit: 'players', a: [2, 8], b: [3, 9], text: (a, b) => `There are ${a} teams at the field day. Each team has ${b} players. How many players are there?`, hint: (a, b) => `${a} equal groups of ${b}. Multiply ${a} × ${b}.` },
  { unit: 'juice boxes', a: [2, 9], b: [3, 8], text: (a, b) => `Mom bought ${a} packs of juice boxes. Each pack has ${b} juice boxes. How many juice boxes did she buy?`, hint: (a, b) => `Skip count by ${b}s, once for each of the ${a} packs.` },
  { unit: 'legs', a: [2, 9], b: [8, 8], text: (a) => `A spider has 8 legs. How many legs do ${a} spiders have?`, hint: (a) => `Skip count by 8s, ${a} times. Or find 4 × ${a} and double it.` },
  { unit: 'pages', a: [3, 7], b: [5, 10], text: (a, b) => `Ava reads ${b} pages every day for ${a} days. How many pages does she read?`, hint: (a, b) => `${a} days with ${b} pages each: ${a} groups of ${b}.` },
  { unit: 'wheels', a: [3, 10], b: [4, 4], text: (a) => `A parking lot has ${a} cars. Each car has 4 wheels. How many wheels are there?`, hint: (a) => `Skip count by 4s, ${a} times. Or double ${a}, then double again.` },
  { unit: 'stickers', a: [2, 9], b: [3, 10], text: (a, b) => `Each sticker sheet has ${b} stickers. Leo has ${a} sheets. How many stickers does he have?`, hint: (a, b) => `${a} groups of ${b}. Multiply ${a} × ${b}.` },
];

const SHARE: Story[] = [
  { unit: 'kids', a: [2, 9], b: [3, 9], text: (a, b) => `${a * b} kids split into ${a} equal teams. How many kids are on each team?`, hint: (a, b) => `Think: ${a} × ? = ${a * b}.` },
  { unit: 'cupcakes', a: [2, 9], b: [2, 8], text: (a, b) => `There are ${a * b} cupcakes on ${a} plates, the same number on each plate. How many cupcakes are on each plate?`, hint: (a, b) => `Share ${a * b} into ${a} equal groups. Think: ${a} × ? = ${a * b}.` },
  { unit: 'chairs', a: [3, 9], b: [4, 10], text: (a, b) => `${a * b} chairs are set up in ${a} equal rows. How many chairs are in each row?`, hint: (a, b) => `An array with ${a} rows. Think: ${a} × ? = ${a * b}.` },
  { unit: 'crayons', a: [2, 8], b: [3, 10], text: (a, b) => `The teacher shares ${a * b} crayons equally among ${a} tables. How many crayons does each table get?`, hint: (a, b) => `Divide ${a * b} by ${a}. Think: ${a} × ? = ${a * b}.` },
];

const GROUPS: Story[] = [
  { unit: 'boxes', a: [2, 9], b: [4, 10], text: (a, b) => `There are ${a * b} crayons. Each box holds ${b} crayons. How many boxes are needed?`, hint: (a, b) => `How many groups of ${b} make ${a * b}? Skip count by ${b}s.` },
  { unit: 'teams', a: [2, 9], b: [3, 6], text: (a, b) => `${a * b} players make teams of ${b}. How many teams are there?`, hint: (a, b) => `Think: ? × ${b} = ${a * b}. Skip count by ${b}s.` },
  { unit: 'pages', a: [2, 9], b: [3, 10], text: (a, b) => `Mia has ${a * b} stickers. She puts ${b} on each page. How many pages does she fill?`, hint: (a, b) => `How many ${b}s make ${a * b}? Skip count by ${b}s.` },
  { unit: 'bags', a: [2, 10], b: [2, 9], text: (a, b) => `${a * b} apples are put in bags of ${b}. How many bags are there?`, hint: (a, b) => `Divide ${a * b} by ${b}. Think: ? × ${b} = ${a * b}.` },
];

export const makers: Record<string, Maker> = {
  'equal-groups': (rng) => {
    const t = pickOne(rng, GROUP_THINGS);
    const asArray = rng() < 0.45;
    const g = asArray ? randInt(rng, 2, 6) : randInt(rng, 2, 5);
    const e = asArray ? randInt(rng, 2, 8) : randInt(rng, 2, 6);
    const words = asArray ? `${g} rows of ${e}` : `${g} groups of ${e}`;
    const visual = asArray ? ({ kind: 'array', rows: g, cols: e, emoji: t.emoji } as const) : ({ kind: 'equalgroups', groups: g, each: e, emoji: t.emoji } as const);
    const kind = asArray ? 'a' : 'g';
    if (rng() < 0.4) {
      // Which multiplication matches the picture?
      const wrong = [opt(`${g} + ${e}`, `${g} plus ${e}`), opt(times(g, e + 1), timesSay(g, e + 1)), opt(times(g + 1, e), timesSay(g + 1, e))];
      if (g > 2) wrong.push(opt(times(g - 1, e), timesSay(g - 1, e)));
      return pick(rng, {
        key: `which-${kind}${g}x${e}`,
        prompt: 'Which multiplication matches the picture?',
        hint: asArray ? 'Count the rows. Then count how many are in one row.' : 'Count the groups. Then count how many are in one group.',
        summary: `${words} is ${times(g, e)}`,
        visual,
        right: opt(times(g, e), timesSay(g, e)),
        wrong: wrong.slice(0, 3),
      });
    }
    return numberQ({
      key: `${kind}${g}x${e}`,
      prompt: `${words} ${t.many}. How many ${t.many} in all?`,
      hint: asArray ? `Count one row. Then skip count by ${e}s, once for each row.` : `Count one group. Then skip count by ${e}s, once for each group.`,
      summary: `${words} = ${times(g, e)} = ${g * e}`,
      visual,
      answer: g * e,
    });
  },

  'facts-2-5-10': (rng) => fact(rng, [2, 5, 10]),
  'facts-3-4': (rng) => fact(rng, [3, 4]),
  'facts-6-9': (rng) => fact(rng, [6, 7, 8, 9]),

  divide: (rng) => {
    const d = randInt(rng, 2, 10);
    const q = randInt(rng, 1, 10);
    const total = d * q;
    if (rng() < 0.3) {
      const t = pickOne(rng, GROUP_THINGS);
      return numberQ({
        key: `share${total}/${d}`,
        prompt: `${total} ${t.many} are shared equally by ${d} friends. How many does each friend get?`,
        hint: `Share them out one at a time, or think: ${d} × ? = ${total}.`,
        summary: `${total} ÷ ${d} = ${q}`,
        answer: q,
        after: t.many,
      });
    }
    return numberQ({
      key: `${total}/${d}`,
      prompt: `${total} ÷ ${d} = ?`,
      say: `${total} divided by ${d} equals what?`,
      hint: `Think multiplication: ${d} × ? = ${total}. Skip count by ${d}s to ${total}.`,
      hintSay: `Think multiplication: ${d} times what equals ${total}? Skip count by ${d}s to ${total}.`,
      summary: `${total} ÷ ${d} = ${q}`,
      answer: q,
    });
  },

  'times-ten': (rng) => {
    const a = randInt(rng, 1, 9);
    const t = randInt(rng, 1, 9);
    const b = t * 10;
    const [x, y] = rng() < 0.5 ? [a, b] : [b, a];
    return numberQ({
      key: `${x}x${y}`,
      prompt: `${times(x, y)} = ?`,
      say: `${timesSay(x, y)} equals what?`,
      hint: `${b} is ${tens(t)}. Find ${a} × ${t} first: that is how many tens.`,
      hintSay: `${b} is ${tens(t)}. Find ${a} times ${t} first: that is how many tens.`,
      summary: `${times(x, y)} = ${a * b}  (${a} × ${tens(t)} = ${tens(a * t)})`,
      answer: a * b,
    });
  },

  'mult-story': (rng) => {
    const r = rng();
    const kind = r < 0.5 ? 'm' : r < 0.75 ? 's' : 'g';
    const list = kind === 'm' ? MULT : kind === 's' ? SHARE : GROUPS;
    const i = randInt(rng, 0, list.length - 1);
    const s = list[i];
    const a = randInt(rng, s.a[0], s.a[1]);
    const b = randInt(rng, s.b[0], s.b[1]);
    const total = a * b;
    const answer = kind === 'm' ? total : kind === 's' ? b : a;
    const summary = kind === 'm' ? `${times(a, b)} = ${total}` : kind === 's' ? `${total} ÷ ${a} = ${b}` : `${total} ÷ ${b} = ${a}`;
    return numberQ({
      key: `${kind}${i}-${a}-${b}`,
      prompt: s.text(a, b),
      hint: s.hint(a, b),
      hintSay: s.hint(a, b).replace(/×/g, 'times'),
      summary: `${summary} ${s.unit}`,
      answer,
      after: s.unit,
    });
  },
};
