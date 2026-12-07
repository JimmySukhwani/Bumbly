// Stroke paths for tracing (PLAN.md 4b): A–Z, a–z and 0–9 in a simple school print
// style (ball and stick), written for Bumbly.
//
// Units: the top line is y = 0, the dashed middle line y = 50, the base line y = 100
// and the line for tails (g, j, p, q, y) y = 140. x runs from 0 to the glyph's width.
// Angles are in degrees, 0 = right, 90 = down (screen y grows downward), so an arc
// with a growing angle turns clockwise and one with a shrinking angle counterclockwise.

export type Pt = [number, number];

export type Op =
  /** Pen down here */
  | ['M', number, number]
  /** Straight line to here */
  | ['L', number, number]
  /** Arc of an ellipse: center, radii, from angle a0 to a1 (degrees) */
  | ['A', number, number, number, number, number, number]
  /** A dot (the dot on i and j): a tap */
  | ['D', number, number];

export interface Glyph {
  w: number;
  strokes: Op[][];
}

const stem = (x: number, y0 = 0, y1 = 100): Op[] => [['M', x, y0], ['L', x, y1]];
const line = (x0: number, y0: number, x1: number, y1: number): Op[] => [['M', x0, y0], ['L', x1, y1]];

/** The round part of a, d, g, q: starts at the upper right and goes all the way around, counterclockwise. */
const ball = (cx: number): Op[] => [['A', cx, 75, 22, 25, -30, -390]];

export const GLYPHS: Record<string, Glyph> = {
  // ---------- capitals ----------
  A: { w: 70, strokes: [line(35, 0, 5, 100), line(35, 0, 65, 100), line(17, 62, 53, 62)] },
  B: {
    w: 62,
    strokes: [
      stem(8),
      [['M', 8, 0], ['L', 30, 0], ['A', 30, 25, 24, 25, -90, 90], ['L', 8, 50]],
      [['M', 8, 50], ['L', 33, 50], ['A', 33, 75, 25, 25, -90, 90], ['L', 8, 100]],
    ],
  },
  C: { w: 72, strokes: [[['A', 40, 50, 34, 50, -45, -315]]] },
  D: { w: 66, strokes: [stem(8), [['M', 8, 0], ['L', 24, 0], ['A', 24, 50, 36, 50, -90, 90], ['L', 8, 100]]] },
  E: { w: 58, strokes: [stem(8), line(8, 0, 52, 0), line(8, 50, 44, 50), line(8, 100, 52, 100)] },
  F: { w: 56, strokes: [stem(8), line(8, 0, 52, 0), line(8, 50, 44, 50)] },
  G: { w: 78, strokes: [[['A', 40, 50, 34, 50, -45, -360], ['L', 50, 50]]] },
  H: { w: 64, strokes: [stem(8), stem(56), line(8, 50, 56, 50)] },
  I: { w: 44, strokes: [stem(22), line(4, 0, 40, 0), line(4, 100, 40, 100)] },
  J: { w: 54, strokes: [[['M', 44, 0], ['L', 44, 72], ['A', 25, 72, 19, 28, 0, 180]]] },
  K: { w: 62, strokes: [stem(8), line(54, 0, 8, 55), line(26, 34, 56, 100)] },
  L: { w: 52, strokes: [[['M', 8, 0], ['L', 8, 100], ['L', 48, 100]]] },
  M: { w: 78, strokes: [stem(8), [['M', 8, 0], ['L', 39, 62], ['L', 70, 0], ['L', 70, 100]]] },
  N: { w: 64, strokes: [stem(8), [['M', 8, 0], ['L', 56, 100], ['L', 56, 0]]] },
  O: { w: 80, strokes: [[['A', 40, 50, 34, 50, -90, -450]]] },
  P: { w: 60, strokes: [stem(8), [['M', 8, 0], ['L', 30, 0], ['A', 30, 26, 24, 26, -90, 90], ['L', 8, 52]]] },
  Q: { w: 80, strokes: [[['A', 40, 50, 34, 50, -90, -450]], line(46, 70, 76, 104)] },
  R: {
    w: 62,
    strokes: [stem(8), [['M', 8, 0], ['L', 30, 0], ['A', 30, 26, 24, 26, -90, 90], ['L', 8, 52]], line(28, 52, 58, 100)],
  },
  S: { w: 62, strokes: [[['A', 32, 25, 24, 25, -25, -270], ['A', 32, 75, 26, 25, -90, 155]]] },
  T: { w: 60, strokes: [line(4, 0, 56, 0), stem(30)] },
  U: { w: 64, strokes: [[['M', 8, 0], ['L', 8, 68], ['A', 32, 68, 24, 32, 180, 0], ['L', 56, 0]]] },
  V: { w: 66, strokes: [[['M', 4, 0], ['L', 33, 100], ['L', 62, 0]]] },
  W: { w: 88, strokes: [[['M', 4, 0], ['L', 24, 100], ['L', 44, 0], ['L', 64, 100], ['L', 84, 0]]] },
  X: { w: 62, strokes: [line(6, 0, 56, 100), line(56, 0, 6, 100)] },
  Y: { w: 62, strokes: [line(4, 0, 31, 50), [['M', 58, 0], ['L', 31, 50], ['L', 31, 100]]] },
  Z: { w: 58, strokes: [[['M', 6, 0], ['L', 52, 0], ['L', 6, 100], ['L', 52, 100]]] },

  // ---------- small letters ----------
  a: { w: 58, strokes: [ball(28), stem(50, 50)] },
  b: { w: 58, strokes: [stem(8), [['A', 30, 75, 22, 25, 180, 540]]] },
  c: { w: 54, strokes: [[['A', 30, 75, 22, 25, -45, -315]]] },
  d: { w: 58, strokes: [ball(28), stem(50)] },
  e: { w: 56, strokes: [[['M', 6, 75], ['L', 50, 75], ['A', 28, 75, 22, 25, 0, -320]]] },
  f: { w: 52, strokes: [[['A', 36, 18, 13, 16, -20, -180], ['L', 23, 100]], line(6, 50, 42, 50)] },
  g: { w: 58, strokes: [ball(28), [['M', 50, 50], ['L', 50, 120], ['A', 30, 120, 20, 20, 0, 160]]] },
  h: { w: 58, strokes: [stem(8), [['M', 8, 72], ['A', 30, 72, 22, 22, 180, 360], ['L', 52, 100]]] },
  i: { w: 30, strokes: [stem(15, 50), [['D', 15, 28]]] },
  j: { w: 40, strokes: [[['M', 30, 50], ['L', 30, 120], ['A', 16, 120, 14, 20, 0, 160]], [['D', 30, 28]]] },
  k: { w: 52, strokes: [stem(8), [['M', 46, 50], ['L', 8, 78], ['L', 48, 100]]] },
  l: { w: 24, strokes: [stem(12)] },
  m: {
    w: 80,
    strokes: [
      stem(8, 50),
      [['M', 8, 70], ['A', 24, 70, 16, 20, 180, 360], ['L', 40, 100]],
      [['M', 40, 70], ['A', 56, 70, 16, 20, 180, 360], ['L', 72, 100]],
    ],
  },
  n: { w: 58, strokes: [stem(8, 50), [['M', 8, 72], ['A', 30, 72, 22, 22, 180, 360], ['L', 52, 100]]] },
  o: { w: 58, strokes: [[['A', 29, 75, 23, 25, -90, -450]]] },
  p: { w: 58, strokes: [stem(8, 50, 140), [['A', 30, 75, 22, 25, 180, 540]]] },
  q: { w: 58, strokes: [ball(28), stem(50, 50, 140)] },
  r: { w: 46, strokes: [stem(8, 50), [['M', 8, 74], ['A', 28, 74, 20, 22, 180, 300]]] },
  s: { w: 50, strokes: [[['A', 26, 62.5, 18, 12.5, -25, -270], ['A', 26, 87.5, 20, 12.5, -90, 155]]] },
  t: { w: 48, strokes: [stem(22, 10), line(6, 50, 40, 50)] },
  u: { w: 58, strokes: [[['M', 8, 50], ['L', 8, 78], ['A', 30, 78, 22, 22, 180, 0], ['L', 52, 50]], stem(52, 50)] },
  v: { w: 56, strokes: [[['M', 4, 50], ['L', 28, 100], ['L', 52, 50]]] },
  w: { w: 76, strokes: [[['M', 4, 50], ['L', 20, 100], ['L', 38, 50], ['L', 56, 100], ['L', 72, 50]]] },
  x: { w: 52, strokes: [line(6, 50, 46, 100), line(46, 50, 6, 100)] },
  y: { w: 56, strokes: [line(4, 50, 28, 100), line(52, 50, 14, 140)] },
  z: { w: 50, strokes: [[['M', 6, 50], ['L', 44, 50], ['L', 6, 100], ['L', 44, 100]]] },

  // ---------- numbers ----------
  '0': { w: 60, strokes: [[['A', 30, 50, 25, 50, -90, -450]]] },
  '1': { w: 36, strokes: [stem(18)] },
  '2': { w: 60, strokes: [[['A', 30, 26, 22, 26, -160, 25], ['L', 6, 100], ['L', 54, 100]]] },
  '3': { w: 58, strokes: [[['A', 28, 25, 22, 25, -150, 90], ['A', 28, 75, 24, 25, -90, 150]]] },
  '4': { w: 62, strokes: [[['M', 8, 0], ['L', 8, 58], ['L', 56, 58]], stem(44)] },
  '5': { w: 58, strokes: [[['M', 14, 0], ['L', 13, 52], ['A', 30, 70, 22, 28, -140, 150]], line(14, 0, 50, 0)] },
  '6': { w: 58, strokes: [[['A', 46, 72, 38, 70, -90, -180], ['A', 30, 72, 22, 26, 180, -160]]] },
  '7': { w: 58, strokes: [[['M', 4, 0], ['L', 54, 0], ['L', 20, 100]]] },
  '8': {
    w: 58,
    strokes: [[['A', 29, 25, 19, 25, -90, -270], ['A', 29, 75, 23, 25, -90, 270], ['A', 29, 25, 19, 25, 90, -90]]],
  },
  '9': { w: 58, strokes: [[['A', 28, 25, 21, 25, -30, -390]], stem(49, 25)] },
};

/** Distance between sample points along a path, in units. */
export const STEP = 2;

const rad = (d: number) => (d * Math.PI) / 180;
const onArc = (cx: number, cy: number, rx: number, ry: number, a: number): Pt => [cx + rx * Math.cos(rad(a)), cy + ry * Math.sin(rad(a))];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Points along a stroke, about STEP apart, in drawing order. A dot is one point. */
export function sampleStroke(ops: Op[], dx = 0): Pt[] {
  const out: Pt[] = [];
  const push = (p: Pt) => out.push([p[0] + dx, p[1]]);
  let at: Pt | null = null;
  const lineTo = (to: Pt) => {
    if (!at) {
      push(to);
    } else {
      const n = Math.max(1, Math.ceil(dist(at, to) / STEP));
      for (let i = 1; i <= n; i++) push([at[0] + ((to[0] - at[0]) * i) / n, at[1] + ((to[1] - at[1]) * i) / n]);
    }
    at = to;
  };
  for (const op of ops) {
    if (op[0] === 'D') return [[op[1] + dx, op[2]]];
    if (op[0] === 'M') {
      at = [op[1], op[2]];
      push(at);
    } else if (op[0] === 'L') {
      lineTo([op[1], op[2]]);
    } else {
      const [, cx, cy, rx, ry, a0, a1] = op;
      lineTo(onArc(cx, cy, rx, ry, a0));
      const len = rad(Math.abs(a1 - a0)) * ((rx + ry) / 2);
      const n = Math.max(2, Math.ceil(len / STEP));
      for (let i = 1; i <= n; i++) push(onArc(cx, cy, rx, ry, a0 + ((a1 - a0) * i) / n));
      at = onArc(cx, cy, rx, ry, a1);
    }
  }
  // Drop repeats (where a line ends exactly where an arc starts).
  return out.filter((p, i) => i === 0 || dist(p, out[i - 1]) > 0.01);
}

export interface LaidStroke {
  /** Sample points, in the item's units */
  pts: Pt[];
  /** Which character it belongs to */
  char: number;
  /** 1, 2, 3… within its character (the number on the start dot) */
  num: number;
  dot: boolean;
}

export interface Layout {
  /** Total width in units, side padding included */
  w: number;
  strokes: LaidStroke[];
}

/** Space between letters of a word, and on each side. */
export const GAP = 16;
export const PAD = 12;

/** Lays out one or more characters left to right: every stroke of the first, then the next. */
export function layoutText(text: string): Layout {
  const strokes: LaidStroke[] = [];
  let x = PAD;
  [...text].forEach((ch, i) => {
    const g = GLYPHS[ch];
    if (!g) throw new Error(`No tracing strokes for "${ch}"`);
    if (i > 0) x += GAP;
    g.strokes.forEach((ops, k) => strokes.push({ pts: sampleStroke(ops, x), char: i, num: k + 1, dot: ops[0][0] === 'D' }));
    x += g.w;
  });
  return { w: x + PAD, strokes };
}

/** SVG path data for sample points. */
export function pathOf(pts: Pt[]): string {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
}

/** Where to draw the direction arrow: a point a little way along, and the way it points (degrees). */
export function arrowOf(pts: Pt[], along = 22): { at: Pt; angle: number } | null {
  if (pts.length < 3) return null;
  let walked = 0;
  for (let i = 1; i < pts.length; i++) {
    walked += dist(pts[i - 1], pts[i]);
    if (walked >= along || i === pts.length - 1) {
      const j = Math.min(pts.length - 1, i + 2);
      const k = Math.max(0, i - 2);
      const angle = (Math.atan2(pts[j][1] - pts[k][1], pts[j][0] - pts[k][0]) * 180) / Math.PI;
      return { at: pts[i], angle };
    }
  }
  return null;
}
