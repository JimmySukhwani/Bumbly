// The question shapes every Science focus is built from (PLAN.md section 7b):
// sort into a bin, pick the picture, true or false, pick the word, and diagrams.
// Each maker is pure for a given rng and has exactly one right answer.

import { pick, pickOne, pickSome, shuffle, type Rng } from '../topics/helpers';
import type { TopicOption, TopicPick, Visual } from '../topics/types';
import type { Diagram } from './types';

export type Maker = (rng: Rng) => TopicPick;

/** A picture with its name: "🔑 metal key". */
export interface Thing {
  /** Emoji shown large; a caption under it names it */
  e: string;
  /** Name: the caption, and what the voice reads */
  n: string;
}

export const sci = (d: Diagram): Visual => ({ kind: 'sci', sci: d });
export const scene = (t: Thing): Visual => ({ kind: 'scene', emoji: t.e, caption: t.n });
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** A picture answer button. */
export const picOpt = (t: Thing): TopicOption => ({ id: slug(t.n), visual: scene(t), say: t.n });
/** A word answer button. */
export const wordOpt = (text: string): TopicOption => ({ id: slug(text), text });

/** "e name" written compactly: T('🔑', 'metal key'). */
export const T = (e: string, n: string): Thing => ({ e, n });

/** Things split into bins, such as living / not living. Each thing sits in exactly one bin. */
export interface Bins {
  /** Bin names in the order the buttons show them: ['Living', 'Not living'] */
  names: string[];
  /** Things in each bin, same order as names */
  items: Thing[][];
}

const binOf = (b: Bins, t: Thing) => b.items.findIndex((list) => list.includes(t));

/** One right answer: a thing (by name) may sit in only one bin, and every bin needs things. */
export function checkBins(b: Bins): Bins {
  const seen = new Map<string, number>();
  b.items.forEach((list, i) => {
    if (list.length === 0) throw new Error(`Science bin "${b.names[i]}" is empty`);
    for (const t of list) {
      const was = seen.get(t.n);
      if (was !== undefined && was !== i) throw new Error(`"${t.n}" is in two bins: ${b.names[was]} and ${b.names[i]}`);
      seen.set(t.n, i);
    }
  });
  return b;
}

/**
 * "Is a 🐶 dog living or not living?" One thing, the bins as buttons (always in the same order).
 * hint: a clue for the thing's own bin.
 */
export function sortQ(
  b: Bins,
  o: { ask: (t: Thing) => string; say?: (t: Thing) => string; hint: (bin: number, t: Thing) => string },
): Maker {
  checkBins(b);
  const all = b.items.flat();
  return (rng) => {
    const t = pickOne(rng, all);
    const bin = binOf(b, t);
    return pick(rng, {
      key: `sort:${slug(b.names.join('-'))}:${slug(t.n)}`,
      prompt: o.ask(t),
      say: o.say?.(t),
      hint: o.hint(bin, t),
      summary: `${t.n}: ${b.names[bin].toLowerCase()}`,
      visual: scene(t),
      right: wordOpt(b.names[bin]),
      wrong: b.names.filter((_, i) => i !== bin).map(wordOpt),
      order: b.names.map(slug),
    });
  };
}

/**
 * "Which one is living?" One thing from a bin and up to `n - 1` from the other bins, as pictures.
 * bins: which bins can be asked about (all when absent).
 */
export function whichQ(
  b: Bins,
  o: { ask: (bin: number) => string; hint: (bin: number) => string; n?: number; bins?: number[] },
): Maker {
  checkBins(b);
  const n = o.n ?? 3;
  const asked = o.bins ?? b.names.map((_, i) => i);
  return (rng) => {
    const bin = pickOne(rng, asked);
    const right = pickOne(rng, b.items[bin]);
    const others = b.items.filter((_, i) => i !== bin).flat();
    const wrong = pickSome(rng, others, n - 1);
    return pick(rng, {
      key: `which:${slug(b.names[bin])}:${slug(right.n)}:${wrong.map((w) => slug(w.n)).sort().join(',')}`,
      prompt: o.ask(bin),
      hint: o.hint(bin),
      summary: right.n,
      right: picOpt(right),
      wrong: wrong.map(picOpt),
    });
  };
}

/** A true-or-false fact: [statement, true?, why]. why is the hint. Optional picture. */
export type TF = [string, boolean, string, string?];

/** True / False, or Yes / No for Pre-K and K. The buttons keep their order. */
export function tfQ(list: TF[], yesNo = false): Maker {
  const [yes, no] = yesNo ? ['Yes', 'No'] : ['True', 'False'];
  return (rng) => {
    const [s, t, why, e] = pickOne(rng, list);
    return pick(rng, {
      key: `tf:${slug(s)}`,
      prompt: yesNo ? `${s} Yes or no?` : `True or false? ${s}`,
      hint: why,
      summary: `${t ? yes : no}: ${s}`,
      visual: e ? { kind: 'scene', emoji: e } : undefined,
      right: wordOpt(t ? yes : no),
      wrong: [wordOpt(t ? no : yes)],
      order: [slug(yes), slug(no)],
    });
  };
}

/**
 * A written question: [question, right answer, wrong answers, hint, picture?].
 * Up to 3 wrong answers are shown (picked from the list).
 */
export type Q = [string, string, string[], string, (string | Visual)?];

export function bankQ(list: Q[], o: { order?: string[] } = {}): Maker {
  return (rng) => {
    const [q, a, wrong, hint, pic] = pickOne(rng, list);
    return pick(rng, {
      key: `q:${slug(q)}`,
      prompt: q,
      hint,
      summary: `${q.replace(/\s*…$|\?$/, '')} — ${a}`,
      visual: typeof pic === 'string' ? { kind: 'scene', emoji: pic } : pic,
      right: wordOpt(a),
      wrong: pickSome(rng, wrong, 3).map(wordOpt),
      order: o.order?.map(slug),
    });
  };
}

/** A question answered with a picture: [question, right thing, wrong things, hint]. */
export type PQ = [string, Thing, Thing[], string];

export function picQ(list: PQ[]): Maker {
  return (rng) => {
    const [q, a, wrong, hint] = pickOne(rng, list);
    return pick(rng, {
      key: `p:${slug(q)}:${slug(a.n)}`,
      prompt: q,
      hint,
      summary: `${q.replace(/\?$/, '')} — ${a.n}`,
      right: picOpt(a),
      wrong: pickSome(rng, wrong, 3).map(picOpt),
    });
  };
}

/** Keeps only n buttons (the right one and n - 1 others), in their order. For sorts with many bins. */
export function few(m: Maker, n: number): Maker {
  return (rng) => {
    const q = m(rng);
    if (q.options.length <= n) return q;
    const others = q.options.map((_, i) => i).filter((i) => i !== q.answer);
    const keep = new Set([q.answer, ...pickSome(rng, others, n - 1)]);
    const options = q.options.filter((_, i) => keep.has(i));
    return { ...q, options, answer: options.indexOf(q.options[q.answer]) };
  };
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "a dog", "an eagle", "an hour" (names that start with "the" or are already plural are left alone by the caller). */
export const art = (n: string) => `${/^(hour|honest)/i.test(n) || (/^[aeiou]/i.test(n) && !/^(uni|use|eu|one)/i.test(n)) ? 'an' : 'a'} ${n}`;

/** Several makers as one focus; weights say how often each is used. */
export function mix(...parts: [Maker, number][]): Maker {
  const total = parts.reduce((s, [, w]) => s + w, 0);
  return (rng) => {
    let r = rng() * total;
    for (const [m, w] of parts) {
      if ((r -= w) < 0) return m(rng);
    }
    return parts[parts.length - 1][0](rng);
  };
}

export { pick, pickOne, pickSome, shuffle, type Rng };
