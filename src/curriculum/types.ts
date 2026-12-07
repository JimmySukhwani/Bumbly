// Shapes of a curriculum. A new state or school district is a new data folder
// with these same shapes, not new code.

export type GradeId = 'prek' | 'k' | 'g1' | 'g2' | 'g3' | 'g4' | 'g5';

export interface Grade {
  id: GradeId;
  /** Short label for buttons: "Pre-K", "K", "1st" */
  short: string;
  /** Full label: "Pre-K", "Kindergarten", "Grade 1" */
  name: string;
}

export type OperationId = 'add' | 'sub' | 'mix';
export type LevelId = 'starter' | 'easy' | 'medium' | 'hard' | 'impossible' | 'super';
export type RegroupId = 'off' | 'on' | 'mix';
export type StrategyId = 'frame' | 'bond' | 'line' | 'blocks' | 'stack' | 'word' | 'tape' | 'mix';
export type QuestionCount = 10 | 20 | 30 | 40;

export interface MathLevel {
  id: LevelId;
  label: string;
  /** "2-digit · within 100" */
  digits: string;
  /** "Grades 1 to 2" */
  fits: string;
  /** Shown instead of digits when making a ten is off (Easy: "1-digit · within 10") */
  digitsNoTen?: string;
}

/** What a grade sees in Math setup. Anything else is hidden (PLAN.md section 3c). */
export interface GradeFit {
  levels: LevelId[];
  strategies: StrategyId[];
  /** Show "Make or break a ten"; when false it is always Off */
  regroup: boolean;
}

export interface MathCurriculum {
  operations: { id: OperationId; label: string; name: string }[];
  levels: MathLevel[];
  regroup: { id: RegroupId; label: string }[];
  /** levels: where a strategy works (ten frames only fit numbers to 20). note: shown when it is greyed out. */
  strategies: { id: StrategyId; label: string; levels: LevelId[]; note?: string }[];
  counts: QuestionCount[];
  /** Starting choices for a kid in each grade */
  defaults: Record<GradeId, { level: LevelId; regroup: RegroupId; strategy: StrategyId }>;
  fit: Record<GradeId, GradeFit>;
  /** What to practice, in the order shown. "addsub" is add and subtract (the settings above); the rest are Phase 8 topics. */
  topics: MathTopic[];
}

/** A math topic (time, money…). A grade with no focus list does not see it. */
export interface MathTopic {
  id: string;
  label: string;
  /** A short line under the label */
  note?: string;
  /** Focus lists by grade, in the order taught. Absent for add and subtract (every grade). */
  focus?: Partial<Record<GradeId, Focus[]>>;
}

export type SkillId = 'letters' | 'sounds' | 'phonics' | 'sight' | 'reading' | 'grammar' | 'vocab';

export interface Focus {
  id: string;
  label: string;
}

export interface EnglishSkill {
  id: SkillId;
  label: string;
  /** Focus lists by grade, in the order taught. A grade with no list does not cover the skill. */
  focus: Partial<Record<GradeId, Focus[]>>;
  example: { question: string; answer: string };
}

export interface EnglishCurriculum {
  skills: EnglishSkill[];
}

/** A Science topic (sky, weather, living things…). A grade with no focus list does not see it. PLAN.md section 7b. */
export interface ScienceTopic {
  id: string;
  label: string;
  /** Focus lists by grade, in the order taught. std: the Georgia standard ("SKP1", "CD-SC4"). */
  focus: Partial<Record<GradeId, (Focus & { std: string })[]>>;
}

export interface ScienceCurriculum {
  topics: ScienceTopic[];
}

export interface Curriculum {
  id: string;
  /** Shown in the header chip */
  label: string;
  grades: Grade[];
  math: MathCurriculum;
  english: EnglishCurriculum;
  science: ScienceCurriculum;
}
