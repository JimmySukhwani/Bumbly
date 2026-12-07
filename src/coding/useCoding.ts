import { useCallback, useRef, useState } from 'react';
import type { CourseId } from '../profiles/model';
import { browserStore } from '../profiles/storage';
import { READY } from './courses';
import { emptyProgress, finishNode, loadProgress, saveProgress, totals, type ProgressData } from './progress';

export type CodingData = Record<CourseId, ProgressData>;

function loadAll(): CodingData {
  const data: CodingData = { python: emptyProgress(), html: emptyProgress(), sql: emptyProgress(), design: emptyProgress() };
  for (const c of READY) data[c.id] = loadProgress(browserStore(), c.path);
  return data;
}

/** Coding progress on this device, one store per course, saved right after each finished lesson. */
export function useCoding() {
  const [data, setData] = useState(loadAll);
  const latest = useRef(data);
  latest.current = data;

  const finish = useCallback((course: CourseId, kidId: string, nodeId: string) => {
    const path = READY.find((c) => c.id === course)?.path;
    if (!path) return { xp: 0, streak: 0 };
    const now = Date.now();
    const r = finishNode(latest.current[course], path, kidId, nodeId, now);
    const next = { ...latest.current, [course]: r.data };
    latest.current = next;
    setData(next);
    saveProgress(browserStore(), path, r.data);
    return { xp: r.xp, streak: totals(Object.values(next), kidId, now).streak };
  }, []);

  return { data, finish };
}
