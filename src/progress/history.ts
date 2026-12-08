// Practice history: one record per set, kept on this device next to the profiles.

import type { GradeId } from '../curriculum';
import type { KeyValueStore } from '../profiles/storage';
import type { Subject } from '../profiles/model';

export const HISTORY_KEY = 'bumbly:history:v1';
/** Oldest records are dropped past this (a few years of daily practice for two kids). */
export const MAX_RECORDS = 3000;
/** Missed questions kept per set, for "missed most often". */
export const MAX_MISSED = 15;

export interface SetRecord {
  id: string;
  kidId: string;
  /** When the set ended (ms since 1970) */
  at: number;
  /** Time spent, roughly (idle time is capped) */
  ms: number;
  subject: Subject;
  grade: GradeId;
  /** Math "add:medium", English "reading:main-idea" */
  topic: string;
  /** "Addition · Medium", "Reading · Main idea" */
  label: string;
  /** Questions answered */
  total: number;
  /** Right on the first try */
  firstTry: number;
  /** Needed a hint (2 or more misses) */
  hinted: number;
  /** Answer was shown (3 misses) */
  shown: number;
  /** False when they left before the end */
  complete: boolean;
  /** A "practice the ones I missed" round */
  retry: boolean;
  /** What they missed: "7 + 8 = 15", "hat rhymes with cat" */
  missed: string[];
}

export interface History {
  version: 1;
  sets: SetRecord[];
}

export const emptyHistory = (): History => ({ version: 1, sets: [] });

const SUBJECTS = ['math', 'english', 'coding', 'spelling', 'science', 'smart'];
const GRADES = ['prek', 'k', 'g1', 'g2', 'g3', 'g4', 'g5'];
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : null);

/** Repairs one record from storage, or drops it. */
export function normalizeRecord(raw: unknown): SetRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = { ...(raw as Partial<SetRecord>) };
  // Sets saved when the tab was called Python now sit under Coding.
  if ((r.subject as string) === 'python') r.subject = 'coding';
  const at = num(r.at);
  const total = num(r.total);
  if (typeof r.id !== 'string' || typeof r.kidId !== 'string' || at === null || !total) return null;
  if (!SUBJECTS.includes(r.subject as string) || !GRADES.includes(r.grade as string)) return null;
  const firstTry = Math.min(num(r.firstTry) ?? 0, total);
  return {
    id: r.id,
    kidId: r.kidId,
    at,
    ms: num(r.ms) ?? 0,
    subject: r.subject as Subject,
    grade: r.grade as GradeId,
    topic: typeof r.topic === 'string' ? r.topic : '',
    label: typeof r.label === 'string' ? r.label : '',
    total,
    firstTry,
    hinted: Math.min(num(r.hinted) ?? 0, total),
    shown: Math.min(num(r.shown) ?? 0, total),
    complete: r.complete !== false,
    retry: r.retry === true,
    missed: Array.isArray(r.missed) ? r.missed.filter((m): m is string => typeof m === 'string').slice(0, MAX_MISSED) : [],
  };
}

export function normalizeHistory(raw: unknown): History {
  if (!raw || typeof raw !== 'object' || !Array.isArray((raw as History).sets)) return emptyHistory();
  const sets = (raw as History).sets.map(normalizeRecord).filter((r): r is SetRecord => r !== null);
  sets.sort((a, b) => a.at - b.at);
  return { version: 1, sets: sets.slice(-MAX_RECORDS) };
}

export function addRecord(h: History, r: SetRecord): History {
  if (h.sets.some((x) => x.id === r.id)) return h;
  return { version: 1, sets: [...h.sets, r].slice(-MAX_RECORDS) };
}

export function clearKid(h: History, kidId: string): History {
  return { version: 1, sets: h.sets.filter((r) => r.kidId !== kidId) };
}

export function loadHistory(store: KeyValueStore | undefined): History {
  if (!store) return emptyHistory();
  try {
    const text = store.getItem(HISTORY_KEY);
    return text ? normalizeHistory(JSON.parse(text)) : emptyHistory();
  } catch {
    return emptyHistory();
  }
}

export function saveHistory(store: KeyValueStore | undefined, h: History): boolean {
  if (!store) return false;
  try {
    store.setItem(HISTORY_KEY, JSON.stringify(h));
    return true;
  } catch {
    return false;
  }
}

// ---------- Building a record from a set ----------

export interface Answered {
  misses: number;
  /** Still unanswered: left out of the record */
  open: boolean;
  /** Shown on the end screen when missed */
  text: string;
}

/** Idle time past this per question is not counted (a kid who wandered off). */
const MAX_MS_PER_QUESTION = 2 * 60 * 1000;

export function buildRecord(o: {
  kidId: string;
  subject: Subject;
  grade: GradeId;
  topic: string;
  label: string;
  items: Answered[];
  startedAt: number;
  endedAt: number;
  complete: boolean;
  retry: boolean;
}): SetRecord | null {
  const done = o.items.filter((i) => !i.open);
  if (!done.length) return null;
  return {
    id: `${o.kidId}-${o.endedAt}-${Math.random().toString(36).slice(2, 7)}`,
    kidId: o.kidId,
    at: o.endedAt,
    ms: Math.max(0, Math.min(o.endedAt - o.startedAt, done.length * MAX_MS_PER_QUESTION)),
    subject: o.subject,
    grade: o.grade,
    topic: o.topic,
    label: o.label,
    total: done.length,
    firstTry: done.filter((i) => i.misses === 0).length,
    hinted: done.filter((i) => i.misses >= 2).length,
    shown: done.filter((i) => i.misses >= 3).length,
    complete: o.complete,
    retry: o.retry,
    missed: done.filter((i) => i.misses > 0).map((i) => i.text).slice(0, MAX_MISSED),
  };
}

/** What a practice screen reports when a set ends (or the child leaves early). */
export interface SetOutcome {
  items: Answered[];
  startedAt: number;
  complete: boolean;
  retry: boolean;
}
