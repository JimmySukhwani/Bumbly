// Counting (Pre-K to 1st): how many, find the number, teen numbers, count on and back.
// Georgia: K.NR.1–K.NR.4, 1.NR.1; GELDS CD-MA1.

import { near, nums, numberQ, pick, pickOne, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';

/** Pictures to count, with their names for the voice. */
export const THINGS = [
  { emoji: '🍎', one: 'apple', many: 'apples' },
  { emoji: '⭐', one: 'star', many: 'stars' },
  { emoji: '⚽', one: 'ball', many: 'balls' },
  { emoji: '🦆', one: 'duck', many: 'ducks' },
  { emoji: '🐟', one: 'fish', many: 'fish' },
  { emoji: '🚗', one: 'car', many: 'cars' },
  { emoji: '🌸', one: 'flower', many: 'flowers' },
  { emoji: '🍪', one: 'cookie', many: 'cookies' },
  { emoji: '🐝', one: 'bee', many: 'bees' },
  { emoji: '🎈', one: 'balloon', many: 'balloons' },
] as const;

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

function howMany(rng: Rng, min: number, max: number, choices: number) {
  const n = randInt(rng, min, max);
  const t = pickOne(rng, THINGS);
  return pick(rng, {
    key: `${t.emoji}${n}`,
    prompt: `How many ${t.many}?`,
    hint: `Touch each ${t.one} and count: 1, 2, 3…`,
    summary: `${n} ${n === 1 ? t.one : t.many}`,
    visual: { kind: 'objects', groups: [{ emoji: t.emoji, n }] },
    right: { id: String(n), text: String(n) },
    wrong: nums(...near(rng, n, choices - 1, 2, 1)),
  });
}

export const makers: Record<string, Maker> = {
  'count-5': (rng) => howMany(rng, 1, 5, 3),
  'count-10': (rng) => howMany(rng, 1, 10, 3),
  'count-20': (rng) => howMany(rng, 8, 20, 4),

  'numeral-10': (rng) => {
    const n = randInt(rng, 0, 10);
    return pick(rng, {
      key: `find${n}`,
      prompt: `Find the number ${WORDS[n]}.`,
      hint: `${WORDS[n][0].toUpperCase()}${WORDS[n].slice(1)} looks like this: ${n}`,
      summary: `${WORDS[n]} is ${n}`,
      right: { id: String(n), text: String(n) },
      wrong: nums(...near(rng, n, 2, 4, 0)),
    });
  },

  teen: (rng) => {
    const n = randInt(rng, 11, 19);
    const more = n - 10;
    if (rng() < 0.5) {
      return pick(rng, {
        key: `teen-frames${n}`,
        prompt: 'How many dots?',
        hint: `One full ten frame is 10. Then count on: 11, 12…`,
        summary: `10 and ${more} more is ${n}`,
        visual: { kind: 'tenframes', n },
        right: { id: String(n), text: String(n) },
        wrong: nums(...near(rng, n, 3, 2, 10)),
      });
    }
    return pick(rng, {
      key: `teen-words${n}`,
      prompt: `10 and ${more} more is…`,
      say: `Ten and ${more} more is how many?`,
      hint: `Start at 10 and count on ${more}.`,
      summary: `10 and ${more} more is ${n}`,
      visual: { kind: 'tenframes', n },
      right: { id: String(n), text: String(n) },
      // Forgetting the ten (just "more") is the usual slip.
      wrong: nums(...near(rng, n, 2, 2, 11), more),
    });
  },

  'next-100': (rng) => {
    // Count by ones, or by tens from 10 (K.NR.2.1).
    if (rng() < 0.3) {
      const start = randInt(rng, 1, 6) * 10;
      const items = [start, start + 10, start + 20].map(String);
      const answer = start + 30;
      return numberQ({
        key: `tens${start}`,
        prompt: 'Count by tens. What comes next?',
        hint: `Each number is 10 more: ${items.join(', ')}…`,
        summary: `${items.join(', ')}, ${answer}`,
        visual: { kind: 'sequence', items: [...items, '?'] },
        answer,
      });
    }
    const start = randInt(rng, 1, 96);
    const items = [start, start + 1, start + 2].map(String);
    return numberQ({
      key: `ones${start}`,
      prompt: 'What number comes next?',
      hint: `Count on by one from ${start + 2}.`,
      summary: `${items.join(', ')}, ${start + 3}`,
      visual: { kind: 'sequence', items: [...items, '?'] },
      answer: start + 3,
    });
  },

  'one-more': (rng) => {
    const up = rng() < 0.5;
    const n = up ? randInt(rng, 1, 19) : randInt(rng, 2, 20);
    const answer = up ? n + 1 : n - 1;
    const word = up ? 'more' : 'less';
    return numberQ({
      key: `${word}${n}`,
      prompt: `What is one ${word} than ${n}?`,
      hint: up ? `Count on one from ${n}.` : `Count back one from ${n}.`,
      summary: `One ${word} than ${n} is ${answer}`,
      visual: n <= 10 ? { kind: 'objects', groups: [{ emoji: '🔵', n }] } : undefined,
      answer,
    });
  },

  'next-120': (rng) => {
    const back = rng() < 0.4;
    if (back) {
      const start = randInt(rng, 24, 120);
      const items = [start, start - 1, start - 2].map(String);
      return numberQ({
        key: `back${start}`,
        prompt: 'Count back. What comes next?',
        hint: `Each number is one less. What is one less than ${start - 2}?`,
        summary: `${items.join(', ')}, ${start - 3}`,
        visual: { kind: 'sequence', items: [...items, '?'] },
        answer: start - 3,
      });
    }
    const start = randInt(rng, 20, 117);
    const items = [start, start + 1, start + 2].map(String);
    return numberQ({
      key: `on${start}`,
      prompt: 'What number comes next?',
      hint: `Count on by one from ${start + 2}.`,
      summary: `${items.join(', ')}, ${start + 3}`,
      visual: { kind: 'sequence', items: [...items, '?'] },
      answer: start + 3,
    });
  },
};
