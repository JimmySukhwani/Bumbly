import {
  curriculum as defaultCurriculum,
  type Curriculum,
  type EnglishSkill,
  type Focus,
  type GradeId,
  type LevelId,
  type MathLevel,
  type OperationId,
  type QuestionCount,
  type RegroupId,
  type SkillId,
  type StrategyId,
} from '../curriculum';
import { ADD_SUB, topicFocusList, topicsForGrade } from '../topics/registry';
import { scienceFocusList, scienceTopicsForGrade } from '../science/registry';

export type Subject = 'math' | 'english' | 'coding' | 'spelling' | 'science' | 'smart';
export const SUBJECTS: readonly Subject[] = ['math', 'english', 'coding', 'spelling', 'science', 'smart'];

/**
 * Subjects that are built but hidden for now: no tab, no Progress filter, and a kid saved on one opens on Math.
 * Their code, lessons and saved progress stay. Empty this list to show them again.
 */
export const HIDDEN_SUBJECTS: readonly Subject[] = ['smart'];
export const isShown = (s: Subject) => !HIDDEN_SUBJECTS.includes(s);

/** The courses inside Coding (PLAN.md section 7c). */
export type CourseId = 'python' | 'html' | 'sql' | 'design';
export const COURSE_IDS: readonly CourseId[] = ['python', 'html', 'sql', 'design'];

/** Coding: the course that is open, or '' for the course cards. */
export interface CodingSettings {
  course: CourseId | '';
}

/** The courses inside Smart & Safe (PLAN.md section 7d). */
export type SmartCourseId = 'start' | 'ai' | 'online' | 'gamesafe';
export const SMART_COURSE_IDS: readonly SmartCourseId[] = ['start', 'ai', 'online', 'gamesafe'];

/** Smart & Safe: the course that is open, or '' for the course cards. */
export interface SmartSettings {
  course: SmartCourseId | '';
}

export interface MathSettings {
  /** What to practice: "addsub" (the settings below) or a Phase 8 topic such as "time" */
  topic: string;
  /** The topic's focus ("hour-half"); empty for add and subtract */
  focus: string;
  operation: OperationId;
  level: LevelId;
  regroup: RegroupId;
  strategy: StrategyId;
  /** With strategy "mix": the strategies picked (2 or more). Empty or missing: every strategy that fits ("Mixed"). */
  mixOf?: StrategyId[];
  count: QuestionCount;
}

export interface EnglishSettings {
  grade: GradeId;
  skill: SkillId;
  focus: string;
  count: QuestionCount;
}

/** Science: a topic, a focus and how many (PLAN.md section 7b). */
export interface ScienceSettings {
  topic: string;
  focus: string;
  count: QuestionCount;
}

export interface Kid {
  id: string;
  name: string;
  grade: GradeId;
  color: KidColorId;
  subject: Subject;
  math: MathSettings;
  english: EnglishSettings;
  science: ScienceSettings;
  coding: CodingSettings;
  smart: SmartSettings;
}

export interface AppData {
  version: 1;
  kids: Kid[];
  activeKidId: string;
}

export const MAX_KIDS = 6;
export const MAX_NAME_LENGTH = 20;

/** Avatar colors. Each pair passes 4.5:1 contrast for the initial letter. */
export const KID_COLORS = {
  orange: { bg: '#FF9F43', fg: '#1B2540', label: 'Orange' },
  blue: { bg: '#2457D6', fg: '#FFFFFF', label: 'Blue' },
  purple: { bg: '#7A3DD1', fg: '#FFFFFF', label: 'Purple' },
  green: { bg: '#11643A', fg: '#FFFFFF', label: 'Green' },
  pink: { bg: '#C92F6E', fg: '#FFFFFF', label: 'Pink' },
  yellow: { bg: '#FFC43D', fg: '#1B2540', label: 'Yellow' },
} as const;
export type KidColorId = keyof typeof KID_COLORS;
const COLOR_IDS = Object.keys(KID_COLORS) as KidColorId[];

const isOneOf = <T extends string | number>(value: unknown, options: readonly T[]): value is T =>
  options.includes(value as T);

// ---------- English helpers ----------

/** Skills a grade covers, in curriculum order. */
export function skillsForGrade(grade: GradeId, c: Curriculum = defaultCurriculum): EnglishSkill[] {
  return c.english.skills.filter((s) => (s.focus[grade]?.length ?? 0) > 0);
}

export function focusList(grade: GradeId, skill: SkillId, c: Curriculum = defaultCurriculum): Focus[] {
  return c.english.skills.find((s) => s.id === skill)?.focus[grade] ?? [];
}

/** Keeps English settings valid: a skill the grade covers and a focus from its list. */
export function normalizeEnglish(
  input: Partial<EnglishSettings> | undefined,
  fallbackGrade: GradeId,
  c: Curriculum = defaultCurriculum,
): EnglishSettings {
  const gradeIds = c.grades.map((g) => g.id);
  const grade = isOneOf(input?.grade, gradeIds) ? input!.grade! : fallbackGrade;
  const skills = skillsForGrade(grade, c);
  const skill = skills.find((s) => s.id === input?.skill)?.id ?? skills[0].id;
  const list = focusList(grade, skill, c);
  const focus = list.find((f) => f.id === input?.focus)?.id ?? list[0].id;
  const count = isOneOf(input?.count, c.math.counts) ? input!.count! : 20;
  return { grade, skill, focus, count };
}

// ---------- Science helpers ----------

/** Keeps Science settings valid for the grade: a topic the grade sees and a focus from its list. */
export function normalizeScience(input: Partial<ScienceSettings> | undefined, grade: GradeId, c: Curriculum = defaultCurriculum): ScienceSettings {
  const topics = scienceTopicsForGrade(grade, c);
  const topic = topics.find((t) => t.id === input?.topic)?.id ?? topics[0]?.id ?? '';
  const list = scienceFocusList(topic, grade, c);
  const focus = list.find((f) => f.id === input?.focus)?.id ?? list[0]?.id ?? '';
  const count = isOneOf(input?.count, c.math.counts) ? input!.count! : 10;
  return { topic, focus, count };
}

// ---------- Math helpers ----------

export function defaultMath(grade: GradeId, c: Curriculum = defaultCurriculum): MathSettings {
  const d = c.math.defaults[grade];
  return { topic: ADD_SUB, focus: '', operation: 'add', level: d.level, regroup: d.regroup, strategy: d.strategy, mixOf: [], count: 20 };
}

export function strategyFits(strategy: StrategyId, level: LevelId, c: Curriculum = defaultCurriculum): boolean {
  return c.math.strategies.find((s) => s.id === strategy)?.levels.includes(level) ?? false;
}

/** Levels a grade sees, in curriculum order (Pre-K: Starter and Easy). */
export function levelsForGrade(grade: GradeId, c: Curriculum = defaultCurriculum): MathLevel[] {
  const fit = c.math.fit[grade];
  return c.math.levels.filter((l) => fit.levels.includes(l.id));
}

/** Strategies a grade sees, in curriculum order (Pre-K: ten frames and blocks). */
export function strategiesForGrade(grade: GradeId, c: Curriculum = defaultCurriculum) {
  const fit = c.math.fit[grade];
  return c.math.strategies.filter((s) => fit.strategies.includes(s.id));
}

/** Pre-K and K do not see "Make or break a ten"; it stays Off. */
export function regroupForGrade(grade: GradeId, c: Curriculum = defaultCurriculum): boolean {
  return c.math.fit[grade].regroup;
}

/** Keeps math settings valid for the grade: a level and strategy the grade sees, and one that fits the level. */
export function normalizeMath(
  input: Partial<MathSettings> | undefined,
  grade: GradeId,
  c: Curriculum = defaultCurriculum,
): MathSettings {
  const d = defaultMath(grade, c);
  const m = c.math;
  const fit = m.fit[grade];
  const level = isOneOf(input?.level, fit.levels) ? input!.level! : d.level;
  const usable = (s: StrategyId) => fit.strategies.includes(s) && strategyFits(s, level, c);
  let strategy = isOneOf(input?.strategy, m.strategies.map((s) => s.id)) ? input!.strategy! : d.strategy;
  // A strategy that does not fit (ten frames at Hard, stacking in Pre-K) falls back to one that does.
  if (!usable(strategy)) strategy = usable(d.strategy) ? d.strategy : (fit.strategies.find(usable) ?? 'stack');
  // Several strategies picked: keep the ones that still fit, in curriculum order.
  let mixOf: StrategyId[] = [];
  if (strategy === 'mix' && Array.isArray(input?.mixOf) && input!.mixOf!.length > 0) {
    mixOf = m.strategies.map((s) => s.id).filter((id) => id !== 'mix' && input!.mixOf!.includes(id) && usable(id));
    if (mixOf.length === 1) {
      strategy = mixOf[0];
      mixOf = [];
    } else if (mixOf.length === 0) {
      strategy = usable(d.strategy) && d.strategy !== 'mix' ? d.strategy : (fit.strategies.find((s) => s !== 'mix' && usable(s)) ?? 'stack');
    }
  }
  const topics = topicsForGrade(grade, c).map((t) => t.id);
  const topic = isOneOf(input?.topic, topics) ? input!.topic! : ADD_SUB;
  const focusIds = topic === ADD_SUB ? [] : topicFocusList(topic, grade, c).map((f) => f.id);
  const focus = topic === ADD_SUB ? '' : isOneOf(input?.focus, focusIds) ? input!.focus! : focusIds[0];
  const regroup = fit.regroup && isOneOf(input?.regroup, m.regroup.map((r) => r.id)) ? input!.regroup! : fit.regroup ? d.regroup : 'off';
  return {
    topic,
    focus,
    operation: isOneOf(input?.operation, m.operations.map((o) => o.id)) ? input!.operation! : d.operation,
    level,
    regroup,
    strategy,
    mixOf,
    count: isOneOf(input?.count, m.counts) ? input!.count! : d.count,
  };
}

/** The strategies picked, for labels: ['frame', 'line'], or 'all' for Mixed. */
export function pickedStrategies(m: Pick<MathSettings, 'strategy' | 'mixOf'>): StrategyId[] | 'all' {
  if (m.strategy !== 'mix') return [m.strategy];
  return m.mixOf && m.mixOf.length > 0 ? m.mixOf : 'all';
}

/**
 * Tapping a strategy chip: "Mixed" picks every strategy; any other chip is added or taken away,
 * so a parent can pick a few. The last one picked cannot be taken away.
 */
export function toggleStrategy(m: Pick<MathSettings, 'strategy' | 'mixOf'>, id: StrategyId): Pick<MathSettings, 'strategy' | 'mixOf'> {
  if (id === 'mix') return { strategy: 'mix', mixOf: [] };
  const now = pickedStrategies(m);
  const list = now === 'all' ? [] : now;
  const next = list.includes(id) ? list.filter((s) => s !== id) : [...list, id];
  if (next.length === 0) return { strategy: m.strategy, mixOf: m.mixOf ?? [] };
  return next.length === 1 ? { strategy: next[0], mixOf: [] } : { strategy: 'mix', mixOf: next };
}

/** "Ten frames", "Ten frames + Number line", or "Mixed". */
export function strategyLabel(m: Pick<MathSettings, 'strategy' | 'mixOf'>, c: Curriculum = defaultCurriculum): string {
  const p = pickedStrategies(m);
  if (p === 'all') return 'Mixed';
  return p.map((id) => c.math.strategies.find((s) => s.id === id)?.label ?? id).join(' + ');
}

// ---------- Kids ----------

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function cleanName(name: unknown, fallback: string): string {
  const s = typeof name === 'string' ? name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH) : '';
  return s || fallback;
}

export function makeKid(
  name: string,
  grade: GradeId,
  color: KidColorId,
  c: Curriculum = defaultCurriculum,
  id: string = newId(),
): Kid {
  return {
    id,
    name: cleanName(name, 'Kid'),
    grade,
    color,
    subject: 'math',
    math: defaultMath(grade, c),
    english: normalizeEnglish(undefined, grade, c),
    science: normalizeScience(undefined, grade, c),
    coding: { course: '' },
    smart: { course: '' },
  };
}

/** Repairs one kid read from storage. Returns null if it cannot be used. */
export function normalizeKid(raw: unknown, index: number, c: Curriculum = defaultCurriculum): Kid | null {
  if (!raw || typeof raw !== 'object') return null;
  const k = raw as Partial<Kid>;
  const gradeIds = c.grades.map((g) => g.id);
  const grade = isOneOf(k.grade, gradeIds) ? k.grade! : 'k';
  // The Python tab became Coding: a kid saved on Python opens on Coding with Python picked.
  const wasPython = (k.subject as string) === 'python';
  const course = wasPython ? 'python' : isOneOf(k.coding?.course, COURSE_IDS) ? k.coding!.course : '';
  return {
    id: typeof k.id === 'string' && k.id ? k.id : newId(),
    name: cleanName(k.name, `Kid ${index + 1}`),
    grade,
    color: isOneOf(k.color, COLOR_IDS) ? k.color! : COLOR_IDS[index % COLOR_IDS.length],
    subject: wasPython ? 'coding' : isOneOf(k.subject, SUBJECTS) && isShown(k.subject!) ? k.subject! : 'math',
    coding: { course },
    // Kids saved before Smart & Safe existed open on its course cards.
    smart: { course: isOneOf(k.smart?.course, SMART_COURSE_IDS) ? k.smart!.course : '' },
    math: normalizeMath(k.math, grade, c),
    english: normalizeEnglish(k.english, grade, c),
    // Kids saved before Science existed get it at its first topic.
    science: normalizeScience(k.science, grade, c),
  };
}

/** First run: two profiles, as in PLAN.md section 8 (names can be changed). */
export function defaultData(c: Curriculum = defaultCurriculum): AppData {
  const kids = [makeKid('Kid 1', 'prek', 'orange', c, 'kid-1'), makeKid('Kid 2', 'g2', 'blue', c, 'kid-2')];
  return { version: 1, kids, activeKidId: kids[1].id };
}

export function normalizeData(raw: unknown, c: Curriculum = defaultCurriculum): AppData {
  if (!raw || typeof raw !== 'object') return defaultData(c);
  const d = raw as Partial<AppData>;
  const seen = new Set<string>();
  const kids = (Array.isArray(d.kids) ? d.kids : [])
    .slice(0, MAX_KIDS)
    .map((k, i) => normalizeKid(k, i, c))
    .filter((k): k is Kid => {
      if (!k || seen.has(k.id)) return false;
      seen.add(k.id);
      return true;
    });
  if (kids.length === 0) return defaultData(c);
  const activeKidId = kids.some((k) => k.id === d.activeKidId) ? d.activeKidId! : kids[0].id;
  return { version: 1, kids, activeKidId };
}

/** Changing a kid's grade resets choices that depend on grade. */
export function changeGrade(kid: Kid, grade: GradeId, c: Curriculum = defaultCurriculum): Kid {
  if (kid.grade === grade) return kid;
  const d = c.math.defaults[grade];
  return {
    ...kid,
    grade,
    math: normalizeMath({ ...kid.math, level: d.level, regroup: d.regroup, strategy: d.strategy }, grade, c),
    english: normalizeEnglish({ ...kid.english, grade }, grade, c),
    science: normalizeScience(kid.science, grade, c),
  };
}

export function initialOf(name: string): string {
  const ch = name.trim().charAt(0);
  return ch ? ch.toLocaleUpperCase() : '?';
}

export function nextColor(kids: Kid[]): KidColorId {
  return COLOR_IDS.find((id) => !kids.some((k) => k.color === id)) ?? COLOR_IDS[kids.length % COLOR_IDS.length];
}
