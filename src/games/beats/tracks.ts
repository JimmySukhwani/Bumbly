// Bee Beats: rows of tiles come down the lanes. One tile in each row is the next thing
// in a sequence (the next number when counting by 5s, the next letter of the ABCs or of
// a word, the next word of a sentence). Tapping it plays the next note of the song.

import type { GradeId } from '../../curriculum';
import { LOOK_ALIKE, WORDS } from '../../english/bank';
import { END_MARK, SENTENCES } from '../../english/data/grammar';
import { SIGHT } from '../../english/data/sight';
import { AFFIXED } from '../../english/data/vocab';
import { randInt, shuffle, type Rng } from '../../math/random';
import { ABC_SONG, SONGS, type Note, type Song } from './songs';

export type BeatsMode = 'math' | 'letters';

export interface Item {
  /** On the tile: "15", "B", "cat" (empty when it shows dots) */
  label: string;
  /** Read aloud: "15", "3 dots" */
  say: string;
  dots?: number;
}

/** A word being spelled, or a sentence being built, one row per part. */
export interface Group {
  kind: 'word' | 'sentence';
  parts: string[];
  /** Read at the start: "cat", "The sun is up." */
  say: string;
  emoji?: string;
  /** Show the parts faintly, to copy (Kindergarten) */
  ghost: boolean;
  /** Shown after the last part: "." or "?" */
  end?: string;
}

export interface Row {
  /** Tiles, left to right */
  tiles: Item[];
  /** The lane of each tile */
  lanes: number[];
  /** Which tile is right */
  right: number;
  note: Note;
  group?: Group;
  /** This row's place in its group */
  at?: number;
}

export interface Track {
  id: string;
  title: string;
  /** Read on the intro card */
  say: string;
  song: Song;
  rows: Row[];
}

/** By grade: lanes, tiles in a row, speed, how many rows fit on screen, and whether a row waits. */
export const BEAT_PACE: Record<GradeId, { lanes: number; tiles: number; rowsPerSec: number; visible: number; wait: boolean }> = {
  prek: { lanes: 3, tiles: 2, rowsPerSec: 0.5, visible: 3.2, wait: true },
  k: { lanes: 3, tiles: 3, rowsPerSec: 0.6, visible: 3.6, wait: true },
  g1: { lanes: 4, tiles: 3, rowsPerSec: 0.7, visible: 4, wait: false },
  g2: { lanes: 4, tiles: 3, rowsPerSec: 0.8, visible: 4.2, wait: false },
  g3: { lanes: 4, tiles: 3, rowsPerSec: 0.9, visible: 4.4, wait: false },
  g4: { lanes: 4, tiles: 4, rowsPerSec: 0.95, visible: 4.6, wait: false },
  g5: { lanes: 4, tiles: 4, rowsPerSec: 1, visible: 4.8, wait: false },
};

interface Step {
  item: Item;
  /** A wrong tile for this row */
  wrong: (rng: Rng) => Item;
  group?: Group;
  at?: number;
}

interface Seq {
  id: string;
  title: string;
  say: string;
  steps: Step[];
  /** The ABCs always play the ABC song */
  song?: Song;
}

type SeqMaker = (rng: Rng) => Seq;

const pick = <T>(rng: Rng, list: readonly T[]): T => list[randInt(rng, 0, list.length - 1)];
const range = (from: number, to: number, step = 1) => {
  const out: number[] = [];
  for (let v = from; step > 0 ? v <= to : v >= to; v += step) out.push(v);
  return out;
};
const twice = <T>(list: T[]) => [...list, ...list];

// ---------- numbers ----------

const num = (n: number): Item => ({ label: String(n), say: String(n) });
const dotItem = (n: number): Item => ({ label: '', dots: n, say: n === 1 ? '1 dot' : `${n} dots` });

/**
 * Counting rows. Wrong tiles are near misses (one step off, or one off) when `near`;
 * for Pre-K they are any other number from 1 to `max`, not next door.
 */
function counting(id: string, title: string, say: string, values: number[], near: boolean, max = 10): Seq {
  const step = Math.abs(values[1] - values[0]) || 1;
  return {
    id,
    title,
    say,
    steps: values.map((v) => ({
      item: num(v),
      wrong: (rng) => {
        if (!near) return num(pick(rng, range(1, max).filter((n) => Math.abs(n - v) > 1)));
        const close = [v + step, v - step, v + 2 * step, v + 1, v - 1, v + 10, v - 10].filter((n) => n >= 0 && n !== v);
        return num(pick(rng, close));
      },
    })),
  };
}

const MATH: Record<GradeId, SeqMaker[]> = {
  prek: [
    () => counting('count-10', 'Count to 10', 'Tap the numbers in order. 1, 2, 3, all the way to 10!', range(1, 10), false),
    () => ({
      id: 'dots-5',
      title: 'Count the dots',
      say: 'Tap 1 dot, then 2 dots, all the way to 5!',
      steps: twice(range(1, 5)).map((v) => ({ item: dotItem(v), wrong: (rng: Rng) => dotItem(pick(rng, range(1, 5).filter((n) => n !== v))) })),
    }),
    () => counting('down-5', 'Count down. Blast off! 🚀', 'Count down from 5 to 1. Then, blast off!', twice(range(5, 1, -1)), false, 6),
  ],
  k: [
    () => counting('count-20', 'Count to 20', 'Tap the numbers in order, all the way to 20!', range(1, 20), true),
    () => counting('skip-10', 'Count by 10s', 'Count by tens: 10, 20, 30, all the way to 100!', twice(range(10, 100, 10)), true),
    (rng) => {
      const from = randInt(rng, 5, 30);
      return counting(`on-${from}`, `Count on from ${from}`, `Start at ${from} and keep counting!`, range(from, from + 14), true);
    },
    () => counting('down-10', 'Count down from 10', 'Count down from 10 to 1. Blast off!', twice(range(10, 1, -1)), true),
  ],
  g1: [
    () => counting('skip-2', 'Count by 2s', 'Count by twos: 2, 4, 6, 8!', range(2, 40, 2), true),
    () => counting('skip-5', 'Count by 5s', 'Count by fives: 5, 10, 15, all the way to 100!', range(5, 100, 5), true),
    () => counting('skip-10', 'Count by 10s', 'Count by tens, all the way to 120!', twice(range(10, 120, 10)), true),
    (rng) => {
      const from = randInt(rng, 80, 96);
      return counting(`on-${from}`, `Count on from ${from}`, `Start at ${from} and count, all the way to ${from + 23}!`, range(from, from + 23), true);
    },
  ],
  g2: [
    (rng) => {
      const from = 5 * randInt(rng, 20, 170);
      return counting(`skip-5-${from}`, `Count by 5s from ${from}`, `Start at ${from} and count by fives!`, range(from, from + 115, 5), true);
    },
    (rng) => {
      const from = 10 * randInt(rng, 10, 76);
      return counting(`skip-10-${from}`, `Count by 10s from ${from}`, `Start at ${from} and count by tens!`, range(from, from + 230, 10), true);
    },
    () => counting('skip-100', 'Count by 100s', 'Count by hundreds, all the way to 1000!', twice(range(100, 1000, 100)), true),
    (rng) => {
      const from = 2 * randInt(rng, 10, 40);
      return counting(`even-${from}`, 'Even numbers', `Tap the even numbers, starting at ${from}!`, range(from, from + 46, 2), true);
    },
  ],
  g3: [3, 4, 6, 7, 8, 9].map(
    (t): SeqMaker =>
      () =>
        counting(`times-${t}`, `Count by ${t}s`, `Count by ${t}s. These are the ${t} times table answers!`, twice(range(t, t * 10, t)), true),
  ),
  g4: [6, 7, 8, 9, 11, 12].map(
    (t): SeqMaker =>
      () =>
        counting(`times-${t}`, `Count by ${t}s`, `Count by ${t}s, all the way to ${t * 12}!`, twice(range(t, t * 12, t)), true),
  ),
  g5: [
    ...[12, 15, 25].map(
      (t): SeqMaker =>
        () =>
          counting(`times-${t}`, `Count by ${t}s`, `Count by ${t}s, all the way to ${t * 12}!`, twice(range(t, t * 12, t)), true),
    ),
    (rng) => {
      const from = 1000 * randInt(rng, 1, 20);
      return counting(`skip-1000-${from}`, `Count by 1,000s from ${from.toLocaleString('en-US')}`, `Start at ${from} and count by thousands!`, range(from, from + 23000, 1000), true);
    },
  ],
};

// ---------- letters, words and sentences ----------

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const letter = (l: string): Item => ({ label: l, say: l.toUpperCase() === l ? l : `small ${l}` });

/** The ABCs, from one letter to another, to the ABC song. */
function abc(lower: boolean, from: number, to: number): Seq {
  const all = lower ? UPPER.map((l) => l.toLowerCase()) : UPPER;
  const part = from > 0 || to < 25;
  return {
    id: `abc-${lower ? 'lower' : 'upper'}-${all[from]}${all[to]}`,
    title: part ? `ABCs: ${all[from]} to ${all[to]}` : lower ? 'Small-letter ABCs' : 'Sing the ABCs',
    say: part ? `Tap the letters in ABC order, from ${all[from]} to ${all[to]}.` : 'Tap the letters in ABC order. A, B, C!',
    song: { ...ABC_SONG, notes: ABC_SONG.notes.slice(from, to + 1) },
    steps: all.slice(from, to + 1).map((l, i) => {
      const at = from + i;
      return {
        item: letter(l),
        wrong: (rng: Rng) => {
          // Pre-K: a letter from further along. K: a look-alike or a near neighbour.
          if (!lower) return letter(pick(rng, all.filter((_, j) => Math.abs(j - at) > 1)));
          const alike = LOOK_ALIKE.filter((g) => g.includes(l)).flat().filter((x) => x !== l);
          const near = all.filter((_, j) => j !== at && Math.abs(j - at) <= 2);
          return letter(alike.length && rng() < 0.5 ? pick(rng, alike) : pick(rng, near));
        },
      };
    }),
  };
}

const LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('');

/** Spell words, one letter per row, until there are about `target` rows. */
function spelling(
  id: string,
  title: string,
  say: string,
  words: { w: string; emoji?: string }[],
  target: number,
  ghost: boolean,
): SeqMaker {
  return (rng) => {
    const steps: Step[] = [];
    for (const x of shuffle(rng, words)) {
      if (steps.length >= target) break;
      const parts = x.w.split('');
      const group: Group = { kind: 'word', parts, say: x.w, emoji: x.emoji, ghost };
      parts.forEach((l, at) => {
        const others = parts.filter((y) => y !== l);
        const alike = LOOK_ALIKE.filter((g) => g.includes(l)).flat().filter((y) => y !== l);
        steps.push({
          item: { label: l, say: l },
          group,
          at,
          wrong: (r) => {
            const roll = r();
            const pool = roll < 0.4 && others.length ? others : roll < 0.7 && alike.length ? alike : LOWER.filter((y) => y !== l);
            const w = pick(r, pool);
            return { label: w, say: w };
          },
        });
      });
    }
    return { id, title, say, steps };
  };
}

const bare = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');
const ALL_SENTENCE_WORDS = [...new Set(SENTENCES.flatMap((s) => s.text.split(' ').map(bare)))];

/** Build sentences, one word per row. */
function sentences(target: number, ghost: boolean): SeqMaker {
  return (rng) => {
    const steps: Step[] = [];
    for (const s of shuffle(rng, SENTENCES)) {
      if (steps.length >= target) break;
      const parts = s.text.split(' ');
      const mine = parts.map(bare);
      const end = END_MARK[s.type];
      const group: Group = { kind: 'sentence', parts, say: s.text + end, ghost, end };
      const others = ALL_SENTENCE_WORDS.filter((w) => !mine.includes(w));
      parts.forEach((p, at) => {
        steps.push({
          item: { label: p.replace(/,$/, ''), say: bare(p) },
          group,
          at,
          wrong: (r) => {
            // Same length first, so it takes a real look.
            const close = others.filter((w) => Math.abs(w.length - bare(p).length) <= 1);
            const w = pick(r, close.length > 2 && r() < 0.6 ? close : others);
            return { label: at === 0 || w === 'i' ? w.charAt(0).toUpperCase() + w.slice(1) : w, say: w };
          },
        });
      });
    }
    return { id: 'sentence', title: 'Build the sentence', say: 'Listen to the sentence. Then tap its words in order.', steps };
  };
}

const plainWords = (list: string[]) => list.filter((w) => /^[a-z]{2,}$/.test(w)).map((w) => ({ w }));
const tagged = (...tags: string[]) => WORDS.filter((w) => w.tags.some((t) => tags.includes(t))).map((w) => ({ w: w.w, emoji: w.emoji }));
const SPELL_SAY = 'Listen to the word. Then tap its letters in order.';

const LETTERS: Record<GradeId, SeqMaker[]> = {
  prek: [() => abc(false, 0, 12), () => abc(false, 13, 25), () => abc(false, 0, 25)],
  k: [
    () => abc(true, 0, 25),
    spelling('spell-cvc', 'Spell the picture words', 'Look at the picture. Tap its letters in order.', tagged('cvc'), 15, true),
    spelling('spell-sight', 'Spell sight words', SPELL_SAY, plainWords(SIGHT.prek), 15, true),
  ],
  g1: [
    spelling('spell-sight', 'Spell sight words', SPELL_SAY, plainWords(SIGHT.k), 24, false),
    spelling('spell-short', 'Spell short vowel words', 'Look at the picture. Spell the word!', tagged('cvc', 'blend'), 24, false),
    sentences(22, true),
  ],
  g2: [
    spelling('spell-silent-e', 'Spell silent e words', 'Spell the word. Do not forget the silent e!', tagged('silent-e'), 24, false),
    spelling('spell-team', 'Spell vowel team words', 'Spell the word. Two vowels can make one sound!', tagged('team'), 24, false),
    spelling('spell-sight', 'Spell sight words', SPELL_SAY, plainWords(SIGHT.g1), 24, false),
    sentences(24, false),
  ],
  g3: [
    spelling('spell-sight', 'Spell sight words', SPELL_SAY, plainWords(SIGHT.g2), 28, false),
    spelling('spell-affix', 'Spell words with prefixes and suffixes', 'Spell the word, with its prefix or suffix.', plainWords(AFFIXED.map((a) => a.word)), 28, false),
    spelling('spell-team', 'Spell vowel team words', SPELL_SAY, tagged('team', 'r', 'diph'), 28, false),
    sentences(26, false),
  ],
  g4: [
    spelling('spell-affix', 'Spell words with prefixes and suffixes', 'Spell the word, with its prefix or suffix.', plainWords(AFFIXED.map((a) => a.word)), 30, false),
    spelling('spell-team', 'Spell vowel team words', SPELL_SAY, tagged('team', 'r', 'diph'), 30, false),
    sentences(28, false),
  ],
  g5: [
    spelling('spell-affix', 'Spell words with prefixes and suffixes', 'Spell the word, with its prefix or suffix.', plainWords(AFFIXED.map((a) => a.word)), 32, false),
    spelling('spell-team', 'Spell vowel team words', SPELL_SAY, tagged('team', 'r', 'diph'), 32, false),
    sentences(30, false),
  ],
};

// ---------- rows ----------

const sameTile = (a: Item, b: Item) => a.label === b.label && a.dots === b.dots;

function toRows(seq: Seq, grade: GradeId, rng: Rng, song: Song): Row[] {
  const { lanes, tiles } = BEAT_PACE[grade];
  return seq.steps.map((s, i) => {
    const items = [s.item];
    for (let t = 0; t < 80 && items.length < tiles; t++) {
      const w = s.wrong(rng);
      if (!items.some((x) => sameTile(x, w))) items.push(w);
    }
    const where = shuffle(
      rng,
      Array.from({ length: lanes }, (_, l) => l),
    ).slice(0, items.length);
    const placed = items.map((item, k) => ({ item, lane: where[k] })).sort((a, b) => a.lane - b.lane);
    return {
      tiles: placed.map((p) => p.item),
      lanes: placed.map((p) => p.lane),
      right: placed.findIndex((p) => p.item === s.item),
      note: song.notes[i % song.notes.length],
      group: s.group,
      at: s.at,
    };
  });
}

/** Three songs for one game. Pre-K's ABCs go in order: A to M, N to Z, then all of it. */
export function gameTracks(grade: GradeId, mode: BeatsMode, rng: Rng): Track[] {
  const makers = mode === 'math' ? MATH[grade] : LETTERS[grade];
  const chosen = mode === 'letters' && grade === 'prek' ? makers : shuffle(rng, makers).slice(0, 3);
  const songs = shuffle(rng, SONGS);
  return chosen.map((make, i) => {
    const seq = make(rng);
    const song = seq.song ?? songs[i % songs.length];
    return { id: seq.id, title: seq.title, say: seq.say, song, rows: toRows(seq, grade, rng, song) };
  });
}
