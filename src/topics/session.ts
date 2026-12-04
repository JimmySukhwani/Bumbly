// One practice set for a math topic: tap a choice or type a number, check, hint
// after two misses, answer shown after three (same rules as the rest of Bumbly).

import { seededRng, shuffle } from '../math/random';
import { HINT_AFTER, SHOW_AFTER } from '../practice/session';
import { generateTopicSet } from './registry';
import type { TopicQuestion } from './types';

export type Status = 'open' | 'right' | 'shown';

export interface TopicItem {
  q: TopicQuestion;
  misses: number;
  status: Status;
  /** Pick: the choice tapped */
  selected: number | null;
  /** Number: what has been typed */
  entry: string;
}

export interface TopicSession {
  items: TopicItem[];
  index: number;
  lastWrong: boolean;
  stars: number;
  finished: boolean;
}

export function fromTopicQuestions(qs: TopicQuestion[]): TopicSession {
  return {
    items: qs.map((q) => ({ q, misses: 0, status: 'open', selected: null, entry: '' })),
    index: 0,
    lastWrong: false,
    stars: 0,
    finished: false,
  };
}

export function startTopic(focus: string, count: number, seed: number): TopicSession {
  return fromTopicQuestions(generateTopicSet({ focus, count, seed }));
}

export const currentTopicItem = (s: TopicSession) => s.items[s.index];

export function canCheckTopic(it: TopicItem): boolean {
  if (it.status !== 'open') return false;
  return it.q.kind === 'pick' ? it.selected !== null : it.entry.length > 0;
}

/** The right answer as text: "3:30", "25". */
export function answerOf(q: TopicQuestion): string {
  if (q.kind === 'number') return `${q.before ?? ''}${q.answer.toLocaleString('en-US')}${q.after ? ` ${q.after}` : ''}`.trim();
  const o = q.options[q.answer];
  return o.text ?? o.say ?? q.summary;
}

export type TopicAction =
  | { type: 'select'; option: number }
  | { type: 'digit'; digit: string }
  | { type: 'backspace' }
  | { type: 'check' }
  | { type: 'next' };

function update(s: TopicSession, patch: Partial<TopicItem>, extra: Partial<TopicSession> = {}): TopicSession {
  return { ...s, ...extra, items: s.items.map((it, i) => (i === s.index ? { ...it, ...patch } : it)) };
}

/** Longest number a child can type: one more digit than the answer, at most 6. */
const maxDigits = (q: TopicQuestion) => (q.kind === 'number' ? Math.min(6, String(q.answer).length + 1) : 0);

export function topicReducer(s: TopicSession, a: TopicAction): TopicSession {
  if (s.finished) return s;
  const it = currentTopicItem(s);
  switch (a.type) {
    case 'select':
      if (it.status !== 'open' || it.q.kind !== 'pick' || a.option < 0 || a.option >= it.q.options.length) return s;
      return update(s, { selected: a.option }, { lastWrong: false });
    case 'digit':
      if (it.status !== 'open' || it.q.kind !== 'number' || !/^[0-9]$/.test(a.digit)) return s;
      if (it.entry.length >= maxDigits(it.q)) return s;
      return update(s, { entry: it.entry === '0' ? a.digit : it.entry + a.digit }, { lastWrong: false });
    case 'backspace':
      if (it.status !== 'open' || it.q.kind !== 'number') return s;
      return update(s, { entry: it.entry.slice(0, -1) }, { lastWrong: false });
    case 'check': {
      if (!canCheckTopic(it)) return s;
      const right = it.q.kind === 'pick' ? it.selected === it.q.answer : Number(it.entry) === it.q.answer;
      const misses = right ? it.misses : it.misses + 1;
      const status: Status = right ? 'right' : misses >= SHOW_AFTER ? 'shown' : 'open';
      const patch: Partial<TopicItem> = { misses, status };
      if (!right) {
        if (it.q.kind === 'pick') patch.selected = status === 'shown' ? it.q.answer : null;
        else patch.entry = status === 'shown' ? String(it.q.answer) : '';
      }
      return update(s, patch, { lastWrong: !right, stars: right ? s.stars + 1 : s.stars });
    }
    case 'next':
      if (it.status === 'open') return s;
      if (s.index + 1 >= s.items.length) return { ...s, finished: true };
      return { ...s, index: s.index + 1, lastWrong: false };
  }
}

export function topicResult(s: TopicSession) {
  const missed = s.items.filter((it) => it.misses > 0);
  return { total: s.items.length, firstTry: s.items.length - missed.length, stars: s.stars, missed };
}

export function retryTopic(s: TopicSession, seed: number): TopicSession | null {
  const missed = topicResult(s).missed;
  if (!missed.length) return null;
  return fromTopicQuestions(shuffle(seededRng(seed), missed.map((m) => m.q)));
}

export const showTopicHint = (it: TopicItem) => it.status === 'open' && it.misses >= HINT_AFTER;
