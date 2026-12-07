// Grade 1–3 additions from the Eureka Math² check (Georgia's standards, Great Minds' Georgia
// correlation guides, 2026-12-06). Each maker closes one gap found in that check.
// Questions and pictures are written fresh here; nothing is copied from Eureka.

import { fmt, mixedLabel, numberQ, opt, pick, pickOne, pickSome, randInt, shuffle, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { CoinId, ShapeId, TopicOption, TopicQuestion } from '../types';

// ---------- counting and place value ----------

/** 2.NR.1.2: count by 1s across a hundred: 398, 399, ?, 401. */
function countAcross(rng: Rng): TopicQuestion {
  const hundred = randInt(rng, 1, 9) * 100;
  const back = rng() < 0.4;
  const start = back ? hundred + randInt(rng, 1, 2) : hundred - randInt(rng, 2, 3);
  const seq = [0, 1, 2, 3].map((i) => (back ? start - i : start + i));
  const blank = randInt(rng, 1, 3);
  return numberQ({
    key: `across:${seq.join(',')}:${blank}`,
    prompt: back ? 'Count back by 1s. What number is missing?' : 'Count by 1s. What number is missing?',
    hint: back ? 'Each number is one less. After 1 less than a hundred, the hundreds digit goes down.' : `Each number is one more. After ${hundred - 1} comes ${hundred}: a new hundred.`,
    summary: seq.join(', '),
    visual: { kind: 'sequence', items: seq.map((n, i) => (i === blank ? '?' : String(n))) },
    answer: seq[blank],
  });
}

/** 2.NR.1.3: order three numbers to 1,000. */
function orderThree(rng: Rng): TopicQuestion {
  const base = randInt(rng, 1, 8) * 100;
  // Close numbers so place value matters: same hundreds, or swapped digits.
  const pool = new Set<number>();
  while (pool.size < 3) pool.add(rng() < 0.6 ? base + randInt(rng, 0, 99) : randInt(rng, 100, 999));
  const ns = [...pool];
  const small = [...ns].sort((a, b) => a - b);
  const right = small.map(fmt).join(', ');
  const wrongs = [
    [small[1], small[0], small[2]],
    [small[0], small[2], small[1]],
    [small[2], small[1], small[0]],
  ].map((o) => o.map(fmt).join(', '));
  return pick(rng, {
    key: `order:${small.join(',')}`,
    prompt: `Put in order from least to greatest: ${shuffle(rng, ns).map(fmt).join(', ')}`,
    hint: 'Compare the hundreds first. If they are the same, compare the tens, then the ones.',
    summary: `Least to greatest: ${right}`,
    right: opt(right),
    wrong: wrongs.map((w) => opt(w)),
  });
}

/** 2.NR.1.1: unit form, even with more than 9 tens or ones: 3 hundreds 14 tens 2 ones. */
function unitForm(rng: Rng): TopicQuestion {
  const h = randInt(rng, 1, 7);
  const t = rng() < 0.5 ? randInt(rng, 10, 19) : randInt(rng, 0, 9);
  const o = rng() < 0.3 ? randInt(rng, 10, 15) : randInt(rng, 0, 9);
  const value = h * 100 + t * 10 + o;
  const words = [`${h} ${h === 1 ? 'hundred' : 'hundreds'}`, t ? `${t} ${t === 1 ? 'ten' : 'tens'}` : '', o ? `${o} ${o === 1 ? 'one' : 'ones'}` : ''].filter(Boolean).join(' ');
  return numberQ({
    key: `unit:${h},${t},${o}`,
    prompt: `${words} = ?`,
    say: `${words} equals what number?`,
    hint: t >= 10 || o >= 10 ? `10 tens make a hundred and 10 ones make a ten. Bundle them up first.` : `Write the hundreds, then the tens, then the ones.`,
    summary: `${words} = ${fmt(value)}`,
    visual: { kind: 'blocks', hundreds: h, tens: t, ones: o },
    answer: value,
  });
}

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const TEENS = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
/** 4,305 -> "four thousand, three hundred five" */
export function numberWords(n: number): string {
  const under100 = (x: number) => (x < 10 ? ONES[x] : x < 20 ? TEENS[x - 10] : TENS[Math.floor(x / 10)] + (x % 10 ? `-${ONES[x % 10]}` : ''));
  const parts: string[] = [];
  if (n >= 1000) parts.push(`${ONES[Math.floor(n / 1000)]} thousand`);
  const h = Math.floor((n % 1000) / 100);
  if (h) parts.push(`${ONES[h]} hundred`);
  const rest = n % 100;
  const tail = rest ? under100(rest) : '';
  if (!parts.length) return tail || 'zero';
  return parts.join(', ') + (tail ? ` ${tail}` : '');
}
const expanded = (n: number) =>
  String(n)
    .split('')
    .map((d, i, a) => Number(d) * 10 ** (a.length - 1 - i))
    .filter((x) => x > 0)
    .map(fmt)
    .join(' + ');

/** 3.NR.1.1: 4-digit numbers in standard, expanded, unit and word form. */
function forms4(rng: Rng): TopicQuestion {
  const n = randInt(rng, 1001, 9999);
  const digits = String(n).split('').map(Number);
  const swap = (i: number, j: number) => {
    const d = [...digits];
    [d[i], d[j]] = [d[j], d[i]];
    return d[0] === 0 ? null : Number(d.join(''));
  };
  const others = [swap(1, 2), swap(2, 3), n + 1000 <= 9999 ? n + 1000 : n - 1000, swap(0, 1)].filter((x): x is number => x !== null && x !== n);
  const k = randInt(rng, 0, 2);
  if (k === 0)
    return pick(rng, {
      key: `f4e:${n}`,
      prompt: `Which is ${fmt(n)} in expanded form?`,
      hint: 'Expanded form shows the value of each digit: thousands + hundreds + tens + ones.',
      summary: `${fmt(n)} = ${expanded(n)}`,
      right: opt(expanded(n)),
      wrong: others.slice(0, 3).map((x) => opt(expanded(x))),
    });
  if (k === 1)
    return pick(rng, {
      key: `f4w:${n}`,
      prompt: `Which number is "${numberWords(n)}"?`,
      hint: 'Find the thousands first, then the hundreds, then the tens and ones. A missing place is a 0.',
      summary: `${numberWords(n)} = ${fmt(n)}`,
      right: opt(fmt(n)),
      wrong: others.slice(0, 3).map((x) => opt(fmt(x))),
    });
  const [th, h, t, o] = digits;
  const unit = `${th} thousands ${h} hundreds ${t} tens ${o} ones`;
  return numberQ({
    key: `f4u:${n}`,
    prompt: `${unit} = ?`,
    say: `${unit} equals what number?`,
    hint: 'Unit form names each place. Write the digits in order: thousands, hundreds, tens, ones.',
    summary: `${unit} = ${fmt(n)}`,
    answer: n,
  });
}

// ---------- measuring and time ----------

const METRIC_THINGS: [string, 'cm' | 'm'][] = [
  ['a crayon', 'cm'],
  ['a pencil', 'cm'],
  ['a leaf', 'cm'],
  ['your hand', 'cm'],
  ['a book', 'cm'],
  ['a classroom', 'm'],
  ['a soccer field', 'm'],
  ['a school bus', 'm'],
  ['a swimming pool', 'm'],
  ['a hallway', 'm'],
];
const CUSTOMARY_THINGS: [string, 'inches' | 'feet' | 'yards'][] = [
  ['a paper clip', 'inches'],
  ['a spoon', 'inches'],
  ['an eraser', 'inches'],
  ['a door', 'feet'],
  ['a bed', 'feet'],
  ['a kid', 'feet'],
  ['a football field', 'yards'],
  ['a long hallway', 'yards'],
];

/** 2.MDR.5.1–5.5: centimeters and meters, inches, feet and yards, and lengths on a measuring tape. */
function metric(rng: Rng): TopicQuestion {
  const k = randInt(rng, 0, 3);
  if (k === 0) {
    const [thing, unit] = pickOne(rng, METRIC_THINGS);
    return pick(rng, {
      key: `mu:${thing}`,
      prompt: `Which unit would you use to measure ${thing}?`,
      hint: 'A centimeter is about as wide as your finger. A meter is about one big step.',
      summary: `${thing}: ${unit === 'cm' ? 'centimeters' : 'meters'}`,
      right: opt(unit === 'cm' ? 'centimeters' : 'meters'),
      wrong: [opt(unit === 'cm' ? 'meters' : 'centimeters')],
      order: ['centimeters', 'meters'],
    });
  }
  if (k === 1) {
    const [thing, unit] = pickOne(rng, CUSTOMARY_THINGS);
    return pick(rng, {
      key: `cu:${thing}`,
      prompt: `Which unit would you use to measure ${thing}?`,
      hint: 'An inch is about the length of a paper clip. A foot is 12 inches, like a ruler. A yard is 3 feet, like a big step.',
      summary: `${thing}: ${unit}`,
      right: opt(unit),
      wrong: (['inches', 'feet', 'yards'] as const).filter((u) => u !== unit).map((u) => opt(u)),
      order: ['inches', 'feet', 'yards'],
    });
  }
  // Lengths on a measuring tape: add or take away.
  const a = randInt(rng, 20, 80);
  const b = randInt(rng, 5, k === 2 ? Math.min(30, 99 - a) : a - 5);
  const add = k === 2;
  const answer = add ? a + b : a - b;
  const top = Math.ceil(Math.max(a, answer) / 10) * 10 + 10;
  return numberQ({
    key: `tape:${add ? '+' : '-'}${a},${b}`,
    prompt: add ? `A ribbon is ${a} cm long. Mia tapes on ${b} cm more. How long is the ribbon now?` : `A ribbon is ${a} cm long. Leo cuts off ${b} cm. How long is the ribbon now?`,
    hint: add ? `Start at ${a} on the measuring tape and hop forward ${b}.` : `Start at ${a} on the measuring tape and hop back ${b}.`,
    summary: `${a} cm ${add ? '+' : '−'} ${b} cm = ${answer} cm`,
    visual: { kind: 'numberline', min: 0, max: top, step: 10, labels: 'all', point: a },
    answer,
    after: 'cm',
  });
}

const RELATIVE: { big: string; small: string; each: number }[] = [
  { big: 'foot', small: 'inches', each: 12 },
  { big: 'yard', small: 'feet', each: 3 },
  { big: 'pint', small: 'cups', each: 2 },
  { big: 'quart', small: 'pints', each: 2 },
  { big: 'quart', small: 'cups', each: 4 },
  { big: 'gallon', small: 'quarts', each: 4 },
  { big: 'pound', small: 'ounces', each: 16 },
];
const PLURAL: Record<string, string> = { foot: 'feet', yard: 'yards', pint: 'pints', quart: 'quarts', gallon: 'gallons', pound: 'pounds' };

/** 3.MDR.5.5: customary units, relative size, and problems with the same unit. */
function customary(rng: Rng): TopicQuestion {
  const r = pickOne(rng, RELATIVE);
  const n = randInt(rng, 1, r.each >= 12 ? 3 : 5);
  if (rng() < 0.35)
    return numberQ({
      key: `rel1:${r.big}:${r.small}`,
      prompt: `1 ${r.big} = ? ${r.small}`,
      hint: `Think of a ${r.big} filled with ${r.small}. How many fit?`,
      summary: `1 ${r.big} = ${r.each} ${r.small}`,
      answer: r.each,
      after: r.small,
    });
  return numberQ({
    key: `reln:${n}${r.big}:${r.small}`,
    prompt: `${n} ${n === 1 ? r.big : PLURAL[r.big]} = ? ${r.small}`,
    hint: `1 ${r.big} is ${r.each} ${r.small}. Count by ${r.each}s, ${n} times.`,
    summary: `${n} ${n === 1 ? r.big : PLURAL[r.big]} = ${n * r.each} ${r.small}`,
    answer: n * r.each,
    after: r.small,
  });
}

const HOURS_EVENTS = [
  ['School starts', 'Lunch begins'],
  ['The park opens', 'The park closes'],
  ['The game starts', 'The game ends'],
  ['Mia starts the trip', 'Mia gets to Grandma’s'],
  ['The bakery opens', 'The last bread is sold'],
];
const ampm = (h: number) => (h === 12 ? 12 : h % 12);

/** 1.MDR.6.2: elapsed time to the hour, on a time number line. */
function elapsedHours(rng: Rng): TopicQuestion {
  const start = randInt(rng, 6, 8);
  const hours = randInt(rng, 1, 4);
  const end = start + hours;
  const [s, e] = pickOne(rng, HOURS_EVENTS);
  return numberQ({
    key: `eh:${start},${hours}`,
    prompt: `${s} at ${ampm(start)}:00. ${e} at ${ampm(end)}:00. How many hours is that?`,
    hint: `Count the hops on the time line from ${ampm(start)} o'clock to ${ampm(end)} o'clock.`,
    summary: `${ampm(start)}:00 to ${ampm(end)}:00 is ${hours} ${hours === 1 ? 'hour' : 'hours'}`,
    visual: { kind: 'numberline', min: start - 1, max: end + 1, step: 1, labels: 'all' },
    answer: hours,
    after: hours === 1 ? 'hour' : 'hours',
  });
}

const clockText = (mins: number) => {
  const h = Math.floor(mins / 60) % 12 || 12;
  return `${h}:${String(mins % 60).padStart(2, '0')}`;
};

/** 3.MDR.5.3: elapsed time with the start unknown. */
function startTime(rng: Rng): TopicQuestion {
  const end = randInt(rng, 9 * 12, 17 * 12) * 5; // 9:00 to 5:00, in minutes
  const took = pickOne(rng, [15, 20, 25, 30, 35, 40, 45, 50, 55, 65, 75, 90]);
  const start = end - took;
  const what = pickOne(rng, ['soccer practice', 'a movie', 'a piano lesson', 'a bike ride', 'baking cookies']);
  const wrong = [end + took, start + 10, start - 10, start + 60].map(clockText);
  return pick(rng, {
    key: `st:${end},${took}`,
    prompt: `${what[0].toUpperCase() + what.slice(1)} ended at ${clockText(end)}. It lasted ${took} minutes. What time did it start?`,
    hint: `Go back in time: start at ${clockText(end)} and jump back ${took} minutes. Jump back to the hour first.`,
    summary: `${clockText(start)} + ${took} minutes = ${clockText(end)}`,
    right: opt(clockText(start)),
    wrong: [...new Set(wrong)].filter((w) => w !== clockText(start)).slice(0, 3).map((w) => opt(w)),
  });
}

// ---------- data ----------

const TALLY_SETS: { title: string; rows: [string, string][] }[] = [
  { title: 'Favorite fruit', rows: [['Apple', '🍎'], ['Banana', '🍌'], ['Grapes', '🍇'], ['Orange', '🍊']] },
  { title: 'Pets in our class', rows: [['Dog', '🐶'], ['Cat', '🐱'], ['Fish', '🐟'], ['Bird', '🐦']] },
  { title: 'How we get to school', rows: [['Bus', '🚌'], ['Car', '🚗'], ['Walk', '🚶'], ['Bike', '🚲']] },
  { title: 'Favorite weather', rows: [['Sunny', '☀️'], ['Rainy', '🌧️'], ['Snowy', '❄️']] },
];

/** 1.MDR.6.4: tally charts: how many, how many more, how many in all. */
function tally(rng: Rng): TopicQuestion {
  const set = pickOne(rng, TALLY_SETS);
  const rows = pickSome(rng, set.rows, 3).map(([label, emoji]) => ({ label, emoji, n: randInt(rng, 2, 12) }));
  const visual = { kind: 'tally' as const, title: set.title, rows };
  const k = randInt(rng, 0, 2);
  const key = `tally:${set.title}:${rows.map((r) => `${r.label}${r.n}`).join(',')}:${k}`;
  if (k === 0) {
    const r = pickOne(rng, rows);
    return numberQ({ key: `${key}:${r.label}`, prompt: `How many chose ${r.label}?`, hint: 'Count each bundle of five tallies as 5, then count on by ones.', summary: `${r.label}: ${r.n}`, visual, answer: r.n });
  }
  if (k === 1) {
    const [a, b] = [...rows].sort((x, y) => y.n - x.n);
    if (a.n === b.n) return numberQ({ key: `${key}:all`, prompt: 'How many in all?', hint: 'Add the three rows together.', summary: `${rows.map((r) => r.n).join(' + ')} = ${rows.reduce((s, r) => s + r.n, 0)}`, visual, answer: rows.reduce((s, r) => s + r.n, 0) });
    return numberQ({ key: `${key}:${a.label}-${b.label}`, prompt: `How many more chose ${a.label} than ${b.label}?`, hint: `Count both rows, then find the difference: ${a.label} − ${b.label}.`, summary: `${a.n} − ${b.n} = ${a.n - b.n}`, visual, answer: a.n - b.n });
  }
  const total = rows.reduce((s, r) => s + r.n, 0);
  return numberQ({ key: `${key}:all`, prompt: 'How many in all?', hint: 'Count each row, then add the three rows together.', summary: `${rows.map((r) => r.n).join(' + ')} = ${total}`, visual, answer: total });
}

/** 3.MDR.5.1: line plots with halves and quarters. */
function linePlot(rng: Rng): TopicQuestion {
  const denom = rng() < 0.5 ? 2 : 4;
  const min = randInt(rng, 1, 3);
  const max = min + (denom === 2 ? 3 : 2);
  const ticks = (max - min) * denom;
  const marks: number[] = [];
  const count = randInt(rng, 7, 12);
  for (let i = 0; i < count; i++) marks.push(min * denom + randInt(rng, 0, ticks));
  const what = pickOne(rng, [
    ['Lengths of our pencils', 'inches'],
    ['Lengths of leaves we found', 'inches'],
    ['Lengths of ribbons', 'inches'],
  ]);
  const visual = { kind: 'lineplot' as const, title: what[0], unit: what[1], min, max, denom: denom as 2 | 4, marks };
  const counts = new Map<number, number>();
  for (const m of marks) counts.set(m, (counts.get(m) ?? 0) + 1);
  const k = randInt(rng, 0, 2);
  const key = `lp:${denom}:${min}:${[...marks].sort((a, b) => a - b).join(',')}:${k}`;
  if (k === 0) {
    const v = pickOne(rng, [...counts.keys()]);
    return numberQ({ key: `${key}:${v}`, prompt: `How many are ${mixedLabel(v, denom)} ${what[1]} long?`, hint: 'Find that mark on the line, then count the X’s above it.', summary: `${mixedLabel(v, denom)} ${what[1]}: ${counts.get(v)}`, visual, answer: counts.get(v)! });
  }
  if (k === 1) return numberQ({ key, prompt: 'How many things were measured in all?', hint: 'Each X is one thing. Count all the X’s.', summary: `${marks.length} in all`, visual, answer: marks.length });
  const cut = min * denom + randInt(rng, 1, ticks - 1);
  const longer = marks.filter((m) => m > cut).length;
  return numberQ({ key: `${key}:${cut}`, prompt: `How many are longer than ${mixedLabel(cut, denom)} ${what[1]}?`, hint: `Find ${mixedLabel(cut, denom)} on the line. Count the X’s to the right of it.`, summary: `Longer than ${mixedLabel(cut, denom)}: ${longer}`, visual, answer: longer });
}

// ---------- shapes ----------

const COMPOSE: { target: ShapeId; right: string; wrong: string[] }[] = [
  { target: 'square', right: '2 triangles', wrong: ['2 circles', '3 squares', '2 hexagons'] },
  { target: 'rectangle', right: '2 squares', wrong: ['2 circles', '2 hexagons', '3 triangles'] },
  { target: 'circle', right: '2 half-circles', wrong: ['2 squares', '2 triangles', '4 rectangles'] },
  { target: 'hexagon', right: '6 triangles', wrong: ['2 squares', '2 circles', '3 rectangles'] },
  { target: 'trapezoid', right: '3 triangles', wrong: ['2 circles', '2 squares', '4 half-circles'] },
  { target: 'rhombus', right: '2 triangles', wrong: ['2 circles', '2 rectangles', '3 squares'] },
];

/** 1.GSR.4.2: compose shapes: which shapes make this one? */
function compose(rng: Rng): TopicQuestion {
  const c = pickOne(rng, COMPOSE);
  const name = c.target;
  const k = rng();
  // The other way round, only where one answer fits: "2 squares can make which shape?"
  const unique = ['rectangle', 'circle', 'hexagon', 'trapezoid'].includes(c.target);
  if (unique && k < 0.3) {
    const others = (['square', 'circle', 'triangle', 'hexagon', 'rectangle', 'trapezoid'] as ShapeId[]).filter((x) => x !== c.target);
    return pick(rng, {
      key: `compr:${c.target}`,
      prompt: `Put ${c.right} together. Which shape can you make?`,
      hint: 'Picture the pieces side by side with no gaps. What new shape do they make?',
      summary: `${c.right} make a ${name}`,
      right: { id: c.target, visual: { kind: 'shape', shape: c.target }, say: c.target },
      wrong: pickSome(rng, others, 2).map((x) => ({ id: x, visual: { kind: 'shape', shape: x }, say: x })),
    });
  }
  if (unique && k < 0.55) {
    const [n, piece] = c.right.split(' ');
    return numberQ({
      key: `compn:${c.target}`,
      prompt: `How many ${piece} make this ${name}?`,
      hint: `Imagine cutting the ${name} into ${piece}. Count the pieces.`,
      summary: `${c.right} make a ${name}`,
      visual: { kind: 'shape', shape: c.target },
      answer: Number(n),
    });
  }
  return pick(rng, {
    key: `comp:${c.target}`,
    prompt: `Which shapes can you put together to make this ${name}?`,
    hint: 'Imagine cutting the shape with a straight line. What shapes are the pieces?',
    summary: `${c.right} make a ${name}`,
    visual: { kind: 'shape', shape: c.target },
    right: opt(c.right),
    wrong: pickSome(rng, c.wrong, 2).map((w) => opt(w)),
  });
}

const FOUR_SIDED: { shape: ShapeId; right: number; parallel: number }[] = [
  { shape: 'square', right: 4, parallel: 2 },
  { shape: 'rectangle', right: 4, parallel: 2 },
  { shape: 'rhombus', right: 0, parallel: 2 },
  { shape: 'parallelogram', right: 0, parallel: 2 },
  { shape: 'trapezoid', right: 0, parallel: 1 },
];

/** 2.GSR.7.1: right angles, parallel sides, solids including cones. */
function attributes2(rng: Rng): TopicQuestion {
  const k = randInt(rng, 0, 2);
  if (k === 2) {
    const solids: [ShapeId, string][] = [
      ['cone', 'a round flat face and a point'],
      ['cylinder', 'two round flat faces'],
      ['cube', '6 square faces'],
      ['sphere', 'no flat faces at all'],
      ['prism', '6 rectangle faces'],
    ];
    const [shape, clue] = pickOne(rng, solids);
    const name = (s: ShapeId) => (s === 'prism' ? 'rectangular prism' : s);
    return pick(rng, {
      key: `sol2:${shape}`,
      prompt: `Which solid has ${clue}?`,
      hint: 'Think about the flat faces each solid has, and whether it comes to a point.',
      summary: `A ${name(shape)} has ${clue}`,
      right: { id: shape, visual: { kind: 'shape', shape }, say: name(shape) },
      wrong: pickSome(
        rng,
        solids.map((s) => s[0]).filter((s) => s !== shape),
        2,
      ).map((s) => ({ id: s, visual: { kind: 'shape', shape: s }, say: name(s) })),
    });
  }
  const s = pickOne(rng, FOUR_SIDED);
  const what = k === 0 ? 'square corners (right angles)' : 'pairs of parallel sides';
  const n = k === 0 ? s.right : s.parallel;
  return numberQ({
    key: `att2:${s.shape}:${k}`,
    prompt: `How many ${what} does this ${s.shape} have?`,
    hint: k === 0 ? 'A right angle is a square corner, like the corner of a paper. Check each corner.' : 'Parallel sides go the same way and never meet, like train tracks.',
    summary: `A ${s.shape} has ${n} ${what}`,
    visual: { kind: 'shape', shape: s.shape },
    answer: n,
  });
}

/** 2.GSR.8.4: equal shares of the same whole can look different. */
function equalShares2(rng: Rng): TopicQuestion {
  const cases: { text: string; yes: boolean; why: string; key: string; part: string }[] = [
    { key: 'sq-tri-rect', text: 'Mia cuts a square sandwich into 2 triangles. Leo cuts the same size sandwich into 2 rectangles. Did both get halves?', yes: true, why: 'Both cut the whole into 2 equal parts, so each part is a half, even though the parts look different.', part: 'halves' },
    { key: 'rect-4', text: 'Two same-size rectangles are cut into 4 equal parts, one in strips and one in squares. Is each part a fourth in both?', yes: true, why: '4 equal parts of the same whole are fourths, whatever their shape.', part: 'fourths' },
    { key: 'unequal', text: 'A pizza is cut into 3 pieces. One piece is much bigger than the others. Is each piece a third?', yes: false, why: 'Thirds must be 3 equal parts. These parts are not equal.', part: 'thirds' },
    { key: 'circle-2', text: 'A round cookie is cut into 2 equal parts with one straight cut through the middle. Is each part a half?', yes: true, why: '2 equal parts make halves.', part: 'halves' },
    { key: 'rect-3', text: 'A rectangle is cut into 3 equal parts, once across and once up and down in a different rectangle. Are all those parts thirds?', yes: true, why: 'Each rectangle is cut into 3 equal parts, so every part is a third.', part: 'thirds' },
    { key: 'unequal-4', text: 'A square is cut into 4 parts: 2 big and 2 small. Is each part a fourth?', yes: false, why: 'Fourths must be 4 equal parts.', part: 'fourths' },
    { key: 'rect-2-diag', text: 'A rectangle is cut from corner to corner into 2 triangles of the same size. Is each triangle a half?', yes: true, why: 'Two equal parts of one whole are halves.', part: 'halves' },
    { key: 'circle-uneven', text: 'A pie is cut into 2 pieces, but the cut is not through the middle. Is each piece a half?', yes: false, why: 'Halves must be the same size. These pieces are not.', part: 'halves' },
    { key: 'square-4-tri', text: 'A square is cut into 4 same-size triangles from corner to corner. Is each triangle a fourth?', yes: true, why: '4 equal parts make fourths.', part: 'fourths' },
    { key: 'bar-3', text: 'A candy bar is cut into 3 equal pieces. Ava eats 1 piece. Did she eat a third?', yes: true, why: '1 of 3 equal parts is one third.', part: 'thirds' },
    { key: 'pizza-4', text: 'A pizza is cut into 4 slices, but two slices are much wider. Is each slice a fourth?', yes: false, why: 'Fourths must be 4 equal parts.', part: 'fourths' },
  ];
  const c = pickOne(rng, cases);
  return pick(rng, {
    key: `es2:${c.key}`,
    prompt: c.text,
    hint: `Equal shares have the same size, but they do not have to look the same.`,
    summary: c.why,
    visual: { kind: 'parts', shape: c.part === 'halves' ? 'square' : 'rect', parts: c.part === 'halves' ? 2 : c.part === 'thirds' ? 3 : 4, shaded: 1, equal: c.yes },
    right: opt(c.yes ? 'Yes' : 'No'),
    wrong: [opt(c.yes ? 'No' : 'Yes')],
    order: ['Yes', 'No'],
  });
}

/** 3.GSR.6.1–6.2: parallel, perpendicular, right angles, and faces of solids. */
function lines3(rng: Rng): TopicQuestion {
  const k = randInt(rng, 0, 2);
  if (k === 0) {
    const faces: [ShapeId, string, string[]][] = [
      ['cube', 'squares', ['triangles', 'circles', 'hexagons']],
      ['prism', 'rectangles', ['triangles', 'circles', 'pentagons']],
    ];
    const [shape, right, wrong] = pickOne(rng, faces);
    const name = shape === 'prism' ? 'rectangular prism' : 'cube';
    return pick(rng, {
      key: `faces:${shape}`,
      prompt: `What shape are the faces of this ${name}?`,
      hint: 'A face is a flat side. Look at one face: how many sides and corners does it have?',
      summary: `The faces of a ${name} are ${right}`,
      visual: { kind: 'shape', shape },
      right: opt(right),
      wrong: wrong.map((w) => opt(w)),
    });
  }
  const words = [
    { right: 'perpendicular', clue: 'Two lines meet and make a square corner. What are they?' },
    { right: 'parallel', clue: 'Two lines go the same way and never meet, like train tracks. What are they?' },
    { right: 'a right angle', clue: 'What is a square corner called?' },
  ];
  const w = words[k === 1 ? randInt(rng, 0, 2) : 0];
  if (k === 2) {
    const s = pickOne(rng, FOUR_SIDED);
    return numberQ({
      key: `perp:${s.shape}`,
      prompt: `This ${s.shape}: how many pairs of perpendicular sides (sides that meet at a square corner)?`,
      hint: 'Perpendicular sides meet at a right angle. Each square corner is one pair.',
      summary: `A ${s.shape} has ${s.right} square corners, so ${s.right} pairs of perpendicular sides`,
      visual: { kind: 'shape', shape: s.shape },
      answer: s.right,
    });
  }
  return pick(rng, {
    key: `lw:${w.right}`,
    prompt: w.clue,
    hint: 'Parallel lines never meet. Perpendicular lines meet at a square corner.',
    summary: `${w.clue.split('.')[0]}: ${w.right}`,
    right: opt(w.right),
    wrong: ['perpendicular', 'parallel', 'a right angle'].filter((x) => x !== w.right).map((x) => opt(x)),
  });
}

/** 3.GSR.8.2: same perimeter, different area (and the other way round). */
function samePerimeter(rng: Rng): TopicQuestion {
  // Two rectangles with the same perimeter: w1 + h1 = w2 + h2.
  const half = randInt(rng, 6, 12);
  const w1 = randInt(rng, 1, Math.floor(half / 2));
  let w2 = randInt(rng, 1, Math.floor(half / 2));
  if (w2 === w1) w2 = w1 === 1 ? 2 : w1 - 1;
  const [h1, h2] = [half - w1, half - w2];
  const [a1, a2] = [w1 * h1, w2 * h2];
  if (rng() < 0.5) {
    const bigger = a1 > a2 ? 'A' : 'B';
    return pick(rng, {
      key: `sp:${w1},${w2},${half}`,
      prompt: `Rectangle A is ${w1} by ${h1}. Rectangle B is ${w2} by ${h2}. Both have a perimeter of ${2 * half}. Which has the bigger area?`,
      hint: 'Same perimeter does not mean same area. Find each area: length × width.',
      summary: `A: ${w1} × ${h1} = ${a1}, B: ${w2} × ${h2} = ${a2}. Same perimeter (${2 * half}), different area`,
      right: opt(`Rectangle ${bigger}`),
      wrong: [opt(`Rectangle ${bigger === 'A' ? 'B' : 'A'}`)],
      order: ['Rectangle A', 'Rectangle B'],
    });
  }
  return numberQ({
    key: `sp2:${w2},${h2}`,
    prompt: `A rectangle is ${w2} by ${h2}. What is its perimeter?`,
    hint: 'Perimeter is the distance around: add all four sides.',
    summary: `${w2} + ${h2} + ${w2} + ${h2} = ${2 * half}`,
    visual: { kind: 'rect', w: h2, h: w2, unit: 'cm' },
    answer: 2 * half,
    after: 'cm',
  });
}

/** 3.GSR.7.2: area of an L shape: break it into two rectangles. */
function compositeArea(rng: Rng): TopicQuestion {
  const w = randInt(rng, 5, 10);
  const h = randInt(rng, 4, 8);
  const cw = randInt(rng, 2, w - 2);
  const ch = randInt(rng, 1, h - 2);
  const area = w * h - cw * ch;
  return numberQ({
    key: `lsh:${w},${h},${cw},${ch}`,
    prompt: 'What is the area of this shape?',
    hint: `Break it into two rectangles, find each area, then add. Or find the big ${w} × ${h} rectangle and take away the missing ${cw} × ${ch} corner.`,
    summary: `${w} × ${h} − ${cw} × ${ch} = ${area} square units`,
    visual: { kind: 'lshape', w, h, cw, ch, unit: 'm' },
    answer: area,
    after: 'square m',
  });
}

// ---------- fractions, money, patterns ----------

const SET_PICS = ['🔴', '🔵', '🟡', '🟢', '⭐', '🍎', '🍐'];

/** 3.NR.4.1: fractions of a set. */
function fractionSet(rng: Rng): TopicQuestion {
  const den = pickOne(rng, [2, 3, 4, 6, 8]);
  const num = randInt(rng, 1, den - 1);
  const [a, b] = pickSome(rng, SET_PICS, 2);
  return pick(rng, {
    key: `fset:${num}/${den}`,
    prompt: `What fraction of the group is ${a}?`,
    hint: `The whole group is the bottom number: count all of them. The top number is how many are ${a}.`,
    summary: `${num} of ${den} = ${num}/${den}`,
    visual: { kind: 'objects', groups: [{ emoji: a, n: num }, { emoji: b, n: den - num }] },
    right: opt(`${num}/${den}`),
    wrong: [opt(`${den - num}/${den}`), opt(`${num}/${den - num}`), opt(`${den}/${num}`)].filter((o) => o.id !== `${num}/${den}`),
  });
}

/** 3.NR.4.3: whole numbers as fractions, and fractions greater than 1. */
function wholeFractions(rng: Rng): TopicQuestion {
  const k = randInt(rng, 0, 2);
  const w = randInt(rng, 1, 4);
  if (k === 0)
    return numberQ({
      key: `w1:${w}`,
      prompt: `${w} = ?/1`,
      say: `${w} equals what number over 1?`,
      hint: 'A denominator of 1 means each whole is one part. How many wholes are there?',
      summary: `${w} = ${w}/1`,
      answer: w,
    });
  const den = pickOne(rng, [2, 3, 4, 6, 8]);
  if (k === 1)
    return numberQ({
      key: `wn:${w}:${den}`,
      prompt: `${w * den}/${den} = ?`,
      say: `${w * den} over ${den} equals what whole number?`,
      hint: `${den} parts of size 1/${den} make one whole. How many wholes do ${w * den} parts make?`,
      summary: `${w * den}/${den} = ${w}`,
      answer: w,
    });
  return numberQ({
    key: `wp:${w}:${den}`,
    prompt: `How many ${den === 2 ? 'halves' : den === 3 ? 'thirds' : den === 4 ? 'fourths' : den === 6 ? 'sixths' : 'eighths'} make ${w} ${w === 1 ? 'whole' : 'wholes'}?`,
    hint: `One whole is ${den}/${den}. Count by ${den}s, ${w} times.`,
    summary: `${w} = ${w * den}/${den}`,
    visual: { kind: 'numberline', min: 0, max: w, step: 1, labels: 'all', denom: den },
    answer: w * den,
  });
}

const CENTS: Record<CoinId, number> = { penny: 1, nickel: 5, dime: 10, quarter: 25 };
const ORDER: CoinId[] = ['quarter', 'dime', 'nickel', 'penny'];
function fewest(c: number): CoinId[] {
  const out: CoinId[] = [];
  for (const coin of ORDER) while (c >= CENTS[coin]) out.push(coin), (c -= CENTS[coin]);
  return out;
}
/** Another way to make c with more coins (break a coin into smaller ones). */
function another(rng: Rng, coins: CoinId[]): CoinId[] | null {
  const i = coins.findIndex((x) => x !== 'penny');
  if (i < 0) return null;
  const c = coins[i];
  const swaps: Record<string, CoinId[][]> = { quarter: [['dime', 'dime', 'nickel'], ['dime', 'nickel', 'nickel', 'nickel']], dime: [['nickel', 'nickel']], nickel: [['penny', 'penny', 'penny', 'penny', 'penny']] };
  const repl = pickOne(rng, swaps[c]);
  return [...coins.slice(0, i), ...repl, ...coins.slice(i + 1)].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
}

/** 2.MDR.6.2: the fewest coins for an amount. */
function fewestCoins(rng: Rng): TopicQuestion {
  const cents = randInt(rng, 6, 99);
  const best = fewest(cents);
  if (best.length < 2 || !best.some((c) => c !== 'penny')) return fewestCoins(rng);
  const w1 = another(rng, best);
  const w2 = w1 ? another(rng, w1) : null;
  const wrong = [w1, w2].filter((x): x is CoinId[] => !!x && x.length > best.length);
  const asOpt = (coins: CoinId[], i: number): TopicOption => ({ id: `${coins.join('-')}#${i}`, visual: { kind: 'money', coins } });
  return pick(rng, {
    key: `few:${cents}`,
    prompt: `Which shows ${cents}¢ with the fewest coins?`,
    say: `Which shows ${cents} cents with the fewest coins?`,
    hint: 'Start with the biggest coin that fits, then the next biggest. Fewer coins means using bigger coins.',
    summary: `${cents}¢ with the fewest coins: ${best.length} coins`,
    right: asOpt(best, 0),
    wrong: wrong.map((w, i) => asOpt(w, i + 1)),
  });
}

/** 1.PAR.3.2: shrinking patterns, counting back by 1s, 2s, 5s or 10s. */
function shrink(rng: Rng): TopicQuestion {
  const step = pickOne(rng, [1, 2, 5, 10]);
  const start = step === 10 ? randInt(rng, 6, 12) * 10 : step === 5 ? randInt(rng, 8, 20) * 5 : randInt(rng, 12, 40);
  const seq = [0, 1, 2, 3, 4].map((i) => start - i * step);
  const blank = randInt(rng, 2, 4);
  return numberQ({
    key: `shr:${start},${step},${blank}`,
    prompt: 'The numbers get smaller. What number is missing?',
    hint: `How much smaller is each number? It goes down by ${step === 1 ? 'one' : step} each time.`,
    summary: `${seq.join(', ')} (take away ${step} each time)`,
    visual: { kind: 'sequence', items: seq.map((n, i) => (i === blank ? '?' : String(n))) },
    answer: seq[blank],
  });
}

export const makers: Record<string, Maker> = {
  'count-across': countAcross,
  'order-3': orderThree,
  'unit-form': unitForm,
  'forms-4': forms4,
  metric,
  customary,
  'elapsed-hours': elapsedHours,
  'start-time': startTime,
  tally,
  'line-plot': linePlot,
  compose,
  'attributes-2': attributes2,
  'equal-shares-2': equalShares2,
  'lines-3': lines3,
  'same-perimeter': samePerimeter,
  'composite-area': compositeArea,
  'fraction-set': fractionSet,
  'whole-fractions': wholeFractions,
  'fewest-coins': fewestCoins,
  shrink,
};
