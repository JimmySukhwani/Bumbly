import type { Curriculum, EnglishCurriculum, Grade, MathCurriculum, ScienceCurriculum } from './types';
import grades from './georgia-forsyth/grades.json';
import math from './georgia-forsyth/math.json';
import english from './georgia-forsyth/english.json';
import science from './georgia-forsyth/science.json';

export * from './types';

/** v1 has one curriculum. A curriculum picker comes later (PLAN.md section 9). */
export const georgiaForsyth: Curriculum = {
  id: 'georgia-forsyth',
  label: 'Georgia standards · Forsyth County',
  grades: grades as Grade[],
  math: math as MathCurriculum,
  english: english as EnglishCurriculum,
  science: science as ScienceCurriculum,
};

export const curriculum = georgiaForsyth;
