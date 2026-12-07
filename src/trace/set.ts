// What to trace (PLAN.md 4b): letters, numbers and short words, Pre-K and K.

import type { GradeId } from '../curriculum';
import { seededRng, shuffle } from '../math/random';
import type { Kid } from '../profiles/model';
import { GLYPHS } from './glyphs';

export type TraceFocus = 'trace-letters' | 'trace-words' | 'trace-numbers';
export const TRACE_FOCUSES: readonly TraceFocus[] = ['trace-letters', 'trace-words', 'trace-numbers'];
export const isTraceFocus = (id: string): id is TraceFocus => (TRACE_FOCUSES as readonly string[]).includes(id);

export interface TraceTarget {
  /** Unique within a focus */
  key: string;
  /** The characters to trace: "B", "7", "10", "cat" */
  text: string;
  /** Shown above the writing lines */
  prompt: string;
  /** Read out when the item appears */
  say: string;
  /** Said when it is done: "B!", "cat!" */
  cheer: string;
  /** End screen: "big B", "cat" */
  summary: string;
  emoji?: string;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';

/** Short words with a picture. Every letter here has strokes in glyphs.ts. */
export const TRACE_WORDS: { w: string; emoji: string }[] = [
  { w: 'cat', emoji: '🐱' },
  { w: 'dog', emoji: '🐶' },
  { w: 'sun', emoji: '☀️' },
  { w: 'mom', emoji: '👩' },
  { w: 'dad', emoji: '👨' },
  { w: 'hat', emoji: '🎩' },
  { w: 'pig', emoji: '🐷' },
  { w: 'bed', emoji: '🛏️' },
  { w: 'bus', emoji: '🚌' },
  { w: 'red', emoji: '🔴' },
  { w: 'big', emoji: '🐘' },
  { w: 'up', emoji: '⬆️' },
  { w: 'me', emoji: '🙋' },
  { w: 'bee', emoji: '🐝' },
  { w: 'fox', emoji: '🦊' },
  { w: 'egg', emoji: '🥚' },
  { w: 'cup', emoji: '🥤' },
  { w: 'box', emoji: '📦' },
];

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

export function letterTarget(ch: string): TraceTarget {
  const big = ch === ch.toUpperCase();
  const kind = big ? 'big' : 'small';
  return {
    key: `letter-${big ? 'big' : 'small'}-${ch}`,
    text: ch,
    prompt: `Trace the ${kind} letter ${ch}.`,
    say: `Trace the ${kind} letter ${ch.toUpperCase()}.`,
    cheer: `${kind === 'big' ? 'Big' : 'Small'} ${ch.toUpperCase()}!`,
    summary: `${kind} ${ch}`,
  };
}

export function numberTarget(n: number): TraceTarget {
  return {
    key: `number-${n}`,
    text: String(n),
    prompt: `Trace the number ${n}.`,
    say: `Trace the number ${NUMBER_WORDS[n] ?? n}.`,
    cheer: `${n}!`,
    summary: `number ${n}`,
  };
}

export function wordTarget(w: string, emoji?: string): TraceTarget {
  return { key: `word-${w}`, text: w, prompt: `Trace the word “${w}”.`, say: `Trace the word ${w}.`, cheer: `${w}!`, summary: w, emoji };
}

/**
 * The child's name as a word to trace, when it is a real name made of plain letters
 * and short enough to fit: "Georgia". Placeholders like "Kid 1" are left out.
 */
export function nameWord(name: string | undefined): string | null {
  const n = name?.trim() ?? '';
  if (!/^[A-Za-z]{2,8}$/.test(n) || /^kid$/i.test(n)) return null;
  return n[0].toUpperCase() + n.slice(1).toLowerCase();
}

/** Every different thing a focus can ask for. */
export function tracePool(focus: TraceFocus, kidName?: string): TraceTarget[] {
  if (focus === 'trace-numbers') return Array.from({ length: 11 }, (_, n) => numberTarget(n));
  if (focus === 'trace-letters') return [...UPPER, ...LOWER].map(letterTarget);
  const name = nameWord(kidName);
  const words = TRACE_WORDS.map((x) => wordTarget(x.w, x.emoji));
  return name ? [{ ...wordTarget(name, '⭐'), key: 'word-name', prompt: `Trace your name: ${name}.`, say: `Trace your name, ${name}.` }, ...words] : words;
}

export interface TraceSetOptions {
  focus: TraceFocus;
  count: number;
  seed: number;
  kidName?: string;
  /** Fill up with repeats when the pool is smaller than count (on screen yes, on paper no) */
  repeats?: boolean;
}

/**
 * A set: different items in a random order. Letters come as capitals first in the
 * first half of a set, the way Pre-K learns them. The child's name, if any, comes first.
 */
export function makeTraceSet(o: TraceSetOptions): TraceTarget[] {
  const rng = seededRng(o.seed);
  const pool = tracePool(o.focus, o.kidName);
  let order: TraceTarget[];
  if (o.focus === 'trace-letters') {
    const caps = shuffle(rng, pool.filter((t) => t.text === t.text.toUpperCase()));
    const small = shuffle(rng, pool.filter((t) => t.text !== t.text.toUpperCase()));
    const half = Math.ceil(Math.min(o.count, pool.length) / 2);
    const first = caps.slice(0, half);
    order = [...first, ...small.slice(0, Math.min(o.count, pool.length) - first.length)];
  } else {
    const named = pool.filter((t) => t.key === 'word-name');
    order = [...named, ...shuffle(rng, pool.filter((t) => t.key !== 'word-name'))];
  }
  const out = order.slice(0, o.count);
  if (o.repeats !== false) {
    while (out.length < o.count) out.push(...shuffle(rng, pool).slice(0, o.count - out.length));
  }
  return out;
}

/** Characters with no strokes (a check for tests). */
export const missingGlyphs = (t: TraceTarget) => [...t.text].filter((c) => !GLYPHS[c]);

export interface TraceSetup {
  focus: TraceFocus;
  count: number;
  grade: GradeId;
}

/** The tracing focus a kid's current settings point at, or null. */
export function traceSetupOf(kid: Kid): TraceSetup | null {
  if (kid.subject === 'english' && kid.english.skill === 'letters' && isTraceFocus(kid.english.focus)) {
    return { focus: kid.english.focus, count: kid.english.count, grade: kid.english.grade };
  }
  if (kid.subject === 'math' && kid.math.topic === 'count' && isTraceFocus(kid.math.focus)) {
    return { focus: kid.math.focus, count: kid.math.count, grade: kid.grade };
  }
  return null;
}
