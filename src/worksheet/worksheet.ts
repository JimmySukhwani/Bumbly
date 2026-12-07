// A printable worksheet: the same questions as on-screen practice, worded for paper,
// laid out by question type, with an answer key.

import { curriculum } from '../curriculum';
import { generateEnglishSet } from '../english/generator';
import { sayText } from '../english/helpers';
import type { EnglishQuestion, Passage } from '../english/types';
import { formatNumber, generateSet, type MathQuestion } from '../math/generator';
import { strategyLabel, type Kid } from '../profiles/model';
import { assignStrategies, type ViewStrategy } from '../practice/session';
import { englishTopic, mathTopic, scienceTopic } from '../progress/labels';
import { ADD_SUB, generateTopicSet } from '../topics/registry';
import type { TopicQuestion, VisualKind } from '../topics/types';

export type Size = 'quarter' | 'third' | 'half' | 'full';

export interface MathItem {
  kind: 'math';
  n: number;
  q: MathQuestion;
  strategy: ViewStrategy;
  size: Size;
}

export interface EnglishItem {
  kind: 'english';
  n: number;
  q: EnglishQuestion;
  /** The instruction, worded for paper ("circle", "write") */
  text: string;
  /** What a grown-up reads out, when the question is only spoken on screen */
  readAloud?: string;
  /** Print this story or article before the question (first question about it) */
  passage?: Passage;
  size: Size;
}

/** A Phase 8 math topic question (time, money, shapes…). */
export interface TopicItem {
  kind: 'topic';
  n: number;
  q: TopicQuestion;
  size: Size;
}

export type Item = MathItem | EnglishItem | TopicItem;

export interface Worksheet {
  subject: 'math' | 'english' | 'science';
  /** "Addition · Medium" */
  title: string;
  /** "Grade 2 · Stacking" */
  detail: string;
  items: Item[];
  /** One line per question, in order: "47 + 38 = 85" */
  key: string[];
  /** How many questions the settings asked for (a sheet drops exact repeats, so it can be shorter) */
  requested: number;
}

const MATH_SIZE: Record<ViewStrategy, Size> = {
  stack: 'quarter',
  bond: 'third',
  frame: 'half',
  blocks: 'half',
  line: 'full',
  word: 'full',
  tape: 'half',
};

const MIX_ORDER: ViewStrategy[] = ['stack', 'bond', 'frame', 'blocks', 'line', 'word', 'tape'];

export function mathKey(q: MathQuestion): string {
  return `${formatNumber(q.a)} ${q.op === '+' ? '+' : '−'} ${formatNumber(q.b)} = ${formatNumber(q.answer)}`;
}

/** On-screen words, made right for paper: tap → circle, build → write. */
export function paperText(text: string): string {
  return text
    .replace(/\btap\b/g, 'circle')
    .replace(/\bTap\b/g, 'Circle')
    .replace(/^Build the word/, 'Write the word');
}

/** The question is only spoken on screen ("Listen, then tap the letter"), so a grown-up reads it. */
function needsReading(q: EnglishQuestion): boolean {
  return /^Listen\b|you hear/i.test(q.prompt.text);
}

function readAloudFor(q: EnglishQuestion): string | undefined {
  if (!needsReading(q)) return undefined;
  return paperText(sayText(q.prompt.say).replace(/\s*…\s*/g, ' ').trim());
}

function englishSize(q: EnglishQuestion): Size {
  if (q.kind === 'build') return q.chunks && q.slots.length > 2 ? 'full' : 'half';
  if (q.layout === 'sentences' || q.passage || (q.sentence && q.sentence.length > 40)) return 'full';
  if (q.layout === 'pictures' && q.options.length > 3) return 'full';
  return 'half';
}

/** Questions about the same story sit together, so each story prints once. */
function groupByPassage(qs: EnglishQuestion[]): EnglishQuestion[] {
  const order: string[] = [];
  const groups = new Map<string, EnglishQuestion[]>();
  for (const q of qs) {
    const id = q.kind === 'pick' && q.passage ? q.passage.title : `\u0000${q.key}`;
    if (!groups.has(id)) {
      groups.set(id, []);
      order.push(id);
    }
    groups.get(id)!.push(q);
  }
  return order.flatMap((id) => groups.get(id)!);
}

const gradeName = (id: string) => curriculum.grades.find((g) => g.id === id)?.name ?? id;

export function mathWorksheet(kid: Kid, seed: number): Worksheet {
  const m = kid.math;
  const qs = generateSet({ ...m, seed });
  const strategies = assignStrategies(m.strategy, m.level, qs.length, seed, kid.grade, m.mixOf);
  let list = qs.map((q, i) => ({ q, strategy: strategies[i] }));
  // A mixed sheet groups each kind together, so same-size problems fill whole rows.
  if (m.strategy === 'mix') list = [...list].sort((x, y) => MIX_ORDER.indexOf(x.strategy) - MIX_ORDER.indexOf(y.strategy));
  // 5–6 digit stacked problems need a wider cell than the usual quarter.
  const sizeOf = (q: MathQuestion, s: ViewStrategy): Size => (s === 'blocks' && Math.max(q.a, q.b) >= 100 ? 'full' : s === 'stack' && Math.max(q.a, q.b) >= 10000 ? 'third' : MATH_SIZE[s]);
  const items: MathItem[] = list.map(({ q, strategy }, i) => ({ kind: 'math', n: i + 1, q, strategy, size: sizeOf(q, strategy) }));
  const strategy = strategyLabel(m);
  return {
    subject: 'math',
    title: mathTopic(m, kid.grade).label,
    detail: [gradeName(kid.grade), strategy].filter(Boolean).join(' · '),
    items,
    key: items.map((i) => mathKey(i.q)),
    requested: m.count,
  };
}

export function englishWorksheet(kid: Kid, seed: number): Worksheet {
  const e = kid.english;
  // On screen a repeat is fine practice; on paper the same question twice looks like a mistake.
  const seen = new Set<string>();
  const unique = generateEnglishSet({ ...e, seed, kidName: kid.name }).filter((q) => {
    const id = `${q.kind === 'pick' ? (q.passage?.title ?? '') : ''}|${q.prompt.text}|${q.summary}`;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const qs = groupByPassage(unique);
  let lastPassage = '';
  const items: EnglishItem[] = qs.map((q, i) => {
    const passage = q.kind === 'pick' ? q.passage : undefined;
    const first = !!passage && passage.title !== lastPassage;
    if (passage) lastPassage = passage.title;
    return {
      kind: 'english',
      n: i + 1,
      q,
      text: paperText(q.prompt.text),
      readAloud: readAloudFor(q),
      passage: first ? passage : undefined,
      size: englishSize(q),
    };
  });
  return {
    subject: 'english',
    title: englishTopic(e).label,
    detail: gradeName(e.grade),
    items,
    key: qs.map((q) => q.summary),
    requested: e.count,
  };
}

/** Pictures that need the whole width of the sheet. */
const WIDE: VisualKind[] = ['numberline', 'sequence', 'picgraph', 'bargraph', 'ruler', 'lengths', 'units', 'tenframes', 'money', 'tape', 'tally', 'lineplot', 'pvchart'];

function topicSize(q: TopicQuestion): Size {
  if (q.visual && WIDE.includes(q.visual.kind)) return 'full';
  if (q.visual?.kind === 'objects' && q.visual.groups.length > 1) return 'full';
  if (q.kind === 'pick' && q.options.some((o) => o.visual)) return 'full';
  if (q.kind === 'pick' && q.options.some((o) => (o.text ?? '').length > 14)) return 'full';
  return 'half';
}

export function topicWorksheet(kid: Kid, seed: number): Worksheet {
  const science = kid.subject === 'science';
  const m = science ? kid.science : kid.math;
  // On paper the same question twice looks like a mistake, so no repeats.
  const qs = generateTopicSet({ focus: m.focus, count: m.count, seed, repeats: false });
  // Same-size questions sit together, so half-width ones fill whole rows.
  const ordered = [...qs.filter((q) => topicSize(q) === 'half'), ...qs.filter((q) => topicSize(q) === 'full')];
  const items: TopicItem[] = ordered.map((q, i) => ({ kind: 'topic', n: i + 1, q, size: topicSize(q) }));
  const t = science ? scienceTopic(kid.science, kid.grade) : mathTopic(kid.math, kid.grade);
  return {
    subject: science ? 'science' : 'math',
    title: t.label,
    detail: gradeName(kid.grade),
    items,
    key: items.map((i) => i.q.summary),
    requested: m.count,
  };
}

export function makeWorksheet(kid: Kid, seed: number): Worksheet {
  if (kid.subject === 'science') return topicWorksheet(kid, seed);
  if (kid.subject === 'math') return kid.math.topic && kid.math.topic !== ADD_SUB ? topicWorksheet(kid, seed) : mathWorksheet(kid, seed);
  return englishWorksheet(kid, seed);
}
