// Letter Bubbles: Bubble Pop for English. The same game, with letters, first sounds,
// rhymes, sight words and word parts instead of numbers. Words and pictures come
// from Bumbly's own English word bank.

import type { GradeId } from '../../curriculum';
import { LOOK_ALIKE, PICTURE_WORDS, RHYMES, WORDS, pictureOf } from '../../english/bank';
import { PLURALS } from '../../english/data/grammar';
import { SIGHT } from '../../english/data/sight';
import { AFFIXED } from '../../english/data/vocab';
import { randInt, type Rng } from '../../math/random';
import type { Bubble, Rule } from './rules';

type RuleMaker = (rng: Rng) => Rule;

const pickOne = <T>(rng: Rng, list: readonly T[]): T => list[randInt(rng, 0, list.length - 1)];
const UPPER = 'ABCDEFGHIJKLMNOPRSTUVWYZ'.split(''); // no Q or X: rare and tricky for Pre-K

/** A bubble with a picture (and the word under it when the child can read it). */
const picture = (w: string, right: boolean, showWord: boolean): Bubble => ({
  label: showWord ? w : '',
  emoji: pictureOf(w),
  say: w,
  right,
});
const word = (w: string, right: boolean): Bubble => ({ label: w, say: w, right });
const letter = (l: string, right: boolean): Bubble => ({ label: l, say: l.toUpperCase() === l ? l : `small ${l}`, right });

// ---------- data ----------

/** Every picture word with its first sound. */
const FIRST: { w: string; first: string }[] = [
  ...PICTURE_WORDS.map((p) => ({ w: p.w, first: p.first })),
  ...WORDS.map((x) => ({ w: x.w, first: x.parts[0].p ?? '' })),
].filter((x, i, all) => pictureOf(x.w) && all.findIndex((y) => y.w === x.w) === i);

/**
 * Letters to hear at the start, with the words that start with them. Only plain letter
 * sounds (the word starts with that letter making its usual sound), with at least 3 pictures.
 */
const STARTS: Record<string, string[]> = {};
for (const x of FIRST) {
  const l = x.w[0];
  if (x.first !== l || 'aeiou'.includes(l)) continue; // consonants only: vowel sounds are harder to hear first
  (STARTS[l] ??= []).push(x.w);
}
const START_LETTERS = Object.keys(STARTS).filter((l) => STARTS[l].length >= 3);

const RHYME_GROUPS = RHYMES.filter((g) => g.filter((w) => pictureOf(w)).length >= 3);

const vowelOf = (w: (typeof WORDS)[number]) => w.parts.find((p) => p.p && /^(long-)?[aeiou]$/.test(p.p))?.p ?? null;
const SHORT = WORDS.filter((w) => (w.tags.includes('cvc') || w.tags.includes('blend')) && /^[aeiou]$/.test(vowelOf(w) ?? ''));
const LONG = WORDS.filter((w) => /^long-[aeio]$/.test(vowelOf(w) ?? ''));

const AFFIX_KIND: Record<string, string> = { un: 'un', unv: 'un', re: 're', ful: 'ful', less: 'less' };
const AFFIX_WORDS = AFFIXED.filter((a) => AFFIX_KIND[a.affix]);

// ---------- rules ----------

const findUpper: RuleMaker = (rng) => {
  const t = pickOne(rng, UPPER);
  return {
    id: `upper-${t}`,
    text: `Pop the letter ${t}`,
    yes: () => letter(t, true),
    no: (r) => letter(pickOne(r, UPPER.filter((l) => l !== t)), false),
  };
};

/** Small letters, with look-alikes (b, d, p) mixed in to make it worth a look. */
const findLower: RuleMaker = (rng) => {
  const t = pickOne(rng, 'abcdefghijklmnoprstuwy'.split(''));
  const alike = LOOK_ALIKE.filter((g) => g.includes(t)).flat().filter((l) => l !== t);
  return {
    id: `lower-${t}`,
    text: `Pop the small letter ${t}`,
    yes: () => letter(t, true),
    no: (r) => letter(alike.length && r() < 0.5 ? pickOne(r, alike) : pickOne(r, 'abcdefghijklmnoprstuvwyz'.split('').filter((l) => l !== t)), false),
  };
};

const startsWith =
  (showWord: boolean): RuleMaker =>
  (rng) => {
    const t = pickOne(rng, START_LETTERS);
    const yes = STARTS[t];
    const no = FIRST.filter((x) => x.first !== t && x.w[0] !== t).map((x) => x.w);
    return {
      id: `start-${t}`,
      text: `Pop pictures that start with ${t.toUpperCase()}`,
      say: `Pop the pictures that start with ${t.toUpperCase()}, like ${yes[0]}.`,
      yes: (r) => picture(pickOne(r, yes), true, showWord),
      no: (r) => picture(pickOne(r, no), false, showWord),
    };
  };

const rhymesWith =
  (showWord: boolean): RuleMaker =>
  (rng) => {
    const group = pickOne(rng, RHYME_GROUPS).filter((w) => pictureOf(w));
    const t = group[0];
    const yes = group.slice(1);
    const no = FIRST.map((x) => x.w).filter((w) => !RHYMES.some((g) => g.includes(t) && g.includes(w)));
    return {
      id: `rhyme-${t}`,
      text: `Pop the ones that rhyme with ${t}`,
      yes: (r) => picture(pickOne(r, yes), true, showWord),
      no: (r) => picture(pickOne(r, no), false, showWord),
    };
  };

const sightWord =
  (list: keyof typeof SIGHT): RuleMaker =>
  (rng) => {
    const words = SIGHT[list].filter((w) => w !== 'I' && w !== 'a');
    const t = pickOne(rng, words);
    // Wrong words: same first letter or same length first, so it takes a real look.
    const close = words.filter((w) => w !== t && (w[0] === t[0] || w.length === t.length));
    return {
      id: `sight-${t}`,
      text: `Pop the word “${t}”`,
      say: `Pop the word ${t}`,
      yes: () => word(t, true),
      no: (r) => word(close.length && r() < 0.6 ? pickOne(r, close) : pickOne(r, words.filter((w) => w !== t)), false),
    };
  };

const VOWEL_NAME: Record<string, string> = { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u' };

const shortVowel: RuleMaker = (rng) => {
  const v = pickOne(rng, ['a', 'e', 'i', 'o', 'u']);
  const yes = SHORT.filter((w) => vowelOf(w) === v);
  const no = SHORT.filter((w) => vowelOf(w) !== v);
  return {
    id: `short-${v}`,
    text: `Pop words with short ${VOWEL_NAME[v]}`,
    yes: (r) => word(pickOne(r, yes).w, true),
    no: (r) => word(pickOne(r, no).w, false),
  };
};

const longVowel: RuleMaker = (rng) => {
  const v = pickOne(rng, ['a', 'e', 'i', 'o']);
  const yes = LONG.filter((w) => vowelOf(w) === `long-${v}`);
  // Short words with the same vowel letter make good wrong ones (cap vs cape).
  const no = [...LONG.filter((w) => vowelOf(w) !== `long-${v}`), ...SHORT.filter((w) => vowelOf(w) === v)];
  return {
    id: `long-${v}`,
    text: `Pop words with a long ${v.toUpperCase()} sound`,
    say: `Pop words with a long ${v} sound, like ${yes[0].w}`,
    yes: (r) => word(pickOne(r, yes).w, true),
    no: (r) => word(pickOne(r, no).w, false),
  };
};

const plural: RuleMaker = () => ({
  id: 'plural',
  text: 'Pop words that mean more than one',
  yes: (r) => word(pickOne(r, PLURALS).many, true),
  no: (r) => word(pickOne(r, PLURALS).one, false),
});

const affix: RuleMaker = (rng) => {
  const kind = pickOne(rng, ['un', 're', 'ful', 'less']);
  const prefix = kind === 'un' || kind === 're';
  const yes = AFFIX_WORDS.filter((a) => AFFIX_KIND[a.affix] === kind).map((a) => a.word);
  const no = [...AFFIX_WORDS.filter((a) => AFFIX_KIND[a.affix] !== kind).map((a) => a.word), ...AFFIX_WORDS.map((a) => a.root)].filter(
    (w) => !yes.includes(w),
  );
  return {
    id: `affix-${kind}`,
    text: prefix ? `Pop words with the prefix ${kind}-` : `Pop words with the suffix -${kind}`,
    say: prefix ? `Pop words that start with the prefix ${kind}` : `Pop words that end with the suffix ${kind}`,
    yes: (r) => word(pickOne(r, yes), true),
    no: (r) => word(pickOne(r, no), false),
  };
};

export const LETTER_RULES: Record<GradeId, RuleMaker[]> = {
  prek: [findUpper, startsWith(false)],
  k: [findLower, startsWith(false), rhymesWith(false), sightWord('prek')],
  g1: [sightWord('k'), rhymesWith(true), shortVowel],
  g2: [sightWord('g1'), longVowel, shortVowel, plural],
  g3: [sightWord('g2'), affix, plural, longVowel],
  g4: [affix, plural, longVowel],
  g5: [affix, plural, longVowel],
};

/** Does a bubble really fit the rule? Checked from the word bank, for tests. */
export function fitsLetter(rule: Rule, b: Bubble): boolean {
  const [kind, arg] = [rule.id.split('-')[0], rule.id.slice(rule.id.indexOf('-') + 1)];
  const w = b.say.replace(/^small /, '');
  switch (kind) {
    case 'upper':
    case 'lower':
    case 'sight':
      return w === arg;
    case 'start':
      return FIRST.some((x) => x.w === w && x.first === arg);
    case 'rhyme':
      return w !== arg && RHYMES.some((g) => g.includes(arg) && g.includes(w));
    case 'short':
      return SHORT.some((x) => x.w === w && vowelOf(x) === arg);
    case 'long':
      return LONG.some((x) => x.w === w && vowelOf(x) === `long-${arg}`);
    case 'plural':
      return PLURALS.some((p) => p.many === w);
    case 'affix':
      return AFFIX_WORDS.some((a) => a.word === w && AFFIX_KIND[a.affix] === arg);
    default:
      throw new Error(`unknown rule ${rule.id}`);
  }
}
