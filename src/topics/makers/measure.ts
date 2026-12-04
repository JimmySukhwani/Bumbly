// Measuring (Pre-K to 3rd): longer, taller, heavier; measuring with cubes and clips;
// inch rulers to the whole, half and quarter inch; choosing units for length, liquid
// volume and weight. Georgia: K.MDR.7.1, 1.MDR.6.1, 2.MDR.5.2–5.3, 3.MDR.5.4–5.5; GELDS CD-MA4.

import { numberQ, opt, pick, pickOne, pickSome, randInt, shuffle, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicOption, TopicPick, TopicQuestion, Visual } from '../types';
import { inOrder } from './round';

export const COLORS = [
  { name: 'red', hex: '#E5484D' },
  { name: 'blue', hex: '#2457D6' },
  { name: 'green', hex: '#2E9E5B' },
  { name: 'orange', hex: '#FF9F43' },
  { name: 'purple', hex: '#8E5BD6' },
] as const;

const LENGTH_UNITS = ['inches', 'feet', 'yards'];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** pick() with the choices in a set order (Yes before No, small to big), wherever the right one is. */
function pickOrdered(rng: Rng, o: Parameters<typeof pick>[1], order: readonly string[] | ((id: string) => number)): TopicPick {
  return inOrder(pick(rng, o), typeof order === 'function' ? order : (id) => order.indexOf(id));
}

// ---------- Longer, taller, heavier (Pre-K, K) ----------

/** n different whole lengths from lo to hi, at least `gap` apart. */
function spreadLengths(rng: Rng, n: number, lo: number, hi: number, gap: number): number[] {
  for (let tries = 0; tries < 100; tries++) {
    const xs = Array.from({ length: n }, () => randInt(rng, lo, hi));
    const s = [...xs].sort((a, b) => a - b);
    if (s.every((x, i) => i === 0 || x - s[i - 1] >= gap)) return xs;
  }
  return Array.from({ length: n }, (_, i) => lo + i * gap);
}

const LONG_THINGS = ['ribbon', 'pencil', 'rope', 'snake', 'train'];
const TALL_THINGS = ['tower', 'plant', 'building'];

function compareLengths(rng: Rng, count: 2 | 3, tall: boolean, prefix: string): TopicQuestion {
  const thing = pickOne(rng, tall ? TALL_THINGS : LONG_THINGS);
  const colors = pickSome(rng, COLORS, count);
  const lens = count === 2 ? spreadLengths(rng, 2, 3, 10, 3) : spreadLengths(rng, 3, 2, 10, 2);
  const big = rng() < 0.5;
  const word = count === 2 ? (tall ? (big ? 'taller' : 'shorter') : big ? 'longer' : 'shorter') : tall ? (big ? 'tallest' : 'shortest') : big ? 'longest' : 'shortest';
  const best = lens.indexOf(big ? Math.max(...lens) : Math.min(...lens));
  const label = (i: number) => `${cap(colors[i].name)} ${thing}`;
  const visual: Visual = {
    kind: 'lengths',
    items: colors.map((c, i) => ({ label: cap(c.name), length: lens[i], color: c.hex })),
    vertical: tall || undefined,
  };
  return pick(rng, {
    key: `${prefix}${word}-${thing}-${colors.map((c, i) => c.name + lens[i]).join('-')}`,
    prompt: `Which ${thing} is ${count === 3 ? 'the ' : ''}${word}?`,
    hint: tall ? 'They all stand on the same line. Look at the tops: which one reaches highest or lowest?' : 'They all start at the same line. Look at where each one ends.',
    summary: `The ${label(best).toLowerCase()} is ${count === 3 ? 'the ' : ''}${word}`,
    visual,
    right: opt(label(best)),
    wrong: colors.map((_, i) => i).filter((i) => i !== best).map((i) => opt(label(i))),
  });
}

/** Lightest to heaviest, far enough apart to be obvious. */
const WEIGHTS = [
  { emoji: '🪶', name: 'feather' },
  { emoji: '🍓', name: 'strawberry' },
  { emoji: '🍎', name: 'apple' },
  { emoji: '📚', name: 'stack of books' },
  { emoji: '🐈', name: 'cat' },
  { emoji: '🚲', name: 'bike' },
  { emoji: '🐄', name: 'cow' },
  { emoji: '🚚', name: 'truck' },
  { emoji: '🐘', name: 'elephant' },
];

function compareWeight(rng: Rng, count: 2 | 3, prefix: string): TopicQuestion {
  let idx: number[] = [];
  for (let tries = 0; tries < 50; tries++) {
    idx = pickSome(
      rng,
      WEIGHTS.map((_, i) => i),
      count,
    );
    const s = [...idx].sort((a, b) => a - b);
    if (s.every((x, i) => i === 0 || x - s[i - 1] >= 2)) break;
  }
  const s = [...idx].sort((a, b) => a - b);
  const heavy = rng() < 0.5;
  const best = heavy ? s[s.length - 1] : s[0];
  const word = count === 2 ? (heavy ? 'heavier' : 'lighter') : heavy ? 'the heaviest' : 'the lightest';
  const asOpt = (i: number): TopicOption => ({ id: WEIGHTS[i].name, text: cap(WEIGHTS[i].name), visual: { kind: 'scene', emoji: WEIGHTS[i].emoji } });
  return pick(rng, {
    key: `${prefix}${word}-${s.join(',')}`,
    prompt: `Which is ${word}?`,
    hint: heavy ? 'Imagine picking each one up. Which would be hardest to lift?' : 'Imagine picking each one up. Which would be easiest to lift?',
    summary: `The ${WEIGHTS[best].name} is ${word}`,
    right: asOpt(best),
    wrong: idx.filter((i) => i !== best).map(asOpt),
  });
}

// ---------- Cubes and paper clips (1st) ----------

const MEASURED = ['pencil', 'crayon', 'ribbon', 'straw', 'marker', 'paintbrush', 'spoon', 'leaf'];
const UNIT_WORD = { cube: 'cubes', clip: 'paper clips' } as const;

function units(rng: Rng): TopicQuestion {
  const unit = rng() < 0.6 ? 'cube' : 'clip';
  const word = UNIT_WORD[unit];
  if (rng() < 0.75) {
    const label = pickOne(rng, MEASURED);
    const length = randInt(rng, 2, 10);
    return numberQ({
      key: `${label}-${unit}-${length}`,
      prompt: `How many ${word} long is the ${label}?`,
      hint: `Touch each ${unit === 'cube' ? 'cube' : 'paper clip'} under the ${label} and count, from one end to the other.`,
      summary: `The ${label} is ${length} ${word} long`,
      visual: { kind: 'units', length, unit, label: cap(label) },
      answer: length,
      after: `${word} long`,
    });
  }
  // Compare two measured things, or order three (1.MDR.6.1).
  const [a, b] = pickSome(rng, MEASURED, 2);
  const [la, lb] = spreadLengths(rng, 2, 2, 12, 2);
  const longer = rng() < 0.5;
  const ans = (la > lb) === longer ? a : b;
  return pick(rng, {
    key: `cmp-${unit}-${a}${la}-${b}${lb}-${longer}`,
    prompt: `The ${a} is ${la} ${word} long. The ${b} is ${lb} ${word} long. Which is ${longer ? 'longer' : 'shorter'}?`,
    hint: longer ? `More ${word} means longer. Which number is bigger?` : `Fewer ${word} means shorter. Which number is smaller?`,
    summary: `${la} ${word} and ${lb} ${word}: the ${ans} is ${longer ? 'longer' : 'shorter'}`,
    right: opt(`the ${ans}`),
    wrong: [opt(`the ${ans === a ? b : a}`)],
  });
}

// ---------- Inches (2nd) ----------

/** Each thing gets its own color so the same question always looks the same. */
const RULER_THINGS = [
  { label: 'crayon', color: '#E5484D' },
  { label: 'pencil', color: '#F2B600' },
  { label: 'ribbon', color: '#8E5BD6' },
  { label: 'straw', color: '#2E9E5B' },
  { label: 'marker', color: '#2457D6' },
  { label: 'comb', color: '#FF9F43' },
  { label: 'worm', color: '#D97AA6' },
  { label: 'key', color: '#7A8699' },
];

function inches(rng: Rng): TopicQuestion {
  const t = pickOne(rng, RULER_THINGS);
  const length = randInt(rng, 2, 11);
  const ruler = length <= 5 ? 6 : 12;
  return numberQ({
    key: `${t.label}-${length}`,
    prompt: `How long is the ${t.label}?`,
    hint: `The ${t.label} starts at 0. Look straight down from its end and read the number on the ruler.`,
    summary: `The ${t.label} is ${length} inches long`,
    visual: { kind: 'ruler', bars: [{ length, label: cap(t.label), color: t.color, start: 0 }], denom: 1, inches: ruler },
    answer: length,
    after: 'inches',
  });
}

const inchWord = (n: number) => `${n} ${n === 1 ? 'inch' : 'inches'}`;

function howMuchLonger(rng: Rng): TopicQuestion {
  const [ta, tb] = pickSome(rng, RULER_THINGS, 2);
  const a = randInt(rng, 3, 12);
  const b = randInt(rng, 1, a - 1);
  const shorter = rng() < 0.35;
  const d = a - b;
  const bars = shuffle(rng, [
    { length: a, label: cap(ta.label), color: ta.color, start: 0 },
    { length: b, label: cap(tb.label), color: tb.color, start: 0 },
  ]);
  // Bar order is part of the picture, not the math: keep it out of the key by sorting.
  bars.sort((x, y) => x.label.localeCompare(y.label));
  return numberQ({
    key: `${ta.label}${a}-${tb.label}${b}-${shorter}`,
    prompt: shorter ? `How much shorter is the ${tb.label} than the ${ta.label}?` : `How much longer is the ${ta.label} than the ${tb.label}?`,
    hint: `Read both lengths on the ruler, then subtract: ${a} − ${b}. Or count the inches from the end of the ${tb.label} to the end of the ${ta.label}.`,
    hintSay: `Read both lengths on the ruler, then subtract the shorter from the longer.`,
    summary: `${a} − ${b} = ${d}: the ${shorter ? `${tb.label} is ${inchWord(d)} shorter` : `${ta.label} is ${inchWord(d)} longer`}`,
    visual: { kind: 'ruler', bars, denom: 1, inches: 12 },
    answer: d,
    after: 'inches',
  });
}

const UNIT_ITEMS: { emoji: string; thing: string; unit: 'inches' | 'feet' | 'yards'; about: number }[] = [
  { emoji: '✏️', thing: 'a pencil', unit: 'inches', about: 7 },
  { emoji: '🖍️', thing: 'a crayon', unit: 'inches', about: 4 },
  { emoji: '📎', thing: 'a paper clip', unit: 'inches', about: 1 },
  { emoji: '📱', thing: 'a phone', unit: 'inches', about: 6 },
  { emoji: '🥄', thing: 'a spoon', unit: 'inches', about: 6 },
  { emoji: '🍌', thing: 'a banana', unit: 'inches', about: 8 },
  { emoji: '🚪', thing: 'a door (how tall)', unit: 'feet', about: 7 },
  { emoji: '🛏️', thing: 'a bed', unit: 'feet', about: 6 },
  { emoji: '🚗', thing: 'a car', unit: 'feet', about: 15 },
  { emoji: '🛋️', thing: 'a couch', unit: 'feet', about: 7 },
  { emoji: '🏈', thing: 'a football field', unit: 'yards', about: 100 },
  { emoji: '🏊', thing: 'a swimming pool', unit: 'yards', about: 25 },
  { emoji: '🏃', thing: 'a running track', unit: 'yards', about: 400 },
];
const UNIT_HINT = 'Inches are small (a paper clip is about 1 inch). A foot is about as long as a ruler. A yard is about as long as a big step or a baseball bat.';

function unitChoice(rng: Rng): TopicQuestion {
  const it = pickOne(rng, UNIT_ITEMS);
  const name = it.thing.replace(' (how tall)', '');
  const what = it.thing.includes('how tall') ? `how tall ${name} is` : `the length of ${name}`;
  if (rng() < 0.55) {
    return pickOrdered(rng, {
      key: `unit-${it.thing}`,
      prompt: `Which unit would you use to measure ${what}?`,
      hint: UNIT_HINT,
      summary: `Measure ${name} in ${it.unit}`,
      visual: { kind: 'scene', emoji: it.emoji },
      right: opt(it.unit),
      wrong: (['inches', 'feet', 'yards'] as const).filter((u) => u !== it.unit).map((u) => opt(u)),
    }, LENGTH_UNITS);
  }
  return pickOrdered(rng, {
    key: `about-${it.thing}`,
    prompt: `About how ${it.thing.includes('how tall') ? 'tall' : 'long'} is ${name}?`,
    hint: UNIT_HINT,
    summary: `${cap(name)} is about ${it.about} ${it.unit} ${it.thing.includes('how tall') ? 'tall' : 'long'}`,
    visual: { kind: 'scene', emoji: it.emoji },
    right: opt(`${it.about} ${it.unit}`),
    wrong: (['inches', 'feet', 'yards'] as const).filter((u) => u !== it.unit).map((u) => opt(`${it.about} ${u}`)),
  }, (id) => LENGTH_UNITS.findIndex((u) => id.endsWith(u)));
}

// ---------- Half and quarter inch (3rd) ----------

/** Quarters of an inch as words on a button: 10 -> "2 1/2 inches". */
export function quartersText(q: number): string {
  const whole = Math.floor(q / 4);
  const r = q % 4;
  const frac = r === 0 ? '' : r === 2 ? '1/2' : `${r}/4`;
  const num = whole && frac ? `${whole} ${frac}` : whole ? String(whole) : frac;
  return `${num} ${q <= 4 ? 'inch' : 'inches'}`;
}

/** Voice: 10 -> "2 and a half inches". */
function quartersSay(q: number): string {
  const whole = Math.floor(q / 4);
  const r = q % 4;
  const frac = ['', 'one quarter', 'a half', 'three quarters'][r];
  const num = whole && frac ? `${whole} and ${frac}` : whole ? String(whole) : frac;
  return `${num} ${q <= 4 ? 'inch' : 'inches'}`;
}

function halfQuarterInch(rng: Rng): TopicQuestion {
  const t = pickOne(rng, RULER_THINGS);
  const denom = rng() < 0.45 ? 2 : 4;
  const stepQ = 4 / denom; // one ruler mark, in quarters
  const offZero = rng() < 0.3;
  const startQ = offZero ? 4 * randInt(rng, 1, 2) : 0;
  const maxQ = 24 - startQ; // the ruler is 6 inches
  // Lengths that land between whole inches most of the time.
  let q = stepQ * randInt(rng, 4 / stepQ + 1, maxQ / stepQ);
  if (q % 4 === 0 && rng() < 0.7) q = q + stepQ <= maxQ ? q + stepQ : q - stepQ;
  const cands = [q + stepQ, q - stepQ, q + 4, q - 4];
  if (offZero) cands.unshift(startQ + q); // reading the end mark, not counting from the start
  if (q % 4 !== 0) cands.push(Math.floor(q / 4) * 4, Math.ceil(q / 4) * 4); // whole inches only
  if (denom === 4 && q % 2 === 1) cands.push(Math.floor(q / 4) * 4 + (4 - (q % 4))); // 1/4 and 3/4 mixed up
  const wrong = cands.filter((x, i, a) => x >= 2 && x !== q && a.indexOf(x) === i).slice(0, 3);
  const asOpt = (x: number): TopicOption => ({ id: quartersText(x), text: quartersText(x), say: quartersSay(x) });
  const to = denom === 2 ? 'half inch' : 'quarter inch';
  return pick(rng, {
    key: `${t.label}-${denom}-${startQ}-${q}`,
    prompt: offZero ? `The ${t.label} does not start at 0. How long is it, to the nearest ${to}?` : `How long is the ${t.label}, to the nearest ${to}?`,
    hint: offZero
      ? `Count the whole inches from where the ${t.label} starts, then the small marks left over. Each small mark is one ${denom === 2 ? 'half' : 'quarter'} inch.`
      : `Find the last whole inch the ${t.label} passes, then count the small marks after it. Each small mark is one ${denom === 2 ? 'half' : 'quarter'} inch.`,
    summary: `The ${t.label} is ${quartersText(q)} long`,
    visual: { kind: 'ruler', bars: [{ length: q / 4, label: cap(t.label), color: t.color, start: startQ / 4 }], denom, inches: 6 },
    right: asOpt(q),
    wrong: wrong.map(asOpt),
  });
}

// ---------- Liquid volume and mass (3rd) ----------

const ESTIMATES: { emoji: string; ask: string; right: string; wrong: string[]; kind: 'liquid' | 'mass' }[] = [
  { emoji: '☕', ask: 'About how much cocoa fits in a mug?', right: '1 cup', wrong: ['1 gallon', '10 gallons'], kind: 'liquid' },
  { emoji: '🛁', ask: 'About how much water fills a bathtub?', right: '40 gallons', wrong: ['40 cups', '4 cups'], kind: 'liquid' },
  { emoji: '🪣', ask: 'About how much water fits in a bucket?', right: '2 gallons', wrong: ['2 cups', '200 gallons'], kind: 'liquid' },
  { emoji: '🍋', ask: 'About how much lemonade fits in a pitcher?', right: '2 quarts', wrong: ['20 gallons', '200 quarts'], kind: 'liquid' },
  { emoji: '🥣', ask: 'About how much soup fits in a bowl?', right: '2 cups', wrong: ['2 gallons', '20 gallons'], kind: 'liquid' },
  { emoji: '🥛', ask: 'About how much milk is in a big jug from the store?', right: '1 gallon', wrong: ['1 cup', '100 gallons'], kind: 'liquid' },
  { emoji: '🐠', ask: 'About how much water fills a fish tank?', right: '10 gallons', wrong: ['10 cups', '1,000 gallons'], kind: 'liquid' },
  { emoji: '🚲', ask: 'About how much does a bike weigh?', right: '30 pounds', wrong: ['30 ounces', '300 pounds'], kind: 'mass' },
  { emoji: '🍎', ask: 'About how much does an apple weigh?', right: '6 ounces', wrong: ['6 pounds', '60 pounds'], kind: 'mass' },
  { emoji: '🐈', ask: 'About how much does a cat weigh?', right: '10 pounds', wrong: ['10 ounces', '100 pounds'], kind: 'mass' },
  { emoji: '🍞', ask: 'About how much does a slice of bread weigh?', right: '1 ounce', wrong: ['1 pound', '100 pounds'], kind: 'mass' },
  { emoji: '🍉', ask: 'About how much does a watermelon weigh?', right: '15 pounds', wrong: ['15 ounces', '150 pounds'], kind: 'mass' },
  { emoji: '🎒', ask: 'About how much does a full backpack weigh?', right: '8 pounds', wrong: ['8 ounces', '80 pounds'], kind: 'mass' },
  { emoji: '🚗', ask: 'About how much does a car weigh?', right: '3,000 pounds', wrong: ['3,000 ounces', '30 pounds'], kind: 'mass' },
  { emoji: '✏️', ask: 'About how much does a pencil weigh?', right: '1 ounce', wrong: ['1 pound', '10 pounds'], kind: 'mass' },
];

const UNIT_PICKS: { emoji: string; what: string; unit: string; kind: 'liquid' | 'mass' }[] = [
  { emoji: '☕', what: 'how much milk is in a cup of cocoa', unit: 'cups', kind: 'liquid' },
  { emoji: '🏊', what: 'how much water fills a swimming pool', unit: 'gallons', kind: 'liquid' },
  { emoji: '🛁', what: 'how much water fills a bathtub', unit: 'gallons', kind: 'liquid' },
  { emoji: '🥤', what: 'how much juice is in a glass', unit: 'cups', kind: 'liquid' },
  { emoji: '🍓', what: 'how heavy a strawberry is', unit: 'ounces', kind: 'mass' },
  { emoji: '🐕', what: 'how heavy a dog is', unit: 'pounds', kind: 'mass' },
  { emoji: '🔑', what: 'how heavy a key is', unit: 'ounces', kind: 'mass' },
  { emoji: '🛋️', what: 'how heavy a couch is', unit: 'pounds', kind: 'mass' },
];

const VOLUME_HINT = 'A cup fits in your two hands cupped together. A quart is 4 cups. A gallon is 4 quarts, or 16 cups.';
const MASS_HINT = 'An ounce is very light, like a few grapes. A pound is 16 ounces, about a box of crackers.';

function volumeMass(rng: Rng): TopicQuestion {
  if (rng() < 0.65) {
    const e = pickOne(rng, ESTIMATES);
    return pick(rng, {
      key: `est-${e.ask}`,
      prompt: e.ask,
      hint: e.kind === 'liquid' ? VOLUME_HINT : MASS_HINT,
      summary: `${e.ask.replace('About how much', 'How much')} About ${e.right}.`,
      visual: { kind: 'scene', emoji: e.emoji },
      right: opt(e.right),
      wrong: e.wrong.map((w) => opt(w)),
    });
  }
  const u = pickOne(rng, UNIT_PICKS);
  const choices = u.kind === 'liquid' ? ['cups', 'gallons'] : ['ounces', 'pounds'];
  return pickOrdered(rng, {
    key: `unit-${u.what}`,
    prompt: `Which unit would you use to measure ${u.what}?`,
    hint: u.kind === 'liquid' ? VOLUME_HINT : MASS_HINT,
    summary: `Measure ${u.what} in ${u.unit}`,
    visual: { kind: 'scene', emoji: u.emoji },
    right: opt(u.unit),
    wrong: choices.filter((c) => c !== u.unit).map((c) => opt(c)),
  }, choices);
}

export const makers: Record<string, Maker> = {
  'longer-taller': (rng) => {
    const r = rng();
    if (r < 0.4) return compareLengths(rng, 2, false, '');
    if (r < 0.7) return compareLengths(rng, 2, true, '');
    return compareWeight(rng, 2, '');
  },
  'compare-size': (rng) => {
    const r = rng();
    const count = rng() < 0.7 ? 3 : 2;
    if (r < 0.4) return compareLengths(rng, count, false, 'k');
    if (r < 0.7) return compareLengths(rng, count, true, 'k');
    return compareWeight(rng, count, 'k');
  },
  units,
  inches,
  'how-much-longer': howMuchLonger,
  'unit-choice': unitChoice,
  'half-quarter-inch': halfQuarterInch,
  'volume-mass': volumeMass,
};
