// The Python map: the shared lesson map, filled with the Python levels.

import { MapChip, PathMap, type MapNode } from '../../path/PathMap';
import { COURSE, PATH } from '../course';
import { currentNode, streak, xpFor, type KidPython } from '../progress';

interface Props {
  kidName: string;
  progress: KidPython;
  onStart: (nodeId: string) => void;
}

const NODES: MapNode[] = PATH.map((n) => ({ id: n.id, unitIndex: n.unitIndex, index: n.index, review: n.review, title: n.review ? 'Trophy review' : n.lesson!.title }));

export function PythonMap({ kidName, progress, onStart }: Props) {
  const current = currentNode(progress);
  const days = streak(progress.days, Date.now());
  const levelNow = current ? PATH.find((n) => n.id === current)!.unitIndex + 1 : COURSE.length;
  return (
    <PathMap
      label="Python progress"
      units={COURSE}
      nodes={NODES}
      done={progress.done}
      kidName={kidName}
      xpFor={xpFor}
      reviewNote={(unit, lessons) => `Mix of all ${lessons} lessons in ${unit.title}`}
      footer={(allDone) => (allDone ? `${kidName} finished the whole path! Practice any button again.` : 'More levels are coming as you grow!')}
      onStart={onStart}
      chips={
        <>
          <MapChip icon="🔥" value={days} unit={`day${days === 1 ? '' : 's'}`} title="Days in a row" />
          <MapChip icon="⚡" value={progress.xp} unit="XP" title="XP" />
          <MapChip icon="🏆" value={levelNow} unit={`of ${COURSE.length}`} title="Level" />
        </>
      }
    />
  );
}
