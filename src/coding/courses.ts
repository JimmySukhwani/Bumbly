// The four courses on the Coding tab (PLAN.md section 7c).
// A course with no path yet shows as "Coming soon".

import { COURSE as DESIGN_LEVELS, DESIGN_PATH, PATH as DESIGN_NODES } from '../design/course';
import { COURSE as HTML_LEVELS, HTML_PATH, PATH as HTML_NODES } from '../html/course';
import type { MapNode, MapUnit } from '../path/PathMap';
import type { CourseId } from '../profiles/model';
import { COURSE as PYTHON_LEVELS, PATH as PYTHON_NODES } from '../python/course';
import { PYTHON_PATH } from '../python/progress';
import { mapNodes } from './path';
import type { PathInfo } from './progress';

/** A course card and its map. Id is the tab's own list of courses (Coding's by default). */
export interface CourseInfo<Id extends string = CourseId> {
  id: Id;
  emoji: string;
  title: string;
  /** One line about the course, read aloud on its card */
  about: string;
  /** "Good from 2nd grade": a hint, not a lock */
  hint: string;
  color: string;
  /** The levels and buttons on the map (empty until the course is built) */
  units: MapUnit[];
  nodes: MapNode[];
  path: PathInfo | null;
}

export const COURSES: CourseInfo[] = [
  { id: 'python', emoji: '🐍', title: 'Python', about: 'Give a computer steps to follow.', hint: 'Good from 2nd grade', color: '#0E7C86', units: PYTHON_LEVELS, nodes: mapNodes(PYTHON_NODES), path: PYTHON_PATH },
  { id: 'html', emoji: '🌐', title: 'Web pages', about: 'Build a page with HTML tags.', hint: 'Good from 2nd grade', color: '#C2410C', units: HTML_LEVELS, nodes: mapNodes(HTML_NODES), path: HTML_PATH },
  { id: 'sql', emoji: '🗃️', title: 'Data', about: 'Ask a table questions with SQL.', hint: 'Good from 3rd grade', color: '#2457D6', units: [], nodes: [], path: null },
  { id: 'design', emoji: '🏗️', title: 'How Apps Work', about: 'The parts of an app and how they talk.', hint: 'Good from 3rd grade', color: '#7A3DD1', units: DESIGN_LEVELS, nodes: mapNodes(DESIGN_NODES), path: DESIGN_PATH },
];

export const courseInfo = (id: CourseId) => COURSES.find((c) => c.id === id)!;

/** The courses that can be played now. */
export const READY = COURSES.filter((c): c is CourseInfo & { path: PathInfo } => c.path !== null);

/** For Progress: "How Apps Work · Press play · Request and reply". */
export function lessonLabel(course: CourseInfo<string>, nodeId: string): string {
  const n = course.nodes.find((x) => x.id === nodeId);
  return n ? `${course.title} · ${course.units[n.unitIndex].title} · ${n.review ? 'Review' : n.title}` : course.title;
}
