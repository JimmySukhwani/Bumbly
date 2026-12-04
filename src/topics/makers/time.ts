// Time (Pre-K to 3rd): parts of the day, reading a clock, a.m. and p.m., elapsed time.
// Georgia: K.PAR.6.2, 1.MDR.6.2, 2.MDR.6.1, 3.MDR.5.2–5.3; GELDS CD-MA4.

import { near, numberQ, opt, pick, pickOne, randInt, shuffle, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicOption } from '../types';

/** 3, 5 -> "3:05" */
export const clockText = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;

/** Wraps an hour to 1–12. */
const hour12 = (h: number) => ((((h - 1) % 12) + 12) % 12) + 1;

/** Minutes after a time, as a clock time: (2, 45) + 30 -> 3:15. */
function addMinutes(h: number, m: number, plus: number): [number, number] {
  const total = h * 60 + m + plus;
  return [hour12(Math.floor(total / 60)), total % 60];
}

/** "1 hour 30 minutes", "45 minutes", "2 hours" */
function duration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const parts = [];
  if (h) parts.push(`${h} ${h === 1 ? 'hour' : 'hours'}`);
  if (m) parts.push(`${m} minutes`);
  return parts.join(' ');
}

/** What kids often read instead: the hour off by one, or the minute hand's number. */
function clockSlips(rng: Rng, h: number, m: number): string[] {
  const out = [clockText(hour12(h + 1), m), clockText(hour12(h - 1), m)];
  if (m % 5 === 0 && m > 0) out.push(clockText(h, m / 5));
  if (m !== 0) out.push(clockText(h, (m + 5) % 60), clockText(h, (m + 55) % 60));
  else out.push(clockText(h, 30));
  return shuffle(rng, out.filter((t, i, a) => a.indexOf(t) === i && t !== clockText(h, m)));
}

function readClock(rng: Rng, h: number, m: number, hint: string): ReturnType<typeof pick> {
  const right = clockText(h, m);
  // Sometimes the other way round: "Which clock shows 3:30?"
  if (rng() < 0.3) {
    const wrongTimes = clockSlips(rng, h, m).slice(0, 2);
    const asClock = (t: string): TopicOption => {
      const [hh, mm] = t.split(':').map(Number);
      return { id: t, visual: { kind: 'clock', h: hh, m: mm }, say: t };
    };
    return pick(rng, {
      key: `which${right}`,
      prompt: `Which clock shows ${right}?`,
      hint,
      summary: right,
      right: asClock(right),
      wrong: wrongTimes.map(asClock),
    });
  }
  return pick(rng, {
    key: `read${right}`,
    prompt: 'What time is it?',
    hint,
    summary: right,
    visual: { kind: 'clock', h, m },
    right: opt(right),
    wrong: clockSlips(rng, h, m).slice(0, 3).map((t) => opt(t)),
  });
}

const WHEN = [
  { emoji: '🌅', what: 'wake up', when: 'Morning' },
  { emoji: '🥣', what: 'eat breakfast', when: 'Morning' },
  { emoji: '🚌', what: 'ride the bus to school', when: 'Morning' },
  { emoji: '🛝', what: 'play outside after school', when: 'Afternoon' },
  { emoji: '🍎', what: 'have an after-school snack', when: 'Afternoon' },
  { emoji: '🌙', what: 'see the moon', when: 'Night' },
  { emoji: '🛏️', what: 'go to sleep', when: 'Night' },
  { emoji: '⭐', what: 'see the stars', when: 'Night' },
  { emoji: '🪥', what: 'brush your teeth before bed', when: 'Night' },
];

const FIRST = [
  { a: ['🧦', 'put on socks'], b: ['👟', 'put on shoes'] },
  { a: ['🛁', 'take a bath'], b: ['🛏️', 'go to bed'] },
  { a: ['🌱', 'plant a seed'], b: ['🌻', 'see the flower'] },
  { a: ['🥚', 'crack the egg'], b: ['🍳', 'cook the egg'] },
  { a: ['🧼', 'wash your hands'], b: ['🍽️', 'eat dinner'] },
  { a: ['🎁', 'open the present'], b: ['🧸', 'play with the toy'] },
];

const PARTS: TopicOption[] = [
  { id: 'Morning', text: 'Morning', visual: { kind: 'scene', emoji: '🌅' } },
  { id: 'Afternoon', text: 'Afternoon', visual: { kind: 'scene', emoji: '☀️' } },
  { id: 'Night', text: 'Night', visual: { kind: 'scene', emoji: '🌙' } },
];

const AMPM = [
  { what: 'You eat breakfast', h: 7, m: 30, am: true },
  { what: 'School starts', h: 8, m: 0, am: true },
  { what: 'You wake up', h: 6, m: 45, am: true },
  { what: 'Morning recess is', h: 10, m: 0, am: true },
  { what: 'You eat lunch', h: 12, m: 15, am: false },
  { what: 'School ends', h: 2, m: 30, am: false },
  { what: 'You have soccer practice', h: 4, m: 0, am: false },
  { what: 'You eat dinner', h: 6, m: 0, am: false },
  { what: 'You go to bed', h: 8, m: 0, am: false },
  { what: 'You see the sunset', h: 7, m: 30, am: false },
  { what: 'The baker starts making bread', h: 4, m: 0, am: true },
  { what: 'You read a bedtime story', h: 7, m: 45, am: false },
];

const EVENTS = ['The movie', 'The party', 'Swim class', 'The game', 'Art club', 'The field trip', 'Piano practice', 'The play'];

export const makers: Record<string, Maker> = {
  'time-words': (rng) => {
    if (rng() < 0.35) {
      const f = pickOne(rng, FIRST);
      return pick(rng, {
        key: `first-${f.a[1]}`,
        prompt: 'Which happens first?',
        hint: `Think about it: can you ${f.b[1]} before you ${f.a[1]}?`,
        summary: `First ${f.a[1]}, then ${f.b[1]}`,
        right: { id: f.a[1], text: f.a[1], visual: { kind: 'scene', emoji: f.a[0] } },
        wrong: [{ id: f.b[1], text: f.b[1], visual: { kind: 'scene', emoji: f.b[0] } }],
      });
    }
    const w = pickOne(rng, WHEN);
    return pick(rng, {
      key: `when-${w.what}`,
      prompt: `When do you ${w.what}?`,
      hint: 'Morning is when the day starts. Night is when it is dark.',
      summary: `${w.when}: ${w.what}`,
      visual: { kind: 'scene', emoji: w.emoji },
      right: PARTS.find((x) => x.id === w.when)!,
      wrong: PARTS.filter((x) => x.id !== w.when),
      order: (id) => ['Morning', 'Afternoon', 'Night', 'a.m.', 'p.m.'].indexOf(id),
    });
  },

  'hour-half': (rng) => {
    const h = randInt(rng, 1, 12);
    const m = rng() < 0.5 ? 0 : 30;
    return readClock(rng, h, m, m === 0 ? 'The long hand points straight up to 12. The short hand shows the hour.' : 'The long hand points down to 6: that is half past. The short hand is just past the hour.');
  },

  'five-min': (rng) => {
    const h = randInt(rng, 1, 12);
    const m = randInt(rng, 0, 11) * 5;
    return readClock(rng, h, m, 'The short hand shows the hour. Count by 5s from 12 to the long hand: 5, 10, 15…');
  },

  ampm: (rng) => {
    const a = pickOne(rng, AMPM);
    const t = clockText(a.h, a.m);
    const right = a.am ? 'a.m.' : 'p.m.';
    return pick(rng, {
      key: `ampm-${a.what}`,
      prompt: `${a.what} at ${t}. Is it a.m. or p.m.?`,
      say: `${a.what} at ${t}. Is it A M or P M?`,
      hint: 'a.m. is from midnight until noon (the morning). p.m. is from noon until midnight.',
      summary: `${a.what} at ${t} ${right}`,
      visual: { kind: 'clock', h: a.h, m: a.m },
      right: opt(right, a.am ? 'A M' : 'P M'),
      wrong: [opt(a.am ? 'p.m.' : 'a.m.', a.am ? 'P M' : 'A M')],
      order: (id) => ['Morning', 'Afternoon', 'Night', 'a.m.', 'p.m.'].indexOf(id),
    });
  },

  'elapsed-half': (rng) => {
    const h = randInt(rng, 1, 10);
    const m = rng() < 0.5 ? 0 : 30;
    const mins = randInt(rng, 1, 6) * 30;
    const [eh, em] = addMinutes(h, m, mins);
    const ev = pickOne(rng, EVENTS);
    const right = duration(mins);
    const wrong = near(rng, mins / 30, 3, 2, 1).map((x) => duration(x * 30));
    return pick(rng, {
      key: `el${h}:${m}+${mins}`,
      prompt: `${ev} starts at ${clockText(h, m)} and ends at ${clockText(eh, em)}. How long is it?`,
      hint: `Count on from ${clockText(h, m)} by half hours: ${clockText(...addMinutes(h, m, 30))}, ${clockText(...addMinutes(h, m, 60))}…`,
      summary: `${clockText(h, m)} to ${clockText(eh, em)} is ${right}`,
      visual: { kind: 'clock', h, m },
      right: opt(right),
      wrong: wrong.map((x) => opt(x)),
    });
  },

  minute: (rng) => {
    const h = randInt(rng, 1, 12);
    let m = randInt(rng, 0, 59);
    if (m % 5 === 0) m = (m + randInt(rng, 1, 4)) % 60;
    return readClock(rng, h, m, 'Count by 5s to the last number the long hand passed, then count on by 1s for each small mark.');
  },

  elapsed: (rng) => {
    const h = randInt(rng, 1, 10);
    const ev = pickOne(rng, EVENTS);
    if (rng() < 0.5) {
      // How many minutes from one time to another (within the hour).
      const m = randInt(rng, 0, 5) * 5;
      const mins = randInt(rng, 3, Math.floor((59 - m) / 5)) * 5 - randInt(rng, 0, 4);
      const end = m + mins;
      return numberQ({
        key: `min${h}:${m}-${end}`,
        prompt: `${ev} starts at ${clockText(h, m)} and ends at ${clockText(h, end)}. How many minutes is it?`,
        hint: `Count on from ${clockText(h, m)} to ${clockText(h, end)}: tens first, then ones.`,
        summary: `${clockText(h, m)} to ${clockText(h, end)} is ${mins} minutes`,
        visual: { kind: 'clock', h, m },
        answer: mins,
        after: 'minutes',
      });
    }
    // When does it end? Starts on a quarter hour, lasts quarter hours (3.MDR.5.3).
    const m = randInt(rng, 0, 3) * 15;
    const mins = randInt(rng, 1, 6) * 15;
    const [eh, em] = addMinutes(h, m, mins);
    const right = clockText(eh, em);
    const wrong = [addMinutes(h, m, mins + 15), addMinutes(h, m, Math.max(15, mins - 15)), addMinutes(h, m, mins + 60)]
      .map(([a, b]) => clockText(a, b))
      .filter((t) => t !== right);
    return pick(rng, {
      key: `end${h}:${m}+${mins}`,
      prompt: `${ev} starts at ${clockText(h, m)} and lasts ${duration(mins)}. When does it end?`,
      hint: `Count on from ${clockText(h, m)} by 15 minutes, ${mins / 15} times.`,
      summary: `${clockText(h, m)} + ${duration(mins)} = ${right}`,
      visual: { kind: 'clock', h, m },
      right: opt(right),
      wrong: wrong.map((x) => opt(x)),
    });
  },
};
