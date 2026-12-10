// The kinds of Web pages exercises, and helpers that build them.
// Every right answer is worked out by reading the code (src/html/reader.ts),
// never typed by hand: two codes are the same answer when they make the same page.

import { shuffle, type Rng } from '../math/random';
import { look, readHtml, type Page } from './reader';

interface Base {
  /** What the screen says at the top */
  prompt: string;
  /** Read aloud */
  say: string;
  /** Short text for Progress when missed */
  text: string;
}

/** A new idea: code and a line about it. Tap Run to see the page. */
export interface Teach extends Base {
  kind: 'teach';
  title: string;
  code: string;
  /** This code has a mistake on purpose: Run shows what the page reader says */
  mistake?: string;
}

/** How a choice is shown: as a little page, as code, or as words. */
export type Show = 'page' | 'code' | 'words';

/** Pick one of the choices. */
export interface Pick extends Base {
  kind: 'pick';
  /** Code shown above the choices */
  code?: string;
  /** A page shown above the choices ("Which code makes this page?") */
  target?: Page;
  /** Page choices are code that the preview draws */
  choices: string[];
  show: Show;
  right: number;
  /** One sentence shown after the answer */
  why?: string;
}

/** Put tiles in order to make a page that looks like the target. */
export interface Build extends Base {
  kind: 'build';
  tiles: string[];
  /** Tiles join with nothing (one line), a space (inside a tag) or a new line (lines of code) */
  join: '' | ' ' | '\n';
  /** One right answer, as tiles in order (shown after a miss) */
  answer: string[];
  target: Page;
}

/** Fill the ___ with the one tile that makes the target page. */
export interface Fill extends Base {
  kind: 'fill';
  code: string;
  choices: string[];
  right: number;
  target: Page;
}

/** Match each piece of code to the page it makes. */
export interface Match extends Base {
  kind: 'match';
  /** Code, and code again (drawn as a page) */
  pairs: [string, string][];
}

export type Exercise = Teach | Pick | Build | Fill | Match;
export type Maker = (rng: Rng) => Exercise;

export const GAP = '___';

// ---------- reading ----------

/** The page made by code that must work (for building lessons). */
export function pageOf(code: string): Page {
  const r = readHtml(code);
  if (r.error) throw new Error(`Lesson code has a mistake: ${r.error.message}\n${code}`);
  return r.page;
}

/** The mistake in some code, or null when it works. */
export const mistakeOf = (code: string): string | null => readHtml(code).error?.message ?? null;

/** Does this code make the target page? */
export function makes(code: string, target: Page): boolean {
  const r = readHtml(code);
  return !r.error && look(r.page) === look(target);
}

export const buildCode = (ex: Build, order: string[]) => order.join(ex.join);
export const buildWorks = (ex: Build, order: string[]) => order.length > 0 && makes(buildCode(ex, order), ex.target);
export const fillCode = (code: string, choice: string) => code.replace(GAP, choice);

// ---------- small helpers ----------

export const pickOne = <T,>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)];
export const pickSome = <T,>(rng: Rng, items: readonly T[], n: number): T[] => shuffle(rng, [...items]).slice(0, n);

/** Retries a maker until it is valid, so every exercise has exactly one right answer. */
export function retry<T>(make: () => T | null): T {
  for (let i = 0; i < 60; i++) {
    const x = make();
    if (x) return x;
  }
  throw new Error('Could not make a valid exercise');
}

/** Splits one line of code into tiles: tags, and the words between them. */
export function tilesOf(code: string): string[] {
  return (code.match(/<[^>]*>|[^<]+/g) ?? []).filter((t) => t.trim() !== '');
}

// ---------- exercise builders ----------

export function teach(title: string, say: string, code: string): Teach {
  pageOf(code); // must work
  return { kind: 'teach', title, prompt: title, say, code, text: title };
}

/** A new idea about a mistake: the code is wrong on purpose. */
export function teachMistake(title: string, say: string, code: string): Teach {
  const mistake = mistakeOf(code);
  if (!mistake) throw new Error(`This code should have a mistake: ${code}`);
  return { kind: 'teach', title, prompt: title, say, code, text: title, mistake };
}

/** "What will the page show?" The choices are little pages; the right one is what the code makes. */
export function whatShows(rng: Rng, code: string, wrong: string[], opts: { prompt?: string; say?: string } = {}): Pick | null {
  const right = look(pageOf(code));
  const seen = new Set([right]);
  const others: string[] = [];
  for (const w of shuffle(rng, wrong)) {
    const r = readHtml(w);
    if (r.error) throw new Error(`Wrong choice has a mistake: ${w}`);
    const l = look(r.page);
    if (!seen.has(l)) {
      seen.add(l);
      others.push(w);
    }
  }
  if (others.length < 2) return null;
  const choices = shuffle(rng, [code, ...others.slice(0, 3)]);
  const prompt = opts.prompt ?? 'What will the page show?';
  return { kind: 'pick', prompt, say: opts.say ?? prompt, code, choices, show: 'page', right: choices.indexOf(code), text: `${firstLine(code)} → page` };
}

/** "Which code makes this page?" Exactly one choice makes it (the others make a different page, or have a mistake). */
export function whichCode(rng: Rng, right: string, wrong: string[], opts: { prompt?: string; say?: string } = {}): Pick | null {
  const target = pageOf(right);
  const others = shuffle(rng, [...new Set(wrong)]).filter((w) => w !== right && !makes(w, target)).slice(0, 3);
  if (others.length < 2) return null;
  const choices = shuffle(rng, [right, ...others]);
  const prompt = opts.prompt ?? 'Which code makes this page?';
  return { kind: 'pick', prompt, say: opts.say ?? prompt, target, choices, show: 'code', right: choices.indexOf(right), text: `Which code makes: ${firstLine(right)}` };
}

/** "Which code has a mistake?" Exactly one choice has one. */
export function whichMistake(rng: Rng, bad: string, good: string[], why?: string): Pick | null {
  const mistake = mistakeOf(bad);
  if (!mistake) throw new Error(`This code has no mistake: ${bad}`);
  const others = shuffle(rng, [...new Set(good)]).filter((g) => g !== bad && !mistakeOf(g)).slice(0, 3);
  if (others.length < 2) return null;
  const choices = shuffle(rng, [bad, ...others]);
  const prompt = 'Which code has a mistake?';
  return { kind: 'pick', prompt, say: prompt, choices, show: 'code', right: choices.indexOf(bad), why: why ?? `Bumbly's page reader says: ${mistake}`, text: `Mistake: ${firstLine(bad)}` };
}

/** "What is the mistake?" The right words are the page reader's own; the wrong ones are other mistakes. */
export function whatMistake(rng: Rng, bad: string, otherBad: string[]): Pick | null {
  const right = mistakeOf(bad);
  if (!right) throw new Error(`This code has no mistake: ${bad}`);
  const others = shuffle(rng, [...new Set(otherBad.map((b) => mistakeOf(b)))]).filter((m): m is string => m !== null && m !== right).slice(0, 3);
  if (others.length < 2) return null;
  const choices = shuffle(rng, [right, ...others]);
  const prompt = 'What is the mistake?';
  return { kind: 'pick', prompt, say: prompt, code: bad, choices, show: 'words', right: choices.indexOf(right), text: `${firstLine(bad)} → ${right}` };
}

/** A question about the page, with words or numbers as choices. */
export function ask(rng: Rng, prompt: string, code: string, right: string, wrong: string[], opts: { why?: string; say?: string; showPage?: boolean } = {}): Pick | null {
  pageOf(code);
  const others = shuffle(rng, [...new Set(wrong)]).filter((w) => w !== right).slice(0, 3);
  if (others.length < 2) return null;
  const choices = shuffle(rng, [right, ...others]);
  return {
    kind: 'pick',
    prompt,
    say: opts.say ?? prompt,
    code,
    target: opts.showPage ? pageOf(code) : undefined,
    choices,
    show: 'words',
    right: choices.indexOf(right),
    why: opts.why,
    text: `${prompt} → ${right}`,
  };
}

/** Put the tiles in order to make the target page. Extra tiles that do not belong make it a little harder. */
export function build(rng: Rng, answerCode: string, extra: string[], opts: { say?: string; prompt?: string; lines?: boolean; join?: Build['join']; tiles?: string[] } = {}): Build {
  const join = opts.join ?? (opts.lines ? '\n' : '');
  const answer = opts.tiles ?? join === '\n' ? answerCode.split('\n') : join === ' ' ? answerCode.split(' ') : tilesOf(answerCode);
  const target = pageOf(answerCode);
  const prompt = opts.prompt ?? 'Make this page';
  const ex: Build = {
    kind: 'build',
    prompt,
    say: opts.say ?? 'Put the tiles in order to make this page.',
    tiles: shuffle(rng, [...answer, ...extra]),
    join,
    answer,
    target,
    text: `Build: ${firstLine(answerCode)}${answerCode.includes('\n') ? ' …' : ''}`,
  };
  if (!buildWorks(ex, answer)) throw new Error(`Build answer does not work: ${answerCode}`);
  if (ex.tiles.every((t, k) => t === answer[k]) && ex.tiles.length === answer.length) ex.tiles = [...ex.tiles.slice(1), ex.tiles[0]];
  return ex;
}

/** Fill the gap: exactly one choice makes the target page. */
export function fill(rng: Rng, code: string, right: string, wrong: string[], opts: { say?: string; prompt?: string } = {}): Fill | null {
  const full = fillCode(code, right);
  const target = pageOf(full);
  const others = shuffle(rng, [...new Set(wrong)]).filter((w) => w !== right && !makes(fillCode(code, w), target)).slice(0, 3);
  if (others.length < 2) return null;
  const choices = shuffle(rng, [right, ...others]);
  return {
    kind: 'fill',
    prompt: opts.prompt ?? 'Fill the gap to make this page',
    say: opts.say ?? 'Which tile fills the gap to make this page?',
    code,
    choices,
    right: choices.indexOf(right),
    target,
    text: `Fill: ${firstLine(full)}${full.includes('\n') ? ' …' : ''}`,
  };
}

/** Match code to the page it makes. Pages must all look different. */
export function match(codes: string[], say = 'Tap the code, then the page it makes.'): Match | null {
  if (new Set(codes).size !== codes.length) return null;
  const looks = codes.map((c) => look(pageOf(c)));
  if (new Set(looks).size !== looks.length) return null;
  return { kind: 'match', prompt: 'Match the code to its page', say, pairs: codes.map((c) => [c, c]), text: 'Match code to page' };
}

const firstLine = (code: string) => code.split('\n')[0];
