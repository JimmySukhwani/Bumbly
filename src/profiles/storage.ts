import { defaultData, normalizeData, type AppData } from './model';

/** Settings and profiles stay on this device (no accounts in v1). */
export const STORAGE_KEY = 'bumbly:v1';

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function loadData(store: KeyValueStore | undefined): AppData {
  if (!store) return defaultData();
  try {
    const text = store.getItem(STORAGE_KEY);
    return text ? normalizeData(JSON.parse(text)) : defaultData();
  } catch {
    return defaultData();
  }
}

/** Returns false when the browser refuses to save (private mode, storage full). */
export function saveData(store: KeyValueStore | undefined, data: AppData): boolean {
  if (!store) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function browserStore(): KeyValueStore | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}
