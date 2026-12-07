// Which topics and focus lists a grade sees (from the curriculum data), and the
// maker behind each focus. A focus with no maker yet is not offered.

import { curriculum as defaultCurriculum, type Curriculum, type Focus, type GradeId, type MathTopic } from '../curriculum';
import { seededRng, shuffle, type Rng } from '../math/random';
import type { TopicQuestion } from './types';
import { makers as area } from './makers/area';
import { makers as compare } from './makers/compare';
import { makers as count } from './makers/count';
import { makers as fractions } from './makers/fractions';
import { makers as gaps } from './makers/gaps';
import { makers as graphs } from './makers/graphs';
import { makers as measure } from './makers/measure';
import { makers as money } from './makers/money';
import { makers as multiply } from './makers/multiply';
import { makers as patterns } from './makers/patterns';
import { makers as place } from './makers/place';
import { makers as round } from './makers/round';
import { makers as sentences } from './makers/sentences';
import { makers as shapes } from './makers/shapes';
import { makers as skip } from './makers/skip';
import { makers as stories } from './makers/stories';
import { makers as time } from './makers/time';
import { makers as upper } from './makers/upper';
import { SCIENCE_MAKERS } from '../science/registry';
import { isTraceFocus } from '../trace/set';

/** Makes one random question for a focus. Must be pure for a given rng. */
export type Maker = (rng: Rng) => TopicQuestion;

/** Add and subtract: the original math settings (level, strategy…), not a focus list. */
export const ADD_SUB = 'addsub';

export const MAKERS: Record<string, Maker> = {
  ...count,
  ...compare,
  ...place,
  ...skip,
  ...multiply,
  ...fractions,
  ...time,
  ...money,
  ...measure,
  ...shapes,
  ...graphs,
  ...patterns,
  ...area,
  ...round,
  ...sentences,
  ...stories,
  ...gaps,
  ...upper,
  // Science focuses (src/science): same question shapes, so the same screens.
  ...SCIENCE_MAKERS,
};

/** Focus list for a topic in a grade, keeping only focuses that have a maker (or tracing, src/trace). */
export function topicFocusList(topic: string, grade: GradeId, c: Curriculum = defaultCurriculum): Focus[] {
  const t = c.math.topics.find((x) => x.id === topic);
  return (t?.focus?.[grade] ?? []).filter((f) => MAKERS[f.id] || isTraceFocus(f.id));
}

/** Topics a grade sees, in curriculum order: add and subtract, then every topic with a focus for the grade. */
export function topicsForGrade(grade: GradeId, c: Curriculum = defaultCurriculum): MathTopic[] {
  return c.math.topics.filter((t) => t.id === ADD_SUB || topicFocusList(t.id, grade, c).length > 0);
}

export interface TopicSetOptions {
  focus: string;
  count: number;
  seed: number;
  /** Fill up with repeats when a focus has fewer different questions than asked (on screen yes, on paper no) */
  repeats?: boolean;
}

/**
 * A practice set for one focus. Questions do not repeat unless the focus runs out
 * of different ones; then (with repeats) earlier ones come back in a new order.
 */
export function generateTopicSet(o: TopicSetOptions): TopicQuestion[] {
  const make = MAKERS[o.focus];
  if (!make) return [];
  const rng = seededRng(o.seed);
  const seen = new Set<string>();
  const out: TopicQuestion[] = [];
  for (let tries = 0; out.length < o.count && tries < o.count * 60; tries++) {
    const q = make(rng);
    if (seen.has(q.key)) continue;
    seen.add(q.key);
    out.push(q);
  }
  if (o.repeats !== false && out.length > 0 && out.length < o.count) {
    const extra: TopicQuestion[] = [];
    while (out.length + extra.length < o.count) extra.push(...shuffle(rng, out));
    out.push(...extra.slice(0, o.count - out.length));
  }
  return out;
}
