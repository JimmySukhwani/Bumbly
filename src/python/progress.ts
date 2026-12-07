// Python progress for each kid: which buttons are done, XP, and the days played (for the streak).
// Kept in its own key, next to the profiles (bumbly:v1) and history (bumbly:history:v1).
// The rules are the shared ones in src/coding/progress.ts; this file ties them to the Python path.

import {
  currentNode as currentOn,
  emptyProgress,
  finishNode,
  isUnlocked as isUnlockedOn,
  kidProgress,
  loadProgress,
  normalizeProgress,
  saveProgress,
  type KidProgress,
  type PathInfo,
  type ProgressData,
} from '../coding/progress';
import type { KeyValueStore } from '../profiles/storage';
import { LESSON_XP, PATH, REVIEW_XP, nodeById } from './course';

export { dayKey, emptyKid, streak } from '../coding/progress';

export const PYTHON_KEY = 'bumbly:python:v1';

export type KidPython = KidProgress;
export type PythonData = ProgressData;

export const xpFor = (nodeId: string) => (nodeById(nodeId)?.review ? REVIEW_XP : LESSON_XP);

export const PYTHON_PATH: PathInfo = { key: PYTHON_KEY, ids: PATH.map((n) => n.id), xpFor };

export const emptyPython = emptyProgress;
export const kidPython = kidProgress;
export const normalizePython = (raw: unknown): PythonData => normalizeProgress(raw, PYTHON_PATH);
export const isUnlocked = (k: KidPython, nodeId: string) => isUnlockedOn(k, PYTHON_PATH, nodeId);
export const currentNode = (k: KidPython) => currentOn(k, PYTHON_PATH);
export const finishLesson = (data: PythonData, kidId: string, nodeId: string, now: number) => finishNode(data, PYTHON_PATH, kidId, nodeId, now);
export const loadPython = (store: KeyValueStore | undefined) => loadProgress(store, PYTHON_PATH);
export const savePython = (store: KeyValueStore | undefined, data: PythonData) => saveProgress(store, PYTHON_PATH, data);
