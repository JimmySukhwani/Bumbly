import type { GradeId } from '../curriculum';
import {
  MAX_KIDS,
  changeGrade,
  cleanName,
  makeKid,
  normalizeEnglish,
  normalizeMath,
  normalizeScience,
  type AppData,
  type CourseId,
  type EnglishSettings,
  type Kid,
  type KidColorId,
  type MathSettings,
  type ScienceSettings,
  type SmartCourseId,
  type Subject,
} from './model';

export type Action =
  | { type: 'selectKid'; id: string }
  | { type: 'setSubject'; subject: Subject }
  | { type: 'setCourse'; course: CourseId | '' }
  | { type: 'setSmartCourse'; course: SmartCourseId | '' }
  | { type: 'updateMath'; patch: Partial<MathSettings> }
  | { type: 'updateEnglish'; patch: Partial<EnglishSettings> }
  | { type: 'updateScience'; patch: Partial<ScienceSettings> }
  | { type: 'addKid'; name: string; grade: GradeId; color: KidColorId; id?: string }
  | { type: 'editKid'; id: string; name: string; grade: GradeId; color: KidColorId }
  | { type: 'removeKid'; id: string };

export function activeKid(data: AppData): Kid {
  return data.kids.find((k) => k.id === data.activeKidId) ?? data.kids[0];
}

function updateActive(data: AppData, fn: (k: Kid) => Kid): AppData {
  const id = activeKid(data).id;
  return { ...data, kids: data.kids.map((k) => (k.id === id ? fn(k) : k)) };
}

export function reducer(data: AppData, action: Action): AppData {
  switch (action.type) {
    case 'selectKid':
      return data.kids.some((k) => k.id === action.id) ? { ...data, activeKidId: action.id } : data;

    case 'setSubject':
      return updateActive(data, (k) => ({ ...k, subject: action.subject }));

    case 'setCourse':
      return updateActive(data, (k) => ({ ...k, coding: { course: action.course } }));

    case 'setSmartCourse':
      return updateActive(data, (k) => ({ ...k, smart: { course: action.course } }));

    case 'updateMath':
      return updateActive(data, (k) => {
        const next = { ...k.math, ...action.patch };
        // A new topic starts at the first focus of its list.
        if (action.patch.topic && action.patch.topic !== k.math.topic && !action.patch.focus) next.focus = '';
        return { ...k, math: normalizeMath(next, k.grade) };
      });

    case 'updateEnglish':
      return updateActive(data, (k) => {
        const next = { ...k.english, ...action.patch };
        // A new grade or skill starts at the first focus of its list.
        if (action.patch.grade || action.patch.skill) next.focus = '';
        return { ...k, english: normalizeEnglish(next, k.grade) };
      });

    case 'updateScience':
      return updateActive(data, (k) => {
        const next = { ...k.science, ...action.patch };
        // A new topic starts at the first focus of its list.
        if (action.patch.topic && action.patch.topic !== k.science.topic && !action.patch.focus) next.focus = '';
        return { ...k, science: normalizeScience(next, k.grade) };
      });

    case 'addKid': {
      if (data.kids.length >= MAX_KIDS) return data;
      const kid = makeKid(cleanName(action.name, `Kid ${data.kids.length + 1}`), action.grade, action.color, undefined, action.id);
      return { ...data, kids: [...data.kids, kid], activeKidId: kid.id };
    }

    case 'editKid':
      return {
        ...data,
        kids: data.kids.map((k) =>
          k.id === action.id
            ? { ...changeGrade(k, action.grade), name: cleanName(action.name, k.name), color: action.color }
            : k,
        ),
      };

    case 'removeKid': {
      if (data.kids.length <= 1) return data; // always keep one profile
      const kids = data.kids.filter((k) => k.id !== action.id);
      if (kids.length === data.kids.length) return data;
      const activeKidId = kids.some((k) => k.id === data.activeKidId) ? data.activeKidId : kids[0].id;
      return { ...data, kids, activeKidId };
    }
  }
}
