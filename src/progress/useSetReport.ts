import { useEffect, useRef } from 'react';
import type { Answered, SetOutcome } from './history';

/**
 * Reports a set once: when it finishes, or when the child leaves early.
 * Returns the function to call on leaving early.
 */
export function useSetReport(finished: boolean, items: () => Answered[], retry: boolean, onSetDone?: (o: SetOutcome) => void) {
  const startedAt = useRef(Date.now());
  const sent = useRef(false);
  const latest = useRef(items);
  latest.current = items;
  const send = (complete: boolean) => {
    if (sent.current || !onSetDone) return;
    sent.current = true;
    onSetDone({ items: latest.current(), startedAt: startedAt.current, complete, retry });
  };
  useEffect(() => {
    if (finished) send(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);
  return () => send(false);
}
