// Graphs (Pre-K to 3rd): sort and count, picture graphs, bar graphs, scaled graphs.
// Georgia: K.MDR.7.2–7.3, 1.MDR.6.4, 2.MDR.5.4, 3.MDR.5.1; GELDS CD-MA6.

import { fmt, near, nums, numberQ, pick, pickOne, pickSome, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicOption, TopicQuestion, Visual } from '../types';
import { THINGS } from './count';

// ---------- Sort and count (Pre-K, K) ----------

const KINDS = THINGS.slice(0, 8);

function sortGroups(rng: Rng, groups: number, lo: number, hi: number, distinct: boolean) {
  const kinds = pickSome(rng, KINDS, groups);
  let counts: number[] = [];
  for (let tries = 0; tries < 100; tries++) {
    counts = kinds.map(() => randInt(rng, lo, hi));
    if (!distinct || new Set(counts).size === counts.length) break;
  }
  return kinds.map((k, i) => ({ ...k, n: counts[i] }));
}

type Group = ReturnType<typeof sortGroups>[number];
const groupsKey = (gs: Group[]) => gs.map((g) => `${g.emoji}${g.n}`).join(',');
const objectsV = (gs: Group[]): Visual => ({ kind: 'objects', groups: gs.map((g) => ({ emoji: g.emoji, n: g.n })) });

function howManyOfKind(rng: Rng, gs: Group[], prefix: string): TopicQuestion {
  const t = pickOne(rng, gs);
  return pick(rng, {
    key: `${prefix}count-${t.emoji}-${groupsKey(gs)}`,
    prompt: `How many ${t.many}?`,
    hint: `Find only the ${t.many}. Touch each one and count.`,
    summary: `${t.n} ${t.n === 1 ? t.one : t.many}`,
    visual: objectsV(gs),
    right: { id: String(t.n), text: String(t.n) },
    // Counting a different group is the usual slip.
    wrong: nums(...[...gs.filter((g) => g !== t).map((g) => g.n), ...near(rng, t.n, 3, 2, 1)].filter((n, i, a) => n !== t.n && a.indexOf(n) === i).slice(0, 2)),
  });
}

function mostFewest(rng: Rng, gs: Group[]): TopicQuestion {
  const most = rng() < 0.6;
  const best = gs.reduce((a, b) => ((most ? b.n > a.n : b.n < a.n) ? b : a));
  const asOpt = (g: Group): TopicOption => ({ id: g.emoji, text: g.many, visual: { kind: 'scene', emoji: g.emoji } });
  const word = gs.length === 2 ? (most ? 'more' : 'fewer') : most ? 'the most' : 'the fewest';
  return pick(rng, {
    key: `${most ? 'most' : 'fewest'}-${groupsKey(gs)}`,
    prompt: gs.length === 2 ? `Are there ${word} ${gs[0].many} or ${gs[1].many}?` : `Which group has ${word}?`,
    hint: 'Count each group. Or match them up one to one and see which has some left over.',
    summary: gs.map((g) => `${g.n} ${g.n === 1 ? g.one : g.many}`).join(', ') + `: ${word} ${best.many}`,
    visual: objectsV(gs),
    right: asOpt(best),
    wrong: gs.filter((g) => g !== best).map(asOpt),
  });
}

// ---------- Graph data ----------

interface Theme {
  title: string;
  rows: [string, string][];
  /** "How many children chose Apple?" */
  how: (label: string) => string;
  /** "How many more children chose Apple than Banana?" */
  more: (a: string, b: string) => string;
  fewer: (a: string, b: string) => string;
  /** "How many children chose Apple or Banana?" */
  total: (a: string, b: string) => string;
  most: string;
  fewest: string;
  /** "children", "days" */
  noun: string;
}

const votes = (title: string, rows: [string, string][]): Theme => ({
  title,
  rows,
  how: (l) => `How many children chose ${l}?`,
  more: (a, b) => `How many more children chose ${a} than ${b}?`,
  fewer: (a, b) => `How many fewer children chose ${a} than ${b}?`,
  total: (a, b) => `How many children chose ${a} or ${b}?`,
  most: 'Which did the most children choose?',
  fewest: 'Which did the fewest children choose?',
  noun: 'children',
});

/** Rows that are things children do: act('Bus') = "ride the bus". */
const doing = (title: string, rows: [string, string][], act: (l: string) => string, most: string, fewest: string): Theme => ({
  title,
  rows,
  how: (l) => `How many children ${act(l)}?`,
  more: (a, b) => `How many more children ${act(a)} than ${act(b)}?`,
  fewer: (a, b) => `How many fewer children ${act(a)} than ${act(b)}?`,
  total: (a, b) => `How many children ${act(a)} or ${act(b)}?`,
  most,
  fewest,
  noun: 'children',
});

const RIDE: Record<string, string> = { Bus: 'ride the bus', Car: 'come by car', Walk: 'walk', Bike: 'ride a bike' };

const THEMES: Theme[] = [
  votes('Favorite fruit', [
    ['Apple', '🍎'],
    ['Banana', '🍌'],
    ['Grapes', '🍇'],
    ['Strawberry', '🍓'],
  ]),
  doing(
    'Pets in our class',
    [
      ['Dog', '🐶'],
      ['Cat', '🐱'],
      ['Fish', '🐟'],
      ['Bunny', '🐰'],
    ],
    (l) => `have a ${l.toLowerCase()}`,
    'Which pet do the most children have?',
    'Which pet do the fewest children have?',
  ),
  doing(
    'How we get to school',
    [
      ['Bus', '🚌'],
      ['Car', '🚗'],
      ['Walk', '🚶'],
      ['Bike', '🚲'],
    ],
    (l) => RIDE[l],
    'Which way do the most children get to school?',
    'Which way do the fewest children get to school?',
  ),
  votes('Favorite sport', [
    ['Soccer', '⚽'],
    ['Basketball', '🏀'],
    ['Baseball', '⚾'],
    ['Swimming', '🏊'],
  ]),
  votes('Favorite season', [
    ['Spring', '🌷'],
    ['Summer', '🌞'],
    ['Fall', '🍂'],
    ['Winter', '⛄'],
  ]),
  {
    title: 'Weather this month',
    rows: [
      ['Sunny', '☀️'],
      ['Cloudy', '☁️'],
      ['Rainy', '🌧️'],
      ['Windy', '🌬️'],
    ],
    how: (l) => `How many days were ${l.toLowerCase()}?`,
    more: (a, b) => `How many more days were ${a.toLowerCase()} than ${b.toLowerCase()}?`,
    fewer: (a, b) => `How many fewer days were ${a.toLowerCase()} than ${b.toLowerCase()}?`,
    total: (a, b) => `How many days were ${a.toLowerCase()} or ${b.toLowerCase()}?`,
    most: 'Which kind of day happened the most?',
    fewest: 'Which kind of day happened the fewest times?',
    noun: 'days',
  },
  {
    title: 'Bugs we found',
    rows: [
      ['Ants', '🐜'],
      ['Bees', '🐝'],
      ['Ladybugs', '🐞'],
      ['Butterflies', '🦋'],
    ],
    how: (l) => `How many ${l.toLowerCase()} did we find?`,
    more: (a, b) => `How many more ${a.toLowerCase()} than ${b.toLowerCase()} did we find?`,
    fewer: (a, b) => `How many fewer ${a.toLowerCase()} than ${b.toLowerCase()} did we find?`,
    total: (a, b) => `How many ${a.toLowerCase()} and ${b.toLowerCase()} did we find in all?`,
    most: 'Which bug did we find the most?',
    fewest: 'Which bug did we find the fewest?',
    noun: 'bugs',
  },
];

interface Row {
  label: string;
  emoji: string;
  n: number;
}

/** `count` rows of a theme (kept in theme order) with values from `values`, all different. */
function graphRows(rng: Rng, t: Theme, count: number, values: () => number): Row[] {
  const rows = pickSome(rng, t.rows, count).sort((x, y) => t.rows.indexOf(x) - t.rows.indexOf(y));
  let ns: number[] = [];
  for (let tries = 0; tries < 200; tries++) {
    ns = rows.map(() => values());
    if (new Set(ns).size === ns.length) break;
  }
  return rows.map(([label, emoji], i) => ({ label, emoji, n: ns[i] }));
}

type Ask = 'how' | 'more' | 'fewer' | 'total' | 'most' | 'fewest' | 'all';

interface GraphQ {
  t: Theme;
  rows: Row[];
  visual: Visual;
  ask: Ask;
  /** How to read the graph, for the hint */
  read: string;
  prefix: string;
}

/** Turns graph data and a kind of question into a question. Keys: `${prefix}${ask}|title|data|a|b`. */
function graphQuestion(rng: Rng, g: GraphQ): TopicQuestion {
  const { t, rows, ask } = g;
  const data = rows.map((r) => `${r.label}${r.n}`).join(',');
  const [a, b] = pickSome(rng, rows, 2).sort((x, y) => y.n - x.n); // a is the bigger
  const key = (x = '', y = '') => `${g.prefix}${ask}|${t.title}|${data}|${x}|${y}`;
  if (ask === 'most' || ask === 'fewest') {
    const best = rows.reduce((p, q) => ((ask === 'most' ? q.n > p.n : q.n < p.n) ? q : p));
    const asOpt = (r: Row): TopicOption => ({ id: r.label, text: r.label });
    return pick(rng, {
      key: key(),
      prompt: ask === 'most' ? t.most : t.fewest,
      hint: ask === 'most' ? 'Find the longest row or the tallest bar.' : 'Find the shortest row or the shortest bar.',
      summary: `${best.label} has the ${ask === 'most' ? 'most' : 'fewest'}: ${fmt(best.n)}`,
      visual: g.visual,
      right: asOpt(best),
      wrong: rows.filter((r) => r !== best).map(asOpt),
    });
  }
  if (ask === 'how') {
    return numberQ({
      key: key(a.label),
      prompt: t.how(a.label),
      hint: g.read,
      summary: `${a.label}: ${fmt(a.n)}`,
      visual: g.visual,
      answer: a.n,
    });
  }
  if (ask === 'all') {
    const sum = rows.reduce((s, r) => s + r.n, 0);
    return numberQ({
      key: key(),
      prompt: `How many ${t.noun} in all?`,
      hint: `${g.read} Then add all the rows together.`,
      summary: `${rows.map((r) => fmt(r.n)).join(' + ')} = ${fmt(sum)}`,
      visual: g.visual,
      answer: sum,
    });
  }
  if (ask === 'total') {
    return numberQ({
      key: key(a.label, b.label),
      prompt: t.total(a.label, b.label),
      hint: `${g.read} Find ${a.label} and ${b.label}, then add.`,
      summary: `${a.label} ${fmt(a.n)} + ${b.label} ${fmt(b.n)} = ${fmt(a.n + b.n)}`,
      visual: g.visual,
      answer: a.n + b.n,
    });
  }
  const more = ask === 'more';
  return numberQ({
    key: key(a.label, b.label),
    prompt: more ? t.more(a.label, b.label) : t.fewer(b.label, a.label),
    hint: `${g.read} Find both, then subtract the smaller from the bigger.`,
    summary: `${a.label} ${fmt(a.n)} − ${b.label} ${fmt(b.n)} = ${fmt(a.n - b.n)} ${more ? 'more' : 'fewer'}`,
    visual: g.visual,
    answer: a.n - b.n,
  });
}

function picGraph(rng: Rng, rowsCount: number, maxPics: number, each: number, asks: Ask[], prefix: string): TopicQuestion {
  const t = pickOne(rng, THEMES);
  const rows = graphRows(rng, t, rowsCount, () => randInt(rng, 1, maxPics) * each);
  const visual: Visual = { kind: 'picgraph', title: t.title, rows: rows.map((r) => ({ ...r })), ...(each > 1 ? { each } : {}) };
  const read = each > 1 ? `Each picture stands for ${each}. Count by ${each}s along the row.` : 'Count the pictures in the row.';
  return graphQuestion(rng, { t, rows, visual, ask: pickOne(rng, asks), read, prefix });
}

function barGraph(rng: Rng, step: number, valueStep: number, asks: Ask[], prefix: string): TopicQuestion {
  const t = pickOne(rng, THEMES);
  const max = step * 10;
  const rows = graphRows(rng, t, 4, () => randInt(rng, 1, max / valueStep) * valueStep);
  const visual: Visual = { kind: 'bargraph', title: t.title, bars: rows.map((r) => ({ label: r.label, n: r.n })), step, max };
  const read =
    valueStep < step
      ? `Go from the top of the bar straight across to the numbers. The lines go up by ${step}s; halfway between two lines is ${step / 2} more.`
      : `Go from the top of the bar straight across to the numbers. The lines go up by ${step}s.`;
  return graphQuestion(rng, { t, rows, visual, ask: pickOne(rng, asks), read, prefix });
}

export const makers: Record<string, Maker> = {
  'sort-count': (rng) => howManyOfKind(rng, sortGroups(rng, randInt(rng, 2, 3), 1, 5, false), ''),

  'sort-count-k': (rng) => {
    if (rng() < 0.5) return howManyOfKind(rng, sortGroups(rng, randInt(rng, 2, 3), 1, 10, false), 'k');
    return mostFewest(rng, sortGroups(rng, randInt(rng, 2, 3), 1, 10, true));
  },

  'picture-graph': (rng) => picGraph(rng, 3, 8, 1, ['how', 'how', 'more', 'most', 'fewest', 'all'], ''),

  'picture-graph-2': (rng) => picGraph(rng, 4, 10, 1, ['how', 'more', 'fewer', 'total', 'total', 'most'], 'p2'),

  'bar-graph': (rng) => {
    const step = rng() < 0.5 ? 1 : 2;
    return barGraph(rng, step, step, ['how', 'how', 'more', 'fewer', 'total', 'most', 'fewest'], `b${step}`);
  },

  scaled: (rng) => {
    const asks: Ask[] = ['how', 'more', 'fewer', 'total', 'total'];
    if (rng() < 0.5) return picGraph(rng, 4, 8, pickOne(rng, [2, 5, 10]), asks, 'sp');
    const step = rng() < 0.5 ? 5 : 10;
    // A step-10 graph sometimes has bars ending halfway (35, 65), read between the lines.
    return barGraph(rng, step, step === 10 && rng() < 0.4 ? 5 : step, asks, `sb${step}`);
  },
};
