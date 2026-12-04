import { useEffect, useReducer, useState } from 'react';
import { reducer } from './reducer';
import { browserStore, loadData, saveData } from './storage';

/** App data from this device, saved again after every change. */
export function useAppData() {
  const [data, dispatch] = useReducer(reducer, undefined, () => loadData(browserStore()));
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setSaveFailed(!saveData(browserStore(), data));
  }, [data]);

  return { data, dispatch, saveFailed };
}
