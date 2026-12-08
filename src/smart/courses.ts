// The courses on the Smart & Safe tab (PLAN.md section 7d).
// A course with no path yet shows as "Coming soon".

import type { CourseInfo } from '../coding/courses';
import { LESSON_LENGTH, REVIEW_LENGTH, mapNodes, type Maker, type PathNode } from '../coding/path';
import type { PathInfo } from '../coding/progress';
import { shuffle, type Rng } from '../math/random';
import type { SmartCourseId } from '../profiles/model';
import * as ai from './ai';
import type { Exercise } from './exercises';
import * as start from './start';

export type SmartCourse = CourseInfo<SmartCourseId>;

const PATHS: Partial<Record<SmartCourseId, PathNode<Exercise>[]>> = { start: start.PATH, ai: ai.PATH };

export const SMART_COURSES: SmartCourse[] = [
  { id: 'start', emoji: '🐣', title: 'First steps', about: 'Ask first, know your grown-ups, and tell.', hint: 'Good from Pre-K', color: '#0E7C86', units: start.COURSE, nodes: mapNodes(start.PATH), path: start.INFO },
  { id: 'ai', emoji: '🤖', title: 'AI Smarts', about: 'What AI is, how it learns, and why it gets things wrong.', hint: 'Good from 2nd grade', color: '#C2255C', units: ai.COURSE, nodes: mapNodes(ai.PATH), path: ai.INFO },
  { id: 'online', emoji: '🛡️', title: 'Safe Online', about: 'Private things, passwords and tricks.', hint: 'Good from 2nd grade', color: '#2457D6', units: [], nodes: [], path: null },
  { id: 'gamesafe', emoji: '🎮', title: 'Game Safe', about: 'Chat, coins and fair play in online games.', hint: 'Good from 3rd grade', color: '#B25E09', units: [], nodes: [], path: null },
];

/** The courses that can be played now. */
export const SMART_READY = SMART_COURSES.filter((c): c is SmartCourse & { path: PathInfo } => c.path !== null);

export const smartPath = (course: SmartCourseId) => PATHS[course] ?? [];
export const smartNode = (course: SmartCourseId, nodeId: string) => smartPath(course).find((n) => n.id === nodeId);

/**
 * The exercises for one button: new idea cards, then mixed practice.
 * Like the shared path builder, but no question comes twice in one lesson:
 * a maker that repeats itself is asked again, and then another maker of the lesson steps in.
 */
export function buildSmartLesson(course: SmartCourseId, nodeId: string, rng: Rng): Exercise[] {
  const node = smartNode(course, nodeId);
  if (!node) return [];
  const pool = node.review ? node.unit.lessons.flatMap((l) => l.makers) : node.lesson!.makers;
  const length = node.review ? REVIEW_LENGTH : LESSON_LENGTH;
  const slots = Array.from({ length }, (_, i) => pool[i % pool.length]);
  // A lesson is shuffled in halves so the first exercises are still the gentle ones.
  const order = node.review ? shuffle(rng, slots) : [...shuffle(rng, slots.slice(0, 4)), ...shuffle(rng, slots.slice(4))];
  const used = new Set<string>();
  const fresh = (maker: Maker<Exercise>, tries: number): Exercise | null => {
    for (let i = 0; i < tries; i++) {
      const ex = maker(rng);
      if (!used.has(ex.text)) return ex;
    }
    return null;
  };
  const practice = order.map((maker) => {
    let ex = fresh(maker, 8);
    for (const other of ex ? [] : shuffle(rng, pool)) if ((ex = fresh(other, 4))) break;
    ex ??= maker(rng);
    used.add(ex.text);
    return ex;
  });
  return [...(node.review ? [] : node.lesson!.teach.map((m) => m(rng))), ...practice];
}
