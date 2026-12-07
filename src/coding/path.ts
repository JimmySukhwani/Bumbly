// A course's path: levels, each a few short lessons and a trophy review.
// Every lesson starts with a "new idea" card or two, then about 8 quick exercises
// made fresh each time (so "Practice again" is never the same).
// Shared by every Coding course; E is the course's own kind of exercise.

import { shuffle, type Rng } from '../math/random';
import type { MapNode } from '../path/PathMap';
import type { PathInfo } from './progress';

export type Maker<E> = (rng: Rng) => E;

export interface Lesson<E> {
  id: string;
  title: string;
  /** New idea cards, shown first */
  teach: Maker<E>[];
  /** Practice exercises, mixed */
  makers: Maker<E>[];
}

export interface Unit<E> {
  id: string;
  emoji: string;
  title: string;
  /** One line about the level, read aloud on the map */
  about: string;
  color: string;
  lessons: Lesson<E>[];
}

export interface PathNode<E> {
  /** "print-2", or "print-review" for the trophy */
  id: string;
  unit: Unit<E>;
  unitIndex: number;
  lesson: Lesson<E> | null;
  /** Position inside the level (0-based) */
  index: number;
  review: boolean;
}

/** How many practice exercises a lesson (or a review) has. */
export const LESSON_LENGTH = 8;
export const REVIEW_LENGTH = 10;
export const LESSON_XP = 10;
export const REVIEW_XP = 20;

/** Every button on the map, in order. */
export function makePath<E>(course: Unit<E>[]): PathNode<E>[] {
  return course.flatMap((unit, unitIndex) => [
    ...unit.lessons.map((lesson, index) => ({ id: lesson.id, unit, unitIndex, lesson, index, review: false })),
    { id: `${unit.id}-review`, unit, unitIndex, lesson: null, index: unit.lessons.length, review: true },
  ]);
}

/** The exercises for one button: new idea cards, then mixed practice. */
export function buildFrom<E>(path: PathNode<E>[], nodeId: string, rng: Rng, opts: { withTeach?: boolean } = {}): E[] {
  const node = path.find((n) => n.id === nodeId);
  if (!node) return [];
  if (node.review) {
    const pool = node.unit.lessons.flatMap((l) => l.makers);
    return shuffle(rng, Array.from({ length: REVIEW_LENGTH }, (_, i) => pool[i % pool.length])).map((m) => m(rng));
  }
  const lesson = node.lesson!;
  const teachCards = opts.withTeach === false ? [] : lesson.teach.map((m) => m(rng));
  const order = Array.from({ length: LESSON_LENGTH }, (_, i) => lesson.makers[i % lesson.makers.length]);
  // Shuffle in halves so the first exercises are still the gentle ones.
  const practice = [...shuffle(rng, order.slice(0, 4)), ...shuffle(rng, order.slice(4))].map((m) => m(rng));
  return [...teachCards, ...practice];
}

/** What progress needs to know about a path. */
export function pathInfo<E>(key: string, path: PathNode<E>[]): PathInfo {
  return { key, ids: path.map((n) => n.id), xpFor: (id) => (path.find((n) => n.id === id)?.review ? REVIEW_XP : LESSON_XP) };
}

/** The buttons for the map. */
export const mapNodes = <E,>(path: PathNode<E>[]): MapNode[] =>
  path.map((n) => ({ id: n.id, unitIndex: n.unitIndex, index: n.index, review: n.review, title: n.review ? 'Trophy review' : n.lesson!.title }));
