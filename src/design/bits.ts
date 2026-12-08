// How Apps Work: small things every level shares.

import type { Lesson as PathLesson, PathNode as CoursePathNode, Unit as PathUnit } from '../coding/path';
import type { Rng } from '../math/random';
import { pick, type Diagram, type Exercise, type Table } from './exercises';

export type Lesson = PathLesson<Exercise>;
export type Unit = PathUnit<Exercise>;
export type PathNode = CoursePathNode<Exercise>;

/** An app to talk about. */
export interface App {
  /** "a video app" */
  app: string;
  /** "play a show" */
  ask: string;
  /** "the show" */
  get: string;
}

export const APPS: App[] = [
  { app: 'a video app', ask: 'play a show', get: 'the show' },
  { app: 'a music app', ask: 'play a song', get: 'the song' },
  { app: 'a game', ask: 'see the high scores', get: 'the high scores' },
  { app: 'a weather app', ask: "see today's weather", get: 'the weather' },
  { app: 'a map app', ask: 'find the park', get: 'the map' },
  { app: 'a library app', ask: 'find a book', get: 'the list of books' },
];

export const KIDS = ['Ava', 'Leo', 'Mia', 'Sam', 'Zoe', 'Max', 'Ivy', 'Ben'];
export const SITES = ['beetube.example', 'petpics.example', 'mathgame.example', 'storytime.example', 'snackshop.example', 'kidsmaps.example'];

/** A number question: the right number and some near misses. */
export const number = (rng: Rng, prompt: string, right: number, wrong: number[], extra: { why?: string; table?: Table; diagram?: Diagram } = {}) =>
  pick(rng, prompt, String(right), wrong.filter((n) => n >= 0).map(String), extra);
