import type { LevelId, OperationId, RegroupId } from '../curriculum';
import { columnInfo } from './columns';
import { randInt, seededRng, shuffle, type Rng } from './random';

export type Op = '+' | '-';

export interface MathQuestion {
  /** Stable within a set: "47+38" */
  key: string;
  a: number;
  b: number;
  op: Op;
  answer: number;
  /** Needs making a ten (+) or breaking a ten (−) */
  regroup: boolean;
  /** Subtraction that breaks a ten across a zero, as in 503 − 186 */
  acrossZero: boolean;
}

export interface SetOptions {
  operation: OperationId;
  level: LevelId;
  regroup: RegroupId;
  count: number;
  seed: number;
}

interface Range {
  /** Smallest and largest first number, second number, and answer/sum */
  aMin: number;
  aMax: number;
  bMin: number;
  bMax: number;
  max: number;
}

/**
 * Number ranges per level (Georgia fluency targets in PLAN.md section 3a).
 * Starter stays within 5 (Pre-K, and K's fluency target). Easy with no make/break a ten
 * stays within 9, for Pre-K and K.
 */
export function rangeFor(level: LevelId, op: Op, regroup: boolean): Range {
  switch (level) {
    case 'starter':
      return op === '+' ? { aMin: 1, aMax: 5, bMin: 0, bMax: 4, max: 5 } : { aMin: 1, aMax: 5, bMin: 0, bMax: 5, max: 5 };
    case 'easy':
      if (op === '+') return regroup ? { aMin: 1, aMax: 9, bMin: 1, bMax: 9, max: 18 } : { aMin: 1, aMax: 9, bMin: 0, bMax: 8, max: 9 };
      return regroup ? { aMin: 10, aMax: 18, bMin: 1, bMax: 9, max: 18 } : { aMin: 1, aMax: 9, bMin: 0, bMax: 9, max: 9 };
    case 'medium':
      return { aMin: 10, aMax: 99, bMin: 10, bMax: 99, max: 99 };
    case 'hard':
      return { aMin: 100, aMax: 999, bMin: 100, bMax: 999, max: 999 };
    case 'impossible':
      return { aMin: 1000, aMax: 9999, bMin: 1000, bMax: 9999, max: 9999 };
    case 'super':
      return { aMin: 10000, aMax: 999999, bMin: 1000, bMax: 999999, max: 999999 };
  }
}

export function makeQuestion(a: number, b: number, op: Op): MathQuestion {
  const info = columnInfo(a, b, op);
  return {
    key: `${a}${op}${b}`,
    a,
    b,
    op,
    answer: op === '+' ? a + b : a - b,
    regroup: info.regroupPlaces.length > 0,
    acrossZero: info.acrossZero,
  };
}

interface Want {
  op: Op;
  regroup: boolean;
  acrossZero?: boolean;
}

function fits(q: MathQuestion, r: Range, w: Want): boolean {
  if (q.b < r.bMin || q.b > r.bMax || q.a < r.aMin || q.a > r.aMax) return false;
  if (q.regroup !== w.regroup) return false;
  if (w.acrossZero && !q.acrossZero) return false;
  if (q.op === '+') return q.answer <= r.max;
  // No negative answers. Above Easy, the second number is smaller than the first.
  return q.answer >= 0 && (r.max <= 18 || q.answer > 0);
}

/** One random question that fits, or null after many tries. */
function sampleQuestion(rng: Rng, level: LevelId, w: Want, used: Set<string>, allowRepeat: boolean): MathQuestion | null {
  const r = rangeFor(level, w.op, w.regroup);
  for (let tries = 0; tries < 2000; tries++) {
    let a: number;
    let b: number;
    if (w.op === '+') {
      a = randInt(rng, r.aMin, r.aMax);
      b = randInt(rng, r.bMin, Math.min(r.bMax, r.max - a));
    } else {
      a = randInt(rng, r.aMin, r.aMax);
      b = randInt(rng, r.bMin, Math.min(r.bMax, a));
      if (w.acrossZero) a = withZeroInside(rng, a);
    }
    if (b < r.bMin) continue;
    const q = makeQuestion(a, b, w.op);
    if (!fits(q, r, w)) continue;
    if (!allowRepeat && used.has(q.key)) continue;
    return q;
  }
  return null;
}

/** 4,586 -> 4,086 or 4,506: puts a zero in a middle place so breaking a ten crosses it. */
function withZeroInside(rng: Rng, a: number): number {
  const s = String(a).split('');
  if (s.length < 3) return a;
  const place = randInt(rng, 1, s.length - 2); // never the first or last digit
  s[place] = '0';
  return Number(s.join(''));
}

/** Plans which questions are + or −, and which make or break a ten. */
function plan(o: SetOptions, rng: Rng): Want[] {
  const n = Math.max(1, Math.floor(o.count));
  const ops: Op[] =
    o.operation === 'add'
      ? Array(n).fill('+')
      : o.operation === 'sub'
        ? Array(n).fill('-')
        : Array.from({ length: n }, (_, i) => (i % 2 === 0 ? '+' : '-'));
  // Numbers to 5 never make or break a ten.
  const regroups: boolean[] =
    o.level === 'starter'
      ? Array(n).fill(false)
      : o.regroup === 'on'
      ? Array(n).fill(true)
      : o.regroup === 'off'
        ? Array(n).fill(false)
        : Array.from({ length: n }, (_, i) => i % 2 === 0);
  // Mix the two patterns independently, so "mixed" gives every combination.
  const sOps = shuffle(rng, ops);
  const sRegroups = shuffle(rng, regroups);
  const wants: Want[] = sOps.map((op, i) => ({ op, regroup: sRegroups[i] }));

  // Hard, Impossible and Super: some subtraction must break a ten across a zero.
  if (o.level === 'hard' || o.level === 'impossible' || o.level === 'super') {
    const slots = wants.filter((w) => w.op === '-' && w.regroup);
    const howMany = Math.min(slots.length, Math.max(1, Math.round(slots.length / 4)));
    shuffle(rng, slots)
      .slice(0, howMany)
      .forEach((w) => (w.acrossZero = true));
  }
  return wants;
}

/**
 * Makes a practice set. Pure: the same options and seed always give the same set.
 * Rules: answers are never negative, no question repeats (unless a level has
 * fewer questions than asked for), "On" means every question makes or breaks a
 * ten, "Off" means none, "Mixed" about half.
 */
export function generateSet(o: SetOptions): MathQuestion[] {
  const rng = seededRng(o.seed);
  const used = new Set<string>();
  const out: MathQuestion[] = [];
  for (const w of plan(o, rng)) {
    const q =
      sampleQuestion(rng, o.level, w, used, false) ??
      sampleQuestion(rng, o.level, { ...w, acrossZero: false }, used, false) ??
      sampleQuestion(rng, o.level, w, used, true)!;
    used.add(q.key);
    out.push(q);
  }
  return out;
}

/** 4786 -> "4,786" */
export function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}
