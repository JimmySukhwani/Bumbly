// A course's map: the shared lesson map, filled with the course's levels.

import { MapChip, PathMap } from '../../path/PathMap';
import type { CourseInfo } from '../courses';
import { currentNode, type KidProgress, type PathInfo } from '../progress';

interface Props {
  course: CourseInfo<string> & { path: PathInfo };
  kidName: string;
  progress: KidProgress;
  /** The Coding streak and XP, across every course */
  streak: number;
  xp: number;
  onStart: (nodeId: string) => void;
}

export function CourseMap({ course, kidName, progress, streak, xp, onStart }: Props) {
  const current = currentNode(progress, course.path);
  const levels = course.units.length;
  const levelNow = current ? course.nodes.find((n) => n.id === current)!.unitIndex + 1 : levels;
  return (
    <PathMap
      label={`${course.title} progress`}
      units={course.units}
      nodes={course.nodes}
      done={progress.done}
      kidName={kidName}
      xpFor={course.path.xpFor}
      reviewNote={(unit, lessons) => `Mix of all ${lessons} lessons in ${unit.title}`}
      footer={(allDone) => (allDone ? `${kidName} finished the whole path! Practice any button again.` : 'More levels are coming as you grow!')}
      onStart={onStart}
      chips={
        <>
          <MapChip icon="🔥" value={streak} unit={`day${streak === 1 ? '' : 's'}`} title="Days in a row" />
          <MapChip icon="⚡" value={xp} unit="XP" title="XP" />
          <MapChip icon="🏆" value={levelNow} unit={`of ${levels}`} title="Level" />
        </>
      }
    />
  );
}
