import { useCallback, useRef, useState } from 'react';
import { browserStore } from '../profiles/storage';
import { finishLesson, finishQuiz, loadSpelling, saveSpelling, streak, type LessonResult, type Rank, type Spelled, type SpellingData } from './progress';

export interface SpellEnd {
  xp: number;
  streak: number;
  gained: string[];
  mastered: string[];
  rankUp: Rank | null;
}

/** Spelling progress on this device, saved right after each finished lesson or quiz. */
export function useSpelling() {
  const [data, setData] = useState(() => loadSpelling(browserStore()));
  const latest = useRef(data);
  latest.current = data;

  const keep = useCallback((kidId: string, now: number, r: LessonResult): SpellEnd => {
    latest.current = r.data;
    setData(r.data);
    saveSpelling(browserStore(), r.data);
    return { xp: r.xp, streak: streak(r.data.kids[kidId].days, now), gained: r.gained, mastered: r.mastered, rankUp: r.rankUp };
  }, []);

  const lessonDone = useCallback(
    (kidId: string, nodeId: string, spelled: Spelled[], challenges = 0) => {
      const now = Date.now();
      return keep(kidId, now, finishLesson(latest.current, kidId, nodeId, now, spelled, challenges));
    },
    [keep],
  );
  const quizDone = useCallback(
    (kidId: string, unitIndex: number, passed: boolean, spelled: Spelled[]) => {
      const now = Date.now();
      return keep(kidId, now, finishQuiz(latest.current, kidId, unitIndex, passed, now, spelled));
    },
    [keep],
  );

  return { data: data as SpellingData, lessonDone, quizDone };
}
