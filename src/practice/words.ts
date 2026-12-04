import type { MathQuestion } from '../math/generator';

/** A word problem as pieces, so the numbers can be shown in bold. */
export type WordPiece = string | { num: number };

const NAMES = ['Maya', 'Leo', 'Ava', 'Sam', 'Zoe', 'Omar', 'Lily', 'Ben', 'Mia', 'Jack', 'Nora', 'Eli', 'Ruby', 'Max', 'Isla', 'Kai'];
const SMALL = ['stickers', 'apples', 'crayons', 'shells', 'blocks', 'cookies', 'balloons', 'marbles'];
const BIG = ['books', 'beads', 'cards', 'seeds', 'pennies', 'stamps'];

/** A small stable hash, so a question always gets the same story. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

type Template = (n: { a: number; b: number; name: string; friend: string; things: string }) => WordPiece[];

const ADD: Template[] = [
  ({ a, b, name, friend, things }) => [`${name} has `, { num: a }, ` ${things}. ${friend} gives ${name} `, { num: b }, ` more. How many ${things} does ${name} have now?`],
  ({ a, b, things }) => [`There are `, { num: a }, ` ${things} in a box and `, { num: b }, ` ${things} in a bag. How many ${things} are there in all?`],
  ({ a, b, name, things }) => [`${name} found `, { num: a }, ` ${things} on Monday and `, { num: b }, ` ${things} on Tuesday. How many ${things} did ${name} find altogether?`],
];

const SUB: Template[] = [
  ({ a, b, name, friend, things }) => [`${name} has `, { num: a }, ` ${things}. ${name} gives `, { num: b }, ` ${things} to ${friend}. How many ${things} does ${name} have left?`],
  ({ a, b, things }) => [`There are `, { num: a }, ` ${things} on the table. `, { num: b }, ` of them are put away. How many ${things} are still on the table?`],
  ({ a, b, name, things }) => [`${name} needs `, { num: a }, ` ${things}. ${name} already has `, { num: b }, `. How many more ${things} does ${name} need?`],
];

// Bigger numbers read better as a class, a school or a game.
const ADD_BIG: Template[] = [
  ({ a, b, things }) => [`The school library has `, { num: a }, ` ${things}. It gets `, { num: b }, ` new ${things}. How many ${things} does the library have now?`],
  ({ a, b, name }) => [`${name} scored `, { num: a }, ` points in the first game and `, { num: b }, ` points in the second game. How many points is that in all?`],
];
const SUB_BIG: Template[] = [
  ({ a, b, things }) => [`A store had `, { num: a }, ` ${things}. It sold `, { num: b }, ` ${things}. How many ${things} are left?`],
  ({ a, b, name }) => [`${name}’s class wants to read `, { num: a }, ` pages. They have read `, { num: b }, ` pages so far. How many pages are left to read?`],
];

export function wordProblem(q: MathQuestion): WordPiece[] {
  const h = hash(q.key);
  const name = NAMES[h % NAMES.length];
  let friend = NAMES[(h >>> 4) % NAMES.length];
  if (friend === name) friend = NAMES[(NAMES.indexOf(name) + 1) % NAMES.length];
  const big = q.a >= 100;
  const things = big ? BIG[(h >>> 8) % BIG.length] : SMALL[(h >>> 8) % SMALL.length];
  const list = q.op === '+' ? (big ? ADD_BIG : ADD) : big ? SUB_BIG : SUB;
  const pieces = list[(h >>> 12) % list.length]({ a: q.a, b: q.b, name, friend, things });
  return singularAfterOne(pieces, things);
}

const SINGULAR: Record<string, string> = { pennies: 'penny' };

/** "1 stickers" -> "1 sticker", "1 of them are" -> "1 of them is" */
function singularAfterOne(pieces: WordPiece[], things: string): WordPiece[] {
  const one = SINGULAR[things] ?? things.replace(/s$/, '');
  return pieces.map((p, i) => {
    const prev = pieces[i - 1];
    if (typeof p !== 'string' || typeof prev !== 'object' || prev.num !== 1) return p;
    return p.replace(new RegExp(`^ ${things}\\b`), ` ${one}`).replace(/^ of them are /, ' of them is ');
  });
}

export function wordText(pieces: WordPiece[]): string {
  return pieces.map((p) => (typeof p === 'string' ? p : p.num.toLocaleString('en-US'))).join('');
}
