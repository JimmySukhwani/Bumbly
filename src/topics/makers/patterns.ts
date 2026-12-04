// Patterns (Pre-K to 3rd): AB and longer repeating patterns, growing number patterns,
// add and subtract patterns, multiplication and odd/even patterns.
// Georgia: K.PAR.6.1, 1.PAR.3.2, 2.PAR.4.1–4.2, 3.PAR.3.1; GELDS CD-MA6.

import { fmt, numberQ, opt, pick, pickOne, pickSome, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicOption, TopicPick, TopicQuestion } from '../types';
import { inOrder } from './round';

export const PICS = [
  { emoji: '🍎', name: 'apple' },
  { emoji: '🍌', name: 'banana' },
  { emoji: '⭐', name: 'star' },
  { emoji: '🌙', name: 'moon' },
  { emoji: '🔴', name: 'red circle' },
  { emoji: '🔵', name: 'blue circle' },
  { emoji: '🟩', name: 'green square' },
  { emoji: '🟨', name: 'yellow square' },
  { emoji: '🐶', name: 'dog' },
  { emoji: '🐱', name: 'cat' },
  { emoji: '❤️', name: 'heart' },
  { emoji: '🌸', name: 'flower' },
  { emoji: '🚗', name: 'car' },
  { emoji: '⚽', name: 'ball' },
] as const;

type Pic = (typeof PICS)[number];

/** Pattern cores: letters stand for pictures. */
export const CORES = ['AB', 'AAB', 'ABB', 'ABC', 'AABB'] as const;

/** Repeats a core out to `len` items. */
export const repeatCore = <T>(core: T[], len: number): T[] => Array.from({ length: len }, (_, i) => core[i % core.length]);

function repeating(rng: Rng, core: string, prefix: string): TopicQuestion {
  const letters = [...new Set(core)];
  const pics = pickSome(rng, PICS, letters.length + 1);
  const pic = (ch: string) => pics[letters.indexOf(ch)];
  const unit = [...core].map(pic);
  const c = unit.length;
  // At least one full repeat and a bit more; at most 8 pictures so the row fits.
  const len = randInt(rng, c === 2 ? 4 : c + 3, Math.min(3 * c - 1, 8));
  const shown = repeatCore(unit, len);
  const next = unit[len % c];
  const asOpt = (p: Pic): TopicOption => ({ id: p.emoji, visual: { kind: 'scene', emoji: p.emoji }, say: p.name });
  const extra = pics[letters.length];
  const coreWords = unit.map((p) => p.name).join(', ');
  return pick(rng, {
    key: `${prefix}${core}-${unit.map((p) => p.emoji).join('')}-${len}`,
    prompt: 'What comes next?',
    say: 'What comes next in the pattern?',
    hint: `Say it out loud: ${coreWords}, ${coreWords}… What do you say next?`,
    summary: `${shown.map((p) => p.emoji).join(' ')} → ${next.emoji}`,
    visual: { kind: 'sequence', items: [...shown.map((p) => p.emoji), '?'] },
    right: asOpt(next),
    wrong: [...letters.map(pic).filter((p) => p !== next), extra].slice(0, 3).map(asOpt),
  });
}

// ---------- Number patterns ----------

function seq(start: number, step: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => start + i * step);
}

const ruleText = (step: number) => (step > 0 ? `Add ${fmt(step)}` : `Subtract ${fmt(-step)}`);
const countText = (step: number) => `Count ${step > 0 ? 'up' : 'down'} by ${Math.abs(step)}s`;

/** pick() with the choices in a set order (Yes before No, small to big), wherever the right one is. */
function pickOrdered(rng: Rng, o: Parameters<typeof pick>[1], order: readonly string[] | ((id: string) => number)): TopicPick {
  return inOrder(pick(rng, o), typeof order === 'function' ? order : (id) => order.indexOf(id));
}

function grow(rng: Rng): TopicQuestion {
  const size = pickOne(rng, [1, 2, 5, 10]);
  const down = rng() < 0.35;
  const step = down ? -size : size;
  let start = size === 5 ? 5 * randInt(rng, 0, 18) : randInt(rng, 0, 110 - 4 * size);
  if (size === 10) start = randInt(rng, 1, 70);
  if (down) start += 4 * size;
  const items = seq(start, step, 4);
  const next = start + 4 * step;
  if (rng() < 0.25) {
    const others = [1, 2, 5, 10].filter((x) => x !== size);
    const wrongSteps = [-step, ...pickSome(rng, others, 2).map((x) => (down ? -x : x))];
    return pick(rng, {
      key: `rule-${start}-${step}`,
      prompt: 'How does this pattern change?',
      hint: 'Look at the first two numbers. How much bigger or smaller is the second one?',
      summary: `${items.join(', ')}: ${countText(step).toLowerCase()}`,
      visual: { kind: 'sequence', items: items.map(String) },
      right: opt(countText(step)),
      wrong: wrongSteps.map((s) => opt(countText(s))),
    });
  }
  return numberQ({
    key: `next-${start}-${step}`,
    prompt: 'What number comes next?',
    hint: down ? `Each number is ${size} less. Count back ${size} from ${items[3]}.` : `Each number is ${size} more. Count on ${size} from ${items[3]}.`,
    summary: `${items.join(', ')}, ${next}`,
    visual: { kind: 'sequence', items: [...items.map(String), '?'] },
    answer: next,
  });
}

function addPatterns(rng: Rng): TopicQuestion {
  const size = pickOne(rng, [2, 3, 4, 5, 10, 20, 25, 50, 100]);
  const down = rng() < 0.4;
  const step = down ? -size : size;
  const span = 4 * size;
  let start = randInt(rng, 0, 1000 - span);
  if (size >= 10 && rng() < 0.6) start = size * Math.floor(start / size) + (size === 25 || size === 50 ? 0 : randInt(rng, 0, 9));
  start = Math.min(start, 1000 - span);
  if (down) start += span;
  const items = seq(start, step, 5);
  if (rng() < 0.2) {
    const wrong = [-step, step + (step > 0 ? 1 : -1), step * 2].map(ruleText);
    return pick(rng, {
      key: `rule-${start}-${step}`,
      prompt: 'What is the rule?',
      hint: 'Find the difference between two numbers next to each other. Is it getting bigger or smaller?',
      summary: `${items.map(fmt).join(', ')}: ${ruleText(step).toLowerCase()}`,
      visual: { kind: 'sequence', items: items.map(fmt) },
      right: opt(ruleText(step)),
      wrong: wrong.map((w) => opt(w)),
    });
  }
  const blank = rng() < 0.6 ? 4 : randInt(rng, 1, 3);
  return numberQ({
    key: `fill-${start}-${step}-${blank}`,
    prompt: blank === 4 ? 'What number comes next?' : 'What number is missing?',
    hint: `Find the rule from two numbers next to each other: ${fmt(items[blank === 1 ? 2 : 0])} to ${fmt(items[blank === 1 ? 3 : 1])}. Then use it.`,
    summary: `${ruleText(step)}: ${items.map(fmt).join(', ')}`,
    visual: { kind: 'sequence', items: items.map((x, i) => (i === blank ? '?' : fmt(x))) },
    answer: items[blank],
  });
}

function multPatterns(rng: Rng): TopicQuestion {
  const r = rng();
  if (r < 0.4) {
    const n = randInt(rng, 2, 10);
    const k = randInt(rng, 1, 6);
    const items = seq(n * k, n, 4);
    return numberQ({
      key: `mul-${n}-${k}`,
      prompt: 'What number comes next?',
      hint: `These are multiples of ${n}. Add ${n} to ${items[3]}, or think ${k + 4} × ${n}.`,
      hintSay: `These are multiples of ${n}. Add ${n} to ${items[3]}.`,
      summary: `Multiples of ${n}: ${items.join(', ')}, ${n * (k + 4)}`,
      visual: { kind: 'sequence', items: [...items.map(String), '?'] },
      answer: n * (k + 4),
    });
  }
  if (r < 0.55) {
    const a = pickOne(rng, [1, 2, 3, 5]);
    const items = [a, 2 * a, 4 * a, 8 * a];
    return numberQ({
      key: `dbl-${a}`,
      prompt: 'Each number is double the one before. What comes next?',
      hint: `Double ${8 * a}: ${8 * a} + ${8 * a}.`,
      summary: `${items.join(', ')}, ${16 * a} (× 2 each time)`,
      visual: { kind: 'sequence', items: [...items.map(String), '?'] },
      answer: 16 * a,
    });
  }
  if (r < 0.75) {
    // What is the rule? Adding the same number, or multiplying by 2.
    const doubling = rng() < 0.35;
    if (doubling) {
      const a = pickOne(rng, [1, 2, 3, 5]);
      const items = [a, 2 * a, 4 * a, 8 * a];
      return pick(rng, {
        key: `rule-dbl-${a}`,
        prompt: 'What is the rule?',
        hint: 'Check the rule on every step, not just the first one.',
        summary: `${items.join(', ')}: multiply by 2`,
        visual: { kind: 'sequence', items: items.map(String) },
        right: opt('Multiply by 2'),
        wrong: [opt(`Add ${a}`), opt(`Add ${2 * a}`), opt('Multiply by 4')],
      });
    }
    const n = randInt(rng, 3, 10);
    const items = seq(n, n, 4);
    return pick(rng, {
      key: `rule-add-${n}`,
      prompt: 'What is the rule?',
      hint: 'Check the rule on every step, not just the first one.',
      summary: `${items.join(', ')}: add ${n} (multiples of ${n})`,
      visual: { kind: 'sequence', items: items.map(String) },
      right: opt(`Add ${n}`),
      wrong: [opt('Multiply by 2'), opt(`Add ${2 * n}`), opt(`Multiply by ${n}`)],
    });
  }
  const a = randInt(rng, 2, 10);
  const b = randInt(rng, 2, 10);
  const even = (a * b) % 2 === 0;
  return pickOrdered(rng, {
    key: `eo-${a}x${b}`,
    prompt: `Is the product ${a} × ${b} even or odd?`,
    say: `Is ${a} times ${b} even or odd?`,
    hint: 'Even × any number is even. Odd × odd is odd.',
    hintSay: 'An even number times any number is even. Odd times odd is odd.',
    summary: `${a} × ${b} = ${a * b}, ${even ? 'even' : 'odd'}`,
    right: opt(even ? 'Even' : 'Odd'),
    wrong: [opt(even ? 'Odd' : 'Even')],
  }, ['Even', 'Odd']);
}

export const makers: Record<string, Maker> = {
  ab: (rng) => repeating(rng, 'AB', ''),
  'repeat-4': (rng) => repeating(rng, pickOne(rng, CORES), 'k'),
  grow,
  'add-patterns': addPatterns,
  'mult-patterns': multPatterns,
};
