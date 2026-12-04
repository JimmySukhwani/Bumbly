import { useCallback, useEffect, useState } from 'react';
import { browserStore } from '../profiles/storage';
import { addRecord, clearKid, loadHistory, saveHistory, type SetRecord } from './history';

/** Practice history on this device, saved after every change. */
export function useHistory() {
  const [history, setHistory] = useState(() => loadHistory(browserStore()));
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (dirty) saveHistory(browserStore(), history);
  }, [history, dirty]);

  const record = useCallback((r: SetRecord | null) => {
    if (!r) return;
    setDirty(true);
    setHistory((h) => addRecord(h, r));
  }, []);
  const clear = useCallback((kidId: string) => {
    setDirty(true);
    setHistory((h) => clearKid(h, kidId));
  }, []);

  return { history, record, clear };
}
