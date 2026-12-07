// The four courses on the Coding tab (PLAN.md section 7c).
// A course with no path yet shows as "Coming soon".

import type { CourseId } from '../profiles/model';
import { COURSE as PYTHON_LEVELS } from '../python/course';
import { PYTHON_PATH } from '../python/progress';
import type { PathInfo } from './progress';

export interface CourseInfo {
  id: CourseId;
  emoji: string;
  title: string;
  /** One line about the course, read aloud on its card */
  about: string;
  /** "Good from 2nd grade": a hint, not a lock */
  hint: string;
  color: string;
  /** How many levels the map has (0 until the course is built) */
  levels: number;
  path: PathInfo | null;
}

export const COURSES: CourseInfo[] = [
  { id: 'python', emoji: '🐍', title: 'Python', about: 'Give a computer steps to follow.', hint: 'Good from 2nd grade', color: '#0E7C86', levels: PYTHON_LEVELS.length, path: PYTHON_PATH },
  { id: 'html', emoji: '🌐', title: 'Web pages', about: 'Build a page with HTML tags.', hint: 'Good from 2nd grade', color: '#C2410C', levels: 0, path: null },
  { id: 'sql', emoji: '🗃️', title: 'Data', about: 'Ask a table questions with SQL.', hint: 'Good from 3rd grade', color: '#2457D6', levels: 0, path: null },
  { id: 'design', emoji: '🏗️', title: 'How Apps Work', about: 'The parts of an app and how they talk.', hint: 'Good from 3rd grade', color: '#7A3DD1', levels: 0, path: null },
];

export const courseInfo = (id: CourseId) => COURSES.find((c) => c.id === id)!;

/** The courses that can be played now. */
export const READY = COURSES.filter((c): c is CourseInfo & { path: PathInfo } => c.path !== null);
