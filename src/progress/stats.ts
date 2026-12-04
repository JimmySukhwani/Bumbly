// Progress numbers for the parent view. Pure: pass in the records and "now".

import type { GradeId } from '../curriculum';
import type { Subject } from '../profiles/model';
import type { SetRecord } from './history';

export type SubjectFilter = Subject | 'all';
export type TopicStatus = 'new' | 'strong' | 'growing' | 'practice';

export interface DayStats {
  /** Local date, YYYY-MM-DD */
  date: string;
  /** "Mon" */
  weekday: string;
  questions: number;
  sets: number;
  minutes: number;
  firstTryPct: number | null;
}

export interface WeekStats {
  sets: number;
  questions: number;
  minutes: number;
  /** Days with any practice */
  days: number;
  firstTryPct: number | null;
}

export interface TopicStats {
  key: string;
  subject: Subject;
  grade: GradeId;
  label: string;
  sets: number;
  questions: number;
  /** All sets, first-try right */
  firstTryPct: number | null;
  /** The last 3 sets: how they do now */
  recentPct: number | null;
  /** Was it better or worse than the earlier sets? */
  change: number | null;
  last: number;
  status: TopicStatus;
}

export interface MissedStats {
  text: string;
  subject: Subject;
  label: string;
  count: number;
  last: number;
}

export interface KidStats {
  total: { sets: number; questions: number; minutes: number };
  streak: number;
  practicedToday: boolean;
  week: WeekStats;
  lastWeek: WeekStats;
  days: DayStats[];
  topics: TopicStats[];
  missed: MissedStats[];
  recent: SetRecord[];
}

const DAY = 24 * 60 * 60 * 1000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Local calendar date, so "today" matches the family's clock. */
export function dateKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Midnight at the start of the local day, `back` days ago. */
function dayStart(now: number, back = 0): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - back);
  return d.getTime();
}

export const pct = (right: number, total: number) => (total > 0 ? Math.round((right / total) * 100) : null);
const minutes = (sets: SetRecord[]) => Math.round(sets.reduce((n, r) => n + r.ms, 0) / 60000);
const sum = (sets: SetRecord[], f: (r: SetRecord) => number) => sets.reduce((n, r) => n + f(r), 0);

function week(sets: SetRecord[]): WeekStats {
  const scored = sets.filter((r) => !r.retry);
  return {
    sets: sets.length,
    questions: sum(sets, (r) => r.total),
    minutes: minutes(sets),
    days: new Set(sets.map((r) => dateKey(r.at))).size,
    firstTryPct: pct(sum(scored, (r) => r.firstTry), sum(scored, (r) => r.total)),
  };
}

/** Days in a row with practice, ending today (or yesterday, if today has none yet). */
export function streak(sets: SetRecord[], now: number): number {
  const days = new Set(sets.map((r) => dateKey(r.at)));
  let back = days.has(dateKey(now)) ? 0 : 1;
  let n = 0;
  while (days.has(dateKey(dayStart(now, back)))) {
    n++;
    back++;
  }
  return n;
}

/** How a topic is going, from its recent sets. Needs 10 questions before it says anything. */
export function topicStatus(recentQuestions: number, recentPct: number | null): TopicStatus {
  if (recentPct === null || recentQuestions < 10) return 'new';
  if (recentPct >= 90) return 'strong';
  if (recentPct >= 70) return 'growing';
  return 'practice';
}

function topics(sets: SetRecord[]): TopicStats[] {
  const groups = new Map<string, SetRecord[]>();
  for (const r of sets) {
    const key = `${r.subject}|${r.grade}|${r.topic}`;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }
  const out: TopicStats[] = [];
  for (const [key, list] of groups) {
    const scored = list.filter((r) => !r.retry);
    const recent = scored.slice(-3);
    const earlier = scored.slice(0, -3);
    const recentPct = pct(sum(recent, (r) => r.firstTry), sum(recent, (r) => r.total));
    const earlierPct = pct(sum(earlier, (r) => r.firstTry), sum(earlier, (r) => r.total));
    const last = list[list.length - 1];
    out.push({
      key,
      subject: last.subject,
      grade: last.grade,
      label: last.label,
      sets: list.length,
      questions: sum(list, (r) => r.total),
      firstTryPct: pct(sum(scored, (r) => r.firstTry), sum(scored, (r) => r.total)),
      recentPct,
      change: recentPct !== null && earlierPct !== null && sum(earlier, (r) => r.total) >= 10 ? recentPct - earlierPct : null,
      last: last.at,
      status: topicStatus(sum(recent, (r) => r.total), recentPct),
    });
  }
  return out.sort((a, b) => b.last - a.last);
}

function missed(sets: SetRecord[], now: number): MissedStats[] {
  const since = now - 30 * DAY;
  const counts = new Map<string, MissedStats>();
  for (const r of sets) {
    if (r.at < since) continue;
    for (const text of r.missed) {
      const key = `${r.subject}|${text}`;
      const m = counts.get(key) ?? { text, subject: r.subject, label: r.label, count: 0, last: 0 };
      m.count++;
      m.last = Math.max(m.last, r.at);
      counts.set(key, m);
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || b.last - a.last).slice(0, 10);
}

export function kidStats(all: SetRecord[], kidId: string, subject: SubjectFilter, now: number, dayCount = 14): KidStats {
  const sets = all.filter((r) => r.kidId === kidId && (subject === 'all' || r.subject === subject)).sort((a, b) => a.at - b.at);
  const today = dayStart(now);
  const days: DayStats[] = [];
  for (let back = dayCount - 1; back >= 0; back--) {
    const start = dayStart(now, back);
    const key = dateKey(start);
    const list = sets.filter((r) => dateKey(r.at) === key);
    const scored = list.filter((r) => !r.retry);
    days.push({
      date: key,
      weekday: WEEKDAYS[new Date(start).getDay()],
      questions: sum(list, (r) => r.total),
      sets: list.length,
      minutes: minutes(list),
      firstTryPct: pct(sum(scored, (r) => r.firstTry), sum(scored, (r) => r.total)),
    });
  }
  const weekStart = dayStart(now, 6);
  const lastWeekStart = dayStart(now, 13);
  return {
    total: { sets: sets.length, questions: sum(sets, (r) => r.total), minutes: minutes(sets) },
    streak: streak(sets, now),
    practicedToday: sets.some((r) => r.at >= today),
    week: week(sets.filter((r) => r.at >= weekStart)),
    lastWeek: week(sets.filter((r) => r.at >= lastWeekStart && r.at < weekStart)),
    days,
    topics: topics(sets),
    missed: missed(sets, now),
    recent: sets.slice(-10).reverse(),
  };
}

/** One thing to do next, in plain words, or null when there is nothing to suggest. */
export function nextStep(s: KidStats): string | null {
  const weak = s.topics.find((t) => t.status === 'practice');
  if (weak) return `More practice on ${weak.label}: ${weak.recentPct}% right on the first try lately.`;
  const strong = s.topics.find((t) => t.status === 'strong');
  if (strong) return `${strong.label} looks strong (${strong.recentPct}%). Try the next focus or level up.`;
  return null;
}

/** "Today", "Yesterday", "3 days ago", or a date. */
export function ago(at: number, now: number): string {
  const days = Math.round((dayStart(now) - dayStart(at)) / DAY);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
