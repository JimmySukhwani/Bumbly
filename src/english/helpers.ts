import type { GradeId } from '../curriculum';
import { shuffle, type Rng } from '../math/random';
import { LETTER_SOUND, PICTURE_WORDS, WORDS, type Word, type WordTag } from './bank';
import { slashed } from './phonemes';
import type { BuildQuestion, Option, PickQuestion, Prompt, SayPart } from './types';

/** Things about the child a question can use. */
export interface MakeContext {
  /** The child's name, if it is a real one (not "Kid 1") */
  kidName?: string;
}

/** Makes the questions for one focus: a pool of items, and a question from each. */
export interface Maker<T> {
  pool: (grade: GradeId, ctx: MakeContext) => T[];
  id: (item: T) => string;
  make: (item: T, rng: Rng, grade: GradeId, ctx: MakeContext) => Omit<PickQuestion, 'key'> | Omit<BuildQuestion, 'key'>;
}

/** Text for the voice: no bold marks, and a blank is said as "blank". */
export const speakable = (s: string) => s.replace(/\*\*/g, '').replace(/_{3,}/g, 'blank');

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- small helpers ----------

/** Up to n items from a list, preferring the first list, without repeats. */
export function choose<T>(rng: Rng, n: number, preferred: T[], rest: T[] = []): T[] {
  const out: T[] = [];
  for (const x of [...shuffle(rng, preferred), ...shuffle(rng, rest)]) {
    if (out.length >= n) break;
    if (!out.includes(x)) out.push(x);
  }
  return out;
}

/** Spoken parts as text: sounds show as /m/, pauses as "…". */
export function sayText(parts: SayPart[]): string {
  return parts
    .map((x) => (typeof x === 'string' ? x : 's' in x ? slashed(x.s) : '…'))
    .join(' ')
    .replace(/\s+([?.!,])/g, '$1');
}

/** Builds a prompt that shows and says the same thing. */
export function prompt(...parts: SayPart[]): Prompt {
  return { text: sayText(parts), say: parts };
}

/** Same words on screen and out loud. */
export const plain = (text: string): Prompt => ({ text, say: [text] });

/** Puts the answer among the others in a random place. */
export function withAnswer(rng: Rng, answer: Option, others: Option[]): { options: Option[]; answer: number } {
  const options = shuffle(rng, [answer, ...others]);
  return { options, answer: options.indexOf(answer) };
}

export const picture = (w: string, emoji: string): Option => ({ id: w, emoji, text: w, say: [w] });

export const isVowelLetter = (ch: string) => 'aeiouy'.includes(ch);
export const sounds = (w: Word) => w.parts.filter((p) => p.p).map((p) => p.p!);

/** "/k/ … /a/ … /t/" said slowly with pauses. */
export function slowly(ids: string[], gap = 350): SayPart[] {
  const out: SayPart[] = [];
  ids.forEach((s, i) => {
    if (i > 0) out.push({ gap });
    out.push({ s });
  });
  return out;
}

export const tagged = (...tags: WordTag[]) => WORDS.filter((w) => w.tags.some((t) => tags.includes(t)));

/** Every word with a picture: the listening words plus the phonics words. */
export const ALL_PICTURES: { w: string; emoji: string; first: string; syllables: number }[] = (() => {
  const seen = new Set<string>();
  const out: { w: string; emoji: string; first: string; syllables: number }[] = [];
  for (const p of PICTURE_WORDS) {
    if (!seen.has(p.w)) out.push(p), seen.add(p.w);
  }
  for (const w of WORDS) {
    if (!seen.has(w.w)) out.push({ w: w.w, emoji: w.emoji, first: w.parts[0].p!, syllables: 1 }), seen.add(w.w);
  }
  return out;
})();

/** An example word that starts with a letter's sound, for hints: "m, like in moon". */
export function exampleFor(letter: string, avoid: string[] = []): { w: string; emoji: string } | undefined {
  const sound = LETTER_SOUND[letter];
  return ALL_PICTURES.find((p) => p.w[0] === letter && p.first === sound && !avoid.includes(p.w));
}

