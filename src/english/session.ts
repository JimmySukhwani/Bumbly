import { seededRng, shuffle } from '../math/random';
import { HINT_AFTER, SHOW_AFTER } from '../practice/session';
import type { EnglishSettings } from '../profiles/model';
import { generateEnglishSet } from './generator';
import type { BuildQuestion, EnglishQuestion } from './types';

export { HINT_AFTER, SHOW_AFTER };

export type Status = 'open' | 'right' | 'shown';

export interface Item {
  q: EnglishQuestion;
  misses: number;
  status: Status;
  /** Pick: the option tapped */
  selected: number | null;
  /** Build: which tile (by index) is in each box */
  placed: (number | null)[];
}

export interface EnglishSession {
  items: Item[];
  index: number;
  /** The last check was wrong (cleared when they change their answer) */
  lastWrong: boolean;
  stars: number;
  finished: boolean;
}

function freshItem(q: EnglishQuestion): Item {
  return { q, misses: 0, status: 'open', selected: null, placed: q.kind === 'build' ? q.slots.map(() => null) : [] };
}

export function startEnglish(e: EnglishSettings, seed: number, kidName?: string): EnglishSession {
  return fromEnglishQuestions(generateEnglishSet({ ...e, seed, kidName }));
}

export function fromEnglishQuestions(qs: EnglishQuestion[]): EnglishSession {
  return { items: qs.map(freshItem), index: 0, lastWrong: false, stars: 0, finished: false };
}

export const currentItem = (s: EnglishSession) => s.items[s.index];

/** Box indexes the child fills in (not the given ones). */
export const openSlots = (q: BuildQuestion) => q.slots.map((sl, i) => (sl.given ? -1 : i)).filter((i) => i >= 0);

export function canCheck(it: Item): boolean {
  if (it.status !== 'open') return false;
  if (it.q.kind === 'pick') return it.selected !== null;
  return openSlots(it.q).every((i) => it.placed[i] !== null);
}

/** Tile indexes that are in a box. */
export const usedTiles = (it: Item) => new Set(it.placed.filter((x): x is number => x !== null));

/** The right tile index for each box (for showing the answer). */
export function answerTiles(q: BuildQuestion): (number | null)[] {
  const used = new Set<number>();
  return q.slots.map((sl) => {
    if (sl.given) return null;
    const i = q.tiles.findIndex((t, ti) => t === sl.g && !used.has(ti));
    used.add(i);
    return i;
  });
}

export type EnglishAction =
  | { type: 'select'; option: number }
  | { type: 'place'; tile: number }
  | { type: 'unplace'; slot: number }
  | { type: 'check' }
  | { type: 'next' };

function update(s: EnglishSession, patch: Partial<Item>, extra: Partial<EnglishSession> = {}): EnglishSession {
  const items = s.items.map((it, i) => (i === s.index ? { ...it, ...patch } : it));
  return { ...s, ...extra, items };
}

export function englishReducer(s: EnglishSession, a: EnglishAction): EnglishSession {
  if (s.finished) return s;
  const it = currentItem(s);
  switch (a.type) {
    case 'select':
      if (it.status !== 'open' || it.q.kind !== 'pick') return s;
      if (a.option < 0 || a.option >= it.q.options.length) return s;
      return update(s, { selected: a.option }, { lastWrong: false });
    case 'place': {
      if (it.status !== 'open' || it.q.kind !== 'build') return s;
      if (usedTiles(it).has(a.tile) || a.tile < 0 || a.tile >= it.q.tiles.length) return s;
      const slot = openSlots(it.q).find((i) => it.placed[i] === null);
      if (slot === undefined) return s;
      const placed = it.placed.map((x, i) => (i === slot ? a.tile : x));
      return update(s, { placed }, { lastWrong: false });
    }
    case 'unplace': {
      if (it.status !== 'open' || it.q.kind !== 'build') return s;
      if (it.placed[a.slot] === null || it.q.slots[a.slot]?.given) return s;
      const placed = it.placed.map((x, i) => (i === a.slot ? null : x));
      return update(s, { placed }, { lastWrong: false });
    }
    case 'check': {
      if (!canCheck(it)) return s;
      let right: boolean;
      let placed = it.placed;
      if (it.q.kind === 'pick') {
        right = it.selected === it.q.answer;
      } else {
        const q = it.q;
        const ok = q.slots.map((sl, i) => sl.given || q.tiles[it.placed[i]!] === sl.g);
        right = ok.every(Boolean);
        // Keep the right tiles; send wrong ones back so they can try again.
        placed = it.placed.map((x, i) => (ok[i] ? x : null));
      }
      const misses = right ? it.misses : it.misses + 1;
      const status: Status = right ? 'right' : misses >= SHOW_AFTER ? 'shown' : 'open';
      let patch: Partial<Item> = { misses, status, placed };
      if (!right && it.q.kind === 'pick') patch.selected = status === 'shown' ? it.q.answer : null;
      if (status === 'shown' && it.q.kind === 'build') patch = { ...patch, placed: answerTiles(it.q) };
      return update(s, patch, { lastWrong: !right, stars: right ? s.stars + 1 : s.stars });
    }
    case 'next':
      if (it.status === 'open') return s;
      if (s.index + 1 >= s.items.length) return { ...s, finished: true };
      return { ...s, index: s.index + 1, lastWrong: false };
  }
}

export function englishResult(s: EnglishSession) {
  const missed = s.items.filter((it) => it.misses > 0);
  return { total: s.items.length, firstTry: s.items.length - missed.length, stars: s.stars, missed };
}

/** "Practice the ones I missed": the same questions, shuffled, fresh. */
export function retryEnglish(s: EnglishSession, seed: number): EnglishSession | null {
  const missed = englishResult(s).missed;
  if (!missed.length) return null;
  return fromEnglishQuestions(shuffle(seededRng(seed), missed.map((m) => m.q)));
}

export const showHint = (it: Item) => it.status === 'open' && it.misses >= HINT_AFTER;
