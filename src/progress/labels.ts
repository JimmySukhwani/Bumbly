import { curriculum, type GradeId } from '../curriculum';
import type { EnglishSettings, MathSettings, ScienceSettings } from '../profiles/model';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function mathTopic(m: MathSettings, grade: GradeId) {
  if (m.topic && m.topic !== 'addsub') {
    const t = curriculum.math.topics.find((x) => x.id === m.topic);
    const f = t?.focus?.[grade]?.find((x) => x.id === m.focus);
    return { grade, topic: `${m.topic}:${m.focus}`, label: `${t?.label ?? m.topic} · ${f?.label ?? m.focus}` };
  }
  const op = curriculum.math.operations.find((o) => o.id === m.operation)?.name ?? m.operation;
  const level = curriculum.math.levels.find((l) => l.id === m.level)?.label ?? m.level;
  return { grade, topic: `${m.operation}:${m.level}`, label: `${cap(op)} · ${level}` };
}

export function englishTopic(e: EnglishSettings) {
  const skill = curriculum.english.skills.find((s) => s.id === e.skill);
  const focus = skill?.focus[e.grade]?.find((f) => f.id === e.focus);
  return { grade: e.grade, topic: `${e.skill}:${e.focus}`, label: `${skill?.label ?? e.skill} · ${focus?.label ?? e.focus}` };
}

export function scienceTopic(s: ScienceSettings, grade: GradeId) {
  const t = curriculum.science.topics.find((x) => x.id === s.topic);
  const f = t?.focus[grade]?.find((x) => x.id === s.focus);
  return { grade, topic: `science:${s.focus}`, label: `${t?.label ?? s.topic} · ${f?.label ?? s.focus}` };
}
