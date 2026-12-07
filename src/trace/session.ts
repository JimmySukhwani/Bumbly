// One tracing set (PLAN.md 4b): stroke by stroke, in order. A failed stroke is
// tried again; after HELP_AFTER misses on an item the bee shows the next stroke,
// and after FILL_AFTER misses on one stroke the bee fills it in.

import { seededRng, shuffle } from '../math/random';
import { checkStroke, type Miss } from './check';
import { layoutText, type Layout, type Pt } from './glyphs';
import { makeTraceSet, type TraceSetOptions, type TraceTarget } from './set';

export const HELP_AFTER = 2;
export const FILL_AFTER = 4;

export interface TraceItem {
  t: TraceTarget;
  layout: Layout;
  /** Strokes finished so far */
  done: number;
  /** Failed strokes on this item */
  misses: number;
  /** Failed tries on the current stroke */
  strokeMisses: number;
  /** Strokes the bee filled in */
  filled: number;
}

/** What just happened, for the words under the writing lines. */
export type Last = null | { kind: 'ok' } | { kind: 'miss'; why: Miss } | { kind: 'filled' };

export interface TraceSession {
  items: TraceItem[];
  index: number;
  stars: number;
  last: Last;
  finished: boolean;
}

export function fromTargets(ts: TraceTarget[]): TraceSession {
  return {
    items: ts.map((t) => ({ t, layout: layoutText(t.text), done: 0, misses: 0, strokeMisses: 0, filled: 0 })),
    index: 0,
    stars: 0,
    last: null,
    finished: false,
  };
}

export const startTrace = (o: TraceSetOptions) => fromTargets(makeTraceSet(o));

export const currentTrace = (s: TraceSession) => s.items[s.index];
export const itemDone = (it: TraceItem) => it.done >= it.layout.strokes.length;
/** Show the bee demo for the next stroke. */
export const needsHelp = (it: TraceItem) => !itemDone(it) && it.misses >= HELP_AFTER;

export type TraceAction = { type: 'stroke'; pts: Pt[]; tol: number } | { type: 'next' };

function finishStroke(s: TraceSession, it: TraceItem, patch: Partial<TraceItem>, last: Last): TraceSession {
  const next = { ...it, ...patch, done: it.done + 1, strokeMisses: 0 };
  const stars = itemDone(next) ? s.stars + 1 : s.stars;
  return { ...s, stars, last, items: s.items.map((x, i) => (i === s.index ? next : x)) };
}

export function traceReducer(s: TraceSession, a: TraceAction): TraceSession {
  if (s.finished) return s;
  const it = currentTrace(s);
  if (a.type === 'next') {
    if (!itemDone(it)) return s;
    if (s.index + 1 >= s.items.length) return { ...s, finished: true };
    return { ...s, index: s.index + 1, last: null };
  }
  if (itemDone(it)) return s;
  const guide = it.layout.strokes[it.done].pts;
  const v = checkStroke(guide, a.pts, a.tol);
  if (v.ok) return finishStroke(s, it, {}, { kind: 'ok' });
  const misses = it.misses + 1;
  const strokeMisses = it.strokeMisses + 1;
  if (strokeMisses >= FILL_AFTER) return finishStroke(s, it, { misses, filled: it.filled + 1 }, { kind: 'filled' });
  return { ...s, last: { kind: 'miss', why: v.why }, items: s.items.map((x, i) => (i === s.index ? { ...it, misses, strokeMisses } : x)) };
}

export function traceResult(s: TraceSession) {
  const missed = s.items.filter((it) => it.misses > 0);
  return { total: s.items.length, firstTry: s.items.length - missed.length, stars: s.stars, missed };
}

/** "Practice the ones I missed": the missed items again, fresh, in a new order. */
export function retryTrace(s: TraceSession, seed: number): TraceSession | null {
  const missed = traceResult(s).missed;
  if (!missed.length) return null;
  return fromTargets(shuffle(seededRng(seed), missed.map((m) => m.t)));
}
