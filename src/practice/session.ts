import type { GradeId, LevelId, StrategyId } from '../curriculum';
import { curriculum } from '../curriculum';
import { generateSet, type MathQuestion } from '../math/generator';
import { seededRng, shuffle } from '../math/random';
import type { MathSettings } from '../profiles/model';

/** A strategy shown on screen ("mix" is resolved to one of these per question). */
export type ViewStrategy = Exclude<StrategyId, 'mix'>;

export type Status = 'open' | 'right' | 'shown';

export interface QuestionState {
  q: MathQuestion;
  strategy: ViewStrategy;
  /** Wrong answers so far */
  misses: number;
  status: Status;
}

export interface Session {
  items: QuestionState[];
  index: number;
  /** What the child has typed for the current question */
  entry: string;
  /**
   * Stacking only: one box per column, left to right ('' = empty). Kids fill it the way
   * they work on paper, ones first, and can tap any box to change it.
   */
  cells: string[];
  /** Stacking only: the box the next digit goes in */
  cursor: number;
  /** The last check was wrong (cleared when they type again) */
  lastWrong: boolean;
  stars: number;
  finished: boolean;
}

/** A hint comes after this many misses; the answer is shown after one more. */
export const HINT_AFTER = 2;
export const SHOW_AFTER = 3;

/** Strategies that fit the level and, when given, the grade (no stacking in K). */
export function strategiesFor(level: LevelId, grade?: GradeId): ViewStrategy[] {
  const fit = grade ? curriculum.math.fit[grade].strategies : undefined;
  return curriculum.math.strategies
    .filter((s) => s.id !== 'mix' && s.levels.includes(level) && (!fit || fit.includes(s.id)))
    .map((s) => s.id as ViewStrategy);
}

/**
 * Picks the strategy for each question. "Mix" spreads the questions evenly over the strategies picked
 * (mixOf), or over every strategy that fits the level when none are picked ("Mixed").
 */
export function assignStrategies(strategy: StrategyId, level: LevelId, count: number, seed: number, grade?: GradeId, mixOf: StrategyId[] = []): ViewStrategy[] {
  const fits = strategiesFor(level, grade);
  if (strategy !== 'mix') {
    const s = fits.includes(strategy) ? strategy : (fits[0] ?? 'stack');
    return Array(count).fill(s);
  }
  const chosen = fits.filter((s) => mixOf.includes(s));
  const order = shuffle(seededRng(seed ^ 0x5bd1e995), chosen.length > 0 ? chosen : fits);
  return Array.from({ length: count }, (_, i) => order[i % order.length]);
}

export function startSession(m: MathSettings, seed: number, grade?: GradeId): Session {
  const qs = generateSet({ ...m, seed });
  const strategies = assignStrategies(m.strategy, m.level, qs.length, seed, grade, m.mixOf);
  return fromQuestions(qs.map((q, i) => ({ q, strategy: strategies[i] })));
}

/** A new session from given questions, such as the ones missed last time. */
export function fromQuestions(list: { q: MathQuestion; strategy: ViewStrategy }[]): Session {
  return {
    items: list.map(({ q, strategy }) => ({ q, strategy, misses: 0, status: 'open' })),
    index: 0,
    entry: '',
    ...blankCells(list[0]?.strategy === 'stack' ? list[0].q : null),
    lastWrong: false,
    stars: 0,
    finished: false,
  };
}

export function current(s: Session): QuestionState {
  return s.items[s.index];
}

export type SessionAction =
  | { type: 'digit'; digit: string }
  | { type: 'backspace' }
  | { type: 'check' }
  | { type: 'next' }
  /** Stacking: tap a box in the answer row */
  | { type: 'select'; col: number };

/** How many columns a stacked problem has (the widest of the two numbers and the answer). */
export function stackWidth(q: MathQuestion): number {
  return Math.max(String(q.a).length, String(q.b).length, String(q.answer).length);
}

/** Empty answer boxes, with the ones box ready (or none when the question isn't stacked). */
function blankCells(q: MathQuestion | null): { cells: string[]; cursor: number } {
  if (!q) return { cells: [], cursor: 0 };
  const n = stackWidth(q);
  return { cells: Array(n).fill(''), cursor: n - 1 };
}

/** The boxes as a number: '' while any box between the first digit and the ones is empty. */
export function cellsEntry(cells: string[]): string {
  const first = cells.findIndex((c) => c !== '');
  if (first === -1) return '';
  const used = cells.slice(first);
  if (used.some((c) => c === '')) return '';
  return String(Number(used.join('')));
}

/** After a digit: the nearest empty box to the left (the next place up), else to the right. */
function nextCursor(cells: string[], from: number): number {
  for (let i = from - 1; i >= 0; i--) if (cells[i] === '') return i;
  for (let i = from + 1; i < cells.length; i++) if (cells[i] === '') return i;
  return from;
}

function withCells(s: Session, cells: string[], cursor: number): Session {
  return { ...s, cells, cursor, entry: cellsEntry(cells), lastWrong: false };
}

/** The answer written into the boxes, right-aligned. */
function answerCells(q: MathQuestion): string[] {
  return String(q.answer).padStart(stackWidth(q), ' ').split('').map((c) => c.trim());
}

function maxDigits(q: MathQuestion): number {
  return String(q.answer).length + 1;
}

export function sessionReducer(s: Session, a: SessionAction): Session {
  if (s.finished) return s;
  const cur = current(s);
  switch (a.type) {
    case 'select': {
      if (cur.strategy !== 'stack' || cur.status !== 'open' || a.col < 0 || a.col >= s.cells.length) return s;
      return { ...s, cursor: a.col };
    }
    case 'digit': {
      if (cur.status !== 'open' || !/^[0-9]$/.test(a.digit)) return s;
      if (cur.strategy === 'stack') {
        const cells = s.cells.map((c, i) => (i === s.cursor ? a.digit : c));
        return withCells(s, cells, nextCursor(cells, s.cursor));
      }
      if (s.entry.length >= maxDigits(cur.q)) return s;
      const entry = s.entry === '0' ? a.digit : s.entry + a.digit;
      return { ...s, entry, lastWrong: false };
    }
    case 'backspace':
      if (cur.status !== 'open') return s;
      if (cur.strategy === 'stack') {
        // Clear this box; if it's already empty, step back toward the ones and clear that one.
        let at = s.cursor;
        if (s.cells[at] === '' && at + 1 < s.cells.length) at++;
        return withCells(s, s.cells.map((c, i) => (i === at ? '' : c)), at);
      }
      return { ...s, entry: s.entry.slice(0, -1), lastWrong: false };
    case 'check': {
      if (cur.status !== 'open' || s.entry === '') return s;
      const right = Number(s.entry) === cur.q.answer;
      const misses = right ? cur.misses : cur.misses + 1;
      const status: Status = right ? 'right' : misses >= SHOW_AFTER ? 'shown' : 'open';
      const items = s.items.map((it, i) => (i === s.index ? { ...it, misses, status } : it));
      const stack = cur.strategy === 'stack';
      const cells = !stack ? s.cells : right ? s.cells : status === 'shown' ? answerCells(cur.q) : blankCells(cur.q).cells;
      const cursor = stack && !right && status !== 'shown' ? cells.length - 1 : s.cursor;
      return {
        ...s,
        cells,
        cursor,
        items,
        stars: right ? s.stars + 1 : s.stars,
        lastWrong: !right,
        // Keep a right answer on screen; clear a wrong one so they can try again.
        entry: right ? s.entry : status === 'shown' ? String(cur.q.answer) : '',
      };
    }
    case 'next': {
      if (cur.status === 'open') return s;
      if (s.index + 1 >= s.items.length) return { ...s, finished: true };
      const nxt = s.items[s.index + 1];
      return { ...s, index: s.index + 1, entry: '', ...blankCells(nxt.strategy === 'stack' ? nxt.q : null), lastWrong: false };
    }
  }
}

export interface SessionResult {
  total: number;
  /** Right with no misses */
  firstTry: number;
  stars: number;
  /** Any question with a miss, in the order asked */
  missed: QuestionState[];
}

export function result(s: Session): SessionResult {
  const missed = s.items.filter((it) => it.misses > 0);
  return { total: s.items.length, firstTry: s.items.length - missed.length, stars: s.stars, missed };
}

/** "Practice the ones I missed": the same questions, shuffled, with fresh tries. */
export function retryMissed(s: Session, seed: number): Session | null {
  const missed = result(s).missed;
  if (missed.length === 0) return null;
  return fromQuestions(shuffle(seededRng(seed), missed).map(({ q, strategy }) => ({ q, strategy })));
}
