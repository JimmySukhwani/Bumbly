import { curriculum as defaultCurriculum, type Curriculum, type GradeId } from '../curriculum';
import { generateTopicSet } from '../topics/registry';
import { answerOf } from '../topics/session';
import { englishReady, generateEnglishSet, sayText } from '../english/generator';
import { formatNumber, generateSet } from '../math/generator';
import { makeTraceSet, isTraceFocus } from '../trace/set';
import { focusList, pickedStrategies, strategyLabel, type EnglishSettings, type MathSettings, type ScienceSettings } from './model';

export interface SetSummary {
  title: string;
  detail: string;
}

export function mathSummary(m: MathSettings, c: Curriculum = defaultCurriculum): SetSummary {
  const level = c.math.levels.find((l) => l.id === m.level)!;
  const op = c.math.operations.find((o) => o.id === m.operation)!;
  const strategy = strategyLabel(m, c);
  const regroup = {
    off: 'No making or breaking a ten',
    on:
      m.operation === 'sub'
        ? 'Break a ten (borrowing)'
        : m.operation === 'add'
          ? 'Make a ten (carrying)'
          : 'Make or break a ten',
    mix: 'Some make or break a ten',
  }[m.regroup];
  return {
    title: `${m.count} questions of ${m.regroup === 'off' && level.digitsNoTen ? level.digitsNoTen : level.digits} ${op.name}`,
    detail: `${regroup} · Strateg${pickedStrategies(m) === 'all' || pickedStrategies(m).length > 1 ? 'ies' : 'y'}: ${strategy} · Fits ${level.fits}`,
  };
}

/** A Phase 8 topic set: "20 questions · Time", "Hour and half hour · Grade 1". */
export function topicSummary(m: MathSettings, grade: GradeId, c: Curriculum = defaultCurriculum): SetSummary {
  const t = c.math.topics.find((x) => x.id === m.topic);
  const f = t?.focus?.[grade]?.find((x) => x.id === m.focus);
  const g = c.grades.find((x) => x.id === grade);
  return { title: `${m.count} questions · ${t?.label ?? m.topic}`, detail: `${f?.label ?? m.focus} · ${g?.name ?? grade}` };
}

export function scienceSummary(s: ScienceSettings, grade: GradeId, c: Curriculum = defaultCurriculum): SetSummary {
  const t = c.science.topics.find((x) => x.id === s.topic);
  const f = t?.focus[grade]?.find((x) => x.id === s.focus);
  const g = c.grades.find((x) => x.id === grade);
  return { title: `${s.count} questions · ${t?.label ?? s.topic}`, detail: `${f?.label ?? s.focus} · ${g?.name ?? grade}` };
}

/** One real question from a topic focus, with its answer. */
export function topicExample(focus: string, seed: number) {
  const [q] = generateTopicSet({ focus, count: 1, seed });
  return q ? { q, answer: answerOf(q) } : null;
}

/** One question made by the real generator, so the example matches the set. */
export function mathExample(m: MathSettings, seed: number) {
  // Taken from a full-size set so it is typical (a 1-question set over-picks special cases).
  const [q] = generateSet({ ...m, count: 10, seed });
  return { a: formatNumber(q.a), b: formatNumber(q.b), sign: q.op === '+' ? '+' : '−' };
}

export function englishSummary(e: EnglishSettings, c: Curriculum = defaultCurriculum): SetSummary {
  const skill = c.english.skills.find((s) => s.id === e.skill)!;
  const focus = focusList(e.grade, e.skill, c).find((f) => f.id === e.focus);
  const grade = c.grades.find((g) => g.id === e.grade)!;
  return {
    title: `${e.count} questions · ${skill.label}`,
    detail: `${focus?.label ?? ''} · ${grade.name}`,
  };
}

/** A real question from the generator when practice is built for the focus, else the skill's sample. */
export function englishExample(e: EnglishSettings, seed = 1, c: Curriculum = defaultCurriculum) {
  if (e.skill === 'letters' && isTraceFocus(e.focus)) {
    const [t] = makeTraceSet({ focus: e.focus, count: 1, seed });
    return { question: t.say, answer: t.summary, ready: true };
  }
  if (englishReady(e)) {
    const q = generateEnglishSet({ ...e, count: 1, seed })[0];
    // The spoken words tell a parent more than the screen text ("Find the letter O").
    return { question: sayText(q.prompt.say), answer: q.summary, ready: true };
  }
  return { ...c.english.skills.find((s) => s.id === e.skill)!.example, ready: false };
}
