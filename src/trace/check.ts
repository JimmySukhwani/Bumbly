// Checks one traced stroke against its guide path (PLAN.md 4b). Pure: points in,
// verdict out. Everything is in glyph units (cap height = 100).
//
// A stroke passes when it
// 1. starts near the start dot,
// 2. stays near the dotted line, and
// 3. follows it in order to (nearly) the end, which also means the right way round.

import { STEP, type Pt } from './glyphs';

export type Miss = 'start' | 'off' | 'short';
export type Verdict = { ok: true } | { ok: false; why: Miss };

/** How close is close enough, in units: wider for Pre-K. The screen may widen it for small drawings. */
export const TOLERANCE = { prek: 16, k: 12 } as const;

/** How much of the line must be followed. */
export const COVER = 0.85;
/** How much of the child's line may stray outside the tolerance (a wobble is fine). */
export const STRAY = 0.2;

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The child's points again, about STEP apart, so a fast swipe counts the same as a slow one. */
export function resample(pts: Pt[], step = STEP): Pt[] {
  if (pts.length < 2) return pts.slice();
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const n = Math.floor(dist(a, b) / step);
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / (n + 1), a[1] + ((b[1] - a[1]) * k) / (n + 1)]);
    out.push(b);
  }
  return out;
}

const nearest = (p: Pt, path: Pt[]) => path.reduce((m, q) => Math.min(m, dist(p, q)), Infinity);

/**
 * How far along the guide the child got, from 0 to 1. It only moves forward,
 * a little at a time, so jumping ahead, going backwards or skipping a part stops it.
 */
export function followed(guide: Pt[], drawn: Pt[], tol: number): number {
  if (guide.length < 2) return 1;
  const window = Math.ceil((2.5 * tol) / STEP);
  let at = 0;
  for (const p of drawn) {
    // The closest guide point a little way ahead; a point that is closest behind does not count.
    let best = at;
    let bestD = Infinity;
    for (let j = at; j <= Math.min(guide.length - 1, at + window); j++) {
      const d = dist(p, guide[j]);
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    }
    if (bestD <= tol) at = best;
  }
  return at / (guide.length - 1);
}

export function checkStroke(guide: Pt[], drawnRaw: Pt[], tol: number): Verdict {
  if (drawnRaw.length === 0) return { ok: false, why: 'start' };
  const drawn = resample(drawnRaw);
  if (guide.length === 1) {
    // A dot: a tap near it (a tiny scribble is fine too).
    if (dist(drawn[0], guide[0]) > tol * 1.8) return { ok: false, why: 'start' };
    return drawn.every((p) => dist(p, guide[0]) <= tol * 3) ? { ok: true } : { ok: false, why: 'off' };
  }
  if (dist(drawn[0], guide[0]) > tol * 1.6) return { ok: false, why: 'start' };
  let stray = 0;
  for (const p of drawn) {
    const d = nearest(p, guide);
    if (d > tol * 2.5) return { ok: false, why: 'off' };
    if (d > tol) stray++;
  }
  if (stray / drawn.length > STRAY) return { ok: false, why: 'off' };
  // Most of the line, or all but the last bit (a short bar is easy to stop a little early).
  const f = followed(guide, drawn, tol);
  const left = (1 - f) * (guide.length - 1) * STEP;
  return f >= COVER || left <= tol ? { ok: true } : { ok: false, why: 'short' };
}
