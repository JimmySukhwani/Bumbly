import { curriculum as defaultCurriculum, type Curriculum } from '../curriculum';
import { englishReady, generateEnglishSet, sayText } from '../english/generator';
import { formatNumber, generateSet } from '../math/generator';
import { focusList, type EnglishSettings, type MathSettings } from './model';

export interface SetSummary {
  title: string;
  detail: string;
}

export function mathSummary(m: MathSettings, c: Curriculum = defaultCurriculum): SetSummary {
  const level = c.math.levels.find((l) => l.id === m.level)!;
  const op = c.math.operations.find((o) => o.id === m.operation)!;
  const strategy = c.math.strategies.find((s) => s.id === m.strategy)!;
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
    detail: `${regroup} · Strategy: ${strategy.label} · Fits ${level.fits}`,
  };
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
  if (englishReady(e)) {
    const q = generateEnglishSet({ ...e, count: 1, seed })[0];
    // The spoken words tell a parent more than the screen text ("Find the letter O").
    return { question: sayText(q.prompt.say), answer: q.summary, ready: true };
  }
  return { ...c.english.skills.find((s) => s.id === e.skill)!.example, ready: false };
}
