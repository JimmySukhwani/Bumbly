import type { GradeId } from '../curriculum';
import { seededRng, shuffle } from '../math/random';
import type { EnglishSettings } from '../profiles/model';
import {
  G2P,
  LETTERS,
  LETTER_SOUND,
  LOOK_ALIKE,
  PICTURE_WORDS,
  RHYMES,
  SOUND_CHANGES,
  TWO_SYLLABLE,
  WORDS,
  pictureOf,
  type SoundChange,
  type Word,
} from './bank';
import { slashed } from './phonemes';
import {
  ALL_PICTURES,
  choose,
  exampleFor,
  isVowelLetter,
  plain,
  picture,
  prompt,
  slowly,
  sounds,
  tagged,
  withAnswer,
  type Maker,
} from './helpers';
import { MAKERS_45 } from './makers45';
import { MAKERS_5 } from './makers5';
import type { EnglishQuestion, Option, Prompt } from './types';
import { isTraceFocus } from '../trace/set';
export { prompt, sayText } from './helpers';

// ---------- makers, one per focus ----------


const UPPER_LOOK_ALIKE = [
  ['B', 'D', 'P', 'R'],
  ['M', 'N', 'W', 'H'],
  ['E', 'F', 'L', 'T'],
  ['O', 'Q', 'C', 'G'],
  ['I', 'L', 'T', 'J'],
  ['U', 'V', 'W', 'Y'],
  ['K', 'X', 'Y', 'Z'],
  ['S', 'Z', 'N'],
  ['A', 'H', 'V'],
];

function lookAlike(letter: string): string[] {
  const groups = letter === letter.toUpperCase() ? UPPER_LOOK_ALIKE : LOOK_ALIKE;
  return groups.filter((g) => g.includes(letter)).flat().filter((x) => x !== letter);
}

const caseOf = (letters: string[], upper: boolean) => letters.map((l) => (upper ? l.toUpperCase() : l.toLowerCase()));

const letterNames: Maker<string> = {
  pool: () => LETTERS,
  id: (l) => l,
  make: (l, rng, grade) => {
    const upper = grade === 'prek' ? true : rng() < 0.5;
    const target = upper ? l.toUpperCase() : l;
    const n = grade === 'prek' ? 2 : 3;
    const others = choose(rng, n, lookAlike(target), caseOf(LETTERS, upper)).filter((x) => x !== target).slice(0, n);
    const { options, answer } = withAnswer(rng, { id: target, letter: target }, others.map((x) => ({ id: x, letter: x })));
    const caseWord = grade === 'prek' ? '' : upper ? 'big ' : 'small ';
    return {
      kind: 'pick',
      layout: 'letters',
      prompt: { text: 'Listen, then tap the letter.', say: [`Find the ${caseWord}letter ${target.toUpperCase()}.`] },
      hint: { text: `It looks like this: ${target}`, say: [`${target.toUpperCase()}. It looks like this.`] },
      summary: `The letter ${target}`,
      options,
      answer,
    };
  },
};

const letterSounds: Maker<string> = {
  pool: () => Object.keys(LETTER_SOUND),
  id: (l) => l,
  make: (l, rng, grade) => {
    const sound = LETTER_SOUND[l];
    const n = grade === 'prek' ? 2 : 3;
    const allowed = Object.keys(LETTER_SOUND).filter((x) => LETTER_SOUND[x] !== sound);
    const others = choose(rng, n, allowed);
    const { options, answer } = withAnswer(rng, { id: l, letter: l }, others.map((x) => ({ id: x, letter: x })));
    const ex = exampleFor(l);
    return {
      kind: 'pick',
      layout: 'letters',
      prompt: prompt('Which letter says', { s: sound }, '?'),
      hint: ex
        ? { text: `${slashed(sound)} like at the start of ${ex.w} ${ex.emoji}`, say: [{ s: sound }, { gap: 250 }, `like at the start of ${ex.w}.`] }
        : prompt('Listen again:', { s: sound }, { gap: 250 }, { s: sound }),
      summary: `${l} says ${slashed(sound)}`,
      options,
      answer,
    };
  },
};

// Letters that look the same big and small are too easy to match.
const SAME_SHAPE = new Set(['c', 'o', 's', 'v', 'w', 'x', 'z']);

const upperLower: Maker<string> = {
  pool: () => LETTERS.filter((l) => !SAME_SHAPE.has(l)),
  id: (l) => l,
  make: (l, rng) => {
    const toSmall = rng() < 0.5;
    const shown = toSmall ? l.toUpperCase() : l;
    const target = toSmall ? l : l.toUpperCase();
    const others = choose(rng, 2, lookAlike(target), caseOf(LETTERS, !toSmall)).filter((x) => x !== target).slice(0, 2);
    const { options, answer } = withAnswer(rng, { id: target, letter: target }, others.map((x) => ({ id: x, letter: x })));
    const want = toSmall ? 'small' : 'big';
    return {
      kind: 'pick',
      layout: 'letters',
      subject: { letter: shown, say: [`${toSmall ? 'Big' : 'Small'} ${l.toUpperCase()}`] },
      prompt: { text: `Find the ${want} letter that matches.`, say: [`Find the ${want} letter that matches ${toSmall ? 'big' : 'small'} ${l.toUpperCase()}.`] },
      hint: { text: `Big ${l.toUpperCase()} and small ${l} are the same letter.`, say: [`Big ${l.toUpperCase()} and small ${l} are the same letter.`] },
      summary: `${l.toUpperCase()} and ${l}`,
      options,
      answer,
    };
  },
};

type VowelItem = { v: string; word: Word; long: boolean };

const SHORT_EXAMPLE: Record<string, string> = { a: 'apple', e: 'egg', i: 'pig', o: 'octopus' };

function longWords(v: string) {
  return WORDS.filter((w) => w.parts.some((p) => p.p === `long-${v}`));
}
function shortWords(v: string) {
  return WORDS.filter((w) => w.tags.some((t) => t === 'cvc' || t === 'blend') && w.parts.some((p) => p.g === v && p.p === v));
}

const longShort: Maker<VowelItem> = {
  pool: () =>
    ['a', 'e', 'i', 'o'].flatMap((v) => [
      ...longWords(v).map((word) => ({ v, word, long: true })),
      ...shortWords(v).map((word) => ({ v, word, long: false })),
    ]),
  id: (x) => `${x.long ? 'long' : 'short'}-${x.word.w}`,
  make: ({ v, word, long }, rng) => {
    const others = choose(rng, 2, long ? shortWords(v) : longWords(v));
    const { options, answer } = withAnswer(rng, picture(word.w, word.emoji), others.map((o) => picture(o.w, o.emoji)));
    const sound = long ? `long-${v}` : v;
    return {
      kind: 'pick',
      layout: 'pictures',
      prompt: prompt(`Which one has a ${long ? 'long' : 'short'}`, { s: sound }, '?'),
      hint: long
        ? { text: `A long ${v} says its name: ${slashed(sound)}. Tap each picture to hear it.`, say: [`A long ${v} says its name.`, { s: sound }] }
        : {
            text: `A short ${v} sounds like ${slashed(sound)}, like in ${SHORT_EXAMPLE[v]}. Tap each picture to hear it.`,
            say: [`A short ${v} sounds like`, { s: sound }, `, like in ${SHORT_EXAMPLE[v]}.`],
          },
      summary: `${word.w} has a ${long ? 'long' : 'short'} ${v}`,
      options,
      answer,
    };
  },
};

// ---------- Sound play ----------

const rhymeGroupOf = (w: string) => RHYMES.find((g) => g.includes(w))!;
const firstSoundOf = (w: string) => ALL_PICTURES.find((p) => p.w === w)?.first;

const rhyme: Maker<[string, string]> = {
  pool: () => RHYMES.flatMap((g) => g.flatMap((a) => g.filter((b) => b !== a).map((b) => [a, b] as [string, string]))),
  id: ([a, b]) => `${a}-${b}`,
  make: ([a, b], rng) => {
    const group = rhymeGroupOf(a);
    const candidates = RHYMES.filter((g) => g !== group).flat();
    // Wrong choices that start like the target make it a real listening task.
    const sameStart = candidates.filter((w) => firstSoundOf(w) === firstSoundOf(a) || firstSoundOf(w) === firstSoundOf(b));
    const picked = choose(rng, 2, sameStart, candidates);
    // Two wrong choices must not rhyme with each other either.
    if (rhymeGroupOf(picked[0]) === rhymeGroupOf(picked[1])) {
      picked[1] = choose(rng, 1, candidates.filter((w) => rhymeGroupOf(w) !== rhymeGroupOf(picked[0])))[0];
    }
    const { options, answer } = withAnswer(
      rng,
      picture(b, pictureOf(b)!),
      picked.map((w) => picture(w, pictureOf(w)!)),
    );
    return {
      kind: 'pick',
      layout: 'pictures',
      subject: { emoji: pictureOf(a), say: [a] },
      prompt: plain(`Which one rhymes with ${a}?`),
      hint: plain(`Rhyming words sound the same at the end. Tap each picture and listen for the end of ${a}.`),
      summary: `${b} rhymes with ${a}`,
      options,
      answer,
    };
  },
};

const syllables: Maker<(typeof PICTURE_WORDS)[number]> = {
  pool: (grade) => PICTURE_WORDS.filter((p) => p.syllables <= (grade === 'prek' ? 3 : 4)),
  id: (p) => p.w,
  make: (p, rng, grade) => {
    const max = grade === 'prek' ? 3 : 4;
    const options: Option[] = Array.from({ length: max }, (_, i) => ({ id: String(i + 1), text: String(i + 1) }));
    void rng;
    return {
      kind: 'pick',
      layout: 'numbers',
      clap: true,
      subject: { emoji: p.emoji, say: [p.w] },
      prompt: plain(`Clap the parts in ${p.w}. How many claps?`),
      hint: plain(`Put your hand under your chin and say ${p.w}. Each time your chin drops is one part.`),
      summary: `${p.w}: ${p.syllables} ${p.syllables === 1 ? 'clap' : 'claps'}`,
      options,
      answer: p.syllables - 1,
    };
  },
};

const CONSONANT_SOUNDS = new Set(['b', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'y', 'z']);
// First-sound pictures: one clear consonant then a vowel (no blends like "frog").
const FIRST_SOUND_PICTURES = ALL_PICTURES.filter((p) => CONSONANT_SOUNDS.has(p.first) && isVowelLetter(p.w[1]));

const firstSound: Maker<(typeof ALL_PICTURES)[number]> = {
  pool: () => FIRST_SOUND_PICTURES,
  id: (p) => p.w,
  make: (p, rng) => {
    const others = choose(rng, 2, FIRST_SOUND_PICTURES.filter((o) => o.first !== p.first));
    if (others[0].first === others[1].first) {
      others[1] = choose(rng, 1, FIRST_SOUND_PICTURES.filter((o) => o.first !== p.first && o.first !== others[0].first))[0];
    }
    const { options, answer } = withAnswer(rng, picture(p.w, p.emoji), others.map((o) => picture(o.w, o.emoji)));
    return {
      kind: 'pick',
      layout: 'pictures',
      prompt: prompt('Which one starts with', { s: p.first }, '?'),
      hint: { text: `Listen: ${slashed(p.first)} ${slashed(p.first)}. Tap each picture and listen to the start.`, say: [{ s: p.first }, { gap: 250 }, { s: p.first }, { gap: 300 }, 'Which one starts with that sound?'] },
      summary: `${p.w} starts with ${slashed(p.first)}`,
      options,
      answer,
    };
  },
};

// CVC words where every letter makes its own plain sound (not fox, six: x is two sounds).
const SIMPLE_CVC = tagged('cvc').filter((w) => w.parts.length === 3 && w.parts.every((p) => p.g.length === 1 && p.g !== 'x'));
const VOWELS = ['a', 'e', 'i', 'o', 'u'];
const CONSONANT_LETTERS = Object.keys(LETTER_SOUND).filter((l) => !VOWELS.includes(l) && l !== 'x');
const POSITIONS = ['first', 'middle', 'last'] as const;

const soundPosition: Maker<{ word: Word; pos: number }> = {
  pool: () => SIMPLE_CVC.flatMap((word) => [0, 1, 2].map((pos) => ({ word, pos }))),
  id: (x) => `${x.word.w}-${x.pos}`,
  make: ({ word, pos }, rng) => {
    const part = word.parts[pos];
    const pool = pos === 1 ? VOWELS : CONSONANT_LETTERS;
    const others = choose(rng, 2, pool.filter((l) => LETTER_SOUND[l] !== part.p));
    const opt = (letter: string): Option => ({ id: letter, letter, say: [{ s: LETTER_SOUND[letter] }] });
    const { options, answer } = withAnswer(rng, opt(part.g), others.map(opt));
    const all = sounds(word);
    return {
      kind: 'pick',
      layout: 'sounds',
      subject: { emoji: word.emoji, say: [word.w] },
      prompt: plain(`What is the ${POSITIONS[pos]} sound in ${word.w}?`),
      hint: prompt('Say it slowly:', ...slowly(all)),
      summary: `${POSITIONS[pos]} sound in ${word.w}: ${slashed(part.p!)}`,
      options,
      answer,
    };
  },
};

function blendMaker(words: () => Word[]): Maker<Word> {
  return {
    pool: () => words(),
    id: (w) => w.w,
    make: (word, rng) => {
      const pool = words().filter((w) => w.w !== word.w);
      const s = sounds(word);
      // Prefer wrong choices that share a sound, so they have to listen to all of it.
      const last = (x: string[]) => x[x.length - 1];
      const close = pool.filter((w) => sounds(w)[0] === s[0] || last(sounds(w)) === last(s));
      const others = choose(rng, 2, close, pool);
      const { options, answer } = withAnswer(rng, picture(word.w, word.emoji), others.map((o) => picture(o.w, o.emoji)));
      return {
        kind: 'pick',
        layout: 'pictures',
        prompt: prompt(...slowly(s), { gap: 500 }, 'What word is it?'),
        hint: prompt('Say the sounds faster:', ...slowly(s, 60)),
        summary: `${s.map(slashed).join(' ')} = ${word.w}`,
        options,
        answer,
      };
    },
  };
}

const blend3 = blendMaker(() => tagged('cvc'));
const blend5 = blendMaker(() => tagged('blend', 'silent-e', 'team').filter((w) => sounds(w).length >= 3 && sounds(w).length <= 5));

function changePrompt(c: SoundChange): Prompt {
  const start = `Say ${c.from}.`;
  if (c.kind === 'swap') return prompt(start, 'Change', { s: c.out! }, 'to', { s: c.in! }, '. What is the new word?');
  if (c.kind === 'add') return prompt(start, 'Add', { s: c.in! }, c.pos === 'first' ? 'to the start.' : 'to the end.', 'What is the new word?');
  return prompt(start, c.pos === 'last' ? 'Take away the last' : 'Take away', { s: c.out! }, '. What is the new word?');
}

function changeHint(c: SoundChange): Prompt {
  if (c.kind === 'swap') return prompt(`Say ${c.from} slowly. Put`, { s: c.in! }, 'where', { s: c.out! }, 'was.');
  if (c.kind === 'add') return c.pos === 'first' ? prompt('Say', { s: c.in! }, `then ${c.from}, fast.`) : prompt(`Say ${c.from}, then`, { s: c.in! }, ', fast.');
  return prompt(`Say ${c.from} slowly and leave out`, { s: c.out! }, '.');
}

const changeSound: Maker<SoundChange> = {
  pool: () => SOUND_CHANGES,
  id: (c) => `${c.from}-${c.to}`,
  make: (c, rng) => {
    // Pictures only when every choice has one; a lone picture would stand out as a clue.
    const all = [c.to, ...c.others].every((w) => pictureOf(w));
    const word = (w: string): Option => ({ id: w, text: w, emoji: all ? pictureOf(w) : undefined, say: [w] });
    const { options, answer } = withAnswer(rng, word(c.to), c.others.map(word));
    return {
      kind: 'pick',
      layout: 'words',
      prompt: changePrompt(c),
      hint: changeHint(c),
      summary: `${c.from} → ${c.to}`,
      options,
      answer,
    };
  },
};

// ---------- Phonics: build the word ----------

const sameSound = (tile: string, word: Word) => word.parts.some((p) => p.p && p.p === G2P[tile]);

function buildMaker(words: () => Word[], extras: string[], extraCount: number, opts: { vowelOnly?: boolean } = {}): Maker<Word> {
  return {
    pool: () => words(),
    id: (w) => w.w,
    make: (word, rng) => {
      const needed = word.parts.map((p) => p.g);
      if (opts.vowelOnly) {
        const vi = word.parts.findIndex((p) => VOWELS.includes(p.g));
        const slots = word.parts.map((p, i) => ({ g: p.g, given: i !== vi }));
        return {
          kind: 'build',
          word: word.w,
          emoji: word.emoji,
          slots,
          tiles: [...VOWELS],
          prompt: { text: 'Which vowel is missing?', say: ['Which vowel is missing in', `${word.w}?`] },
          hint: prompt('Listen to the middle:', ...slowly(sounds(word))),
          summary: `${word.w}: ${word.parts[vi].g} in the middle`,
        };
      }
      const pool = extras.filter((t) => !needed.includes(t) && !sameSound(t, word));
      const tiles = shuffle(rng, [...needed, ...choose(rng, extraCount, pool)]);
      const silent = word.parts.some((p) => p.p === null);
      return {
        kind: 'build',
        word: word.w,
        emoji: word.emoji,
        slots: word.parts.map((p) => ({ g: p.g, silent: p.p === null })),
        tiles,
        prompt: { text: 'Build the word you hear.', say: ['Build the word', `${word.w}.`] },
        hint: silent
          ? prompt('Say it slowly:', ...slowly(sounds(word)), '. The e at the end is silent. It makes the vowel say its name.')
          : prompt('Say it slowly:', ...slowly(sounds(word))),
        summary: `${word.w}: ${needed.join(' · ')}`,
      };
    },
  };
}

const LETTER_TILES = 'abcdefghijklmnoprstuvwz'.split('');
const cvc = buildMaker(() => tagged('cvc'), LETTER_TILES, 2);
const shortVowels = buildMaker(() => tagged('cvc'), [], 0, { vowelOnly: true });
const blendsDigraphs = buildMaker(() => tagged('blend'), ['sh', 'ch', 'th', 'ck', 'ng', 'r', 'l', 's', 'a', 'e', 'i', 'o', 'u'], 3);
const silentE = buildMaker(() => tagged('silent-e'), ['a', 'e', 'i', 'o', 'u', 'b', 'd', 'l', 'm', 'n', 'p', 'r', 's', 't'], 3);
const vowelTeams = buildMaker(() => tagged('team'), ['ai', 'ee', 'ea', 'oa', 'ie', 'igh', 'oo', 'a', 'e', 'i', 'o', 'u'], 3);
const rControlled = buildMaker(() => tagged('r'), ['ar', 'or', 'er', 'ir', 'ur', 'a', 'o', 'e'], 3);
const diphthongs = buildMaker(() => tagged('diph'), ['oi', 'oy', 'ou', 'ow', 'o', 'a', 'u'], 3);

const twoSyllable: Maker<(typeof TWO_SYLLABLE)[number]> = {
  pool: () => TWO_SYLLABLE,
  id: (x) => x.w,
  make: (x, rng) => {
    const otherChunks = TWO_SYLLABLE.filter((o) => o.w !== x.w)
      .flatMap((o) => o.chunks)
      .filter((c) => !x.chunks.includes(c));
    return {
      kind: 'build',
      chunks: true,
      word: x.w,
      emoji: x.emoji,
      slots: x.chunks.map((g) => ({ g })),
      tiles: shuffle(rng, [...x.chunks, ...choose(rng, 2, otherChunks)]),
      prompt: { text: 'Build the word from its two parts.', say: ['Build the word', `${x.w}.`] },
      hint: { text: `Clap it: ${x.chunks.join(' … ')}`, say: ['Clap it.', x.chunks[0], { gap: 400 }, x.chunks[1]] },
      summary: `${x.w}: ${x.chunks.join(' + ')}`,
    };
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const MAKERS: Record<string, Maker<any>> = {
  'letters:letter-names': letterNames,
  'letters:letter-sounds': letterSounds,
  'letters:upper-lower': upperLower,
  'letters:long-short-vowels': longShort,
  'sounds:rhyme': rhyme,
  'sounds:syllables': syllables,
  'sounds:first-sound': firstSound,
  'sounds:sound-position': soundPosition,
  'sounds:blend-3': blend3,
  'sounds:blend-5': blend5,
  'sounds:change-sound': changeSound,
  'phonics:cvc': cvc,
  'phonics:short-vowels': shortVowels,
  'phonics:blends-digraphs': blendsDigraphs,
  'phonics:silent-e': silentE,
  'phonics:vowel-teams': vowelTeams,
  'phonics:two-syllable': twoSyllable,
  'phonics:r-controlled': rControlled,
  'phonics:diphthongs': diphthongs,
  ...MAKERS_5,
  ...MAKERS_45,
};

/** Is practice built for this skill and focus yet? */
export function englishReady(e: Pick<EnglishSettings, 'skill' | 'focus'>): boolean {
  // Tracing (Letters & sounds, Pre-K and K) has its own screen: src/trace.
  return `${e.skill}:${e.focus}` in MAKERS || (e.skill === 'letters' && isTraceFocus(e.focus));
}

export interface EnglishSetOptions {
  grade: GradeId;
  skill: string;
  focus: string;
  count: number;
  seed: number;
  /** The child's name, for "Find your name" */
  kidName?: string;
}

/** A name worth asking about: not a placeholder like "Kid 1". */
export const realName = (name?: string) => (name && !/^Kid \d+$/i.test(name.trim()) ? name.trim() : undefined);

/** A practice set: no item repeats until the whole pool has been used, and never twice in a row. */
export function generateEnglishSet(o: EnglishSetOptions): EnglishQuestion[] {
  const maker = MAKERS[`${o.skill}:${o.focus}`];
  if (!maker) return [];
  const rng = seededRng(o.seed);
  const ctx = { kidName: realName(o.kidName) };
  const pool = maker.pool(o.grade, ctx);
  // An empty pool (a focus with no items for this grade) gives an empty set, never an endless loop.
  if (pool.length === 0) return [];
  const order: unknown[] = [];
  while (order.length < o.count) {
    let round = shuffle(rng, pool);
    if (order.length && round.length > 1 && maker.id(round[0]) === maker.id(order[order.length - 1])) {
      round = [...round.slice(1), round[0]];
    }
    order.push(...round);
  }
  return order.slice(0, o.count).map((item, i) => ({ ...maker.make(item, rng, o.grade, ctx), key: `${i}-${maker.id(item)}` }) as EnglishQuestion);
}

