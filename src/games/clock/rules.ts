// Clock Catch: cards fall slowly; the child catches the one that matches the target.
// Pre-K and K: parts of the day (pictures). 1st: hour and half hour. 2nd: 5 minutes, a.m. and p.m.
// 3rd: to the minute and elapsed time. Ranges and wording follow topics/makers/time.ts.
// Pure logic, no React.

import type { GradeId } from '../../curriculum';
import { randInt, shuffle, type Rng } from '../../math/random';
import { clockText } from '../../topics/makers/time';

export type Part = 'morning' | 'afternoon' | 'night';

export interface Card {
  /** Two cards with the same key are the same card (never two on screen at once) */
  key: string;
  /** A digital time: "3:45" */
  time?: string;
  /** An analog clock */
  clock?: { h: number; m: number };
  emoji?: string;
  caption?: string;
  /** Read when caught (Pre-K and K) */
  say: string;
  right: boolean;
  /** Pre-K and K, after a wrong tap: "That's breakfast — that's in the morning." */
  why?: string;
  // What the card means, for checking: minutes after 12 (0–719), part of the day, a.m.
  minutes?: number;
  part?: Part;
  am?: boolean;
}

export type Want = { kind: 'time'; minutes: number } | { kind: 'part'; part: Part } | { kind: 'ampm'; am: boolean };

export interface Target {
  key: string;
  /** On screen: "Catch 3:30", "Catch the time on this clock" */
  text: string;
  /** For the voice (never gives away a clock the child should read) */
  say: string;
  /** The target is a clock to read (2nd and 3rd) */
  clock?: { h: number; m: number };
  /** For the progress page: "Clock 3:45" */
  label: string;
  want: Want;
  yes: (rng: Rng) => Card;
  no: (rng: Rng) => Card;
}

export interface RoundPlan {
  id: string;
  /** A new target, different from the last one */
  next: (rng: Rng, prev?: Target) => Target;
}

// ---------- times ----------

const hour12 = (h: number) => ((((h - 1) % 12) + 12) % 12) + 1;
/** Minutes after 12 o'clock: 12:00 is 0, 3:30 is 210. */
export const toMinutes = (h: number, m: number) => (h % 12) * 60 + m;
export function fromMinutes(t: number): [number, number] {
  const x = ((t % 720) + 720) % 720;
  return [hour12(Math.floor(x / 60)), x % 60];
}
/** "3 o'clock", "3 oh 5", "3 45" */
export const sayTime = (h: number, m: number) => (m === 0 ? `${h} o'clock` : m < 10 ? `${h} oh ${m}` : `${h} ${m}`);

/** "1 hour 30 minutes", "45 minutes" */
export function duration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const parts = [];
  if (h) parts.push(`${h} ${h === 1 ? 'hour' : 'hours'}`);
  if (m) parts.push(`${m} minutes`);
  return parts.join(' ');
}

const pickOne = <T>(rng: Rng, list: readonly T[]): T => list[randInt(rng, 0, list.length - 1)];

const digital = (t: number, right: boolean): Card => {
  const [h, m] = fromMinutes(t);
  return { key: `t${t}`, time: clockText(h, m), say: sayTime(h, m), right, minutes: t };
};
const analog = (t: number, right: boolean): Card => {
  const [h, m] = fromMinutes(t);
  return { key: `t${t}`, clock: { h, m }, say: sayTime(h, m), right, minutes: t };
};

/** A wrong time: a near miss most of the time, else any other time on the grid. */
function wrongTime(rng: Rng, right: number, near: number[], grid: number, show: (t: number, right: boolean) => Card): Card {
  const misses = near.map((t) => ((t % 720) + 720) % 720).filter((t) => t !== right);
  if (misses.length && rng() < 0.75) return show(pickOne(rng, misses), false);
  for (;;) {
    const t = randInt(rng, 0, 720 / grid - 1) * grid;
    if (t !== right) return show(t, false);
  }
}

/** Hands swapped: the minute hand read as the hour and the other way round (3:45 -> 9:15). */
function swapped(h: number, m: number): number | null {
  if (m % 5 !== 0) return null;
  const t = toMinutes(m === 0 ? 12 : m / 5, (h % 12) * 5);
  return t === toMinutes(h, m) ? null : t;
}

/** A time target: catch the card that shows `t`. */
function timeTarget(t: number, o: { text: string; say: string; label: string; clock?: boolean; cards: 'digital' | 'analog'; near: number[]; grid: number }): Target {
  const [h, m] = fromMinutes(t);
  const show = o.cards === 'digital' ? digital : analog;
  return {
    key: `${o.label}`,
    text: o.text,
    say: o.say,
    label: o.label,
    ...(o.clock ? { clock: { h, m } } : {}),
    want: { kind: 'time', minutes: t },
    yes: () => show(t, true),
    no: (rng) => wrongTime(rng, t, o.near, o.grid, show),
  };
}

/** A new time on a grid (30 = hour and half hour, 5, 1), different from the last target. */
function freshTime(prev: Target | undefined, make: () => number): number {
  for (let i = 0; i < 30; i++) {
    const t = make();
    if (!prev || prev.want.kind !== 'time' || prev.want.minutes !== t) return t;
  }
  return make();
}

// ---------- parts of the day (Pre-K and K) ----------

interface Scene {
  emoji: string;
  caption: string;
  /** "That's ___ — that's in the morning." */
  what: string;
  part: Part;
}

const SCENES: Scene[] = [
  { emoji: '⏰', caption: 'Wake up', what: 'waking up', part: 'morning' },
  { emoji: '🥣', caption: 'Breakfast', what: 'breakfast', part: 'morning' },
  { emoji: '🚌', caption: 'School bus', what: 'the school bus', part: 'morning' },
  { emoji: '🌅', caption: 'Sunrise', what: 'the sunrise', part: 'morning' },
  { emoji: '🥪', caption: 'Lunch', what: 'lunch', part: 'afternoon' },
  { emoji: '🛝', caption: 'Playground after school', what: 'the playground after school', part: 'afternoon' },
  { emoji: '🍎', caption: 'After-school snack', what: 'an after-school snack', part: 'afternoon' },
  { emoji: '🛏️', caption: 'Bedtime', what: 'bedtime', part: 'night' },
  { emoji: '🌙', caption: 'Moon', what: 'the moon', part: 'night' },
  { emoji: '⭐', caption: 'Stars', what: 'the stars', part: 'night' },
  { emoji: '🪥', caption: 'Brush for bed', what: 'brushing for bed', part: 'night' },
  { emoji: '📖', caption: 'Bedtime story', what: 'a bedtime story', part: 'night' },
];

const WHEN: Record<Part, string> = { morning: 'in the morning', afternoon: 'in the afternoon', night: 'at night' };

const sceneCard = (s: Scene, right: boolean): Card => ({
  key: s.caption,
  emoji: s.emoji,
  caption: s.caption,
  say: `${s.caption}!`,
  right,
  why: `That's ${s.what} — that's ${WHEN[s.part]}.`,
  part: s.part,
});

const partsPlan = (parts: Part[]): RoundPlan => ({
  id: `parts${parts.length}`,
  next: (rng, prev) => {
    const last = prev?.want.kind === 'part' ? prev.want.part : undefined;
    // A new part of the day each time (with two parts, sometimes the same one again).
    const choices = parts.filter((p) => p !== last || (parts.length === 2 && rng() < 0.25));
    const part = pickOne(rng, choices.length ? choices : parts);
    const yes = SCENES.filter((s) => s.part === part);
    const no = SCENES.filter((s) => s.part !== part && parts.includes(s.part));
    const text = `Catch something we do ${WHEN[part]}`;
    return { key: part, text, say: text, label: `Something ${WHEN[part]}`, want: { kind: 'part', part }, yes: (r) => sceneCard(pickOne(r, yes), true), no: (r) => sceneCard(pickOne(r, no), false) };
  },
});

// ---------- clocks ----------

/** 1st: the target is a digital time; the cards are clocks to the hour or half hour. */
const halfHourPlan = (which: 'hour' | 'half' | 'mixed'): RoundPlan => ({
  id: which,
  next: (rng, prev) => {
    const t = freshTime(prev, () => toMinutes(randInt(rng, 1, 12), which === 'hour' ? 0 : which === 'half' ? 30 : pickOne(rng, [0, 30])));
    const [h, m] = fromMinutes(t);
    const other = m === 0 ? 30 : -30;
    return timeTarget(t, {
      text: `Catch ${clockText(h, m)}`,
      say: `Catch ${sayTime(h, m)}`,
      label: `Catch ${clockText(h, m)}`,
      cards: 'analog',
      // The hour next door; the other half hour (the hour hand sits between two numbers at half past).
      near: [t + 60, t - 60, t + other, t + other - 60, t + other + 60],
      grid: 30,
    });
  },
});

/** 2nd and 3rd: the target is a clock; the cards are digital times. */
const readClockPlan = (step: 5 | 1): RoundPlan => ({
  id: step === 5 ? 'clock5' : 'minute',
  next: (rng, prev) => {
    const t = freshTime(prev, () => {
      if (step === 5) return toMinutes(randInt(rng, 1, 12), rng() < 0.15 ? 0 : randInt(rng, 1, 11) * 5);
      let m = randInt(rng, 0, 59);
      if (m % 5 === 0 && rng() < 0.8) m = (m + randInt(rng, 1, 4)) % 60;
      return toMinutes(randInt(rng, 1, 12), m);
    });
    const [h, m] = fromMinutes(t);
    const swap = swapped(h, m);
    const near = step === 5 ? [t + 5, t - 5, t + 10, t - 10, t + 60, t - 60] : [t + 1, t - 1, t + 2, t - 2, t + 5, t - 5, t + 10, t + 60, t - 60];
    if (swap !== null) near.push(swap, swap);
    return timeTarget(t, {
      text: 'Catch the time on this clock',
      say: 'Catch the time on this clock',
      label: `Clock ${clockText(h, m)}`,
      clock: true,
      cards: 'digital',
      near,
      grid: step,
    });
  },
});

const EVENTS = [
  { what: 'School starts', h: [7, 8] },
  { what: 'The movie starts', h: [1, 2, 3, 4, 6, 7] },
  { what: 'Swim class starts', h: [9, 10, 3, 4] },
  { what: 'The party starts', h: [1, 2, 3, 5] },
  { what: 'Art club starts', h: [2, 3, 4] },
  { what: 'Piano practice starts', h: [3, 4, 5] },
  { what: 'The game starts', h: [10, 11, 1, 6] },
];

/** 3rd: "School starts at 8:00. Catch the time 30 minutes later." */
const elapsedPlan: RoundPlan = {
  id: 'elapsed',
  next: (rng, prev) => {
    let ev = pickOne(rng, EVENTS);
    let start = 0;
    let mins = 0;
    for (let i = 0; i < 30; i++) {
      ev = pickOne(rng, EVENTS);
      start = toMinutes(pickOne(rng, ev.h), randInt(rng, 0, 11) * 5);
      mins = pickOne(rng, [10, 15, 20, 25, 30, 30, 40, 45, 45, 50, 60, 75, 90]);
      if (!prev || prev.key !== `el${start}+${mins}`) break;
    }
    const t = start + mins;
    const [sh, sm] = fromMinutes(start);
    const [eh, em] = fromMinutes(t);
    const text = `${ev.what} at ${clockText(sh, sm)}. Catch the time ${duration(mins)} later.`;
    const target = timeTarget(((t % 720) + 720) % 720, {
      text,
      say: `${ev.what} at ${sayTime(sh, sm)}. Catch the time ${duration(mins)} later.`,
      label: `${clockText(sh, sm)} + ${duration(mins)} = ${clockText(eh, em)}`,
      cards: 'digital',
      // Off by 5, 10 or 15 minutes, the hour not moved on (or moved twice), or the start time itself.
      near: [t + 5, t - 5, t + 10, t - 10, t + 15, t - 15, t + 60, t - 60, start],
      grid: 5,
    });
    return { ...target, key: `el${start}+${mins}` };
  },
};

const AMPM = [
  { emoji: '🥣', caption: 'Breakfast', h: 7, m: 30, am: true },
  { emoji: '🏫', caption: 'School starts', h: 8, m: 0, am: true },
  { emoji: '⏰', caption: 'Wake up', h: 6, m: 45, am: true },
  { emoji: '🛝', caption: 'Morning recess', h: 10, m: 0, am: true },
  { emoji: '🍞', caption: 'Baker makes bread', h: 4, m: 0, am: true },
  { emoji: '🌅', caption: 'Sunrise', h: 6, m: 30, am: true },
  { emoji: '🥪', caption: 'Lunch', h: 12, m: 15, am: false },
  { emoji: '🔔', caption: 'School ends', h: 2, m: 30, am: false },
  { emoji: '⚽', caption: 'Soccer practice', h: 4, m: 0, am: false },
  { emoji: '🍝', caption: 'Dinner', h: 6, m: 0, am: false },
  { emoji: '🛏️', caption: 'Bedtime', h: 8, m: 0, am: false },
  { emoji: '🌇', caption: 'Sunset', h: 7, m: 30, am: false },
  { emoji: '📖', caption: 'Bedtime story', h: 7, m: 45, am: false },
];

/** 2nd (and 3rd): "Catch a time in the a.m." The cards are things we do, with their times. */
const ampmPlan: RoundPlan = {
  id: 'ampm',
  next: (rng, prev) => {
    // Usually the other one next, sometimes the same again (so it can't be guessed).
    const am = prev?.want.kind === 'ampm' && rng() < 0.7 ? !prev.want.am : rng() < 0.5;
    const card = (a: (typeof AMPM)[number], right: boolean): Card => ({
      key: a.caption,
      emoji: a.emoji,
      caption: a.caption,
      time: clockText(a.h, a.m),
      say: `${a.caption} at ${sayTime(a.h, a.m)}`,
      right,
      am: a.am,
      minutes: toMinutes(a.h, a.m),
    });
    const yes = AMPM.filter((a) => a.am === am);
    const no = AMPM.filter((a) => a.am !== am);
    return {
      key: am ? 'am' : 'pm',
      text: `Catch a time in the ${am ? 'a.m.' : 'p.m.'}`,
      say: `Catch a time in the ${am ? 'A M' : 'P M'}`,
      label: `A time in the ${am ? 'a.m.' : 'p.m.'}`,
      want: { kind: 'ampm', am },
      yes: (r) => card(pickOne(r, yes), true),
      no: (r) => card(pickOne(r, no), false),
    };
  },
};

/** 3rd, last round: a mix of clocks, elapsed time and a.m./p.m. */
const mixedPlan = (plans: RoundPlan[]): RoundPlan => ({
  id: 'mixed',
  next: (rng, prev) => pickOne(rng, plans).next(rng, prev),
});

/** The three rounds for one game. */
export function gameRounds(grade: GradeId, rng: Rng): RoundPlan[] {
  switch (grade) {
    case 'prek':
      return [0, 1, 2].map(() => partsPlan(['morning', 'night']));
    case 'k':
      return [0, 1, 2].map(() => partsPlan(['morning', 'afternoon', 'night']));
    case 'g1':
      return [halfHourPlan('hour'), halfHourPlan('half'), halfHourPlan('mixed')];
    case 'g2':
      // Sometimes (one round in three) a.m. and p.m., never first.
      return rng() < 0.5 ? [readClockPlan(5), ampmPlan, readClockPlan(5)] : [readClockPlan(5), readClockPlan(5), ampmPlan];
    case 'g3':
      return [readClockPlan(1), elapsedPlan, mixedPlan([readClockPlan(1), elapsedPlan, ampmPlan])];
    case 'g4':
      return [elapsedPlan, readClockPlan(1), mixedPlan([readClockPlan(1), elapsedPlan, ampmPlan])];
    case 'g5':
      return [elapsedPlan, mixedPlan([readClockPlan(1), elapsedPlan]), mixedPlan([readClockPlan(1), elapsedPlan, ampmPlan])];
  }
}

// ---------- falling ----------

/** How fast and how many, by grade: Pre-K is slowest, with at most 3 cards. */
export const PACE: Record<GradeId, { fallMs: number; everyMs: number; maxOnScreen: number; rightShare: number; goal: number; lanes: number }> = {
  prek: { fallMs: 16000, everyMs: 3400, maxOnScreen: 3, rightShare: 0.45, goal: 5, lanes: 3 },
  k: { fallMs: 14000, everyMs: 3000, maxOnScreen: 3, rightShare: 0.42, goal: 5, lanes: 3 },
  g1: { fallMs: 12500, everyMs: 2500, maxOnScreen: 4, rightShare: 0.4, goal: 5, lanes: 4 },
  g2: { fallMs: 11500, everyMs: 2300, maxOnScreen: 4, rightShare: 0.38, goal: 5, lanes: 4 },
  g3: { fallMs: 11000, everyMs: 2100, maxOnScreen: 4, rightShare: 0.36, goal: 5, lanes: 4 },
  g4: { fallMs: 10500, everyMs: 2000, maxOnScreen: 4, rightShare: 0.35, goal: 6, lanes: 4 },
  g5: { fallMs: 10000, everyMs: 1900, maxOnScreen: 4, rightShare: 0.35, goal: 6, lanes: 4 },
};

/** The next card: right about `share` of the time, never three wrong in a row, never one already on screen. */
export function nextCard(target: Target, rng: Rng, share: number, wrongRun: number, onScreen: string[]): Card {
  const wantRight = wrongRun >= 2 || rng() < share;
  for (let i = 0; i < 60; i++) {
    const c = wantRight && i < 10 ? target.yes(rng) : target.no(rng);
    if (!onScreen.includes(c.key)) return c;
  }
  return target.no(rng);
}

/** A lane for the next card: a free one if there is one, and not the last lane used. */
export function pickLane(rng: Rng, lanes: number, busy: number[], last: number): number {
  const all = Array.from({ length: lanes }, (_, i) => i);
  const free = all.filter((l) => !busy.includes(l) && l !== last);
  const pool = free.length ? free : all.filter((l) => l !== last);
  return shuffle(rng, pool)[0];
}

/** Does a card really match the target? (Tests check every card with this.) */
export function fits(target: Target, card: Card): boolean {
  const w = target.want;
  if (w.kind === 'time') return card.minutes === w.minutes;
  if (w.kind === 'part') return card.part === w.part;
  return card.am === w.am;
}
