// Python progress for each kid: which buttons are done, XP, and the days played (for the streak).
// Kept in its own key, next to the profiles (bumbly:v1) and history (bumbly:history:v1).

import type { KeyValueStore } from '../profiles/storage';
import { LESSON_XP, PATH, REVIEW_XP, nodeById } from './course';

export const PYTHON_KEY = 'bumbly:python:v1';
const MAX_DAYS = 400;

export interface KidPython {
  /** Button id → times finished */
  done: Record<string, number>;
  xp: number;
  /** Days with a finished lesson, "2026-12-06", oldest first */
  days: string[];
}

export interface PythonData {
  version: 1;
  kids: Record<string, KidPython>;
}

export const emptyKid = (): KidPython => ({ done: {}, xp: 0, days: [] });
export const emptyPython = (): PythonData => ({ version: 1, kids: {} });

/** Local date as "2026-12-06". */
export function dayKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function normalizePython(raw: unknown): PythonData {
  if (!raw || typeof raw !== 'object') return emptyPython();
  const kidsIn = (raw as PythonData).kids;
  if (!kidsIn || typeof kidsIn !== 'object') return emptyPython();
  const kids: Record<string, KidPython> = {};
  for (const [id, k] of Object.entries(kidsIn)) {
    if (!k || typeof k !== 'object') continue;
    const done: Record<string, number> = {};
    for (const [n, c] of Object.entries(k.done ?? {})) if (nodeById(n) && typeof c === 'number' && c > 0) done[n] = Math.floor(c);
    const xp = typeof k.xp === 'number' && k.xp >= 0 ? Math.floor(k.xp) : 0;
    const days = Array.isArray(k.days) ? [...new Set(k.days.filter((d): d is string => typeof d === 'string' && DAY_RE.test(d)))].sort().slice(-MAX_DAYS) : [];
    kids[id] = { done, xp, days };
  }
  return { version: 1, kids };
}

export const kidPython = (data: PythonData, kidId: string): KidPython => data.kids[kidId] ?? emptyKid();

/** A button opens when every button before it is done. */
export function isUnlocked(k: KidPython, nodeId: string): boolean {
  const i = PATH.findIndex((n) => n.id === nodeId);
  if (i < 0) return false;
  return PATH.slice(0, i).every((n) => (k.done[n.id] ?? 0) > 0);
}

/** The first button not done yet (or null when the whole path is done). */
export function currentNode(k: KidPython): string | null {
  return PATH.find((n) => !(k.done[n.id] > 0))?.id ?? null;
}

export const xpFor = (nodeId: string) => (nodeById(nodeId)?.review ? REVIEW_XP : LESSON_XP);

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
export function finishLesson(data: PythonData, kidId: string, nodeId: string, now: number): { data: PythonData; xp: number } {
  const k = kidPython(data, kidId);
  const again = (k.done[nodeId] ?? 0) > 0;
  const xp = again ? Math.ceil(xpFor(nodeId) / 2) : xpFor(nodeId);
  const today = dayKey(now);
  const next: KidPython = {
    done: { ...k.done, [nodeId]: (k.done[nodeId] ?? 0) + 1 },
    xp: k.xp + xp,
    days: k.days.includes(today) ? k.days : [...k.days, today].slice(-MAX_DAYS),
  };
  return { data: { version: 1, kids: { ...data.kids, [kidId]: next } }, xp };
}

export function loadPython(store: KeyValueStore | undefined): PythonData {
  if (!store) return emptyPython();
  try {
    const text = store.getItem(PYTHON_KEY);
    return text ? normalizePython(JSON.parse(text)) : emptyPython();
  } catch {
    return emptyPython();
  }
}

export function savePython(store: KeyValueStore | undefined, data: PythonData): boolean {
  if (!store) return false;
  try {
    store.setItem(PYTHON_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
