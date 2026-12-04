// Word bank for English practice. Every word, picture and sentence is written for
// Bumbly; nothing is copied from UFLI, Heggerty or other programs.
//
// Spelling parts: one part per sound, separated by spaces. "c/k" means the
// letters "c" make the sound /k/. "e/-" is a silent letter. Without a "/",
// the sound comes from G2P below.

import { PHONEMES } from './phonemes';

export const G2P: Record<string, string> = {
  b: 'b', c: 'k', d: 'd', f: 'f', g: 'g', h: 'h', j: 'j', k: 'k', l: 'l', m: 'm', n: 'n', p: 'p',
  r: 'r', s: 's', t: 't', v: 'v', w: 'w', y: 'y', z: 'z', x: 'ks', qu: 'kw',
  ck: 'k', ll: 'l', ss: 's', ff: 'f', zz: 'z', gg: 'g',
  sh: 'sh', ch: 'ch', th: 'th', ng: 'ng', wh: 'w', ph: 'f', tch: 'ch',
  a: 'a', e: 'e', i: 'i', o: 'o', u: 'u',
  ai: 'long-a', ay: 'long-a', ee: 'long-e', ea: 'long-e', ey: 'long-e', oa: 'long-o', ow: 'long-o',
  ie: 'long-i', igh: 'long-i', ue: 'long-u',
  ar: 'ar', or: 'or', er: 'er', ir: 'er', ur: 'er',
  oi: 'oi', oy: 'oi', ou: 'ow', oo: 'oo', aw: 'aw', au: 'aw',
};

export interface Part {
  /** Letters, as written: "sh" */
  g: string;
  /** Sound id, or null for a silent letter */
  p: string | null;
}

export type WordTag = 'cvc' | 'blend' | 'silent-e' | 'team' | 'r' | 'diph';

export interface Word {
  w: string;
  emoji: string;
  parts: Part[];
  tags: WordTag[];
}

export function parseParts(spec: string): Part[] {
  return spec.split(' ').map((tok) => {
    const [g, p] = tok.split('/');
    if (p === '-') return { g, p: null };
    const sound = p ?? G2P[g];
    if (!sound || !PHONEMES[sound]) throw new Error(`No sound for "${tok}"`);
    return { g, p: sound };
  });
}

const W = (w: string, emoji: string, spec: string, ...tags: WordTag[]): Word => {
  const parts = parseParts(spec);
  if (parts.map((x) => x.g).join('') !== w) throw new Error(`Parts of "${w}" spell "${parts.map((x) => x.g).join('')}"`);
  return { w, emoji, parts, tags };
};

export const WORDS: Word[] = [
  // CVC words (Kindergarten)
  W('cat', '🐱', 'c a t', 'cvc'),
  W('hat', '🎩', 'h a t', 'cvc'),
  W('bat', '🦇', 'b a t', 'cvc'),
  W('rat', '🐀', 'r a t', 'cvc'),
  W('map', '🗺️', 'm a p', 'cvc'),
  W('cap', '🧢', 'c a p', 'cvc'),
  W('van', '🚐', 'v a n', 'cvc'),
  W('can', '🥫', 'c a n', 'cvc'),
  W('bed', '🛏️', 'b e d', 'cvc'),
  W('pen', '🖊️', 'p e n', 'cvc'),
  W('web', '🕸️', 'w e b', 'cvc'),
  W('leg', '🦵', 'l e g', 'cvc'),
  W('ten', '🔟', 't e n', 'cvc'),
  W('pig', '🐷', 'p i g', 'cvc'),
  W('pin', '📌', 'p i n', 'cvc'),
  W('six', '6️⃣', 's i x', 'cvc'),
  W('dog', '🐶', 'd o g', 'cvc'),
  W('fox', '🦊', 'f o x', 'cvc'),
  W('box', '📦', 'b o x', 'cvc'),
  W('log', '🪵', 'l o g', 'cvc'),
  W('sun', '☀️', 's u n', 'cvc'),
  W('bus', '🚌', 'b u s', 'cvc'),
  W('bug', '🐛', 'b u g', 'cvc'),
  W('cup', '🥤', 'c u p', 'cvc'),

  // Blends and digraphs (Grade 1)
  W('frog', '🐸', 'f r o g', 'blend'),
  W('crab', '🦀', 'c r a b', 'blend'),
  W('drum', '🥁', 'd r u m', 'blend'),
  W('flag', '🚩', 'f l a g', 'blend'),
  W('sled', '🛷', 's l e d', 'blend'),
  W('plant', '🌱', 'p l a n t', 'blend'),
  W('clock', '🕐', 'c l o ck', 'blend'),
  W('ship', '🚢', 'sh i p', 'blend'),
  W('fish', '🐟', 'f i sh', 'blend'),
  W('shell', '🐚', 'sh e ll', 'blend'),
  W('chick', '🐤', 'ch i ck', 'blend'),
  W('duck', '🦆', 'd u ck', 'blend'),
  W('sock', '🧦', 's o ck', 'blend'),
  W('truck', '🚚', 't r u ck', 'blend'),
  W('brush', '🖌️', 'b r u sh', 'blend'),
  W('bath', '🛀', 'b a th', 'blend'),
  W('ring', '💍', 'r i ng', 'blend'),
  W('bell', '🔔', 'b e ll', 'blend'),
  W('hand', '✋', 'h a n d', 'blend'),
  W('milk', '🥛', 'm i l k', 'blend'),
  W('tent', '⛺', 't e n t', 'blend'),

  // Silent e (Grade 1)
  W('cake', '🎂', 'c a/long-a k e/-', 'silent-e'),
  W('snake', '🐍', 's n a/long-a k e/-', 'silent-e'),
  W('plane', '✈️', 'p l a/long-a n e/-', 'silent-e'),
  W('skate', '⛸️', 's k a/long-a t e/-', 'silent-e'),
  W('kite', '🪁', 'k i/long-i t e/-', 'silent-e'),
  W('bike', '🚲', 'b i/long-i k e/-', 'silent-e'),
  W('nine', '9️⃣', 'n i/long-i n e/-', 'silent-e'),
  W('five', '5️⃣', 'f i/long-i v e/-', 'silent-e'),
  W('dice', '🎲', 'd i/long-i c/s e/-', 'silent-e'),
  W('rice', '🍚', 'r i/long-i c/s e/-', 'silent-e'),
  W('bone', '🦴', 'b o/long-o n e/-', 'silent-e'),
  W('rose', '🌹', 'r o/long-o s/z e/-', 'silent-e'),
  W('nose', '👃', 'n o/long-o s/z e/-', 'silent-e'),
  W('phone', '📱', 'ph o/long-o n e/-', 'silent-e'),
  W('cube', '🧊', 'c u/long-u b e/-', 'silent-e'),

  // Vowel teams (Grade 1)
  W('rain', '🌧️', 'r ai n', 'team'),
  W('train', '🚆', 't r ai n', 'team'),
  W('snail', '🐌', 's n ai l', 'team'),
  W('tree', '🌳', 't r ee', 'team'),
  W('bee', '🐝', 'b ee', 'team'),
  W('sheep', '🐑', 'sh ee p', 'team'),
  W('leaf', '🍃', 'l ea f', 'team'),
  W('peach', '🍑', 'p ea ch', 'team'),
  W('tea', '🍵', 't ea', 'team'),
  W('beach', '🏖️', 'b ea ch', 'team'),
  W('key', '🔑', 'k ey', 'team'),
  W('goat', '🐐', 'g oa t', 'team'),
  W('boat', '🚤', 'b oa t', 'team'),
  W('soap', '🧼', 's oa p', 'team'),
  W('snow', '❄️', 's n ow', 'team'),
  W('bow', '🎀', 'b ow', 'team'),
  W('pie', '🥧', 'p ie', 'team'),
  W('tie', '👔', 't ie', 'team'),
  W('light', '💡', 'l igh t', 'team'),
  W('moon', '🌙', 'm oo n', 'team'),
  W('spoon', '🥄', 's p oo n', 'team'),
  W('book', '📖', 'b oo/uu k', 'team'),

  // R-controlled vowels (Grade 2)
  W('car', '🚗', 'c ar', 'r'),
  W('star', '⭐', 's t ar', 'r'),
  W('shark', '🦈', 'sh ar k', 'r'),
  W('yarn', '🧶', 'y ar n', 'r'),
  W('corn', '🌽', 'c or n', 'r'),
  W('fork', '🍴', 'f or k', 'r'),
  W('horse', '🐴', 'h or s e/-', 'r'),
  W('bird', '🐦', 'b ir d', 'r'),
  W('girl', '👧', 'g ir l', 'r'),
  W('shirt', '👕', 'sh ir t', 'r'),
  W('purse', '👛', 'p ur s e/-', 'r'),
  W('church', '⛪', 'ch ur ch', 'r'),

  // Diphthongs (Grade 2)
  W('coin', '🪙', 'c oi n', 'diph'),
  W('boy', '👦', 'b oy', 'diph'),
  W('cow', '🐄', 'c ow/ow', 'diph'),
  W('owl', '🦉', 'ow/ow l', 'diph'),
  W('crown', '👑', 'c r ow/ow n', 'diph'),
  W('clown', '🤡', 'c l ow/ow n', 'diph'),
  W('house', '🏠', 'h ou s e/-', 'diph'),
  W('mouse', '🐭', 'm ou s e/-', 'diph'),
  W('cloud', '☁️', 'c l ou d', 'diph'),
];

/** Words with pictures used only for listening games (Pre-K and K). */
export interface PictureWord {
  w: string;
  emoji: string;
  /** First sound */
  first: string;
  syllables: number;
}

const P = (w: string, emoji: string, first: string, syllables: number): PictureWord => ({ w, emoji, first, syllables });

export const PICTURE_WORDS: PictureWord[] = [
  P('apple', '🍎', 'a', 2),
  P('ant', '🐜', 'a', 1),
  P('egg', '🥚', 'e', 1),
  P('elephant', '🐘', 'e', 3),
  P('octopus', '🐙', 'o', 3),
  P('umbrella', '☂️', 'u', 3),
  P('ball', '⚽', 'b', 1),
  P('banana', '🍌', 'b', 3),
  P('butterfly', '🦋', 'b', 3),
  P('monkey', '🐒', 'm', 2),
  P('lion', '🦁', 'l', 2),
  P('lemon', '🍋', 'l', 2),
  P('pizza', '🍕', 'p', 2),
  P('penguin', '🐧', 'p', 2),
  P('robot', '🤖', 'r', 2),
  P('rocket', '🚀', 'r', 2),
  P('rainbow', '🌈', 'r', 2),
  P('tiger', '🐯', 't', 2),
  P('turtle', '🐢', 't', 2),
  P('tomato', '🍅', 't', 3),
  P('violin', '🎻', 'v', 3),
  P('volcano', '🌋', 'v', 3),
  P('watermelon', '🍉', 'w', 4),
  P('zebra', '🦓', 'z', 2),
  P('horse', '🐴', 'h', 1),
  P('helicopter', '🚁', 'h', 4),
  P('juice', '🧃', 'j', 1),
  P('kangaroo', '🦘', 'k', 3),
  P('koala', '🐨', 'k', 3),
  P('carrot', '🥕', 'k', 2),
  P('cupcake', '🧁', 'k', 2),
  P('dinosaur', '🦕', 'd', 3),
  P('duck', '🦆', 'd', 1),
  P('doughnut', '🍩', 'd', 2),
  P('goat', '🐐', 'g', 1),
  P('grapes', '🍇', 'g', 1),
  P('guitar', '🎸', 'g', 2),
  P('mouse', '🐭', 'm', 1),
  P('moon', '🌙', 'm', 1),
  P('nose', '👃', 'n', 1),
  P('nine', '9️⃣', 'n', 1),
  P('sun', '☀️', 's', 1),
  P('sock', '🧦', 's', 1),
  P('strawberry', '🍓', 's', 3),
  P('snowman', '⛄', 's', 2),
  P('window', '🪟', 'w', 2),
  P('worm', '🪱', 'w', 1),
  P('yo-yo', '🪀', 'y', 2),
  P('avocado', '🥑', 'a', 4),
  P('ladybug', '🐞', 'l', 3),
  P('pineapple', '🍍', 'p', 3),
  P('potato', '🥔', 'p', 3),
  P('unicorn', '🦄', 'long-u', 3),
  P('pumpkin', '🎃', 'p', 2),
  P('pencil', '✏️', 'p', 2),
  P('cactus', '🌵', 'k', 2),
  P('panda', '🐼', 'p', 2),
  P('candle', '🕯️', 'k', 2),
  P('cat', '🐱', 'k', 1),
  P('dog', '🐶', 'd', 1),
  P('fish', '🐟', 'f', 1),
  P('bee', '🐝', 'b', 1),
  P('tree', '🌳', 't', 1),
  P('car', '🚗', 'k', 1),
  P('hat', '🎩', 'h', 1),
  P('leaf', '🍃', 'l', 1),
  P('key', '🔑', 'k', 1),
  P('pig', '🐷', 'p', 1),
  P('bus', '🚌', 'b', 1),
  P('bed', '🛏️', 'b', 1),
  P('van', '🚐', 'v', 1),
  P('web', '🕸️', 'w', 1),
  P('rain', '🌧️', 'r', 1),
  P('ring', '💍', 'r', 1),
];

/** Words that rhyme, by group. All of them are in WORDS or PICTURE_WORDS. */
export const RHYMES: string[][] = [
  ['cat', 'hat', 'bat', 'rat'],
  ['cake', 'snake'],
  ['dog', 'frog', 'log'],
  ['bee', 'tree', 'key', 'tea'],
  ['car', 'star'],
  ['moon', 'spoon'],
  ['goat', 'boat'],
  ['mouse', 'house'],
  ['fox', 'box'],
  ['bell', 'shell'],
  ['pie', 'tie'],
  ['rice', 'dice'],
  ['nose', 'rose'],
  ['clock', 'sock'],
  ['pen', 'ten'],
  ['can', 'van'],
  ['cap', 'map'],
  ['bed', 'sled'],
  ['bone', 'phone'],
  ['crown', 'clown'],
  ['kite', 'light'],
  ['train', 'rain', 'plane'],
  ['duck', 'truck'],
];

/** Two-syllable words, split the way they are taught (closed syllables first). */
export const TWO_SYLLABLE: { w: string; emoji: string; chunks: [string, string] }[] = [
  { w: 'cupcake', emoji: '🧁', chunks: ['cup', 'cake'] },
  { w: 'sunset', emoji: '🌅', chunks: ['sun', 'set'] },
  { w: 'popcorn', emoji: '🍿', chunks: ['pop', 'corn'] },
  { w: 'rabbit', emoji: '🐰', chunks: ['rab', 'bit'] },
  { w: 'basket', emoji: '🧺', chunks: ['bas', 'ket'] },
  { w: 'pumpkin', emoji: '🎃', chunks: ['pump', 'kin'] },
  { w: 'robot', emoji: '🤖', chunks: ['ro', 'bot'] },
  { w: 'tiger', emoji: '🐯', chunks: ['ti', 'ger'] },
  { w: 'pencil', emoji: '✏️', chunks: ['pen', 'cil'] },
  { w: 'lemon', emoji: '🍋', chunks: ['lem', 'on'] },
  { w: 'mitten', emoji: '🧤', chunks: ['mit', 'ten'] },
  { w: 'rocket', emoji: '🚀', chunks: ['rock', 'et'] },
  { w: 'magnet', emoji: '🧲', chunks: ['mag', 'net'] },
  { w: 'hotdog', emoji: '🌭', chunks: ['hot', 'dog'] },
  { w: 'rainbow', emoji: '🌈', chunks: ['rain', 'bow'] },
  { w: 'snowman', emoji: '⛄', chunks: ['snow', 'man'] },
  { w: 'cactus', emoji: '🌵', chunks: ['cac', 'tus'] },
  { w: 'candle', emoji: '🕯️', chunks: ['can', 'dle'] },
  { w: 'carrot', emoji: '🥕', chunks: ['car', 'rot'] },
  { w: 'panda', emoji: '🐼', chunks: ['pan', 'da'] },
  { w: 'zebra', emoji: '🦓', chunks: ['ze', 'bra'] },
];

/** Grade 1 sound changes: swap, add or take away one sound. */
export interface SoundChange {
  from: string;
  to: string;
  kind: 'swap' | 'add' | 'drop';
  pos: 'first' | 'middle' | 'last';
  /** The sound taken out (swap, drop) */
  out?: string;
  /** The sound put in (swap, add) */
  in?: string;
  /** Two wrong answers */
  others: [string, string];
}

const swap = (from: string, to: string, pos: SoundChange['pos'], out: string, inn: string, others: [string, string]): SoundChange => ({
  from, to, kind: 'swap', pos, out, in: inn, others,
});
const add = (from: string, to: string, pos: SoundChange['pos'], inn: string, others: [string, string]): SoundChange => ({
  from, to, kind: 'add', pos, in: inn, others,
});
const drop = (from: string, to: string, pos: SoundChange['pos'], out: string, others: [string, string]): SoundChange => ({
  from, to, kind: 'drop', pos, out, others,
});

export const SOUND_CHANGES: SoundChange[] = [
  swap('cat', 'hat', 'first', 'k', 'h', ['cap', 'bat']),
  swap('dog', 'log', 'first', 'd', 'l', ['dig', 'fog']),
  swap('pen', 'ten', 'first', 'p', 't', ['pan', 'hen']),
  swap('fox', 'box', 'first', 'f', 'b', ['fix', 'fog']),
  swap('map', 'cap', 'first', 'm', 'k', ['mop', 'tap']),
  swap('van', 'can', 'first', 'v', 'k', ['fan', 'cap']),
  swap('bell', 'shell', 'first', 'b', 'sh', ['sell', 'bed']),
  swap('boat', 'goat', 'first', 'b', 'g', ['bat', 'got']),
  swap('sock', 'rock', 'first', 's', 'r', ['sick', 'lock']),
  swap('mouse', 'house', 'first', 'm', 'h', ['mouth', 'horse']),
  swap('cap', 'cat', 'last', 'p', 't', ['cut', 'can']),
  swap('pig', 'pin', 'last', 'g', 'n', ['pen', 'big']),
  swap('bus', 'bug', 'last', 's', 'g', ['bag', 'bun']),
  swap('hat', 'ham', 'last', 't', 'm', ['him', 'has']),
  swap('dog', 'dot', 'last', 'g', 't', ['dig', 'hot']),
  swap('pin', 'pan', 'middle', 'i', 'a', ['pen', 'pit']),
  swap('bag', 'bug', 'middle', 'a', 'u', ['big', 'bud']),
  swap('cap', 'cup', 'middle', 'a', 'u', ['cop', 'cut']),
  swap('hat', 'hot', 'middle', 'a', 'o', ['hit', 'hop']),
  swap('sock', 'sack', 'middle', 'o', 'a', ['sick', 'back']),
  swap('bed', 'bad', 'middle', 'e', 'a', ['bud', 'bat']),
  swap('dog', 'dig', 'middle', 'o', 'i', ['dug', 'big']),
  add('nap', 'snap', 'first', 's', ['nip', 'slap']),
  add('top', 'stop', 'first', 's', ['tip', 'spot']),
  add('nail', 'snail', 'first', 's', ['mail', 'sail']),
  add('lock', 'clock', 'first', 'k', ['lick', 'block']),
  add('rain', 'train', 'first', 't', ['ran', 'brain']),
  add('late', 'plate', 'first', 'p', ['let', 'slate']),
  add('ten', 'tent', 'last', 't', ['tan', 'test']),
  add('car', 'card', 'last', 'd', ['cart', 'cord']),
  add('plan', 'plant', 'last', 't', ['plane', 'pant']),
  drop('stop', 'top', 'first', 's', ['tip', 'pop']),
  drop('snail', 'nail', 'first', 's', ['sail', 'mail']),
  drop('spin', 'pin', 'first', 's', ['pan', 'sin']),
  drop('clock', 'lock', 'first', 'k', ['lick', 'rock']),
  drop('train', 'rain', 'first', 't', ['ran', 'trap']),
  drop('smile', 'mile', 'first', 's', ['mail', 'mill']),
  drop('farm', 'arm', 'first', 'f', ['far', 'harm']),
  drop('hand', 'and', 'first', 'h', ['hat', 'end']),
  drop('plate', 'late', 'first', 'p', ['let', 'pat']),
  drop('tent', 'ten', 'last', 't', ['tan', 'net']),
  drop('card', 'car', 'last', 'd', ['cat', 'cord']),
  drop('plant', 'plan', 'last', 't', ['pan', 'plane']),
];

export const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

/** The sound each letter makes first (short vowels; c and k share /k/). q is left out: it comes with u. */
export const LETTER_SOUND: Record<string, string> = {
  a: 'a', b: 'b', c: 'k', d: 'd', e: 'e', f: 'f', g: 'g', h: 'h', i: 'i', j: 'j', k: 'k', l: 'l', m: 'm',
  n: 'n', o: 'o', p: 'p', r: 'r', s: 's', t: 't', u: 'u', v: 'v', w: 'w', x: 'ks', y: 'y', z: 'z',
};

/** Letters that look alike, so wrong choices are worth thinking about. */
export const LOOK_ALIKE: string[][] = [
  ['b', 'd', 'p', 'q'],
  ['m', 'n', 'w', 'u', 'h'],
  ['e', 'c', 'o', 'a'],
  ['i', 'l', 't', 'j', 'f'],
  ['g', 'y', 'q', 'j'],
  ['v', 'w', 'y', 'x'],
  ['r', 'n', 'h'],
  ['s', 'z', 'c'],
  ['k', 'x', 'h'],
];

const byWord = new Map<string, { w: string; emoji: string }>();
for (const x of [...PICTURE_WORDS, ...WORDS]) byWord.set(x.w, { w: x.w, emoji: x.emoji });

export function pictureOf(word: string): string | undefined {
  return byWord.get(word)?.emoji;
}
