// Feedback from the family: notes (typed or spoken) and one-tap ratings after a set.
// Kept on this device; "Copy for review" turns it into text to paste into a chat.

import type { KeyValueStore } from '../profiles/storage';
import type { Subject } from '../profiles/model';

export const FEEDBACK_KEY = 'bumbly:feedback:v1';
export const MAX_NOTES = 500;
export const MAX_RATINGS = 3000;
export const MAX_NOTE_LENGTH = 2000;

export type NoteKind = 'like' | 'idea' | 'problem' | 'other';
export const NOTE_KINDS: { id: NoteKind; emoji: string; label: string }[] = [
  { id: 'like', emoji: '💛', label: 'I like it' },
  { id: 'idea', emoji: '💡', label: 'Idea' },
  { id: 'problem', emoji: '🐞', label: 'Something’s wrong' },
  { id: 'other', emoji: '💬', label: 'Other' },
];

export type Face = 'loved' | 'ok' | 'easy' | 'hard';
export const FACES: { id: Face; emoji: string; label: string }[] = [
  { id: 'loved', emoji: '😍', label: 'Loved it' },
  { id: 'ok', emoji: '🙂', label: 'It was OK' },
  { id: 'easy', emoji: '😴', label: 'Too easy' },
  { id: 'hard', emoji: '😣', label: 'Too hard' },
];

/** The grown-up's "who" id: not a kid profile. */
export const GROWN_UP = 'grown-up';

export interface Note {
  id: string;
  at: number;
  /** A kid's id, or GROWN_UP */
  from: string;
  /** Name at the time, so the note still reads well if the kid is renamed or removed */
  fromName: string;
  kind: NoteKind;
  text: string;
  /** Some of it was spoken (voice typing) */
  spoken: boolean;
  /** What the app was set to when the note was written: "Math · Addition · Medium" */
  context: string;
}

export interface Rating {
  id: string;
  at: number;
  kidId: string;
  kidName: string;
  subject: Subject;
  topic: string;
  label: string;
  face: Face;
}

export interface Feedback {
  version: 1;
  notes: Note[];
  ratings: Rating[];
}

export const emptyFeedback = (): Feedback => ({ version: 1, notes: [], ratings: [] });

const str = (x: unknown) => (typeof x === 'string' ? x : '');
const time = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : null);
const KIND_IDS = NOTE_KINDS.map((k) => k.id as string);
const FACE_IDS = FACES.map((f) => f.id as string);

export function normalizeNote(raw: unknown): Note | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<Note>;
  const at = time(r.at);
  const text = str(r.text).trim().slice(0, MAX_NOTE_LENGTH);
  if (!str(r.id) || at === null || !text || !str(r.from)) return null;
  return {
    id: str(r.id),
    at,
    from: str(r.from),
    fromName: str(r.fromName) || 'Someone',
    kind: KIND_IDS.includes(r.kind as string) ? (r.kind as NoteKind) : 'other',
    text,
    spoken: r.spoken === true,
    context: str(r.context),
  };
}

export function normalizeRating(raw: unknown): Rating | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<Rating>;
  const at = time(r.at);
  if (!str(r.id) || at === null || !str(r.kidId) || !FACE_IDS.includes(r.face as string)) return null;
  if (r.subject !== 'math' && r.subject !== 'english') return null;
  return {
    id: str(r.id),
    at,
    kidId: str(r.kidId),
    kidName: str(r.kidName),
    subject: r.subject,
    topic: str(r.topic),
    label: str(r.label),
    face: r.face as Face,
  };
}

export function normalizeFeedback(raw: unknown): Feedback {
  if (!raw || typeof raw !== 'object') return emptyFeedback();
  const f = raw as Partial<Feedback>;
  const notes = (Array.isArray(f.notes) ? f.notes : []).map(normalizeNote).filter((n): n is Note => n !== null);
  const ratings = (Array.isArray(f.ratings) ? f.ratings : []).map(normalizeRating).filter((r): r is Rating => r !== null);
  notes.sort((a, b) => a.at - b.at);
  ratings.sort((a, b) => a.at - b.at);
  return { version: 1, notes: notes.slice(-MAX_NOTES), ratings: ratings.slice(-MAX_RATINGS) };
}

const newId = (at: number) => `${at}-${Math.random().toString(36).slice(2, 7)}`;

export function addNote(f: Feedback, n: Omit<Note, 'id' | 'at'>, at = Date.now()): Feedback {
  const note = normalizeNote({ ...n, id: newId(at), at });
  if (!note) return f;
  return { ...f, notes: [...f.notes, note].slice(-MAX_NOTES) };
}

export function removeNote(f: Feedback, id: string): Feedback {
  return { ...f, notes: f.notes.filter((n) => n.id !== id) };
}

/** One rating per set: rating again (changing the face) replaces it. */
export function rate(f: Feedback, r: Omit<Rating, 'at'>, at = Date.now()): Feedback {
  const rating = normalizeRating({ ...r, at });
  if (!rating) return f;
  return { ...f, ratings: [...f.ratings.filter((x) => x.id !== r.id), rating].slice(-MAX_RATINGS) };
}

export function loadFeedback(store: KeyValueStore | undefined): Feedback {
  if (!store) return emptyFeedback();
  try {
    const text = store.getItem(FEEDBACK_KEY);
    return text ? normalizeFeedback(JSON.parse(text)) : emptyFeedback();
  } catch {
    return emptyFeedback();
  }
}

export function saveFeedback(store: KeyValueStore | undefined, f: Feedback): boolean {
  if (!store) return false;
  try {
    store.setItem(FEEDBACK_KEY, JSON.stringify(f));
    return true;
  } catch {
    return false;
  }
}

// ---------- Summaries ----------

export interface TopicRatings {
  key: string;
  subject: Subject;
  label: string;
  counts: Record<Face, number>;
  total: number;
  last: number;
}

/** Ratings grouped by topic, most rated first. */
export function ratingsByTopic(ratings: Rating[]): TopicRatings[] {
  const map = new Map<string, TopicRatings>();
  for (const r of ratings) {
    const key = `${r.subject}:${r.topic}`;
    let t = map.get(key);
    if (!t) {
      t = { key, subject: r.subject, label: r.label || r.topic, counts: { loved: 0, ok: 0, easy: 0, hard: 0 }, total: 0, last: 0 };
      map.set(key, t);
    }
    t.counts[r.face]++;
    t.total++;
    t.last = Math.max(t.last, r.at);
  }
  return [...map.values()].sort((a, b) => b.total - a.total || b.last - a.last);
}

const day = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const subjectName = (s: Subject) => (s === 'math' ? 'Math' : 'English');

/** Plain text for pasting into a chat to review: notes, then ratings by topic. */
export function feedbackReport(f: Feedback, now = Date.now()): string {
  const lines: string[] = [`# Bumbly feedback (copied ${day(now)})`, ''];
  lines.push(`## Notes (${f.notes.length})`, '');
  if (!f.notes.length) lines.push('None yet.', '');
  for (const n of [...f.notes].reverse()) {
    const kind = NOTE_KINDS.find((k) => k.id === n.kind)!;
    const meta = [n.fromName, day(n.at), kind.label, n.spoken ? 'spoken' : '', n.context ? `while on ${n.context}` : '']
      .filter(Boolean)
      .join(' · ');
    lines.push(`- ${meta}`, `  ${n.text.replace(/\s*\n\s*/g, ' / ')}`);
  }
  if (f.notes.length) lines.push('');

  const topics = ratingsByTopic(f.ratings);
  lines.push(`## Ratings after a set (${f.ratings.length})`, '');
  if (!topics.length) lines.push('None yet.');
  for (const t of topics) {
    const parts = FACES.filter((x) => t.counts[x.id]).map((x) => `${x.label} ${t.counts[x.id]}`);
    lines.push(`- ${subjectName(t.subject)} · ${t.label}: ${parts.join(', ')}`);
  }
  const kids = [...new Set(f.ratings.map((r) => r.kidName).filter(Boolean))];
  if (kids.length) {
    lines.push('', 'By kid:');
    for (const k of kids) {
      const mine = f.ratings.filter((r) => r.kidName === k);
      const parts = FACES.map((x) => [x.label, mine.filter((r) => r.face === x.id).length] as const)
        .filter(([, c]) => c)
        .map(([l, c]) => `${l} ${c}`);
      lines.push(`- ${k}: ${parts.join(', ')}`);
    }
  }
  return lines.join('\n');
}
