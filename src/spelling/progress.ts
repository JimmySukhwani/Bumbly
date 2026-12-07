// Spelling progress for each kid: buttons done, XP, days played, and every word she has spelled.
// A word fills a honeycomb cell once it is spelled right (first try, no help) on 3 different days.
// Kept in its own key, next to the profiles and the Python progress.

import type { KeyValueStore } from '../profiles/storage';
import { dayKey, streak } from '../python/progress';
import { ALL_WORDS, BEE_XP, CHALLENGE_XP, LESSON_XP, SPELL_PATH, SPELL_UNITS, spellNode } from './course';

export { dayKey, streak };

export const SPELLING_KEY = 'bumbly:spelling:v1';
/** Days a word must be spelled right on to be mastered. */
export const MASTER_DAYS = 3;
export const SKIP_XP = 20;
const MAX_DAYS = 400;

export interface WordStat {
  /** Days it was spelled right on the first try, oldest first (3 at most are kept) */
  days: string[];
  /** Missed last time: comes back in a later lesson */
  due?: boolean;
}

export interface KidSpelling {
  /** Button id → times finished (a skipped button counts once) */
  done: Record<string, number>;
  xp: number;
  days: string[];
  words: Record<string, WordStat>;
}

export interface SpellingData {
  version: 1;
  kids: Record<string, KidSpelling>;
}

export const emptyKid = (): KidSpelling => ({ done: {}, xp: 0, days: [], words: {} });
export const emptySpelling = (): SpellingData => ({ version: 1, kids: {} });
export const kidSpelling = (data: SpellingData, kidId: string): KidSpelling => data.kids[kidId] ?? emptyKid();

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const cleanDays = (x: unknown, max: number) => (Array.isArray(x) ? [...new Set(x.filter((d): d is string => typeof d === 'string' && DAY_RE.test(d)))].sort().slice(-max) : []);

export function normalizeSpelling(raw: unknown): SpellingData {
  if (!raw || typeof raw !== 'object') return emptySpelling();
  const kidsIn = (raw as SpellingData).kids;
  if (!kidsIn || typeof kidsIn !== 'object') return emptySpelling();
  const kids: Record<string, KidSpelling> = {};
  for (const [id, k] of Object.entries(kidsIn)) {
    if (!k || typeof k !== 'object') continue;
    const done: Record<string, number> = {};
    for (const [n, c] of Object.entries(k.done ?? {})) if (spellNode(n) && typeof c === 'number' && c > 0) done[n] = Math.floor(c);
    const words: Record<string, WordStat> = {};
    for (const [w, s] of Object.entries(k.words ?? {})) {
      if (!ALL_WORDS.has(w) || !s || typeof s !== 'object') continue;
      const days = cleanDays(s.days, MASTER_DAYS);
      if (days.length > 0 || s.due === true) words[w] = { days, ...(s.due === true && { due: true }) };
    }
    kids[id] = { done, xp: typeof k.xp === 'number' && k.xp >= 0 ? Math.floor(k.xp) : 0, days: cleanDays(k.days, MAX_DAYS), words };
  }
  return { version: 1, kids };
}

// ---------- the path ----------

export function isUnlocked(k: KidSpelling, nodeId: string): boolean {
  const i = SPELL_PATH.findIndex((n) => n.id === nodeId);
  return i >= 0 && SPELL_PATH.slice(0, i).every((n) => (k.done[n.id] ?? 0) > 0);
}

/** The first button not done yet (null when the whole path is done). */
export const currentNode = (k: KidSpelling): string | null => SPELL_PATH.find((n) => !(k.done[n.id] > 0))?.id ?? null;

/** The level the child is on (0-based); the last level when the path is done. */
export function currentUnit(k: KidSpelling): number {
  const id = currentNode(k);
  return id ? spellNode(id)!.unitIndex : SPELL_UNITS.length - 1;
}

export const xpFor = (nodeId: string) => (spellNode(nodeId)?.review ? BEE_XP : LESSON_XP);

// ---------- words ----------

export const isMastered = (s: WordStat | undefined) => (s?.days.length ?? 0) >= MASTER_DAYS;

// ---------- bee ranks ----------

export interface Rank {
  name: string;
  emoji: string;
  /** Words in the honeycomb needed */
  min: number;
}

/** Ranks grow as the honeycomb fills. */
export const RANKS: Rank[] = [
  { name: 'Egg', emoji: '🥚', min: 0 },
  { name: 'Larva', emoji: '🐛', min: 3 },
  { name: 'Busy Bee', emoji: '🐝', min: 10 },
  { name: 'Worker Bee', emoji: '🌼', min: 25 },
  { name: 'Honey Maker', emoji: '🍯', min: 50 },
  { name: 'Queen Bee', emoji: '👑', min: 100 },
];

export const rankFor = (mastered: number): Rank => [...RANKS].reverse().find((r) => mastered >= r.min)!;
export const nextRank = (mastered: number): Rank | null => RANKS.find((r) => r.min > mastered) ?? null;
export const masteredWords = (k: KidSpelling) => Object.keys(k.words).filter((w) => isMastered(k.words[w]));
export const dueWords = (k: KidSpelling) => Object.keys(k.words).filter((w) => k.words[w].due);

/** How a word went in a lesson: spelled with no help, right on the first try or not. */
export interface Spelled {
  w: string;
  ok: boolean;
}

function addWords(words: Record<string, WordStat>, spelled: Spelled[], today: string): { words: Record<string, WordStat>; gained: string[]; mastered: string[] } {
  const next = { ...words };
  const gained: string[] = [];
  const mastered: string[] = [];
  for (const { w, ok } of spelled) {
    if (!ALL_WORDS.has(w)) continue;
    const old = next[w] ?? { days: [] };
    if (!ok) {
      next[w] = { days: old.days, due: true };
      continue;
    }
    const was = isMastered(old);
    const days = old.days.includes(today) || was ? old.days : [...old.days, today];
    next[w] = { days };
    if (days.length > old.days.length) gained.push(w);
    if (!was && isMastered(next[w])) mastered.push(w);
  }
  return { words: next, gained, mastered };
}

export interface LessonResult {
  data: SpellingData;
  xp: number;
  /** Words that got a drop of honey today */
  gained: string[];
  /** Words that just filled their cell */
  mastered: string[];
  /** A new rank reached in this lesson */
  rankUp: Rank | null;
}

function rankChange(before: KidSpelling, newlyMastered: number): Rank | null {
  const n = masteredWords(before).length;
  const a = rankFor(n);
  const b = rankFor(n + newlyMastered);
  return a === b ? null : b;
}

/**
 * A button finished: count it, add XP, mark today, and record the words spelled. Practice again gives half XP.
 * `challenges`: challenge words spelled right, worth bonus XP each.
 */
export function finishLesson(data: SpellingData, kidId: string, nodeId: string, now: number, spelled: Spelled[], challenges = 0): LessonResult {
  const k = kidSpelling(data, kidId);
  const again = (k.done[nodeId] ?? 0) > 0;
  const xp = (again ? Math.ceil(xpFor(nodeId) / 2) : xpFor(nodeId)) + Math.max(0, Math.floor(challenges)) * CHALLENGE_XP;
  const today = dayKey(now);
  const w = addWords(k.words, spelled, today);
  const next: KidSpelling = {
    done: { ...k.done, [nodeId]: (k.done[nodeId] ?? 0) + 1 },
    xp: k.xp + xp,
    days: k.days.includes(today) ? k.days : [...k.days, today].slice(-MAX_DAYS),
    words: w.words,
  };
  return { data: { version: 1, kids: { ...data.kids, [kidId]: next } }, xp, gained: w.gained, mastered: w.mastered, rankUp: rankChange(k, w.mastered.length) };
}

/**
 * A skip-ahead quiz finished. Passed: every button before the level opens. Either way the words count,
 * and today counts for the streak.
 */
export function finishQuiz(data: SpellingData, kidId: string, unitIndex: number, passed: boolean, now: number, spelled: Spelled[]): LessonResult {
  const k = kidSpelling(data, kidId);
  const today = dayKey(now);
  const w = addWords(k.words, spelled, today);
  const done = { ...k.done };
  if (passed) for (const n of SPELL_PATH) if (n.unitIndex < unitIndex && !(done[n.id] > 0)) done[n.id] = 1;
  const xp = passed ? SKIP_XP : 0;
  const next: KidSpelling = { done, xp: k.xp + xp, days: k.days.includes(today) ? k.days : [...k.days, today].slice(-MAX_DAYS), words: w.words };
  return { data: { version: 1, kids: { ...data.kids, [kidId]: next } }, xp, gained: w.gained, mastered: w.mastered, rankUp: rankChange(k, w.mastered.length) };
}

// ---------- storage ----------

export function loadSpelling(store: KeyValueStore | undefined): SpellingData {
  if (!store) return emptySpelling();
  try {
    const text = store.getItem(SPELLING_KEY);
    return text ? normalizeSpelling(JSON.parse(text)) : emptySpelling();
  } catch {
    return emptySpelling();
  }
}

export function saveSpelling(store: KeyValueStore | undefined, data: SpellingData): boolean {
  if (!store) return false;
  try {
    store.setItem(SPELLING_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
