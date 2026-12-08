// Smart & Safe (PLAN.md section 7d): the kinds of exercises, and helpers that build them.
// There is no real AI here. "Bolt" is a pretend robot: every word it says is written in these files.
// All tap, no typing. Every exercise can be read aloud.

import { shuffle, type Rng } from '../math/random';

/** A small picture card: something Bolt was shown, with its label. */
export interface Card {
  pic: string;
  name: string;
  /** "healthy", "yes", "cat": the label Bolt was given */
  tag?: string;
}

interface Base {
  /** What the screen says at the top */
  prompt: string;
  /** Read aloud */
  say: string;
  /** Short text for Progress when missed */
  text: string;
  /** A row of big pictures */
  scene?: string;
  /** What the child sent to Bolt, in a bubble before Bolt's */
  me?: string;
  /** Bolt says this, in a speech bubble */
  bolt?: string;
  /** "What Bolt was shown" */
  cards?: Card[];
}

/** A new idea: a few sentences, and sometimes a button that shows what Bolt does. */
export interface Teach extends Base {
  kind: 'teach';
  title: string;
  /** Tap the button, see the line */
  reveal?: { button: string; bolt: string };
}

/** Pick one of the choices. */
export interface Pick extends Base {
  kind: 'pick';
  choices: string[];
  right: number;
  /** One sentence shown after the answer: why the right one is right */
  why?: string;
}

/** Put each thing in its bin. */
export interface Sort extends Base {
  kind: 'sort';
  bins: string[];
  items: { text: string; bin: number }[];
}

/** Tap every line that fits ("Tap the answers Bolt got wrong"). */
export interface Spot extends Base {
  kind: 'spot';
  lines: { text: string; flag: boolean }[];
  why?: string;
}

/** Put the steps in order. */
export interface Order extends Base {
  kind: 'order';
  tiles: string[];
  answer: string[];
}

/** Match each thing on the left to its partner on the right. */
export interface Match extends Base {
  kind: 'match';
  pairs: [string, string][];
}

/** Chat with Bolt: pick one of the ready-made messages, send it, and see what Bolt answers. */
export interface Chat extends Base {
  kind: 'chat';
  options: { text: string; reply: string }[];
  right: number;
  why?: string;
}

/** Fix the message: tap the private parts out before it goes to Bolt. */
export interface Fix extends Base {
  kind: 'fix';
  parts: { text: string; private: boolean }[];
  why?: string;
}

export type Exercise = Teach | Pick | Sort | Spot | Order | Match | Chat | Fix;
export type Maker = (rng: Rng) => Exercise;

// ---------- small helpers ----------

export const pickOne = <T,>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)];
export const pickSome = <T,>(rng: Rng, items: readonly T[], n: number): T[] => shuffle(rng, [...items]).slice(0, n);

interface Extra {
  scene?: string;
  me?: string;
  bolt?: string;
  cards?: Card[];
  why?: string;
  say?: string;
}

const spoken = (prompt: string, extra: Extra) => extra.say ?? [extra.me && `You ask Bolt: ${extra.me}`, extra.bolt && `Bolt says: ${extra.bolt}`, prompt].filter(Boolean).join(' ');

// ---------- exercise builders ----------

export function teach(title: string, say: string, extra: { scene?: string; me?: string; bolt?: string; cards?: Card[]; reveal?: Teach['reveal'] } = {}): Teach {
  return { kind: 'teach', title, prompt: title, say, text: title, ...extra };
}

/** One right answer and one to three wrong ones, mixed. */
export function pick(rng: Rng, prompt: string, right: string, wrong: string[], extra: Extra = {}): Pick {
  const others = shuffle(rng, [...new Set(wrong.filter((w) => w !== right))]).slice(0, 3);
  if (others.length < 1) throw new Error(`No wrong answers for: ${prompt}`);
  const choices = shuffle(rng, [right, ...others]);
  return {
    kind: 'pick',
    prompt,
    say: spoken(prompt, extra),
    text: `${prompt} → ${right}`,
    choices,
    right: choices.indexOf(right),
    why: extra.why,
    scene: extra.scene,
    me: extra.me,
    bolt: extra.bolt,
    cards: extra.cards,
  };
}

/** A question from a list: [question, right answer, wrong answers, why]. */
export type Q = [prompt: string, right: string, wrong: string[], why?: string, extra?: Extra];

/** One question from the list, picked by chance. */
export const ask =
  (qs: Q[]): Maker =>
  (rng) => {
    const [prompt, right, wrong, why, extra] = pickOne(rng, qs);
    return pick(rng, prompt, right, wrong, { ...extra, why });
  };

/** Things to sort into bins: pools[i] holds the things for bins[i]. Every bin gets at least one thing. */
export function sort(rng: Rng, prompt: string, bins: string[], pools: string[][], count = 4, extra: Extra = {}): Sort {
  if (bins.length !== pools.length || bins.length < 2) throw new Error(`Bins and pools do not match: ${prompt}`);
  const first = pools.map((p, bin) => ({ text: pickOne(rng, p), bin }));
  const rest = shuffle(
    rng,
    pools.flatMap((p, bin) => p.map((text) => ({ text, bin }))).filter((x) => !first.some((f) => f.text === x.text)),
  );
  const items = shuffle(rng, [...first, ...rest.slice(0, Math.max(0, count - first.length))]);
  if (new Set(items.map((i) => i.text)).size !== items.length) throw new Error(`A thing is in two bins: ${prompt}`);
  return {
    kind: 'sort',
    prompt,
    say: `${prompt} ${items.map((i) => i.text).join('. ')}.`,
    text: `${prompt} ${items.map((i) => i.text).join(', ')}`,
    bins,
    items,
    scene: extra.scene,
  };
}

export const sorter =
  (prompt: string, bins: string[], pools: string[][], count = 4): Maker =>
  (rng) =>
    sort(rng, prompt, bins, pools, count);

/** Lines to tap: some fit (flagged), some do not. At least one of each. */
export function spot(rng: Rng, prompt: string, flagged: string[], fine: string[], count = 4, extra: Extra = {}): Spot {
  const most = Math.min(flagged.length, count - 1);
  const n = 1 + Math.floor(rng() * most);
  const lines = shuffle(rng, [
    ...pickSome(rng, flagged, n).map((text) => ({ text, flag: true })),
    ...pickSome(rng, fine, count - n).map((text) => ({ text, flag: false })),
  ]);
  if (new Set(lines.map((l) => l.text)).size !== lines.length || !lines.some((l) => !l.flag)) throw new Error(`Bad lines for: ${prompt}`);
  return {
    kind: 'spot',
    prompt,
    say: `${prompt} ${lines.map((l) => l.text).join('. ')}.`,
    text: `${prompt} ${lines
      .filter((l) => l.flag)
      .map((l) => l.text)
      .join(', ')}`,
    lines,
    why: extra.why,
    bolt: extra.bolt,
    scene: extra.scene,
  };
}

export const spotter =
  (prompt: string, flagged: string[], fine: string[], why?: string, count = 4): Maker =>
  (rng) =>
    spot(rng, prompt, flagged, fine, count, { why });

/** Steps to put in order. The tiles never start in the right order. */
export function order(rng: Rng, prompt: string, steps: string[]): Order {
  if (new Set(steps).size !== steps.length || steps.length < 3) throw new Error(`Steps must be 3 or more and all different: ${prompt}`);
  let tiles = shuffle(rng, steps);
  for (let i = 0; i < 20 && tiles.every((t, k) => t === steps[k]); i++) tiles = shuffle(rng, steps);
  if (tiles.every((t, k) => t === steps[k])) tiles = [...steps.slice(1), steps[0]];
  return { kind: 'order', prompt, say: prompt, text: `${prompt} → ${steps[0]} …`, tiles, answer: steps };
}

export function match(prompt: string, pairs: [string, string][]): Match {
  if (new Set(pairs.map((p) => p[0])).size !== pairs.length || new Set(pairs.map((p) => p[1])).size !== pairs.length) throw new Error(`Pairs must all be different: ${prompt}`);
  return { kind: 'match', prompt, say: `${prompt} Tap one on the left, then its partner on the right.`, text: pairs.map((p) => `${p[0]} = ${p[1]}`).join(', '), pairs };
}

/** Three pairs from a longer list. */
export const matcher =
  (prompt: string, pairs: [string, string][]): Maker =>
  (rng) =>
    match(prompt, pickSome(rng, pairs, 3));

/** Chat with Bolt: one clear message and two fuzzy ones, each with the answer Bolt gives to it. */
export function chat(rng: Rng, goal: string, clear: [message: string, reply: string], fuzzy: [message: string, reply: string][], why?: string): Chat {
  const options = shuffle(rng, [clear, ...fuzzy]).map(([text, reply]) => ({ text, reply }));
  if (new Set(options.map((o) => o.text)).size !== options.length || options.length < 2) throw new Error(`Messages must all be different: ${goal}`);
  const prompt = `${goal} Which message gets the best answer from Bolt?`;
  return { kind: 'chat', prompt, say: `${prompt} ${options.map((o) => o.text).join(' Or: ')}`, text: `${goal} → ${clear[0]}`, options, right: options.findIndex((o) => o.text === clear[0]), why };
}

/** Fix the message: the parts in order, some of them private. */
export function fix(prompt: string, parts: { text: string; private: boolean }[], why?: string): Fix {
  if (!parts.some((p) => p.private) || !parts.some((p) => !p.private) || new Set(parts.map((p) => p.text)).size !== parts.length) throw new Error(`Bad message: ${prompt}`);
  const message = parts.map((p) => p.text).join(' ');
  return { kind: 'fix', prompt, say: `${prompt} The message says: ${message}`, text: `Take the private parts out: ${message}`, parts, why };
}
