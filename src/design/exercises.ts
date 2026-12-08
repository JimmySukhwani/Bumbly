// How Apps Work: the parts of an app, the diagrams, and the kinds of exercises.
// No code here: a child learns each part as a character with a job and an everyday match,
// and watches a message bee carry a request from part to part.

import { shuffle, type Rng } from '../math/random';

// ---------- the parts ----------

export interface Part {
  emoji: string;
  name: string;
  /** What it does, in a few words */
  job: string;
  /** The everyday match */
  like: string;
}

export const PARTS = {
  device: { emoji: '📱', name: 'Device', job: 'Shows the app and sends what you tap', like: 'You, ordering at a restaurant' },
  server: { emoji: '🖥️', name: 'Server', job: 'Answers requests', like: 'The kitchen that makes what you ask for' },
  internet: { emoji: '🌐', name: 'Internet', job: 'Carries messages between computers', like: 'Roads between towns' },
  dns: { emoji: '📖', name: 'DNS', job: 'Turns a name into a number address', like: 'A phone book: a name gives you a number' },
  database: { emoji: '🗄️', name: 'Database', job: 'Remembers small facts', like: 'A filing cabinet' },
  storage: { emoji: '📦', name: 'File storage', job: 'Keeps big files: photos and videos', like: 'A warehouse for big boxes' },
  balancer: { emoji: '🚦', name: 'Load balancer', job: 'Shares requests between servers', like: 'A greeter who sends each family to a free table' },
  cache: { emoji: '⚡', name: 'Cache', job: 'Keeps popular answers close by', like: 'Snacks kept on your desk' },
  cdn: { emoji: '🌍', name: 'CDN', job: 'Keeps copies of big files near you', like: 'A library in every town with the same book' },
  queue: { emoji: '🎟️', name: 'Queue', job: 'Holds slow jobs in a line until a worker is free', like: 'Order tickets on a rail in a kitchen' },
  worker: { emoji: '👷', name: 'Worker', job: 'Takes the next job from the queue and does it', like: 'A cook who takes the next ticket' },
  login: { emoji: '🔑', name: 'Login', job: 'Checks who you are', like: 'A key that opens only your locker' },
  lock: { emoji: '🔒', name: 'Lock', job: 'Scrambles messages so nobody on the way can read them', like: 'A sealed envelope' },
  backup: { emoji: '💾', name: 'Backup', job: 'A spare of everything, kept far away', like: "A spare of your homework at Grandma's house" },
} as const satisfies Record<string, Part>;

export type PartId = keyof typeof PARTS;
export const PART_IDS = Object.keys(PARTS) as PartId[];

/** "🗄️ Database": how a part looks as a choice. */
export const partChoice = (id: PartId) => `${PARTS[id].emoji} ${PARTS[id].name}`;

// ---------- diagrams ----------

export interface DiagramNode {
  id: string;
  /** A part, or '?' for an empty slot the child must fill */
  part: PartId | '?';
  /** Left and top, 0 to 100 */
  x: number;
  y: number;
  /** Under the picture; the part's name when left out */
  label?: string;
}

/** One flight of the message bee. */
export interface Hop {
  from: string;
  to: string;
  /** What is happening, shown and read aloud */
  note: string;
}

export interface Diagram {
  nodes: DiagramNode[];
  /** Lines between parts, as node ids */
  links: [string, string][];
  /** The bee's trip, hop by hop (each hop starts where the last one ended) */
  hops: Hop[];
}

export type NodeSpec = [id: string, part: PartId | '?', x: number, y: number, label?: string];

/** Builds a diagram: nodes, links written "a-b", and the bee's hops. */
export function diagram(nodes: NodeSpec[], links: string[], hops: [from: string, to: string, note: string][] = []): Diagram {
  return {
    nodes: nodes.map(([id, part, x, y, label]) => ({ id, part, x, y, label })),
    links: links.map((l) => l.split('-') as [string, string]),
    hops: hops.map(([from, to, note]) => ({ from, to, note })),
  };
}

/** The same diagram with one part hidden behind a "?". */
export function hide(d: Diagram, nodeId: string): Diagram {
  return { ...d, hops: [], nodes: d.nodes.map((n) => (n.id === nodeId ? { ...n, part: '?', label: '?' } : n)) };
}

// ---------- exercises ----------

interface Base {
  /** What the screen says at the top */
  prompt: string;
  /** Read aloud */
  say: string;
  /** Short text for Progress when missed */
  text: string;
  diagram?: Diagram;
  /** A small two-column table: a phone book, a score list */
  table?: Table;
}

export interface Table {
  head: [string, string];
  rows: [string, string][];
}

/** A new idea: a few sentences and a diagram. Tap Send to watch the bee. */
export interface Teach extends Base {
  kind: 'teach';
  title: string;
}

/** Pick one of the choices. */
export interface Pick extends Base {
  kind: 'pick';
  choices: string[];
  right: number;
  /** One sentence shown after the answer: why the right one is right */
  why?: string;
}

/** Put the steps in order. */
export interface Order extends Base {
  kind: 'order';
  /** The steps, mixed up */
  tiles: string[];
  /** The steps in the right order */
  answer: string[];
}

/** Match each thing on the left to its partner on the right. */
export interface Match extends Base {
  kind: 'match';
  pairs: [string, string][];
}

/** One empty spot in a Design it picture. */
export interface Slot {
  /** The node it fills */
  id: string;
  part: PartId;
  /** What goes wrong without the part, in one sentence */
  broken: string;
}

/** Design it: a made-up app, what it needs, a picture with empty spots and a tray of parts. */
export interface Design extends Base {
  kind: 'design';
  app: string;
  needs: string[];
  /** The finished picture, with the bee's test flight */
  diagram: Diagram;
  slots: Slot[];
  /** The parts to choose from: the right ones and a few that do not belong */
  tray: PartId[];
}

export type Exercise = Teach | Pick | Order | Match | Design;
export type Maker = (rng: Rng) => Exercise;

// ---------- small helpers ----------

export const pickOne = <T,>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)];
export const pickSome = <T,>(rng: Rng, items: readonly T[], n: number): T[] => shuffle(rng, [...items]).slice(0, n);

// ---------- exercise builders ----------

interface Extra {
  diagram?: Diagram;
  table?: Table;
  why?: string;
  say?: string;
}

export function teach(title: string, say: string, extra: { diagram?: Diagram; table?: Table } = {}): Teach {
  return { kind: 'teach', title, prompt: title, say, text: title, ...extra };
}

/** One right answer and up to three wrong ones, mixed. */
export function pick(rng: Rng, prompt: string, right: string, wrong: string[], extra: Extra = {}): Pick {
  const others = shuffle(rng, [...new Set(wrong.filter((w) => w !== right))]).slice(0, 3);
  if (others.length < 2) throw new Error(`Not enough wrong answers for: ${prompt}`);
  const choices = shuffle(rng, [right, ...others]);
  return { kind: 'pick', prompt, say: extra.say ?? prompt, text: `${prompt} → ${right}`, choices, right: choices.indexOf(right), why: extra.why, diagram: extra.diagram, table: extra.table };
}

/** A question whose answer is a part: the choices are parts. */
export function pickPart(rng: Rng, prompt: string, right: PartId, wrong: PartId[], extra: Extra = {}): Pick {
  return pick(rng, prompt, partChoice(right), wrong.map(partChoice), extra);
}

/** Steps to put in order. The tiles never start in the right order. */
export function order(rng: Rng, prompt: string, steps: string[], extra: Extra = {}): Order {
  if (new Set(steps).size !== steps.length || steps.length < 3) throw new Error(`Steps must be 3 or more and all different: ${prompt}`);
  let tiles = shuffle(rng, steps);
  for (let i = 0; i < 20 && tiles.every((t, k) => t === steps[k]); i++) tiles = shuffle(rng, steps);
  if (tiles.every((t, k) => t === steps[k])) tiles = [...steps.slice(1), steps[0]];
  return { kind: 'order', prompt, say: extra.say ?? prompt, text: `${prompt} → ${steps[0]} …`, tiles, answer: steps, diagram: extra.diagram };
}

export function match(prompt: string, pairs: [string, string][]): Match {
  if (new Set(pairs.map((p) => p[0])).size !== pairs.length || new Set(pairs.map((p) => p[1])).size !== pairs.length) throw new Error(`Pairs must all be different: ${prompt}`);
  return { kind: 'match', prompt, say: `${prompt} Tap one on the left, then its partner on the right.`, text: pairs.map((p) => `${p[0]} = ${p[1]}`).join(', '), pairs };
}

/** Match parts to their jobs, or to their everyday matches. */
export function matchParts(rng: Rng, ids: PartId[], by: 'job' | 'like'): Match {
  const three = pickSome(rng, ids, 3);
  return match(by === 'job' ? 'Match each part to its job' : 'Match each part to what it is like', three.map((id) => [partChoice(id), PARTS[id][by]]));
}

// ---------- Design it ----------

export interface DesignSpec {
  app: string;
  needs: string[];
  nodes: NodeSpec[];
  links: string[];
  hops: [from: string, to: string, note: string][];
  /** The empty spots: node id, and what goes wrong without that part */
  slots: Record<string, string>;
  /** Parts on the tray that do not belong */
  decoys: PartId[];
}

export function design(rng: Rng, spec: DesignSpec): Design {
  const d = diagram(spec.nodes, spec.links, spec.hops);
  const slots = Object.entries(spec.slots).map(([id, broken]): Slot => {
    const n = d.nodes.find((x) => x.id === id);
    if (!n || n.part === '?') throw new Error(`No part for the empty spot ${id} in ${spec.app}`);
    return { id, part: n.part, broken };
  });
  const parts = slots.map((s) => s.part);
  if (new Set(parts).size !== parts.length) throw new Error(`Each empty spot needs a different part: ${spec.app}`);
  const tray = shuffle(rng, [...parts, ...spec.decoys.filter((p) => !parts.includes(p))]);
  return {
    kind: 'design',
    app: spec.app,
    needs: spec.needs,
    prompt: `Design it: ${spec.app}`,
    say: `Design it: ${spec.app}. ${spec.needs.join(' ')} Tap an empty spot, then tap the part that belongs there. Then tap Test.`,
    text: `Design it: ${spec.app} → ${parts.map(partChoice).join(', ')}`,
    diagram: { ...d, nodes: d.nodes.map((n) => (slots.some((s) => s.id === n.id) ? { ...n, label: undefined } : n)) },
    slots,
    tray,
  };
}

export interface Tested {
  ok: boolean;
  /** The empty spots holding the wrong part, or nothing */
  wrong: string[];
  /** What goes wrong, in one sentence (when not ok) */
  broken?: string;
  /** The picture as the child built it; when it works, with the bee's flight */
  built: Diagram;
}

/**
 * Tests a design. Two empty spots joined to the same parts (a database and file storage,
 * both behind the server) may be filled either way round.
 */
export function testDesign(ex: Design, fills: Record<string, PartId | undefined>): Tested {
  const joined = (id: string) => ex.diagram.links.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : [])).sort().join(',');
  const fits = (id: string) => ex.slots.filter((s) => joined(s.id) === joined(id)).map((s) => s.part);
  const wrong = ex.slots.filter((s) => !fills[s.id] || !fits(s.id).includes(fills[s.id]!)).map((s) => s.id);
  /** The spot where a part sits and can do its job */
  const placed = (part: PartId) => ex.slots.find((s) => fills[s.id] === part && fits(s.id).includes(part))?.id;
  const missing = ex.slots.find((s) => !placed(s.part));
  const ok = wrong.length === 0 && !missing;
  const where = (id: string) => {
    const slot = ex.slots.find((s) => s.id === id);
    return slot ? (placed(slot.part) ?? id) : id;
  };
  const onPicture = missing && Object.values(fills).includes(missing.part);
  return {
    ok,
    wrong,
    broken: missing ? (onPicture ? `${partChoice(missing.part)} is in the wrong spot, so it cannot do its job.` : missing.broken) : undefined,
    built: {
      nodes: ex.diagram.nodes.map((n) => (ex.slots.some((s) => s.id === n.id) ? { ...n, part: fills[n.id] ?? '?' } : n)),
      links: ex.diagram.links,
      hops: ok ? ex.diagram.hops.map((h) => ({ ...h, from: where(h.from), to: where(h.to) })) : [],
    },
  };
}
