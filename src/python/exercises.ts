// The kinds of Python exercises, and helpers that build them.
// Every right answer is worked out by running the code (src/python/interp/run.ts),
// never typed by hand, so an answer can never be wrong.

import { randInt, shuffle, type Rng } from '../math/random';
import { runPython, type BeeWorld, type Dir, DX, DY } from './interp/run';

interface Base {
  /** What the screen says at the top ("What does this print?") */
  prompt: string;
  /** Read aloud */
  say: string;
  /** Short text for Progress when missed ("print("hi") → hi") */
  text: string;
  /** A bee puzzle: the grid and the flower */
  world?: BeeWorld;
}

/** A new idea: code and a line about it. Tap Run to see what it does. */
export interface Teach extends Base {
  kind: 'teach';
  title: string;
  code: string;
}

/** Pick one of the choices (outputs, or pieces of code). */
export interface Pick extends Base {
  kind: 'pick';
  /** Code shown above the choices (empty when the choices are code) */
  code: string;
  choices: string[];
  /** Choices are code (shown in code style) */
  choicesAreCode: boolean;
  right: number;
}

/** Put tiles in order to make code that works. */
export interface Build extends Base {
  kind: 'build';
  tiles: string[];
  /** Tiles join with a space (one line) or a new line (lines of code) */
  join: ' ' | '\n';
  /** One right answer, as tiles in order (shown after a miss) */
  answer: string[];
  /** What the code must print; or, with a world, the bee must reach the flower */
  goal: string | null;
}

/** Fill the ___ with the one tile that works. */
export interface Fill extends Base {
  kind: 'fill';
  code: string;
  choices: string[];
  right: number;
  goal: string | null;
}

/** Match each piece of code to what it prints. */
export interface Match extends Base {
  kind: 'match';
  pairs: [string, string][];
}

export type Exercise = Teach | Pick | Build | Fill | Match;
export type Maker = (rng: Rng) => Exercise;

export const GAP = '___';

// ---------- running ----------

/** Output of code that must work (for building lessons). */
export function outOf(code: string, world?: BeeWorld): string {
  const r = runPython(code, world);
  if (r.error) throw new Error(`Lesson code has a mistake: ${r.error.message}\n${code}`);
  return r.output.join('\n');
}

/** Does this code reach the goal? */
export function works(code: string, goal: string | null, world?: BeeWorld): boolean {
  const r = runPython(code, world);
  if (r.error) return false;
  if (world && goal === null) return r.onFlower;
  return r.output.join('\n') === goal;
}

export const buildCode = (ex: Build, order: string[]) => order.join(ex.join);
export const buildWorks = (ex: Build, order: string[]) => order.length > 0 && works(buildCode(ex, order), ex.goal, ex.world);
export const fillCode = (code: string, choice: string) => code.replace(GAP, choice);

// ---------- small helpers ----------

export const pickOne = <T,>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)];
export const pickSome = <T,>(rng: Rng, items: readonly T[], n: number): T[] => shuffle(rng, [...items]).slice(0, n);

/** Splits one line of code into word tiles: print ( "hi" ) */
export function tilesOf(code: string): string[] {
  return code.match(/"[^"]*"|'[^']*'|[A-Za-z_][A-Za-z0-9_]*|\d+|\/\/|[+\-*=!<>]=|\S/g) ?? [];
}

/** Retries a maker until it is valid (a few times), so every exercise has exactly one right answer. */
export function retry<T>(_rng: Rng, make: () => T | null): T {
  for (let i = 0; i < 60; i++) {
    const x = make();
    if (x) return x;
  }
  throw new Error('Could not make a valid exercise');
}

// ---------- exercise builders ----------

export function teach(title: string, say: string, code: string, world?: BeeWorld): Teach {
  outOf(code, world); // must run
  return { kind: 'teach', title, prompt: title, say, code, text: title, world };
}

/** "What does this print?" Right = the real output; wrong = other candidates that differ. */
export function whatPrints(rng: Rng, code: string, wrong: string[], prompt = 'What does this print?', say = 'What will Python print?'): Pick {
  const right = outOf(code);
  const others = [...new Set(wrong.filter((w) => w !== right))].slice(0, 3);
  if (others.length < 2) throw new Error(`Not enough wrong answers for ${code}`);
  const choices = shuffle(rng, [right, ...others]);
  return { kind: 'pick', prompt, say, code, choices, choicesAreCode: false, right: choices.indexOf(right), text: `${firstLine(code)} → ${right}` };
}

/** "Which code prints …?" Exactly one choice prints the goal. */
export function whichCode(rng: Rng, goal: string, right: string, wrong: string[], say?: string, world?: BeeWorld): Pick | null {
  const ok = (c: string) => works(c, world ? null : goal, world);
  if (!ok(right)) throw new Error(`Right code does not work: ${right}`);
  const others = [...new Set(wrong)].filter((w) => w !== right && !ok(w)).slice(0, 3);
  if (others.length < 2) return null;
  const choices = shuffle(rng, [right, ...others]);
  const prompt = world ? 'Which code gets the bee to the flower?' : `Which code prints ${goal.includes('\n') ? 'this' : goal}?`;
  return {
    kind: 'pick',
    prompt,
    say: say ?? (world ? 'Which code gets the bee to the flower?' : `Which code prints ${goal}?`),
    code: world ? '' : '',
    choices,
    choicesAreCode: true,
    right: choices.indexOf(right),
    text: world ? 'Bee to the flower' : `Which code prints ${goal}`,
    world,
  };
}

/** Put the tiles in order. Extra tiles that do not belong make it a little harder. */
export function build(rng: Rng, answerCode: string, extra: string[], opts: { say?: string; prompt?: string; lines?: boolean; world?: BeeWorld } = {}): Build {
  const lines = opts.lines ?? false;
  const answer = lines ? answerCode.split('\n') : tilesOf(answerCode);
  const goal = opts.world ? null : outOf(answerCode);
  const ex: Build = {
    kind: 'build',
    prompt: opts.prompt ?? (opts.world ? 'Get the bee to the flower' : 'Make Python print this'),
    say: opts.say ?? (opts.world ? 'Put the steps in order to get the bee to the flower.' : `Make Python print ${goal}`),
    tiles: shuffle(rng, [...answer, ...extra]),
    join: lines ? '\n' : ' ',
    answer,
    goal,
    world: opts.world,
    text: opts.world ? 'Bee to the flower' : `${answerCode.split('\n')[0]}${answerCode.includes('\n') ? ' …' : ''} → ${goal}`,
  };
  if (!buildWorks(ex, answer)) throw new Error(`Build answer does not work: ${answerCode}`);
  return ex;
}

/** Fill the gap: exactly one choice makes the code reach the goal. */
export function fill(rng: Rng, code: string, right: string, wrong: string[], opts: { say?: string; prompt?: string; world?: BeeWorld; goal?: string } = {}): Fill | null {
  const full = fillCode(code, right);
  const goal = opts.world ? null : (opts.goal ?? outOf(full));
  const ok = (c: string) => works(fillCode(code, c), goal, opts.world);
  if (!ok(right)) throw new Error(`Fill answer does not work: ${full}`);
  const others = [...new Set(wrong)].filter((w) => w !== right && !ok(w)).slice(0, 3);
  if (others.length < 2) return null;
  const choices = shuffle(rng, [right, ...others]);
  return {
    kind: 'fill',
    prompt: opts.prompt ?? (opts.world ? 'Fill the gap to reach the flower' : 'Fill the gap'),
    say: opts.say ?? (opts.world ? 'Which step fills the gap?' : `Fill the gap so Python prints ${goal}`),
    code,
    choices,
    right: choices.indexOf(right),
    goal,
    world: opts.world,
    text: opts.world ? 'Bee to the flower (fill the gap)' : `${firstLine(full)}${full.includes('\n') ? ' …' : ''}`,
  };
}

/** Match pairs. Outputs must all differ. */
export function match(codes: string[], say = 'Tap the code, then what it prints.'): Match | null {
  const pairs = codes.map((c) => [c, outOf(c)] as [string, string]);
  if (new Set(pairs.map((p) => p[1])).size !== pairs.length) return null;
  if (new Set(codes).size !== codes.length) return null;
  return { kind: 'match', prompt: 'Match the code to what it prints', say, pairs, text: 'Match pairs' };
}

const firstLine = (code: string) => code.split('\n')[0];

// ---------- bee puzzles ----------

export const BEE_STEP = { forward: 'bee.forward()', left: 'bee.left()', right: 'bee.right()' } as const;
const SIZE = 5;

/**
 * A random bee puzzle: the bee flies `legs` straight lines with a turn between each.
 * Returns the world and one set of steps that solves it (one line per step).
 */
export function beePuzzle(rng: Rng, legs: number, maxLeg = 3, rocks = 0): { world: BeeWorld; steps: string[] } {
  return retry(rng, () => {
    const start = { x: randInt(rng, 0, SIZE - 1), y: randInt(rng, 0, SIZE - 1), dir: 0 as Dir };
    let { x, y } = start;
    let dir: Dir = 0;
    const steps: string[] = [];
    const path = new Set([`${x},${y}`]);
    for (let leg = 0; leg < legs; leg++) {
      if (leg > 0) {
        const turn = rng() < 0.5 ? 'left' : 'right';
        steps.push(BEE_STEP[turn]);
        dir = ((dir + (turn === 'right' ? 1 : 3)) % 4) as Dir;
      }
      const n = randInt(rng, 1, maxLeg);
      for (let i = 0; i < n; i++) {
        x += DX[dir];
        y += DY[dir];
        if (x < 0 || y < 0 || x >= SIZE || y >= SIZE || path.has(`${x},${y}`)) return null;
        path.add(`${x},${y}`);
        steps.push(BEE_STEP.forward);
      }
    }
    const free: { x: number; y: number }[] = [];
    for (let i = 0; i < SIZE; i++) for (let j = 0; j < SIZE; j++) if (!path.has(`${i},${j}`)) free.push({ x: i, y: j });
    const world: BeeWorld = { size: SIZE, start, flower: { x, y }, rocks: pickSome(rng, free, rocks) };
    return { world, steps };
  });
}

/** Steps written with a loop where a line repeats: for i in range(3):\n    bee.forward() */
export function loopSteps(steps: string[]): string {
  const out: string[] = [];
  for (let i = 0; i < steps.length; ) {
    let n = 1;
    while (steps[i + n] === steps[i]) n++;
    if (n >= 2) out.push(`for i in range(${n}):`, `    ${steps[i]}`);
    else out.push(steps[i]);
    i += n;
  }
  return out.join('\n');
}
