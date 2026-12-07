// The Spelling Bee path. Each level teaches one spelling rule in four steps:
// meet the rule, spot it, finish it, spell it. Each level ends with a Spelling Bee round and a few
// harder challenge words. Every button starts with a short intro to the rule, which can be skipped.
// Exercises are made fresh each time from the level's words.

import { LETTER_SOUND } from '../english/bank';
import { ALL_PICTURES } from '../english/helpers';
import { shuffle, type Rng } from '../math/random';
import {
  AR,
  BAD,
  BLEND,
  BLOCK,
  CK,
  CVC,
  DIGRAPH,
  DOUBLE,
  ENDING_ADD,
  ENDING_DOUBLE,
  ENDING_DROP,
  ENDING_YI,
  ER,
  MAGIC_E,
  OI,
  OR,
  OU,
  PLURAL_ES,
  PLURAL_S,
  PREFIX,
  SUFFIX,
  TEAM_A,
  TEAM_E,
  TEAM_O,
  TRICKY_WORDS,
  TION,
  SION,
  LE,
  EL_AL,
  ROOTS,
  Y_IER,
  F_VES,
  type SpellWord,
} from './words';

// ---------- exercises ----------

interface Base {
  prompt: string;
  /** Read aloud when the exercise opens, and on the speaker button */
  say: string;
  /** Short text for Progress when missed */
  text: string;
  /** A bonus challenge at the end of a level: harder, tried once, never counted as a miss */
  challenge?: boolean;
}

/** A new rule, with example words to tap and hear. */
export interface Rule extends Base {
  kind: 'rule';
  title: string;
  examples: { w: string; parts: string[]; hi: number[]; emoji?: string }[];
  /** Before and after: cap + e → cape, hop + ing → hopping */
  pairs?: { from: string; op: string; to: string }[];
  /** A reminder of a rule met before ("Remember the rule"), not a new one */
  recap?: boolean;
}

export interface Option {
  text?: string;
  emoji?: string;
  /** Spoken when tapped (picture choices) */
  say?: string;
}

/** Pick one: a letter, a picture, a spelling, or the chunk that fills a gap. */
export interface Choice extends Base {
  kind: 'choice';
  word: string;
  emoji?: string;
  /** A big letter shown as the question ("Which one starts with b?") */
  letter?: string;
  /** The word with a gap to fill: parts and the index of the gap */
  gap?: { parts: string[]; at: number };
  options: Option[];
  right: number;
  style: 'letters' | 'pictures' | 'words' | 'chunks';
}

/** Hear the word, then build it from tiles. */
export interface Build extends Base {
  kind: 'build';
  word: string;
  emoji?: string;
  tiles: string[];
  /** The tiles of the right answer, in order */
  answer: string[];
  /** A wrong spelling to fix, shown crossed out */
  fix?: string;
  /** Spelled letter by letter with no help: counts toward the honeycomb */
  counts: boolean;
  /** Typed on the A–Z keyboard (level 5 and up) instead of tiles */
  keyboard: boolean;
}

export type Exercise = Rule | Choice | Build;
type WordMaker = (rng: Rng, word: SpellWord, unit: SpellUnit) => Exercise;

const VOWELS = ['a', 'e', 'i', 'o', 'u'];
const isVowel = (s: string) => VOWELS.includes(s);
const uniq = <T,>(items: T[]) => [...new Set(items)];
const join = (parts: string[], at: number, chunk: string) => parts.map((p, i) => (i === at ? chunk : p)).join('');

// ---------- level 1: first sounds ----------

/** Pictures that end in one clear consonant after a vowel: cat, sun, frog. */
const LAST_SOUND = (): SpellWord[] => FIRST_SOUND.filter((p) => /[aeiou][bdgmnpt]$/.test(p.w) && p.w.length <= 4);

/** Level 1 challenge: the last sound, not the first. */
const lastLetter: WordMaker = (rng, word) => {
  const l = word.w.at(-1)!;
  const others = shuffle(rng, 'bdgmnptlsf'.split('').filter((x) => !clash(l, x))).slice(0, 3);
  const options = shuffle(rng, [l, ...others]);
  return {
    kind: 'choice',
    prompt: 'What letter does it end with?',
    say: `${word.w}. Listen to the end. What letter does ${word.w} end with?`,
    text: `${word.w} ends with ${l}`,
    word: word.w,
    emoji: word.emoji,
    options: options.map((text) => ({ text })),
    right: options.indexOf(l),
    style: 'letters',
  };
};

/** Letters whose sound is easy to mix up with another letter's: never offered together. */
const SOUND_ALIKE: Record<string, string> = { c: 'kqs', k: 'cq', q: 'ck', s: 'cz', z: 's', g: 'j', j: 'g', f: 'v', v: 'f', b: 'pd', p: 'b', d: 'bt', t: 'd', m: 'n', n: 'm' };
const clash = (a: string, b: string) => a === b || (SOUND_ALIKE[a] ?? '').includes(b);

/** Pictures whose first letter makes its usual sound (no "sh", no soft c). */
export const FIRST_SOUND: SpellWord[] = ALL_PICTURES.filter((p) => p.first === LETTER_SOUND[p.w[0]] && p.w[0] !== 'x').map((p) => ({ w: p.w, parts: [p.w[0], p.w.slice(1)], emoji: p.emoji }));

const firstLetter =
  (n: number): WordMaker =>
  (rng, word) => {
    const l = word.w[0];
    const others = shuffle(rng, 'bcdfghjklmnprstvwaeiou'.split('').filter((x) => !clash(l, x))).slice(0, n - 1);
    const options = shuffle(rng, [l, ...others]);
    return {
      kind: 'choice',
      prompt: 'What letter does it start with?',
      say: `${word.w}. What letter does ${word.w} start with?`,
      text: `${word.w} starts with ${l}`,
      word: word.w,
      emoji: word.emoji,
      options: options.map((text) => ({ text })),
      right: options.indexOf(l),
      style: 'letters',
    };
  };

const findPicture =
  (n: number): WordMaker =>
  (rng, word) => {
    const l = word.w[0];
    const others: SpellWord[] = [];
    for (const p of shuffle(rng, FIRST_SOUND)) {
      if (others.length >= n - 1) break;
      if (!clash(l, p.w[0]) && !others.some((o) => o.w[0] === p.w[0])) others.push(p);
    }
    const options = shuffle(rng, [word, ...others]);
    return {
      kind: 'choice',
      prompt: 'Which one starts with this letter?',
      say: `Which picture starts with the letter ${l}?`,
      text: `${l} is for ${word.w}`,
      word: word.w,
      letter: l,
      options: options.map((o) => ({ emoji: o.emoji, say: o.w })),
      right: options.indexOf(word),
      style: 'pictures',
    };
  };

// ---------- wrong spellings ----------

const MAGIC_TEAM: Record<string, string[]> = { a: ['ai', 'ay'], i: ['ie', 'y_e'], o: ['oa', 'oe'], u: ['ue', 'oo'] };
const TEAM_ALT: Record<string, string[]> = { ai: ['ay', 'ei'], ay: ['ai', 'ey', 'ae'], ee: ['ea', 'ie'], ea: ['ee', 'ie'], oa: ['ow', 'oe'], ow: ['oa', 'oe', 'o'] };
const TEAM_VOWEL: Record<string, string> = { ai: 'a', ay: 'a', ee: 'e', ea: 'e', oa: 'o', ow: 'o' };
const END_ALT: Record<string, string[]> = { ll: ['l', 'le', 'lle'], ss: ['s', 'se', 'sse'], ff: ['f', 'fe', 'ph'], zz: ['z', 'ze', 's'], ck: ['k', 'c', 'kk'] };
const DIGRAPH_ALT: Record<string, string[]> = { sh: ['ch', 's', 'th'], ch: ['sh', 'c', 'tch'], th: ['t', 'f', 'sh', 'v', 'z'] };

/** A swap that works on any word: c for k (not before e or i, where c goes soft). */
function anyWrongs(word: SpellWord): string[] {
  const c = word.parts.findIndex((p, i) => (p === 'c' || p === 'k') && !/^[eiy]/.test(word.parts[i + 1] ?? ''));
  return c >= 0 ? [join(word.parts, c, word.parts[c] === 'c' ? 'k' : 'c')] : [];
}

export interface SpellUnit {
  id: string;
  emoji: string;
  title: string;
  about: string;
  color: string;
  words: SpellWord[];
  /** The chunk the level is about, in a word */
  focus: (word: SpellWord) => number;
  /** Other chunks that could go in that spot (wrong ones) */
  alts: (word: SpellWord, at: number) => string[];
  /** Wrong spellings a child might write, best first */
  wrongs: (word: SpellWord) => string[];
  /** Wrong spellings that are real words but are the very mistake to learn from (cap for cape, hoping for hopping) */
  allowReal?: (word: SpellWord) => string[];
  /** New-idea cards, one list per lesson */
  /** `words`: the lesson uses only these (a part of the level's words) */
  lessons: { id: string; title: string; rules: Rule[]; makers: WordMaker[]; words?: SpellWord[] }[];
  /** The Spelling Bee round */
  bee: WordMaker[];
  /** The rule in a sentence or two: shown and read before practice when the lesson has no new rule */
  tip: string;
  /** Harder words that use the level's rule, for the challenge at the end of the level */
  challenge: string[];
}

/** Wrong spellings for a word in its level: never the word, a real word or another right spelling. */
export function wrongSpellings(unit: SpellUnit, word: SpellWord): string[] {
  const ok = (x: string) => x !== word.w && !BLOCK.has(x) && !BAD.has(x) && !ALL_WORDS.has(x) && !CHALLENGE_WORDS.has(x);
  const real = unit.allowReal?.(word) ?? [];
  return uniq([...unit.wrongs(word), ...anyWrongs(word)]).filter((x) => ok(x) || (real.includes(x) && x !== word.w && !BAD.has(x)));
}

/**
 * Wrong chunks for a gap. A gap for one vowel is a listening question (c_t: a, o or u?), so real words
 * are fine there. Any other gap never makes a real word or another right spelling.
 */
export function wrongChunks(unit: SpellUnit, word: SpellWord, at: number): string[] {
  const vowel = isVowel(word.parts[at]);
  return uniq(unit.alts(word, at)).filter((c) => {
    const x = join(word.parts, at, c);
    return c !== word.parts[at] && !BAD.has(x) && !ALL_WORDS.has(x) && (vowel || !BLOCK.has(x));
  });
}

// ---------- makers for words ----------

const hear = (w: string) => `${w}.`;

/** Spot it: which spelling is the word you hear? */
const pickSpelling: WordMaker = (rng, word, unit) => {
  const wrong = wrongSpellings(unit, word);
  const options = shuffle(rng, [word.w, ...[...wrong.slice(0, 1), ...shuffle(rng, wrong.slice(1)).slice(0, 1)]]);
  return {
    kind: 'choice',
    prompt: 'Which one is the word you hear?',
    say: `${hear(word.w)} Which one is ${word.w}?`,
    text: `${word.w} (pick the spelling)`,
    word: word.w,
    emoji: word.emoji,
    options: options.map((text) => ({ text })),
    right: options.indexOf(word.w),
    style: 'words',
  };
};

/** Finish it: fill the gap with the right chunk. */
const fillGap: WordMaker = (rng, word, unit) => {
  const at = unit.focus(word);
  const options = shuffle(rng, [word.parts[at], ...shuffle(rng, wrongChunks(unit, word, at)).slice(0, 2)]);
  return {
    kind: 'choice',
    prompt: 'Fill the gap',
    say: `${hear(word.w)} What is missing?`,
    text: `${join(word.parts, at, '_')} → ${word.w}`,
    word: word.w,
    emoji: word.emoji,
    gap: { parts: word.parts, at },
    options: options.map((text) => ({ text })),
    right: options.indexOf(word.parts[at]),
    style: 'chunks',
  };
};

/** Fill the first or the last letter (short words). */
const fillEdge: WordMaker = (rng, word, unit) => {
  const at = rng() < 0.5 ? 0 : word.parts.length - 1;
  const here = word.parts[at];
  const pool = 'bdfghlmnprst'.split('').filter((c) => {
    const x = join(word.parts, at, c);
    return !clash(here, c) && !BLOCK.has(x) && !BAD.has(x) && !ALL_WORDS.has(x);
  });
  const options = shuffle(rng, [here, ...shuffle(rng, pool).slice(0, 2)]);
  return { ...(fillGap(rng, word, unit) as Choice), gap: { parts: word.parts, at }, text: `${join(word.parts, at, '_')} → ${word.w}`, options: options.map((text) => ({ text })), right: options.indexOf(here) };
};

/** Build the word. chunks: the level's pattern stays on one tile. fix: a wrong spelling to put right. */
const buildWord =
  (o: { chunks?: boolean; extra: number; fix?: boolean }): WordMaker =>
  (rng, word, unit) => {
    const answer = o.chunks ? word.parts : word.w.split('');
    const at = unit.focus(word);
    const spare = o.chunks ? wrongChunks(unit, word, at) : uniq([...unit.alts(word, at).join('').split(''), ...shuffle(rng, 'aeioubdklmnprst'.split(''))]).filter((l) => !answer.includes(l));
    const tiles = shuffle(rng, [...answer, ...spare.slice(0, o.extra)]);
    const fix = o.fix ? wrongSpellings(unit, word)[0] : undefined;
    // From level 5 (magic e) on, words spelled with no help are typed on the A–Z keyboard.
    const keyboard = !o.chunks && !fix && SPELL_UNITS.indexOf(unit) >= KEYBOARD_FROM;
    return {
      kind: 'build',
      prompt: fix ? 'Fix the spelling' : 'Spell the word',
      say: fix ? `${hear(word.w)} This spelling is wrong. Fix it.` : `Spell ${hear(word.w)}`,
      text: word.w,
      word: word.w,
      emoji: word.emoji,
      tiles,
      answer,
      fix,
      counts: !o.chunks && !fix,
      keyboard,
    };
  };

// ---------- rule cards ----------

function rule(title: string, say: string, examples: [string, number[]][], words: SpellWord[], pairs?: { from: string; op: string; to: string }[]): Rule {
  return {
    kind: 'rule',
    title,
    prompt: title,
    say,
    text: title,
    pairs,
    examples: examples.map(([w, hi]) => {
      const found = words.find((x) => x.w === w);
      if (!found) throw new Error(`Rule example "${w}" is not in the level's words`);
      return { w, parts: found.parts, hi, emoji: found.emoji };
    }),
  };
}

/** A one-card reminder of the level's rule, for buttons with no new rule card. */
function recap(unit: SpellUnit): Rule {
  const rules = unit.lessons.flatMap((l) => l.rules);
  const examples: Rule['examples'] = [];
  for (let i = 0; examples.length < 4 && rules.some((r) => r.examples[i]); i++)
    for (const r of rules) if (r.examples[i] && examples.length < 4 && !examples.some((e) => e.w === r.examples[i].w)) examples.push(r.examples[i]);
  return {
    kind: 'rule',
    recap: true,
    title: unit.title,
    prompt: `Remember: ${unit.title}`,
    say: unit.tip,
    text: unit.title,
    examples,
    pairs: rules.find((r) => r.pairs)?.pairs,
  };
}

// ---------- the levels ----------

const SPOT = [pickSpelling, fillGap];
const FINISH = [fillGap, buildWord({ chunks: true, extra: 2 }), pickSpelling, buildWord({ chunks: true, extra: 2, fix: true })];
const SPELL = [buildWord({ extra: 2 })];
const BEE = [buildWord({ extra: 3 })];

function firstSoundRule(): Rule {
  const pick = ['sun', 'map', 'dog', 'ball'].map((w) => FIRST_SOUND.find((p) => p.w === w)).filter((p): p is SpellWord => !!p);
  return rule('First sounds', 'Every word starts with a sound. Say the word slowly and listen to the very first sound. Sun starts with s. Map starts with m.', pick.map((p) => [p.w, [0]]), FIRST_SOUND);
}

const firstSounds: SpellUnit = {
  id: 'first',
  emoji: '👂',
  title: 'First sounds',
  about: 'Listen for the first sound in a word.',
  color: '#E08A00',
  words: FIRST_SOUND,
  focus: () => 0,
  alts: () => [],
  wrongs: () => [],
  tip: 'Say the word slowly. The first sound you hear tells you the first letter. Sun starts with s.',
  challenge: [],
  lessons: [
    { id: 'first-1', title: 'What letter?', rules: [firstSoundRule()], makers: [firstLetter(3)] },
    { id: 'first-2', title: 'Find the picture', rules: [], makers: [findPicture(3)] },
    { id: 'first-3', title: 'Letters and pictures', rules: [], makers: [firstLetter(4), findPicture(4)] },
  ],
  bee: [firstLetter(4), findPicture(4)],
};

const shortVowels: SpellUnit = {
  id: 'cvc',
  emoji: '🐱',
  title: 'Short-vowel words',
  about: 'Three sounds, three letters: c-a-t.',
  tip: 'Short words have a vowel in the middle: a, e, i, o or u. Say the word slowly and listen for the middle sound: c, a, t, cat.',
  challenge: ['sunset', 'picnic', 'napkin', 'cactus', 'magnet', 'insect'],
  color: '#2B9BD6',
  words: CVC,
  focus: (w) => w.parts.findIndex(isVowel),
  alts: (w, at) => (isVowel(w.parts[at]) ? VOWELS : []),
  // A doubled last letter (catt; ks for x), no vowel (ct), and the last two letters swapped (cta).
  wrongs: (w) => [w.w.endsWith('x') ? `${w.w.slice(0, 2)}ks` : w.w + w.w[2], w.w[0] + w.w[2], w.w[0] + w.w[2] + w.w[1]],
  lessons: [
    {
      id: 'cvc-1',
      title: 'The middle sound',
      rules: [rule('a e i o u', 'Every word has a vowel. The vowels are a, e, i, o, u. In short words the vowel is in the middle.', [['cat', [1]], ['bed', [1]], ['pig', [1]], ['dog', [1]], ['sun', [1]]], CVC)],
      makers: [fillGap, pickSpelling],
    },
    { id: 'cvc-2', title: 'First and last sounds', rules: [], makers: [fillEdge, buildWord({ chunks: true, extra: 2 }), fillGap, pickSpelling] },
    { id: 'cvc-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

const isDigraph = (p: string) => p in DIGRAPH_ALT;
/** In a blend, the letter children most often leave out: f[r]og, ju[m]p. */
function blendSpot(w: SpellWord): number {
  if (!isVowel(w.parts[0]) && !isVowel(w.parts[1])) return 1;
  return w.parts.length - 2;
}
const BLEND_ALT: Record<string, string[]> = { r: ['l', 'w', 'n'], l: ['r', 'w', 'n'], w: ['r', 'l'], t: ['p', 'k'], n: ['m', 'l', 'r'], m: ['n', 'l'], p: ['t', 'b'], s: ['z', 'f', 'sh'], f: ['s', 'v', 'p'] };

const digraphs: SpellUnit = {
  id: 'digraph',
  emoji: '🚢',
  title: 'sh, ch, th and blends',
  about: 'Two letters can make one sound.',
  tip: 's h, c h and t h are two letters that make one sound. In a blend, like f r in frog or s t in stop, you hear both letters.',
  challenge: ['splash', 'crunch', 'shrimp', 'branch', 'sprint', 'chest'],
  color: '#7A3DD1',
  words: [...DIGRAPH, ...BLEND],
  focus: (w) => (w.parts.some(isDigraph) ? w.parts.findIndex(isDigraph) : blendSpot(w)),
  alts: (w, at) => DIGRAPH_ALT[w.parts[at]] ?? BLEND_ALT[w.parts[at]] ?? ['l', 'n'],
  wrongs: (w) => {
    const at = w.parts.some(isDigraph) ? w.parts.findIndex(isDigraph) : blendSpot(w);
    // Another digraph, or the two letters the wrong way round (fihs).
    if (isDigraph(w.parts[at])) return [...DIGRAPH_ALT[w.parts[at]], w.parts[at][1] + w.parts[at][0]].map((c) => join(w.parts, at, c));
    return [join(w.parts, at, ''), ...(BLEND_ALT[w.parts[at]] ?? []).map((c) => join(w.parts, at, c))];
  },
  lessons: [
    {
      id: 'digraph-1',
      title: 'sh, ch, th',
      rules: [
        rule('sh · ch · th', 'Sometimes two letters make one sound. s and h say sh. c and h say ch. t and h say th.', [['ship', [0]], ['chip', [0]], ['bath', [2]], ['fish', [2]]], DIGRAPH),
      ],
      makers: SPOT,
      words: DIGRAPH,
    },
    {
      id: 'digraph-2',
      title: 'Blends',
      rules: [rule('Blends', 'In a blend you can hear both letters. f and r in frog. s and t in stop. Say the word slowly so you hear them all.', [['frog', [0, 1]], ['stop', [0, 1]], ['jump', [2, 3]], ['nest', [2, 3]]], BLEND)],
      makers: FINISH,
      words: BLEND,
    },
    { id: 'digraph-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

const doubles: SpellUnit = {
  id: 'double',
  emoji: '🔔',
  title: 'Double letters and ck',
  about: 'After a short vowel: ll, ss, ff, zz and ck.',
  tip: 'After a short vowel, l, s, f and z come in twins at the end: hill, kiss, puff, buzz. The k sound at the end is spelled c k: duck.',
  challenge: ['backpack', 'rocket', 'jacket', 'chopstick', 'princess', 'across'],
  color: '#C92F6E',
  words: [...DOUBLE, ...CK],
  focus: (w) => w.parts.length - 1,
  alts: (w, at) => END_ALT[w.parts[at]] ?? [],
  wrongs: (w) => (END_ALT[w.parts[w.parts.length - 1]] ?? []).map((c) => join(w.parts, w.parts.length - 1, c)),
  lessons: [
    {
      id: 'double-1',
      title: 'Double the last letter',
      rules: [rule('ll · ss · ff · zz', 'After a short vowel, the letters l, s, f and z like a twin at the end of a word. Hill has two l. Buzz has two z.', [['hill', [2]], ['kiss', [2]], ['puff', [2]], ['buzz', [2]]], DOUBLE)],
      makers: SPOT,
      words: DOUBLE,
    },
    {
      id: 'double-2',
      title: 'ck',
      rules: [rule('ck', 'After a short vowel, the k sound at the end is spelled c k. Duck. Sock. Rock.', [['duck', [2]], ['sock', [2]], ['clock', [3]]], CK)],
      makers: FINISH,
      words: CK,
    },
    { id: 'double-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

/** The level (0-based) where the A–Z keyboard starts: level 5, magic e. */
export const KEYBOARD_FROM = 4;

/** Magic e words end "vowel, consonant, e". */
const magicVowel = (w: SpellWord) => w.parts.length - 3;
const magicE: SpellUnit = {
  id: 'magic-e',
  emoji: '🪄',
  title: 'Magic e',
  about: 'An e at the end makes the vowel say its name.',
  tip: 'Magic e at the end is quiet, but it makes the vowel say its name. Cap becomes cape. Kit becomes kite.',
  challenge: ['cupcake', 'pancake', 'sunshine', 'inside', 'mistake', 'explode'],
  color: '#0E7C86',
  words: MAGIC_E,
  focus: magicVowel,
  alts: () => VOWELS,
  // The word without its e (cap for cape) is the mistake to learn from, even when it is a real word.
  allowReal: (w) => [w.w.slice(0, -1)],
  wrongs: (w) => {
    const v = magicVowel(w);
    const start = w.parts.slice(0, v).join('');
    const end = w.parts[v + 1];
    // Without the e (cak), and with a vowel team in its place (caik, byke).
    return [w.w.slice(0, -1), ...MAGIC_TEAM[w.parts[v]].map((t) => (t === 'y_e' ? `${start}y${end}e` : `${start}${t}${end}`))];
  },
  lessons: [
    {
      id: 'magic-e-1',
      title: 'Meet magic e',
      rules: [
        rule(
          'Magic e',
          'Magic e sits at the end of a word. It is quiet, but it makes the vowel say its name. Cap becomes cape. Kit becomes kite. Hop becomes hope.',
          [['cape', [1, 3]], ['kite', [1, 3]], ['hope', [1, 3]], ['cube', [1, 3]]],
          MAGIC_E,
          [
            { from: 'cap', op: '+ e', to: 'cape' },
            { from: 'kit', op: '+ e', to: 'kite' },
            { from: 'hop', op: '+ e', to: 'hope' },
          ],
        ),
      ],
      makers: SPOT,
    },
    { id: 'magic-e-2', title: 'Finish the word', rules: [], makers: [fillGap, pickSpelling, buildWord({ extra: 1, fix: true }), pickSpelling] },
    { id: 'magic-e-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

const isTeam = (p: string) => p in TEAM_ALT;
const teamSpot = (w: SpellWord) => w.parts.findIndex(isTeam);
const teams: SpellUnit = {
  id: 'team',
  emoji: '🌧️',
  title: 'Vowel teams',
  about: 'Two vowels work together: ai, ay, ee, ea, oa, ow.',
  tip: 'Two vowels can team up to make one long sound. a i and a y say a. e e and e a say e. o a and o w say o.',
  challenge: ['rainbow', 'sailboat', 'seaweed', 'railway', 'peanut', 'snowflake'],
  color: '#2457D6',
  words: [...TEAM_A, ...TEAM_E, ...TEAM_O],
  focus: teamSpot,
  alts: (w, at) => TEAM_ALT[w.parts[at]] ?? [],
  wrongs: (w) => {
    const at = teamSpot(w);
    const out = TEAM_ALT[w.parts[at]].slice(0, 1).map((c) => join(w.parts, at, c));
    // The magic e way (rane), when one sound comes after the team.
    if (at === w.parts.length - 2 && w.parts[at + 1].length === 1) out.push(`${join(w.parts, at, TEAM_VOWEL[w.parts[at]])}e`);
    out.push(...TEAM_ALT[w.parts[at]].slice(1).map((c) => join(w.parts, at, c)));
    return out;
  },
  lessons: [
    {
      id: 'team-1',
      title: 'ai and ay',
      rules: [rule('ai · ay', 'a i and a y both say the long a sound. Use a i in the middle of a word, like rain. Use a y at the end, like play.', [['rain', [1]], ['snail', [2]], ['play', [2]], ['day', [1]]], TEAM_A)],
      makers: SPOT,
      words: TEAM_A,
    },
    {
      id: 'team-2',
      title: 'ee and ea',
      rules: [rule('ee · ea', 'e e and e a both say the long e sound. Tree has e e. Leaf has e a. You learn which one each word uses.', [['tree', [2]], ['sheep', [1]], ['leaf', [1]], ['peach', [1]]], TEAM_E)],
      makers: FINISH,
      words: TEAM_E,
    },
    {
      id: 'team-3',
      title: 'oa and ow',
      rules: [rule('oa · ow', 'o a and o w both say the long o sound. Use o a in the middle, like boat. Use o w at the end, like snow.', [['boat', [1]], ['soap', [1]], ['snow', [2]], ['yellow', [3]]], TEAM_O)],
      makers: FINISH,
      words: TEAM_O,
    },
    { id: 'team-4', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

// ---------- level 7: bossy r ----------

const R_ALT: Record<string, string[]> = { ar: ['or', 'er', 'ur'], or: ['ar', 'our', 'er'], er: ['ir', 'ur', 'ar'], ir: ['er', 'ur', 'ar'], ur: ['er', 'ir', 'ar'] };
const chunkSpot = (alt: Record<string, string[]>) => (w: SpellWord) => w.parts.findIndex((p) => p in alt);
const byChunk = (alt: Record<string, string[]>) => ({
  focus: chunkSpot(alt),
  alts: (w: SpellWord, at: number) => alt[w.parts[at]] ?? [],
  wrongs: (w: SpellWord) => {
    const at = chunkSpot(alt)(w);
    return (alt[w.parts[at]] ?? []).map((c) => join(w.parts, at, c));
  },
});

const bossyR: SpellUnit = {
  id: 'bossy-r',
  emoji: '🚗',
  title: 'Bossy r',
  about: 'An r after a vowel changes its sound: car, corn, bird.',
  tip: 'When r comes after a vowel, r is bossy and changes the sound: a r in car, o r in corn, and e r, i r, u r in her, bird and burn.',
  challenge: ['garden', 'market', 'morning', 'thirsty', 'perfect', 'hamburger'],
  color: '#C2410C',
  words: [...AR, ...OR, ...ER],
  ...byChunk(R_ALT),
  lessons: [
    {
      id: 'bossy-r-1',
      title: 'ar',
      rules: [rule('ar', 'When r comes after a vowel, r is bossy: the vowel makes a new sound. a and r say ar, like car and star.', [['car', [1]], ['star', [1]], ['farm', [1]], ['shark', [1]]], AR)],
      makers: SPOT,
      words: AR,
    },
    {
      id: 'bossy-r-2',
      title: 'or',
      rules: [rule('or', 'o and r say or, like corn and fork.', [['corn', [1]], ['fork', [1]], ['storm', [1]], ['torch', [1]]], OR)],
      makers: FINISH,
      words: OR,
    },
    {
      id: 'bossy-r-3',
      title: 'er, ir, ur',
      rules: [rule('er · ir · ur', 'e r, i r and u r all make the same sound: her, bird, burn. You learn which one each word uses.', [['her', [1]], ['bird', [1]], ['girl', [1]], ['burn', [1]]], ER)],
      makers: FINISH,
      words: ER,
    },
    { id: 'bossy-r-4', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

// ---------- level 8: oi, oy, ou, ow ----------

const OI_ALT: Record<string, string[]> = { oi: ['oy', 'oe'], oy: ['oi', 'oe', 'oye'], ou: ['ow', 'oo', 'aw', 'u'], ow: ['ou', 'oo', 'aw'] };
const oiOu: SpellUnit = {
  id: 'oi',
  emoji: '🪙',
  title: 'oi, oy, ou, ow',
  about: 'Vowels that slide: coin and boy, cloud and cow.',
  tip: 'o i and o y say oy: coin, boy. o u and o w say ow: cloud, cow. At the end of a word, use o y and o w.',
  challenge: ['cowboy', 'mountain', 'thousand', 'oyster', 'flower', 'outside'],
  color: '#15803D',
  words: [...OI, ...OU],
  ...byChunk(OI_ALT),
  lessons: [
    {
      id: 'oi-1',
      title: 'oi and oy',
      rules: [rule('oi · oy', 'o i and o y both say oy. Use o i in the middle of a word, like coin. Use o y at the end, like boy.', [['coin', [1]], ['point', [1]], ['boy', [1]], ['toy', [1]]], OI)],
      makers: SPOT,
      words: OI,
    },
    {
      id: 'oi-2',
      title: 'ou and ow',
      rules: [rule('ou · ow', 'o u and o w both say ow, like when you bump your knee. Use o u in the middle, like cloud. Use o w at the end, like cow, and before n or l, like town and owl.', [['cloud', [1]], ['mouse', [1]], ['cow', [1]], ['town', [1]]], OU)],
      makers: FINISH,
      words: OU,
    },
    { id: 'oi-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

// ---------- level 9: adding -s and -es ----------

const plurals: SpellUnit = {
  id: 'plural',
  emoji: '📦',
  title: 'Adding -s and -es',
  about: 'More than one: dogs, boxes.',
  tip: 'To mean more than one, add s: dogs. After s, x, s h and c h, add e s: boxes, dishes.',
  challenge: ['sandwiches', 'paintbrushes', 'ostriches', 'toothbrushes', 'mailboxes', 'compasses'],
  color: '#0891B2',
  words: [...PLURAL_S, ...PLURAL_ES],
  focus: () => 1,
  alts: (w) => (w.parts[1] === 'es' ? ['s', 'is', 'ez'] : w.parts[0].endsWith('e') ? ['z', 'ss'] : ['es', 'z', 'ss']),
  wrongs: (w) => plurals.alts(w, 1).map((c) => w.parts[0] + c),
  lessons: [
    {
      id: 'plural-1',
      title: 'Add s',
      rules: [rule('-s', 'To mean more than one, add s. One dog, two dogs. One cake, three cakes.', [['dogs', [1]], ['cups', [1]], ['frogs', [1]], ['cakes', [1]]], PLURAL_S)],
      makers: SPOT,
      words: PLURAL_S,
    },
    {
      id: 'plural-2',
      title: 'Add es',
      rules: [rule('-es', 'After s, x, sh and ch, add e s. You can hear the extra beat: box, boxes. Dish, dishes.', [['boxes', [1]], ['dishes', [1]], ['benches', [1]], ['glasses', [1]]], PLURAL_ES)],
      makers: FINISH,
      words: PLURAL_ES,
    },
    { id: 'plural-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

// ---------- level 10: adding -ing and -ed ----------

const ENDING_ALT: Record<string, string[]> = { ed: ['t', 'd', 'id'], ing: ['in', 'eng', 'ign'] };
/** Other ways the first part could be written: hop or hope for hopp, bake or bakk for bak. */
function stemAlts(w: SpellWord): string[] {
  const base = w.base!;
  if (w.kind === 'double') return [base, `${base}e`];
  if (w.kind === 'drop-e') return [base, `${base.slice(0, -2)}${base.at(-2)}${base.at(-2)}`];
  if (w.kind === 'y-i') return [base, `${base.slice(0, -1)}ey`];
  return [];
}
const endingSpot = (w: SpellWord) => (w.kind === 'add' ? 1 : 0);

const ingEd: SpellUnit = {
  id: 'ending',
  emoji: '🏃',
  title: 'Adding -ing and -ed',
  about: 'Endings with rules: hopping, baking, cried.',
  tip: 'Before i n g or e d, check the end of the word. One short vowel and one last letter: double it, hopping. Magic e: drop it, baking. A y after a consonant: change it to i, cried.',
  challenge: ['shopping', 'grabbed', 'hurried', 'carried', 'sliding', 'scraped'],
  color: '#A21CAF',
  words: [...ENDING_ADD, ...ENDING_DOUBLE, ...ENDING_DROP, ...ENDING_YI],
  focus: endingSpot,
  alts: (w, at) => (at === 1 ? ENDING_ALT[w.parts[1]] : stemAlts(w)),
  // The word plus the ending with no rule (hoping for hopping) is the mistake to learn from, even when it is a real word.
  allowReal: (w) => [w.base! + w.parts[1]],
  wrongs: (w) => {
    const base = w.base!;
    const [stem, end] = w.parts;
    const last = base.at(-1)!;
    if (w.kind === 'double') return [base + end, `${base}e${end}`, ...(end === 'ed' ? [`${base}t`] : [])];
    if (w.kind === 'drop-e') return [base + end, stem + stem.at(-1) + end, end === 'ed' ? `${stem}t` : `${stem}in`];
    if (w.kind === 'y-i') return [base + end, `${base}d`, `${base.slice(0, -1)}ide`];
    return end === 'ed' ? [`${base}t`, `${base}d`, base + last + end] : [base + last + end, `${base}in`, `${base}eing`];
  },
  lessons: [
    {
      id: 'ending-1',
      title: 'Just add it',
      rules: [
        rule('-ing · -ed', 'Most words just add i n g or e d. Jump, jumping, jumped. The e d can sound like t, but it is still spelled e d.', [['jumping', [1]], ['jumped', [1]], ['played', [1]], ['helped', [1]]], ENDING_ADD, [
          { from: 'jump', op: '+ ing', to: 'jumping' },
          { from: 'play', op: '+ ed', to: 'played' },
        ]),
      ],
      makers: SPOT,
      words: ENDING_ADD,
    },
    {
      id: 'ending-2',
      title: 'Double it',
      rules: [
        rule('Double it', 'A short word with one vowel and one last letter doubles the last letter before i n g or e d. Hop, hopping. Run, running. Clap, clapped.', [['hopping', [0]], ['running', [0]], ['clapped', [0]], ['swimming', [0]]], ENDING_DOUBLE, [
          { from: 'hop', op: '+ ing', to: 'hopping' },
          { from: 'clap', op: '+ ed', to: 'clapped' },
        ]),
      ],
      makers: FINISH,
      words: ENDING_DOUBLE,
    },
    {
      id: 'ending-3',
      title: 'Drop e, y to i',
      rules: [
        rule('Drop the e', 'A word that ends in magic e drops the e before i n g or e d. Bake, baking. Smile, smiled.', [['baking', [0]], ['riding', [0]], ['smiled', [0]]], ENDING_DROP, [
          { from: 'bake', op: '+ ing', to: 'baking' },
          { from: 'smile', op: '+ ed', to: 'smiled' },
        ]),
        rule('y to i', 'A word that ends in a y after a consonant turns the y into i before e d. Cry, cried. Try, tried.', [['cried', [0]], ['tried', [0]], ['dried', [0]]], ENDING_YI, [
          { from: 'cry', op: '+ ed', to: 'cried' },
          { from: 'try', op: '+ ed', to: 'tried' },
        ]),
      ],
      makers: FINISH,
      words: [...ENDING_DROP, ...ENDING_YI],
    },
    { id: 'ending-4', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

// ---------- level 11: prefixes and suffixes ----------

const AFFIX_ALT: Record<string, string[]> = { un: ['on', 'um', 'unn'], re: ['ri', 'ree', 'rea'], ful: ['full', 'fol', 'fool'], less: ['les', 'lis', 'lass'], ly: ['ley', 'lee', 'lie'] };
const affixes: SpellUnit = {
  id: 'affix',
  emoji: '🧩',
  title: 'Prefixes and suffixes',
  about: 'Word parts at the start or the end: unhappy, careful.',
  tip: 'A prefix goes at the start of a word and a suffix goes at the end. They change what the word means: u n means not, f u l means full of.',
  challenge: ['unhelpful', 'carelessly', 'hopefully', 'unlucky', 'cheerfully', 'reheated'],
  color: '#4F46E5',
  words: [...PREFIX, ...SUFFIX],
  ...byChunk(AFFIX_ALT),
  lessons: [
    {
      id: 'affix-1',
      title: 'un and re',
      rules: [rule('un- · re-', 'A prefix goes at the start of a word and changes what it means. u n means not: unhappy. r e means again: refill.', [['unhappy', [0]], ['unlock', [0]], ['refill', [0]], ['replay', [0]]], PREFIX)],
      makers: SPOT,
      words: PREFIX,
    },
    {
      id: 'affix-2',
      title: 'ful, less, ly',
      rules: [
        rule('-ful · -less · -ly', 'A suffix goes at the end. f u l means full of, and it has only one l: careful. l e s s means without: hopeless. l y tells how: quickly.', [['careful', [1]], ['hopeless', [1]], ['quickly', [1]], ['helpful', [1]]], SUFFIX),
      ],
      makers: FINISH,
      words: SUFFIX,
    },
    { id: 'affix-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

// ---------- level 12: tricky words ----------

const TRICKY_1 = TRICKY_WORDS.slice(0, 8);
const TRICKY_2 = TRICKY_WORDS.slice(8);
const starSpot = (w: SpellWord) => w.star ?? 0;
const tricky: SpellUnit = {
  id: 'tricky',
  emoji: '🦉',
  title: 'Tricky words',
  about: 'Words that break the rules. Learn the tricky part by heart.',
  tip: 'Tricky words do not follow the rules. Look at the tricky part, say the letters, and learn it by heart.',
  challenge: ['enough', 'thought', 'through', 'answer', 'beautiful', 'island'],
  color: '#B45309',
  words: TRICKY_WORDS,
  focus: starSpot,
  alts: (w) => w.alts ?? [],
  wrongs: (w) => (w.alts ?? []).map((c) => join(w.parts, starSpot(w), c)),
  lessons: [
    {
      id: 'tricky-1',
      title: 'said, was, there',
      rules: [rule('Tricky words', 'Tricky words do not follow the rules. Look at the tricky part and learn it by heart. Said is spelled s a i d.', [['said', [1]], ['was', [1]], ['there', [1]], ['who', [1]]], TRICKY_1)],
      makers: [...SPOT, fillGap],
      words: TRICKY_1,
    },
    {
      id: 'tricky-2',
      title: 'because, friend, could',
      rules: [rule('More tricky words', 'Could, would and should all end in o u l d. A friend is there to the end: fri, end.', [['because', [1]], ['friend', [1]], ['could', [1]], ['people', [1]]], TRICKY_2)],
      makers: [...SPOT, fillGap],
      words: TRICKY_2,
    },
    { id: 'tricky-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
  bee: BEE,
};

// ---------- levels 13–16 (grades 4–5): the * chunk in each word is what the level teaches ----------

function starUnit(u: Omit<SpellUnit, 'focus' | 'alts' | 'wrongs' | 'bee'>): SpellUnit {
  return { ...u, focus: starSpot, alts: (w) => w.alts ?? [], wrongs: (w) => (w.alts ?? []).map((c) => join(w.parts, starSpot(w), c)), bee: BEE };
}

const tionSion = starUnit({
  id: 'tion',
  emoji: '📺',
  title: '-tion and -sion',
  about: 'The shun and zhun sounds at the end of long words.',
  tip: 'The shun sound at the end of a long word is usually spelled t i o n. The zhun sound, like in vision, is spelled s i o n.',
  challenge: ['celebration', 'information', 'imagination', 'multiplication', 'permission', 'expression'],
  color: '#0369A1',
  words: [...TION, ...SION],
  lessons: [
    { id: 'tion-1', title: '-tion', rules: [rule('-tion', 'The shun sound at the end of a word is usually spelled t i o n: nation, action, vacation.', [['nation', [1]], ['action', [1]], ['station', [1]], ['vacation', [1]]], TION)], makers: SPOT, words: TION },
    { id: 'tion-2', title: '-sion', rules: [rule('-sion', 'The zhun sound, like in vision, is spelled s i o n. Some shun words use s i o n too: mansion, tension.', [['vision', [1]], ['decision', [1]], ['television', [1]], ['mansion', [1]]], SION)], makers: FINISH, words: SION },
    { id: 'tion-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
});

const leElAl = starUnit({
  id: 'le',
  emoji: '🐢',
  title: '-le, -el, -al',
  about: 'Three ways to spell the ending in table, camel and animal.',
  tip: 'The ending you hear in table, camel and animal can be spelled l e, e l or a l. l e is the most common. Learn which one each word uses.',
  challenge: ['bicycle', 'vegetable', 'squirrel', 'hospital', 'festival', 'sparkle'],
  color: '#15803D',
  words: [...LE, ...EL_AL],
  lessons: [
    { id: 'le-1', title: '-le', rules: [rule('-le', 'Many words end in a consonant and l e: table, apple, turtle. The e is quiet.', [['table', [1]], ['apple', [1]], ['turtle', [1]], ['puzzle', [1]]], LE)], makers: SPOT, words: LE },
    { id: 'le-2', title: '-el and -al', rules: [rule('-el · -al', 'Some words end in e l, like camel and towel. Others end in a l, like animal and metal. Learn which each word uses.', [['camel', [1]], ['towel', [1]], ['animal', [1]], ['metal', [1]]], EL_AL)], makers: FINISH, words: EL_AL },
    { id: 'le-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
});

const greekLatin = starUnit({
  id: 'roots',
  emoji: '🔭',
  title: 'Greek and Latin roots',
  about: 'Word parts with meanings: tele (far), graph (write), port (carry).',
  tip: 'A root is a word part with a meaning. tele means far, graph means write, port means carry. Spell a root the same way in every word.',
  challenge: ['telegraph', 'paragraph', 'portable', 'disruption', 'spectator', 'auditorium'],
  color: '#6D28D9',
  words: ROOTS,
  lessons: [
    { id: 'roots-1', title: 'tele, graph, port', rules: [rule('Roots', 'A root is a word part with a meaning. tele means far, graph means write, port means carry. Spell the root the same way every time.', [['telephone', [0]], ['photograph', [1]], ['transport', [1]], ['telescope', [0]]], ROOTS)], makers: SPOT, words: ROOTS.slice(0, 8) },
    { id: 'roots-2', title: 'rupt, struct, spect', rules: [rule('More roots', 'rupt means break, struct means build, spect means look, aud means hear, vis means see.', [['erupt', [1]], ['construct', [1]], ['inspect', [1]], ['visible', [0]]], ROOTS)], makers: FINISH, words: ROOTS.slice(6) },
    { id: 'roots-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
});

const harderEndings = starUnit({
  id: 'harder',
  emoji: '🍂',
  title: 'y to i, f to v',
  about: 'happy becomes happier; leaf becomes leaves.',
  tip: 'A word that ends in a consonant and y changes the y to i before e r or e s t: happier. Many words that end in f change to v e s for more than one: leaves.',
  challenge: ['friendliest', 'loneliest', 'laziest', 'angrier', 'ourselves', 'bookshelves'],
  color: '#C2410C',
  words: [...Y_IER, ...F_VES],
  lessons: [
    { id: 'harder-1', title: 'y to i', rules: [rule('y to i', 'When a word ends in a consonant and y, change the y to i before e r or e s t: happy, happier, happiest.', [['happier', [1]], ['easiest', [1]], ['funnier', [1]], ['busiest', [1]]], Y_IER)], makers: SPOT, words: Y_IER },
    { id: 'harder-2', title: 'f to ves', rules: [rule('f to ves', 'Many words that end in f or fe change to v e s for more than one: leaf, leaves; knife, knives.', [['leaves', [1]], ['knives', [1]], ['wolves', [1]], ['shelves', [1]]], F_VES)], makers: FINISH, words: F_VES },
    { id: 'harder-3', title: 'Spell it', rules: [], makers: SPELL },
  ],
});

export const SPELL_UNITS: SpellUnit[] = [firstSounds, shortVowels, digraphs, doubles, magicE, teams, bossyR, oiOu, plurals, ingEd, affixes, tricky, tionSion, leElAl, greekLatin, harderEndings];


/** Every word a child spells on the path. */
export const ALL_WORDS = new Set(SPELL_UNITS.slice(1).flatMap((u) => u.words.map((w) => w.w)));
/** The challenge words, kept apart from the honeycomb words. */
export const CHALLENGE_WORDS = new Set(SPELL_UNITS.flatMap((u) => u.challenge));
const WORD_UNIT = new Map(SPELL_UNITS.slice(1).flatMap((u) => u.words.map((w) => [w.w, { unit: u, word: w }] as const)));

// ---------- the path ----------

export interface SpellNode {
  id: string;
  unit: SpellUnit;
  unitIndex: number;
  /** Position inside the level (0-based) */
  index: number;
  title: string;
  review: boolean;
}

export const SPELL_PATH: SpellNode[] = SPELL_UNITS.flatMap((unit, unitIndex) => [
  ...unit.lessons.map((l, index) => ({ id: l.id, unit, unitIndex, index, title: l.title, review: false })),
  { id: `${unit.id}-bee`, unit, unitIndex, index: unit.lessons.length, title: 'Spelling Bee round', review: true },
]);

export const spellNode = (id: string) => SPELL_PATH.find((n) => n.id === id);

export const LESSON_LENGTH = 8;
export const BEE_LENGTH = 10;
export const QUIZ_LENGTH = 10;
/** Right answers (first try) needed to pass a skip-ahead quiz. */
export const QUIZ_PASS = 8;
export const LESSON_XP = 10;
/** Challenge words at the end of each level's Spelling Bee round, and the bonus XP for each one right. */
export const CHALLENGE_LENGTH = 3;
export const CHALLENGE_XP = 5;
export const BEE_XP = 20;
/** Missed words brought back in one lesson, at most. */
export const MAX_REVIEW = 2;

function fromMakers(rng: Rng, unit: SpellUnit, makers: WordMaker[], count: number, words: SpellWord[] = unit.words): Exercise[] {
  // Each exercise gets its own word: no word twice until the list runs out.
  let pool: SpellWord[] = [];
  return Array.from({ length: count }, (_, i) => {
    if (pool.length === 0) pool = shuffle(rng, words);
    return makers[i % makers.length](rng, pool.pop()!, unit);
  });
}

/**
 * The exercises for one button: new-idea cards, then practice, then up to two missed words from before.
 * `due` are words the child missed in earlier lessons.
 */
export function buildSpellLesson(nodeId: string, rng: Rng, due: string[] = []): Exercise[] {
  const node = spellNode(nodeId);
  if (!node) return [];
  const unit = node.unit;
  if (node.review) {
    const bee = fromMakers(rng, unit, unit.bee, BEE_LENGTH);
    return [recap(unit), ...bee, ...challengeSet(rng, unit, new Set(bee.map((e) => (e.kind === 'rule' ? '' : e.word))))];
  }
  const lesson = unit.lessons[node.index];
  const practice = fromMakers(rng, unit, lesson.makers, LESSON_LENGTH, lesson.words);
  const used = new Set(practice.map((e) => (e.kind === 'rule' ? '' : e.word)));
  const review = shuffle(rng, due.filter((w) => WORD_UNIT.has(w) && !used.has(w)))
    .slice(0, MAX_REVIEW)
    .map((w) => {
      const { unit: u, word } = WORD_UNIT.get(w)!;
      return { ...buildWord({ extra: 2 })(rng, word, u), prompt: 'Spell it again' };
    });
  const intro = lesson.rules.length > 0 ? lesson.rules : [recap(unit)];
  return [...intro, ...practice, ...review];
}

/** The challenge at the end of a level: harder words that use its rule (level 1: the last sound). */
export function challengeSet(rng: Rng, unit: SpellUnit, used: Set<string> = new Set()): Exercise[] {
  if (unit.challenge.length === 0) {
    return fromMakers(rng, unit, [lastLetter], CHALLENGE_LENGTH, LAST_SOUND().filter((w) => !used.has(w.w))).map((e) => ({ ...e, challenge: true, prompt: 'Challenge: what letter does it end with?' }));
  }
  const keyboard = SPELL_UNITS.indexOf(unit) >= KEYBOARD_FROM;
  return shuffle(rng, unit.challenge)
    .slice(0, CHALLENGE_LENGTH)
    .map((w): Build => {
      const answer = w.split('');
      // Tiles: the letters and a few spare ones, never more than 10 tiles in all.
      const spare = shuffle(rng, 'aeioubdklmnprst'.split('').filter((l) => !answer.includes(l))).slice(0, Math.max(1, Math.min(3, 10 - answer.length)));
      return {
        kind: 'build',
        challenge: true,
        prompt: 'Challenge word',
        say: `Challenge! Spell ${w}.`,
        text: `${w} (challenge)`,
        word: w,
        tiles: shuffle(rng, [...answer, ...spare]),
        answer,
        counts: false,
        keyboard,
      };
    });
}

/** The skip-ahead quiz for a level: spelling words from every level before it. */
export function buildQuiz(unitIndex: number, rng: Rng): Exercise[] {
  const before = SPELL_UNITS.slice(0, unitIndex);
  const spelled = before.slice(1);
  if (spelled.length === 0) return fromMakers(rng, before[0], before[0].bee, QUIZ_LENGTH);
  // More words from the later levels: they are the ones that show she is ready.
  const order = Array.from({ length: QUIZ_LENGTH }, (_, i) => spelled[spelled.length - 1 - (i % spelled.length)]);
  const seen = new Set<string>();
  return shuffle(rng, order).map((u) => {
    const word = shuffle(rng, u.words).find((w) => !seen.has(w.w)) ?? u.words[0];
    seen.add(word.w);
    return buildWord({ extra: 3 })(rng, word, u);
  });
}

export const isBuildRight = (ex: Build, placed: string[]) => placed.join('') === ex.word;
