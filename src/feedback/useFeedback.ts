import { useCallback, useEffect, useState } from 'react';
import { browserStore } from '../profiles/storage';
import { addNote, loadFeedback, rate, removeNote, saveFeedback, type Feedback, type Note, type Rating } from './feedback';

/** Feedback on this device, saved after every change. */
export function useFeedback() {
  const [feedback, setFeedback] = useState(() => loadFeedback(browserStore()));
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (dirty) saveFeedback(browserStore(), feedback);
  }, [feedback, dirty]);

  const change = useCallback((fn: (f: Feedback) => Feedback) => {
    setDirty(true);
    setFeedback(fn);
  }, []);

  return {
    feedback,
    addNote: useCallback((n: Omit<Note, 'id' | 'at'>) => change((f) => addNote(f, n)), [change]),
    removeNote: useCallback((id: string) => change((f) => removeNote(f, id)), [change]),
    rate: useCallback((r: Omit<Rating, 'at'>) => change((f) => rate(f, r)), [change]),
  };
}
