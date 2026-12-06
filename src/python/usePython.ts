import { useCallback, useRef, useState } from 'react';
import { browserStore } from '../profiles/storage';
import { finishLesson, loadPython, savePython, streak } from './progress';

/** Python progress on this device, saved right after each finished lesson. */
export function usePython() {
  const [data, setData] = useState(() => loadPython(browserStore()));
  const latest = useRef(data);
  latest.current = data;

  const finish = useCallback((kidId: string, nodeId: string) => {
    const now = Date.now();
    const r = finishLesson(latest.current, kidId, nodeId, now);
    latest.current = r.data;
    setData(r.data);
    savePython(browserStore(), r.data);
    return { xp: r.xp, streak: streak(r.data.kids[kidId].days, now) };
  }, []);

  return { data, finish };
}
