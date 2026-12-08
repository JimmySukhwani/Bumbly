import { useCallback, useRef, useState } from 'react';
import { emptyProgress, finishNode, loadProgress, saveProgress, totals, type ProgressData } from '../coding/progress';
import type { SmartCourseId } from '../profiles/model';
import { browserStore } from '../profiles/storage';
import { SMART_READY } from './courses';

export type SmartData = Record<SmartCourseId, ProgressData>;

function loadAll(): SmartData {
  const data: SmartData = { start: emptyProgress(), ai: emptyProgress(), online: emptyProgress(), gamesafe: emptyProgress() };
  for (const c of SMART_READY) data[c.id] = loadProgress(browserStore(), c.path);
  return data;
}

/** Smart & Safe progress on this device, one store per course, saved right after each finished lesson. */
export function useSmart() {
  const [data, setData] = useState(loadAll);
  const latest = useRef(data);
  latest.current = data;

  const finish = useCallback((course: SmartCourseId, kidId: string, nodeId: string) => {
    const path = SMART_READY.find((c) => c.id === course)?.path;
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
