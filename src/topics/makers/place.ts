// Place value (1st to 3rd): tens and ones, hundreds, expanded form, 10 or 100 more
// or less, the value of a digit.
// Georgia: 1.NR.1.2, 1.NR.5.2, 2.NR.1.1, 2.NR.2.2, 3.NR.1.

import { fmt, nums, numberQ, opt, pick, pickOne, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicPick, Visual } from '../types';
import { inOrder } from './compare';

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** 436 -> "four hundred thirty-six" (up to 9,999). */
export function numberWords(n: number): string {
  const parts: string[] = [];
  if (n >= 1000) parts.push(`${ONES[Math.floor(n / 1000)]} thousand`);
  const h = Math.floor((n % 1000) / 100);
  if (h) parts.push(`${ONES[h]} hundred`);
  const r = n % 100;
  if (r >= 20) parts.push(TENS[Math.floor(r / 10)] + (r % 10 ? `-${ONES[r % 10]}` : ''));
  else if (r > 0 || parts.length === 0) parts.push(ONES[r]);
  return parts.join(' ');
}

/** The base-ten blocks for a number. */
export const blocksFor = (n: number): Visual => ({
  kind: 'blocks',
  ...(n >= 1000 ? { thousands: Math.floor(n / 1000) } : {}),
  hundreds: Math.floor((n % 1000) / 100),
  tens: Math.floor((n % 100) / 10),
  ones: n % 10,
});

/** 436 -> [400, 30, 6]; zero places are left out (405 -> [400, 5]). */
export const expandedParts = (n: number): number[] =>
  String(n)
    .split('')
    .map((d, i, a) => Number(d) * 10 ** (a.length - 1 - i))
    .filter((x) => x > 0);

const PLACE_NAMES = ['ones', 'tens', 'hundreds', 'thousands'];

/** "4 tens 7 ones", "4 hundreds 0 tens 6 ones" */
function placeWords(n: number, places: number): string {
  const out: string[] = [];
  for (let p = places - 1; p >= 0; p--) out.push(`${Math.floor(n / 10 ** p) % 10} ${PLACE_NAMES[p]}`);
  return out.join(' ');
}

/** A 3-digit number, often with a zero in it (the zero is where kids slip). */
function threeDigit(rng: Rng, maxHundreds = 9): number {
  const h = randInt(rng, 1, maxHundreds);
  const r = rng();
  const t = r < 0.25 ? 0 : randInt(rng, 1, 9);
  const o = r >= 0.25 && r < 0.4 ? 0 : randInt(rng, 1, 9);
  return h * 100 + t * 10 + o;
}

/** Wrong numbers kids make from digits: swapped, zero dropped, wrong place. */
function digitSlips(n: number): number[] {
  const s = String(n);
  const out = [Number(s.split('').reverse().join('')), Number(s.replace(/0/g, '')), n + 10, n - 10];
  if (s.length === 2) out.push(Number(s[0]) + Number(s[1]));
  if (s.length === 3) out.push(Number(s[0] + s[2] + s[1]));
  return out.filter((x, i, a) => x > 0 && x !== n && a.indexOf(x) === i && String(x).length >= 2);
}

function moreLess(n: number, step: number, up: boolean, withBlocks: boolean) {
  const answer = up ? n + step : n - step;
  const word = up ? 'more' : 'less';
  const place = step === 100 ? 'hundreds' : 'tens';
  return numberQ({
    key: `${word}${step}-${n}`,
    prompt: `What is ${step} ${word} than ${fmt(n)}?`,
    hint: up
      ? `Add one to the ${place} digit. Watch out if it is a 9!`
      : `Take one away from the ${place} digit. Watch out if it is a 0!`,
    summary: `${step} ${word} than ${fmt(n)} is ${fmt(answer)}`,
    visual: withBlocks ? blocksFor(n) : undefined,
    answer,
  });
}

/** "Which is 436 in expanded form?" Wrong ones: digits only, the wrong place, ones and tens swapped. */
function expandedPick(rng: Rng, n: number): TopicPick {
  const [h, t, o] = String(n).split('').map(Number);
  const join = (xs: number[]) => xs.filter((x) => x > 0).join(' + ');
  const right = join(expandedParts(n));
  const wrong = [join([h, t, o]), join([h * 10, t, o]), t > 0 ? join([h * 100, t, o]) : join([h * 100, o * 10]), join([h * 100, o * 10, t])].filter(
    (w, i, a) => w !== right && a.indexOf(w) === i,
  );
  const words = (x: string) => x.replace(/\+/g, 'plus');
  return pick(rng, {
    key: `form${n}`,
    prompt: `Which is ${n} in expanded form?`,
    hint: 'Say what each digit is worth: the first digit is hundreds, then tens, then ones.',
    summary: `${n} = ${right}`,
    right: opt(right, words(right)),
    wrong: wrong.slice(0, 3).map((w) => opt(w, words(w))),
  });
}

export const makers: Record<string, Maker> = {
  'tens-ones': (rng) => {
    const n = randInt(rng, 11, 99);
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    const r = rng();
    if (r < 0.4) {
      return numberQ({
        key: `blk${n}`,
        prompt: 'What number do the blocks show?',
        hint: 'Count the tall tens by 10s: 10, 20, 30… Then count on the small ones by 1s.',
        summary: `${tens} ${tens === 1 ? 'ten' : 'tens'} ${ones} ${ones === 1 ? 'one' : 'ones'} = ${n}`,
        visual: blocksFor(n),
        answer: n,
      });
    }
    if (r < 0.7) {
      const askTens = rng() < 0.6;
      return numberQ({
        key: `${askTens ? 'tens' : 'ones'}-in${n}`,
        prompt: `How many ${askTens ? 'tens' : 'ones'} are in ${n}?`,
        hint: `In a 2-digit number, the first digit tells the tens and the last digit tells the ones.`,
        summary: `${n} = ${tens} ${tens === 1 ? 'ten' : 'tens'} ${ones} ${ones === 1 ? 'one' : 'ones'}`,
        answer: askTens ? tens : ones,
        after: askTens ? 'tens' : 'ones',
      });
    }
    return pick(rng, {
      key: `tn${n}`,
      prompt: `${tens} ${tens === 1 ? 'ten' : 'tens'} and ${ones} ${ones === 1 ? 'one' : 'ones'} is…`,
      say: `${tens} ${tens === 1 ? 'ten' : 'tens'} and ${ones} ${ones === 1 ? 'one' : 'ones'} is what number?`,
      hint: `${tens} ${tens === 1 ? 'ten' : 'tens'} is ${tens} groups of ten. Count by 10s, then count on ${ones}.`,
      summary: `${tens} ${tens === 1 ? 'ten' : 'tens'} ${ones} ${ones === 1 ? 'one' : 'ones'} = ${n}`,
      right: { id: String(n), text: String(n) },
      wrong: nums(...digitSlips(n).slice(0, 3)),
    });
  },

  'ten-more': (rng) => {
    const up = rng() < 0.5;
    const n = up ? randInt(rng, 10, 89) : randInt(rng, 11, 99);
    return moreLess(n, 10, up, rng() < 0.4);
  },

  hto: (rng) => {
    const r = rng();
    if (r < 0.35) {
      const n = threeDigit(rng, 5);
      return numberQ({
        key: `blk${n}`,
        prompt: 'What number do the blocks show?',
        hint: 'Count the flats by 100s, then the rods by 10s, then the small cubes by 1s.',
        summary: `${placeWords(n, 3)} = ${n}`,
        visual: blocksFor(n),
        answer: n,
      });
    }
    const n = threeDigit(rng);
    if (r < 0.65) {
      const p = randInt(rng, 0, 2);
      const digit = Math.floor(n / 10 ** p) % 10;
      return numberQ({
        key: `digit${p}-${n}`,
        prompt: `What digit is in the ${PLACE_NAMES[p]} place in ${n}?`,
        hint: 'From the right: ones place, then tens place, then hundreds place.',
        summary: `In ${n}, the ${PLACE_NAMES[p]} digit is ${digit}`,
        answer: digit,
      });
    }
    if (r < 0.93) {
      return pick(rng, {
        key: `hto${n}`,
        prompt: `${placeWords(n, 3).replace(/ (\d)/g, ', $1')} is…`,
        say: `${placeWords(n, 3)} is what number?`,
        hint: 'Write the hundreds digit, then the tens digit, then the ones digit. A place with none gets a 0.',
        summary: `${placeWords(n, 3)} = ${n}`,
        right: { id: String(n), text: String(n) },
        wrong: nums(...digitSlips(n).slice(0, 3)),
      });
    }
    // 2.NR.1.1: a hundred is a bundle of ten tens.
    const k = randInt(rng, 1, 9);
    return pick(rng, {
      key: `bundle${k}`,
      prompt: `${k * 10} tens is the same as…`,
      say: `${k * 10} tens is the same as what?`,
      hint: '10 tens make 1 hundred.',
      summary: `${k * 10} tens = ${k} hundred${k === 1 ? '' : 's'} = ${k * 100}`,
      right: opt(`${k} hundred${k === 1 ? '' : 's'}`),
      wrong: [opt(`${k * 10} ones`), opt(`${k * 10} hundreds`), opt(`${k} ${k === 1 ? 'ten' : 'tens'}`)],
    });
  },

  expanded: (rng) => {
    const n = threeDigit(rng);
    const parts = expandedParts(n);
    const r = rng();
    if (r < 0.45) return expandedPick(rng, n);
    if (r < 0.8) {
      // Sometimes out of order: 6 + 400 + 30.
      const mixed = parts.length > 1 && rng() < 0.3;
      const shown = mixed ? [...parts.slice(1), parts[0]] : parts;
      return numberQ({
        key: `sum${n}${mixed ? 'm' : ''}`,
        prompt: `${shown.join(' + ')} = ?`,
        say: `${shown.join(' plus ')} is what number?`,
        hint: 'Find the hundreds, the tens and the ones. A place with none gets a 0.',
        summary: `${parts.join(' + ')} = ${n}`,
        answer: n,
      });
    }
    // Number names (2.NR.1.1).
    return pick(rng, {
      key: `name${n}`,
      prompt: `Which number is ${numberWords(n)}?`,
      hint: 'Listen for the hundreds first, then the tens, then the ones.',
      summary: `${numberWords(n)} = ${n}`,
      right: { id: String(n), text: String(n) },
      wrong: nums(...digitSlips(n).slice(0, 3)),
    });
  },

  'hundred-more': (rng) => {
    const step = rng() < 0.5 ? 10 : 100;
    const up = rng() < 0.5;
    const n = up ? randInt(rng, 100, 999 - step) : randInt(rng, 100 + step, 999);
    return moreLess(n, step, up, false);
  },

  thousands: (rng) => {
    // Four different digits, so "the 7" points at one place.
    const digits = [randInt(rng, 1, 9)];
    while (digits.length < 4) {
      const d = randInt(rng, 0, 9);
      if (!digits.includes(d)) digits.push(d);
    }
    const n = Number(digits.join(''));
    const r = rng();
    const choices = digits.map((d, i) => ({ d, p: 3 - i })).filter((x) => x.d > 0);
    const { d, p } = pickOne(rng, choices);
    const value = d * 10 ** p;
    if (r < 0.6) {
      const q = pick(rng, {
        key: `val${n}-${p}`,
        prompt: `What is the value of the ${d} in ${fmt(n)}?`,
        hint: `Find the place of the ${d}: ones, tens, hundreds or thousands.`,
        summary: `In ${fmt(n)}, the ${d} is in the ${PLACE_NAMES[p]} place: ${fmt(value)}`,
        right: { id: String(value), text: fmt(value) },
        wrong: [0, 1, 2, 3].filter((x) => x !== p).map((x) => ({ id: String(d * 10 ** x), text: fmt(d * 10 ** x) })),
      });
      // Smallest to largest reads well: 7, 70, 700, 7,000.
      return inOrder(q, [0, 1, 2, 3].map((x) => String(d * 10 ** x)));
    }
    if (r < 0.8) {
      return numberQ({
        key: `digit${p}-${n}`,
        prompt: `What digit is in the ${PLACE_NAMES[p]} place in ${fmt(n)}?`,
        hint: 'From the right: ones, tens, hundreds, thousands.',
        summary: `In ${fmt(n)}, the ${PLACE_NAMES[p]} digit is ${d}`,
        answer: d,
      });
    }
    const parts = expandedParts(n);
    return numberQ({
      key: `sum${n}`,
      prompt: `${parts.map(fmt).join(' + ')} = ?`,
      say: `${parts.map(fmt).join(' plus ')} is what number?`,
      hint: 'Write the thousands, hundreds, tens and ones digits. A place with none gets a 0.',
      summary: `${parts.map(fmt).join(' + ')} = ${fmt(n)}`,
      answer: n,
    });
  },
};
