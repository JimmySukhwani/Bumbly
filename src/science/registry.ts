// Which Science topics and focuses a grade sees (from science.json), and the maker
// behind each focus. A focus with no maker yet is not offered. PLAN.md section 7b.
// The makers also join the topic MAKERS (src/topics/registry.ts), so Science sets
// use the same practice screen, worksheet and answer key as the Math topics.

import { curriculum as defaultCurriculum, type Curriculum, type Focus, type GradeId, type ScienceTopic } from '../curriculum';
import type { Maker } from './kit';
import { makers as early } from './makers/early';
import { makers as primary } from './makers/primary';

export const SCIENCE_MAKERS: Record<string, Maker> = {
  ...early,
  ...primary,
};

/** Focus list for a Science topic in a grade, keeping only focuses that have a maker. */
export function scienceFocusList(topic: string, grade: GradeId, c: Curriculum = defaultCurriculum): Focus[] {
  const t = c.science.topics.find((x) => x.id === topic);
  return (t?.focus[grade] ?? []).filter((f) => SCIENCE_MAKERS[f.id]);
}

/** Science topics a grade sees, in curriculum order. */
export function scienceTopicsForGrade(grade: GradeId, c: Curriculum = defaultCurriculum): ScienceTopic[] {
  return c.science.topics.filter((t) => scienceFocusList(t.id, grade, c).length > 0);
}
