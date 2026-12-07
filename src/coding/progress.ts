// Progress on a lesson path, for each kid: which buttons are done, XP, and the days played.
// Every Coding course (Python, Web pages, Data, How Apps Work) keeps its own copy under its own key.
// The streak and the XP total on the Coding tab add the courses together.

import type { KeyValueStore } from '../profiles/storage';

const MAX_DAYS = 400;

export interface KidProgress {
  /** Button id → times finished */
  done: Record<string, number>;
  xp: number;
  /** Days with a finished lesson, "2026-12-06", oldest first */
  days: string[];
}

export interface ProgressData {
  version: 1;
  kids: Record<string, KidProgress>;
}

/** What progress needs to know about a course's path. */
export interface PathInfo {
  /** Storage key: "bumbly:python:v1" */
  key: string;
  /** Every button on the map, in order */
  ids: string[];
  /** XP for finishing a button the first time */
  xpFor: (nodeId: string) => number;
}

export const emptyKid = (): KidProgress => ({ done: {}, xp: 0, days: [] });
export const emptyProgress = (): ProgressData => ({ version: 1, kids: {} });

/** Local date as "2026-12-06". */
export function dayKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function normalizeProgress(raw: unknown, path: PathInfo): ProgressData {
  if (!raw || typeof raw !== 'object') return emptyProgress();
  const kidsIn = (raw as ProgressData).kids;
  if (!kidsIn || typeof kidsIn !== 'object') return emptyProgress();
  const kids: Record<string, KidProgress> = {};
  for (const [id, k] of Object.entries(kidsIn)) {
    if (!k || typeof k !== 'object') continue;
    const done: Record<string, number> = {};
    for (const [n, c] of Object.entries(k.done ?? {})) if (path.ids.includes(n) && typeof c === 'number' && c > 0) done[n] = Math.floor(c);
    const xp = typeof k.xp === 'number' && k.xp >= 0 ? Math.floor(k.xp) : 0;
    const days = Array.isArray(k.days) ? [...new Set(k.days.filter((d): d is string => typeof d === 'string' && DAY_RE.test(d)))].sort().slice(-MAX_DAYS) : [];
    kids[id] = { done, xp, days };
  }
  return { version: 1, kids };
}

export const kidProgress = (data: ProgressData, kidId: string): KidProgress => data.kids[kidId] ?? emptyKid();

/** A button opens when every button before it is done. */
export function isUnlocked(k: KidProgress, path: PathInfo, nodeId: string): boolean {
  const i = path.ids.indexOf(nodeId);
  if (i < 0) return false;
  return path.ids.slice(0, i).every((id) => (k.done[id] ?? 0) > 0);
}

/** The first button not done yet (or null when the whole path is done). */
export function currentNode(k: KidProgress, path: PathInfo): string | null {
  return path.ids.find((id) => !(k.done[id] > 0)) ?? null;
}

/** Days in a row with a lesson, ending today (or yesterday, so the streak is not lost until the day ends). */
export function streak(days: string[], now: number): number {
  const set = new Set(days);
  const d = new Date(now);
  if (!set.has(dayKey(d.getTime()))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d.getTime()))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** A button finished: count it, add XP, mark today. Practice again gives half XP. */
export function finishNode(data: ProgressData, path: PathInfo, kidId: string, nodeId: string, now: number): { data: ProgressData; xp: number } {
  const k = kidProgress(data, kidId);
  const again = (k.done[nodeId] ?? 0) > 0;
  const full = path.xpFor(nodeId);
  const xp = again ? Math.ceil(full / 2) : full;
  const today = dayKey(now);
  const next: KidProgress = {
    done: { ...k.done, [nodeId]: (k.done[nodeId] ?? 0) + 1 },
    xp: k.xp + xp,
    days: k.days.includes(today) ? k.days : [...k.days, today].slice(-MAX_DAYS),
  };
  return { data: { version: 1, kids: { ...data.kids, [kidId]: next } }, xp };
}

/** One kid across several courses: XP added up, and one streak from every day any course was played. */
export function totals(all: ProgressData[], kidId: string, now: number): { xp: number; streak: number } {
  const kids = all.map((d) => kidProgress(d, kidId));
  return { xp: kids.reduce((sum, k) => sum + k.xp, 0), streak: streak(kids.flatMap((k) => k.days), now) };
}

export function loadProgress(store: KeyValueStore | undefined, path: PathInfo): ProgressData {
  if (!store) return emptyProgress();
  try {
    const text = store.getItem(path.key);
    return text ? normalizeProgress(JSON.parse(text), path) : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(store: KeyValueStore | undefined, path: PathInfo, data: ProgressData): boolean {
  if (!store) return false;
  try {
    store.setItem(path.key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
