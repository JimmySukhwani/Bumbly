// Compare numbers (Pre-K to 3rd): more or fewer, greater or less, <, = and >.
// Georgia: K.NR.4.2, 1.NR.1.3, 2.NR.1.3, 3.NR.1; GELDS CD-MA2.

import { fmt, nums, opt, pick, pickOne, pickSome, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicOption, TopicPick } from '../types';
import { THINGS } from './count';

export type Sign = '<' | '=' | '>';

export const signOf = (a: number, b: number): Sign => (a < b ? '<' : a > b ? '>' : '=');

const SIGN_WORDS: Record<Sign, string> = { '<': 'is less than', '=': 'is equal to', '>': 'is greater than' };

/** The three sign buttons, always in the order < = >. */
const SIGNS: TopicOption[] = [opt('<', 'less than'), opt('=', 'equal to'), opt('>', 'greater than')];

/**
 * Two numbers to compare from lo to hi. Often close ones (same first digit, or the
 * same digits swapped), because those are where kids slip; sometimes equal.
 */
function twoNumbers(rng: Rng, lo: number, hi: number): [number, number] {
  const r = rng();
  const a = randInt(rng, lo, hi);
  if (r < 0.15) return [a, a];
  if (r < 0.35) {
    // Same digits, swapped: 47 and 74, 352 and 325.
    const d = String(a).split('');
    const i = randInt(rng, 0, d.length - 2);
    const j = randInt(rng, i + 1, d.length - 1);
    [d[i], d[j]] = [d[j], d[i]];
    const b = Number(d.join(''));
    if (d[0] !== '0' && b !== a && b >= lo && b <= hi) return [a, b];
  }
  if (r < 0.65) {
    // Same leading digit(s): only a later place decides.
    const keep = 10 ** Math.max(1, String(a).length - 1 - (rng() < 0.5 ? 1 : 0));
    const base = Math.floor(a / keep) * keep;
    const b = base + randInt(rng, 0, keep - 1);
    if (b !== a && b >= lo && b <= hi) return [a, b];
  }
  let b = randInt(rng, lo, hi);
  if (b === a) b = a === hi ? a - 1 : a + 1;
  return [a, b];
}

export { inOrder } from '../helpers';
import { inOrder } from '../helpers';

/** "Which sign goes in the box?" for two numbers. */
function signQuestion(rng: Rng, a: number, b: number, hint: string): TopicPick {
  const s = signOf(a, b);
  const q = pick(rng, {
    key: `${a}?${b}`,
    prompt: 'Which sign goes in the box?',
    say: `Compare ${fmt(a)} and ${fmt(b)}. Is it less than, equal to, or greater than?`,
    hint,
    summary: `${fmt(a)} ${s} ${fmt(b)}`,
    visual: { kind: 'sequence', items: [fmt(a), '?', fmt(b)] },
    right: SIGNS.find((o) => o.id === s)!,
    wrong: SIGNS.filter((o) => o.id !== s),
  });
  return inOrder(q, ['<', '=', '>']);
}

/** "Which number is greatest?" from 3 or 4 numbers that look alike. */
function extremeOf(rng: Rng, lo: number, hi: number, count: number, hint: string) {
  const most = rng() < 0.6;
  const base = randInt(rng, lo, hi);
  const set = new Set<number>([base]);
  for (let tries = 0; set.size < count && tries < 100; tries++) {
    const [, b] = twoNumbers(rng, lo, hi);
    // Keep them close: same thousands digit when we can.
    const close = Math.floor(base / 1000) * 1000 + (b % 1000);
    set.add(rng() < 0.6 && close >= lo && close <= hi ? close : b);
  }
  const list = [...set];
  const right = most ? Math.max(...list) : Math.min(...list);
  const word = most ? 'greatest' : 'least';
  const sorted = [...list].sort((x, y) => x - y);
  return pick(rng, {
    key: `${word}-${sorted.join(',')}`,
    prompt: `Which number is the ${word}?`,
    hint,
    summary: `${fmt(right)} is the ${word} of ${sorted.map(fmt).join(', ')}`,
    right: { id: String(right), text: fmt(right) },
    wrong: nums(...list.filter((n) => n !== right)),
  });
}

export const makers: Record<string, Maker> = {
  'more-fewer': (rng) => {
    const [ta, tb] = pickSome(rng, THINGS, 2);
    let a = randInt(rng, 1, 10);
    let b = randInt(rng, 1, 10);
    // Pre-K: the groups differ by at least 2 so the difference can be seen.
    while (Math.abs(a - b) < 2) {
      a = randInt(rng, 1, 10);
      b = randInt(rng, 1, 10);
    }
    const more = rng() < 0.5;
    const word = more ? 'more' : 'fewer';
    const right = more ? Math.max(a, b) : Math.min(a, b);
    const other = right === a ? b : a;
    const group = (t: (typeof THINGS)[number], n: number): TopicOption => ({
      id: String(n),
      visual: { kind: 'objects', groups: [{ emoji: t.emoji, n }] },
      say: `the ${t.many}`,
    });
    return pick(rng, {
      key: `${word}${Math.max(a, b)}-${Math.min(a, b)}`,
      prompt: `Which has ${word}?`,
      hint: 'Match them up, one with one. The group with some left over has more.',
      summary: `${right} is ${more ? 'more' : 'fewer'} than ${other}`,
      right: group(right === a ? ta : tb, right),
      wrong: [group(right === a ? tb : ta, other)],
    });
  },

  'compare-10': (rng) => {
    const r = rng();
    if (r < 0.5) {
      // Two groups in one picture: greater than, less than, or equal to.
      const [ta, tb] = pickSome(rng, THINGS, 2);
      const a = randInt(rng, 1, 10);
      const b = rng() < 0.2 ? a : randInt(rng, 1, 10);
      const s = signOf(a, b);
      const words: TopicOption[] = [opt('greater than'), opt('less than'), opt('equal to')];
      const rightText = s === '>' ? 'greater than' : s === '<' ? 'less than' : 'equal to';
      const q = pick(rng, {
        key: `groups${a}-${b}`,
        prompt: `The number of ${ta.many} is ___ the number of ${tb.many}.`,
        say: `Count the ${ta.many} and the ${tb.many}. Is the number of ${ta.many} greater than, less than, or equal to the number of ${tb.many}?`,
        hint: `Count each group. Then match them up, one ${ta.one} with one ${tb.one}.`,
        summary: `${a} ${SIGN_WORDS[s]} ${b}`,
        visual: {
          kind: 'objects',
          groups: [
            { emoji: ta.emoji, n: a, label: ta.many },
            { emoji: tb.emoji, n: b, label: tb.many },
          ],
        },
        right: words.find((w) => w.id === rightText)!,
        wrong: words.filter((w) => w.id !== rightText),
      });
      return inOrder(q, words.map((w) => w.id));
    }
    // Two numerals: which is greater (or less)?
    const a = randInt(rng, 0, 10);
    let b = randInt(rng, 0, 10);
    if (b === a) b = a === 10 ? 9 : a + 1;
    const greater = rng() < 0.5;
    const word = greater ? 'greater' : 'less';
    const right = greater ? Math.max(a, b) : Math.min(a, b);
    const other = right === a ? b : a;
    const q = pick(rng, {
      key: `${word}${Math.min(a, b)}-${Math.max(a, b)}`,
      prompt: `Which number is ${word}?`,
      hint: 'Count from 1. The number you say later is greater.',
      summary: `${right} is ${word} than ${other}`,
      right: { id: String(right), text: String(right) },
      wrong: nums(other),
    });
    return inOrder(q, [String(Math.min(a, b)), String(Math.max(a, b))]);
  },

  'compare-100': (rng) => {
    const [a, b] = twoNumbers(rng, 10, 100);
    return signQuestion(rng, a, b, 'Compare the tens first. If the tens are the same, compare the ones. The open side of the sign faces the greater number.');
  },

  'compare-1000': (rng) => {
    const [a, b] = twoNumbers(rng, rng() < 0.15 ? 10 : 100, 999);
    return signQuestion(rng, a, b, 'Compare the hundreds first, then the tens, then the ones. The open side of the sign faces the greater number.');
  },

  'compare-10000': (rng) => {
    const hint = 'Line up the places. Compare the thousands first, then hundreds, then tens, then ones.';
    if (rng() < 0.35) return extremeOf(rng, 1000, 9999, pickOne(rng, [3, 4]), hint);
    const [a, b] = twoNumbers(rng, 1000, 9999);
    return signQuestion(rng, a, b, `${hint} The open side of the sign faces the greater number.`);
  },
};
