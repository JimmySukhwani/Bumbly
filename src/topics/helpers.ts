// Small helpers every topic maker uses.

import { randInt, shuffle, type Rng } from '../math/random';
import type { Prompt, TopicNumber, TopicOption, TopicPick, Visual } from './types';

export { randInt, shuffle, type Rng };

/** One item from a list. */
export const pickOne = <T>(rng: Rng, list: readonly T[]): T => list[Math.floor(rng() * list.length)];

/** n different items from a list (or all of them, shuffled, if n is bigger). */
export const pickSome = <T>(rng: Rng, list: readonly T[], n: number): T[] => shuffle(rng, [...list]).slice(0, n);

/** "1 apple", "3 apples" (adds s; pass the plural for others). */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** 1234 -> "1,234" */
export const fmt = (n: number) => n.toLocaleString('en-US');

const ORDINAL_DENOMS: Record<number, [string, string]> = {
  2: ['half', 'halves'],
  3: ['third', 'thirds'],
  4: ['fourth', 'fourths'],
  6: ['sixth', 'sixths'],
  5: ['fifth', 'fifths'],
  8: ['eighth', 'eighths'],
  10: ['tenth', 'tenths'],
  12: ['twelfth', 'twelfths'],
  100: ['hundredth', 'hundredths'],
};

/** 3/4 -> "3 fourths"; 1/2 -> "1 half". */
export function fractionWords(num: number, den: number): string {
  const [one, many] = ORDINAL_DENOMS[den] ?? [`${den}th`, `${den}ths`];
  return `${num} ${num === 1 ? one : many}`;
}

/** The words for a denominator: 4 -> "fourths". */
export const partsName = (den: number) => (ORDINAL_DENOMS[den] ?? [`${den}th`, `${den}ths`])[1];

const p = (text: string, say?: string): Prompt => (say ? { text, say } : { text });

interface PickInput {
  key: string;
  prompt: string;
  /** Voice words, when they differ from the prompt */
  say?: string;
  hint: string;
  hintSay?: string;
  summary: string;
  visual?: Visual;
  /** The right choice first, then the wrong ones */
  right: TopicOption;
  wrong: TopicOption[];
  /**
   * Show the choices in this order instead of shuffled: a list of option ids
   * (['<', '=', '>'], ['Morning', 'Afternoon', 'Night']) or a rank (Number for small to big).
   */
  order?: string[] | ((id: string) => number);
}

/**
 * A tap-one question. Give the right choice and the wrong ones; this shuffles them
 * (unless an order is given) and drops wrong ones that repeat the right one.
 */
export function pick(rng: Rng, o: PickInput): TopicPick {
  const seen = new Set<string>([optId(o.right)]);
  const wrong = o.wrong.filter((w) => {
    const id = optId(w);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const all = [o.right, ...wrong].map((x, i) => ({ ...x, id: x.id || `o${i}` }));
  const options = shuffle(rng, all);
  const q: TopicPick = {
    kind: 'pick',
    key: o.key,
    prompt: p(o.prompt, o.say),
    hint: p(o.hint, o.hintSay),
    summary: o.summary,
    visual: o.visual,
    options,
    answer: options.indexOf(all[0]),
  };
  return o.order ? inOrder(q, o.order) : q;
}

/**
 * Puts a question's choices in a set order, keeping the right answer marked.
 * The right answer lands wherever the order puts it, never always first.
 */
export function inOrder(q: TopicPick, order: string[] | ((id: string) => number)): TopicPick {
  const rank = typeof order === 'function' ? order : (id: string) => order.indexOf(id);
  const right = q.options[q.answer];
  const options = [...q.options].sort((a, b) => rank(a.id) - rank(b.id));
  return { ...q, options, answer: options.indexOf(right) };
}

/** Text choices from numbers: [7, 6, 8] -> options. */
export const nums = (...ns: number[]): TopicOption[] => ns.map((n) => ({ id: String(n), text: fmt(n) }));
export const opt = (text: string, say?: string): TopicOption => ({ id: text, text, say });

function optId(o: TopicOption): string {
  return o.id || o.text || JSON.stringify(o.visual);
}

interface NumberInput {
  key: string;
  prompt: string;
  say?: string;
  hint: string;
  hintSay?: string;
  summary: string;
  visual?: Visual;
  answer: number;
  before?: string;
  after?: string;
}

/** A type-the-number question. */
export function numberQ(o: NumberInput): TopicNumber {
  return {
    kind: 'number',
    key: o.key,
    prompt: p(o.prompt, o.say),
    hint: p(o.hint, o.hintSay),
    summary: o.summary,
    visual: o.visual,
    answer: o.answer,
    before: o.before,
    after: o.after,
  };
}

/** Wrong answers near the right one, never below min: near(rng, 7, 3) -> e.g. [6, 9, 8]. */
export function near(rng: Rng, right: number, count: number, spread = 3, min = 0): number[] {
  const out = new Set<number>();
  for (let tries = 0; out.size < count && tries < 200; tries++) {
    const d = randInt(rng, 1, spread) * (rng() < 0.5 ? -1 : 1);
    const n = right + d;
    if (n >= min && n !== right) out.add(n);
  }
  return [...out];
}

/** 9 quarters -> "2 1/4"; 4 halves -> "2". */
export function mixedLabel(units: number, denom: number): string {
  const whole = Math.floor(units / denom);
  const rest = units % denom;
  if (rest === 0) return String(whole);
  const [n, d] = denom === 4 && rest === 2 ? [1, 2] : [rest, denom];
  return whole ? `${whole} ${n}/${d}` : `${n}/${d}`;
}
