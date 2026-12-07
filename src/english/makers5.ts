// Phase 5 makers: sight words, reading, grammar, vocabulary, and the rest of phonics.

import type { GradeId } from '../curriculum';
import { shuffle } from '../math/random';
import { COMPLEX, DESCRIBING, END_MARK, ENDINGS, JOINERS, LISTS, PLURALS, SENTENCES, TENSES, THERE, CAPITALS, type SentenceType } from './data/grammar';
import { READINGS, type Reading, type ReadingQuestion } from './data/reading';
import { OTHER_NAMES, SIGHT, TRICKY } from './data/sight';
import {
  AFFIXED,
  AFFIX_MEANING,
  AFFIX_TIP,
  ANTONYMS,
  CONTEXT,
  GROUPS,
  HOMOPHONES,
  HOMOPHONE_MEANING,
  LONG_WORDS,
  SHADES,
  SYLLABLE_TYPES,
  SYNONYMS,
  TWO_MEANINGS,
} from './data/vocab';
import { cap, choose, picture, plain, speakable, withAnswer, type Maker } from './helpers';
import type { Option, Prompt, SayPart } from './types';

const word = (w: string, say = false): Option => ({ id: w, text: w, say: say ? [w] : undefined });
const sentenceOpt = (s: string): Option => ({ id: s, text: s, say: [speakable(s)] });

/** Shows and says a question about a sentence: "I can ___ the birds. Which word fits?" */
function aboutSentence(sentence: string, question: string): Prompt {
  return { text: question, say: [speakable(sentence), { gap: 400 }, question] };
}

const optionCount = (grade: GradeId) => (grade === 'prek' ? 3 : grade === 'k' ? 3 : 4);

// ================= Sight words =================

type SightItem = { w: string; name?: boolean };

/** Wrong words that look like the right one: same first letter or same length. */
function lookalikeWords(w: string, list: string[]): string[] {
  const lw = w.toLowerCase();
  return list.filter((x) => x.toLowerCase() !== lw && (x[0].toLowerCase() === lw[0] || x.length === w.length));
}

function sightMaker(list: (grade: GradeId) => string[]): Maker<SightItem> {
  return {
    pool: (grade, ctx) => [...list(grade).map((w) => ({ w })), ...(grade === 'prek' && ctx.kidName ? [{ w: ctx.kidName, name: true }] : [])],
    id: (x) => (x.name ? 'my-name' : x.w),
    make: (x, rng, grade) => {
      const n = optionCount(grade) - 1;
      if (x.name) {
        const names = OTHER_NAMES.filter((o) => o.toLowerCase() !== x.w.toLowerCase());
        const others = choose(rng, n, names.filter((o) => o[0] === x.w[0]), names);
        const { options, answer } = withAnswer(rng, word(x.w), others.map((o) => word(o)));
        return {
          kind: 'pick',
          layout: 'words',
          prompt: plain('Find your name!'),
          hint: plain(`Your name starts with ${x.w[0].toUpperCase()}.`),
          summary: `Your name: ${x.w}`,
          options,
          answer,
        };
      }
      const all = list(grade);
      const others = choose(rng, n, lookalikeWords(x.w, all), all.filter((o) => o !== x.w));
      const { options, answer } = withAnswer(rng, word(x.w), others.map((o) => word(o)));
      return {
        kind: 'pick',
        layout: 'words',
        prompt: { text: 'Listen, then tap the word.', say: ['Find the word', { gap: 200 }, `${x.w}.`] },
        hint: { text: `It starts with the letter ${x.w[0]}.`, say: [`${x.w}. It starts with the letter ${x.w[0].toUpperCase()}.`] },
        summary: x.w,
        options,
        answer,
      };
    },
  };
}

const sightGrade = (g: 'prek' | 'k' | 'g1' | 'g2') => sightMaker(() => SIGHT[g]);

const tricky: Maker<(typeof TRICKY)[number]> = {
  pool: () => TRICKY,
  id: (t) => t.word,
  make: (t, rng) => {
    const { options, answer } = withAnswer(rng, word(t.word), t.wrong.map((w) => word(w)));
    return {
      kind: 'pick',
      layout: 'words',
      prompt: { text: 'Which spelling is right?', say: [`Which is the right way to spell ${t.word}?`] },
      hint: plain(t.tip),
      summary: `${t.word}: ${t.tip}`,
      options,
      answer,
    };
  },
};

// ================= Reading =================

type ReadingItem = { r: Reading; q: ReadingQuestion };

function passageText(r: Reading): string {
  return speakable([r.passage.title + '.', ...r.passage.paragraphs].join(' '));
}

function readingMaker(focus: string): Maker<ReadingItem> {
  return {
    pool: (grade) => {
      const of = (g: GradeId) => READINGS.filter((r) => r.grades.includes(g)).flatMap((r) => r.questions.filter((q) => q.focus === focus).map((q) => ({ r, q })));
      // Grades 4–5 read grade 3 stories for a focus that has none of its own yet.
      const own = of(grade);
      return own.length || (grade !== 'g4' && grade !== 'g5') ? own : of('g3');
    },
    id: (x) => `${x.r.id}-${x.r.questions.indexOf(x.q)}`,
    make: ({ r, q }, rng, grade) => {
      const opts: Option[] = q.options.map((o) =>
        typeof o === 'string' ? sentenceOpt(o) : { id: o[1], emoji: o[0], text: o[1], say: [o[1]] },
      );
      const { options, answer } = withAnswer(rng, opts[0], opts.slice(1));
      // Young readers hear the story first; older ones read it (or tap "Read to me").
      const readAloud = grade === 'prek' || grade === 'k';
      const say: SayPart[] = readAloud ? [passageText(r), { gap: 700 }, q.q] : [q.q];
      const right = q.options[0];
      return {
        kind: 'pick',
        layout: typeof right === 'string' ? 'sentences' : 'pictures',
        passage: r.passage,
        prompt: { text: q.q, say },
        hint: plain(q.hint),
        summary: `${q.q} ${typeof right === 'string' ? right : cap(right[1])}.`.replace(/([.?!])\.$/, '$1'),
        options,
        answer,
      };
    },
  };
}

// ================= Grammar =================

/** Wrong ways to use capitals in a sentence. */
function capitalMistakes(s: string): string[] {
  const words = s.split(' ');
  const out = new Set<string>();
  out.add(s.charAt(0).toLowerCase() + s.slice(1));
  words.forEach((w, i) => {
    if (i === 0) return;
    if (/^[A-Z]/.test(w)) out.add(words.map((x, j) => (j === i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(' '));
    else if (/^[a-z]{3,}/.test(w)) out.add(words.map((x, j) => (j === i ? cap(x) : x)).join(' '));
  });
  out.delete(s);
  return [...out];
}

const capitals: Maker<string> = {
  pool: () => CAPITALS,
  id: (s) => s,
  make: (s, rng) => {
    const mistakes = capitalMistakes(s);
    // Always include the missing first capital; it is the main rule.
    const wrong = [mistakes[0], ...choose(rng, 1, mistakes.slice(1))];
    const { options, answer } = withAnswer(rng, sentenceOpt(s), wrong.map(sentenceOpt));
    const hasName = s.split(' ').slice(1).some((w) => /^[A-Z]/.test(w));
    return {
      kind: 'pick',
      layout: 'sentences',
      prompt: plain('Which sentence has capital letters in the right places?'),
      hint: plain(hasName ? 'A sentence starts with a capital. Names and the word I get a capital too.' : 'A sentence starts with a capital letter. Other words don’t need one.'),
      summary: s,
      options,
      answer,
    };
  },
};

const TYPE_HINT: Record<SentenceType, string> = {
  telling: 'It tells something. A telling sentence ends with a period.',
  asking: 'It asks something. An asking sentence ends with a question mark.',
  exclaiming: 'It shows a strong feeling. It ends with an exclamation mark.',
  command: 'It tells someone what to do. It ends with a period.',
};

const MARK_NAME: Record<string, string> = { '.': 'period', '?': 'question mark', '!': 'exclamation mark' };

const endMarks: Maker<(typeof SENTENCES)[number]> = {
  pool: () => SENTENCES,
  id: (x) => x.text,
  make: (x) => {
    const marks = ['.', '?', '!'];
    const right = END_MARK[x.type];
    return {
      kind: 'pick',
      layout: 'letters',
      sentence: `${x.text} ___`,
      prompt: { text: 'Which mark goes at the end?', say: [x.text, { gap: 400 }, 'Which mark goes at the end?'] },
      hint: plain(TYPE_HINT[x.type]),
      summary: `${x.text}${right}`,
      options: marks.map((m) => ({ id: m, letter: m, say: [MARK_NAME[m]] })),
      answer: marks.indexOf(right),
    };
  },
};

const TYPE_LABEL: Record<SentenceType, string> = { telling: 'telling', asking: 'asking', exclaiming: 'exclaiming', command: 'command' };

const sentenceTypes: Maker<(typeof SENTENCES)[number]> = {
  pool: () => SENTENCES,
  id: (x) => x.text,
  make: (x) => {
    const full = `${x.text}${END_MARK[x.type]}`;
    const types: SentenceType[] = ['telling', 'asking', 'exclaiming', 'command'];
    return {
      kind: 'pick',
      layout: 'words',
      sentence: full,
      prompt: aboutSentence(full, 'What kind of sentence is this?'),
      hint: plain('Telling sentences tell. Asking sentences ask. Exclaiming sentences show strong feeling. Commands tell someone what to do.'),
      summary: `${full} is ${x.type === 'command' ? 'a command' : `a ${TYPE_LABEL[x.type]} sentence`}`,
      options: types.map((t) => word(TYPE_LABEL[t], true)),
      answer: types.indexOf(x.type),
    };
  },
};

const plurals: Maker<(typeof PLURALS)[number]> = {
  pool: () => PLURALS,
  id: (p) => p.one,
  make: (p, rng) => {
    const es = p.many.endsWith('es');
    const wrong = es ? `${p.one}s` : `${p.one}es`;
    const { options, answer } = withAnswer(rng, word(p.many), [word(wrong), word(p.one)]);
    const sentence = `One ${p.one}, two ___.`;
    return {
      kind: 'pick',
      layout: 'words',
      subject: p.emoji ? { emoji: p.emoji, say: [p.one] } : undefined,
      sentence,
      prompt: aboutSentence(sentence, 'Which word means more than one?'),
      hint: plain('Add -es to words that end in s, x, sh or ch. Add -s to the others.'),
      summary: `one ${p.one}, two ${p.many}`,
      options,
      answer,
    };
  },
};

const addS = (v: string) => (/(sh|ch|s|x)$/.test(v) ? `${v}es` : `${v}s`);

const endings: Maker<(typeof ENDINGS)[number]> = {
  pool: () => ENDINGS,
  id: (x) => x.sentence,
  make: (x, rng) => {
    const right = `${x.verb}${x.ending}`;
    const other = `${x.verb}${x.ending === 'ed' ? 'ing' : 'ed'}`;
    const { options, answer } = withAnswer(rng, word(right), [word(other), word(addS(x.verb))]);
    return {
      kind: 'pick',
      layout: 'words',
      sentence: x.sentence,
      prompt: aboutSentence(x.sentence, 'Which word fits?'),
      hint: plain(x.ending === 'ed' ? 'It already happened, so add -ed.' : 'It is happening now, so add -ing.'),
      summary: x.sentence.replace('___', right),
      options,
      answer,
    };
  },
};

type DescribeItem = { s: string; ask: 'a' | 'd' };
const TAG = /\{([anvd]):([^}]+)\}/g;
const plainSentence = (s: string) => s.replace(TAG, '$2');
const tagged = (s: string, t: string) => [...s.matchAll(TAG)].find((m) => m[1] === t)![2];

const adjectivesAdverbs: Maker<DescribeItem> = {
  pool: () => DESCRIBING.flatMap((s) => [{ s, ask: 'a' as const }, { s, ask: 'd' as const }]),
  id: (x) => `${x.ask}-${x.s}`,
  make: ({ s, ask }, rng) => {
    const words = ['a', 'n', 'v', 'd'].map((t) => tagged(s, t));
    const right = tagged(s, ask);
    const { options, answer } = withAnswer(rng, word(right), words.filter((w) => w !== right).map((w) => word(w)));
    const text = plainSentence(s);
    const q = ask === 'a' ? 'Which word is an adjective? It describes a noun.' : 'Which word is an adverb? It tells how.';
    return {
      kind: 'pick',
      layout: 'words',
      sentence: text,
      prompt: aboutSentence(text, q),
      hint: plain(
        ask === 'a'
          ? `An adjective tells what kind. What kind of ${tagged(s, 'n')}?`
          : `An adverb tells how something happens. Find the word that tells how the ${tagged(s, 'n')} ${tagged(s, 'v')}. Adverbs often end in -ly.`,
      ),
      summary: `${right} is ${ask === 'a' ? 'an adjective' : 'an adverb'}`,
      options,
      answer,
    };
  },
};

const listCommas: Maker<(typeof LISTS)[number]> = {
  pool: () => LISTS,
  id: (x) => x.start,
  make: (x, rng) => {
    const [a, b, c] = x.items;
    const right = `${x.start} ${a}, ${b}, and ${c}.`;
    const wrong = [`${x.start} ${a} ${b} and ${c}.`, `${x.start}, ${a} ${b}, and ${c}.`];
    const { options, answer } = withAnswer(rng, sentenceOpt(right), wrong.map(sentenceOpt));
    return {
      kind: 'pick',
      layout: 'sentences',
      prompt: plain('Which sentence uses commas the right way?'),
      hint: plain('Put a comma after each thing in the list, before the word and.'),
      summary: right,
      options,
      answer,
    };
  },
};

const JOIN_WRONG: Record<string, string[]> = { and: ['but', 'or'], but: ['so', 'or'], so: ['but', 'or'], or: ['so', 'but'] };
const JOIN_HINT = 'And adds more. But shows something different. So tells what happened because of it. Or gives a choice.';

const compound: Maker<(typeof JOINERS)[number]> = {
  pool: () => JOINERS,
  id: (x) => x.sentence,
  make: (x, rng) => {
    const { options, answer } = withAnswer(rng, word(x.answer), JOIN_WRONG[x.answer].map((w) => word(w)));
    return {
      kind: 'pick',
      layout: 'words',
      sentence: x.sentence,
      prompt: aboutSentence(x.sentence, 'Which word joins the two parts?'),
      hint: plain(JOIN_HINT),
      summary: x.sentence.replace('___', x.answer),
      options,
      answer,
    };
  },
};

const THERE_HINT = 'There is a place. Their means it belongs to them. They’re means they are.';

const thereTheir: Maker<(typeof THERE)[number]> = {
  pool: () => THERE,
  id: (x) => x.sentence,
  make: (x, rng) => {
    const atStart = x.sentence.startsWith('___');
    const show = (w: string) => (atStart ? cap(w) : w);
    const all = ['there', 'their', 'they’re'];
    const { options, answer } = withAnswer(rng, word(show(x.answer)), all.filter((w) => w !== x.answer).map((w) => word(show(w))));
    return {
      kind: 'pick',
      layout: 'words',
      sentence: x.sentence,
      prompt: aboutSentence(x.sentence, 'Which word fits?'),
      hint: plain(THERE_HINT),
      summary: x.sentence.replace('___', show(x.answer)),
      options,
      answer,
    };
  },
};

const TENSE_HINT: Record<string, string> = {
  past: 'It already happened, so use the past tense.',
  present: 'It happens every time, so use the present tense.',
  future: 'It has not happened yet, so use the future tense.',
};

const verbTense: Maker<(typeof TENSES)[number]> = {
  pool: () => TENSES,
  id: (x) => x.sentence,
  make: (x, rng) => {
    const { options, answer } = withAnswer(rng, word(x.forms[0]), x.forms.slice(1).map((w) => word(w)));
    const when = x.sentence.split(',')[0];
    return {
      kind: 'pick',
      layout: 'words',
      sentence: x.sentence,
      prompt: aboutSentence(x.sentence, 'Which verb fits?'),
      hint: plain(`Look at the time words: “${when}”. ${TENSE_HINT[x.tense]}`),
      summary: x.sentence.replace('___', x.forms[0]),
      options,
      answer,
    };
  },
};

const JOIN_MEANING: Record<string, string> = {
  because: 'because tells why',
  although: 'although shows a surprise',
  if: 'if means only when',
  before: 'before means earlier',
  while: 'while means at the same time',
  when: 'when tells the time',
  until: 'until means up to the time',
  unless: 'unless means if not',
  'in case': 'in case means to be ready if',
  since: 'since tells why',
};

const complex: Maker<(typeof COMPLEX)[number]> = {
  pool: () => COMPLEX,
  id: (x) => x.sentence,
  make: (x, rng) => {
    const { options, answer } = withAnswer(rng, word(x.words[0]), x.words.slice(1).map((w) => word(w)));
    const meanings = x.words.map((w) => JOIN_MEANING[w.toLowerCase()]).filter(Boolean);
    return {
      kind: 'pick',
      layout: 'words',
      sentence: x.sentence,
      prompt: aboutSentence(x.sentence, 'Which word makes the sentence make sense?'),
      hint: plain(`Read the sentence with each word. ${cap(meanings.join('; '))}.`),
      summary: x.sentence.replace('___', x.words[0]),
      options,
      answer,
    };
  },
};

// ================= Vocabulary =================

type SortItem = { g: number; i: number; odd: boolean };

const sort: Maker<SortItem> = {
  pool: (grade) =>
    GROUPS.flatMap((grp, g) =>
      grp.items.flatMap((_, i) => [{ g, i, odd: false }, ...(grade === 'prek' ? [] : [{ g, i, odd: true }])]),
    ),
  id: (x) => `${x.odd ? 'odd' : 'is'}-${x.g}-${x.i}`,
  make: ({ g, i, odd }, rng) => {
    const group = GROUPS[g];
    const pic = ([w, e]: [string, string]) => picture(w, e);
    const otherItems = GROUPS.filter((_, j) => j !== g).flatMap((o) => o.items);
    if (odd) {
      // "Which one does not belong?" Three from the group, one from another.
      const odd1 = choose(rng, 1, otherItems)[0];
      const same = choose(rng, 3, group.items);
      const { options, answer } = withAnswer(rng, pic(odd1), same.map(pic));
      const oddGroup = GROUPS.find((o) => o.items.includes(odd1))!;
      return {
        kind: 'pick',
        layout: 'pictures',
        prompt: plain('Which one does not belong?'),
        hint: plain(`Three of them are ${group.name}.`),
        summary: `${odd1[0]} is not one of the ${group.name}; it is ${oddGroup.one}`,
        options,
        answer,
      };
    }
    // "Which one is a fruit?" One from the group, others from two different groups.
    const groups = choose(rng, 2, GROUPS.filter((_, j) => j !== g));
    const others = groups.map((o) => choose(rng, 1, o.items)[0]);
    const { options, answer } = withAnswer(rng, pic(group.items[i]), others.map(pic));
    return {
      kind: 'pick',
      layout: 'pictures',
      prompt: plain(`Which one is ${group.one}?`),
      hint: plain(`Tap each picture to hear its name. Which one is ${group.one}?`),
      summary: `${group.items[i][0]} is ${group.one}`,
      options,
      answer,
    };
  },
};

type SenseItem = { w: number; s: 0 | 1 };

const twoMeanings: Maker<SenseItem> = {
  pool: () => TWO_MEANINGS.flatMap((_, w) => [{ w, s: 0 as const }, { w, s: 1 as const }]),
  id: (x) => `${x.w}-${x.s}`,
  make: ({ w, s }, rng) => {
    const entry = TWO_MEANINGS[w];
    const [rightEmoji, rightMeaning, sentence] = entry.senses[s];
    const [otherEmoji, otherMeaning] = entry.senses[1 - s];
    const used = new Set([rightEmoji, otherEmoji]);
    const spare = TWO_MEANINGS.filter((_, j) => j !== w)
      .flatMap((e) => e.senses)
      .filter((x) => !used.has(x[0]));
    const third = choose(rng, 1, spare)[0];
    const opt = (e: string, meaning: string): Option => ({ id: e, emoji: e, say: [meaning] });
    const { options, answer } = withAnswer(rng, opt(rightEmoji, rightMeaning), [opt(otherEmoji, otherMeaning), opt(third[0], third[1])]);
    const shown = sentence.replace(new RegExp(`\\b(${entry.word})\\b`, 'i'), '**$1**');
    return {
      kind: 'pick',
      layout: 'pictures',
      sentence: shown,
      prompt: aboutSentence(shown, `Which picture shows what ${entry.word} means here?`),
      hint: plain(`${cap(entry.word)} can mean two things. Tap each picture to hear what it means, then read the sentence again.`),
      summary: `${entry.word}: ${rightMeaning}`,
      options,
      answer,
    };
  },
};

// Words that would also be right, so they can't be wrong choices.
const EXTRA_RELATED: [string, string][] = [['hard', 'easy'], ['hard', 'simple'], ['soft', 'loud'], ['quiet', 'yell'], ['quiet', 'shout']];

function linked(pairs: [string, string][], w: string): string[] {
  return pairs.filter((p) => p.includes(w)).map((p) => (p[0] === w ? p[1] : p[0]));
}
/** Everything that means the same as w, or the opposite, one step on. */
function related(w: string): Set<string> {
  const same = [w, ...linked(SYNONYMS, w)];
  const opposite = same.flatMap((x) => linked(ANTONYMS, x));
  const out = new Set([...same, ...opposite, ...opposite.flatMap((x) => linked(SYNONYMS, x)), ...same.flatMap((x) => linked(EXTRA_RELATED, x))]);
  return out;
}
const ALL_PAIR_WORDS = [...new Set([...SYNONYMS, ...ANTONYMS].flat())];

type PairItem = { a: string; b: string; same: boolean };

const synonymsAntonyms: Maker<PairItem> = {
  pool: () => [
    ...SYNONYMS.flatMap(([a, b]) => [{ a, b, same: true }, { a: b, b: a, same: true }]),
    ...ANTONYMS.flatMap(([a, b]) => [{ a, b, same: false }, { a: b, b: a, same: false }]),
  ],
  id: (x) => `${x.same ? 'syn' : 'ant'}-${x.a}`,
  make: ({ a, b, same }, rng) => {
    const avoid = related(a);
    const near = (same ? linked(ANTONYMS, a) : linked(SYNONYMS, a)).filter((x) => x !== b);
    const pool = ALL_PAIR_WORDS.filter((x) => !avoid.has(x));
    const others = choose(rng, 2, near.filter((x) => !avoid.has(x)), pool);
    const { options, answer } = withAnswer(rng, word(b, true), others.map((o) => word(o, true)));
    return {
      kind: 'pick',
      layout: 'words',
      prompt: plain(same ? `Which word means the same as ${a}?` : `Which word is the opposite of ${a}?`),
      hint: plain(same ? `Try each word in a sentence in place of ${a}. Does it mean the same thing?` : `Opposites mean very different things, like up and down.`),
      summary: `${a} ${same ? 'means the same as' : 'is the opposite of'} ${b}`,
      options,
      answer,
    };
  },
};

type ShadeItem = { quality: string; words: [string, string, string]; ask: 'strongest' | 'weakest' | 'order' };

const shades: Maker<ShadeItem> = {
  pool: (grade) => {
    // Grades 4–5 use the grade 3 lists until their own are written.
    const g3 = grade === 'g3' || grade === 'g4' || grade === 'g5';
    const asks: ShadeItem['ask'][] = g3 ? ['strongest', 'weakest', 'order'] : ['strongest', 'weakest'];
    return SHADES[g3 ? 'g3' : 'g1'].flatMap((s) => asks.map((ask) => ({ ...s, ask })));
  },
  id: (x) => `${x.ask}-${x.words[1]}`,
  make: ({ quality, words, ask }, rng) => {
      const summary = `${words.join(' → ')} (${quality})`;
      const hint = plain(`Say each word. Which one means just a little? Which one means a lot?`);
      if (ask === 'order') {
        return {
          kind: 'build',
          chunks: true,
          word: words.join(' '),
          slots: words.map((g) => ({ g })),
          tiles: shuffle(rng, [...words]),
          prompt: { text: `These words are about ${quality}. Put them in order, from a little to a lot.`, say: [`These words are about ${quality}. Put them in order, from a little to a lot.`] },
          hint,
          summary,
        };
      }
      const right = ask === 'strongest' ? words[2] : words[0];
      const { options, answer } = withAnswer(rng, word(right, true), words.filter((w) => w !== right).map((w) => word(w, true)));
      return {
        kind: 'pick',
        layout: 'words',
        prompt: plain(`These words are about ${quality}. Which word means the ${ask === 'strongest' ? 'most' : 'least'}?`),
        hint,
        summary,
        options,
        answer,
      };
  },
};

const affixMeaning = (x: (typeof AFFIXED)[number]) => AFFIX_MEANING[x.affix](x.root);

/** Wrong meanings use the same base word with another prefix or suffix, so the choice is about the affix. */
const OTHER_AFFIXES: Record<string, string[]> = {
  un: ['re', 'ful'],
  unv: ['re', 'less'],
  re: ['un', 'less'],
  ful: ['less', 're'],
  less: ['ful', 're'],
  er: ['re', 'less'],
  ly: ['less', 'un'],
};

const vocabPrefixSuffix: Maker<(typeof AFFIXED)[number]> = {
  pool: () => AFFIXED,
  id: (x) => x.word,
  make: (x, rng) => {
    const wrong = OTHER_AFFIXES[x.affix].map((a) => AFFIX_MEANING[a](x.root));
    const { options, answer } = withAnswer(rng, word(affixMeaning(x), true), wrong.map((m) => word(m, true)));
    return {
      kind: 'pick',
      layout: 'words',
      sentence: `**${x.word}**`,
      prompt: plain(`What does ${x.word} mean?`),
      hint: plain(`The base word is ${x.root}. ${AFFIX_TIP[x.affix]}`),
      summary: `${x.word} means ${affixMeaning(x)}`,
      options,
      answer,
    };
  },
};

const phonicsPrefixSuffix: Maker<(typeof AFFIXED)[number]> = {
  pool: () => AFFIXED,
  id: (x) => x.word,
  make: (x, rng) => {
    const others = AFFIXED.filter((o) => o.word !== x.word);
    const near = others.filter((o) => o.root === x.root || o.affix === x.affix);
    const picked = choose(rng, 2, near, others);
    const { options, answer } = withAnswer(rng, word(x.word, true), picked.map((o) => word(o.word, true)));
    const meaning = affixMeaning(x);
    return {
      kind: 'pick',
      layout: 'words',
      prompt: plain(`Which word means “${meaning}”?`),
      hint: plain(AFFIX_TIP[x.affix]),
      summary: `${x.word} means ${meaning}`,
      options,
      answer,
    };
  },
};

function contextMaker(): Maker<(typeof CONTEXT)['g2'][number]> {
  return {
    pool: (grade) => CONTEXT[grade === 'g3' || grade === 'g4' || grade === 'g5' ? 'g3' : 'g2'],
    id: (x) => x.word,
    make: (x, rng) => {
      const { options, answer } = withAnswer(rng, word(x.meanings[0], true), x.meanings.slice(1).map((m) => word(m, true)));
      return {
        kind: 'pick',
        layout: 'words',
        sentence: x.sentence,
        prompt: aboutSentence(x.sentence, `What does ${x.word} mean?`),
        hint: plain(`Look for the clue: “${x.clue}”.`),
        summary: `${x.word} means ${x.meanings[0]}`,
        options,
        answer,
      };
    },
  };
}

const homophones: Maker<(typeof HOMOPHONES)[number]> = {
  pool: () => HOMOPHONES,
  id: (x) => x.sentence,
  make: (x, rng) => {
    const { options, answer } = withAnswer(rng, word(x.words[0]), x.words.slice(1).map((w) => word(w)));
    return {
      kind: 'pick',
      layout: 'words',
      sentence: x.sentence,
      prompt: aboutSentence(x.sentence, 'Which word fits?'),
      hint: plain(x.words.map((w) => `${w}: ${HOMOPHONE_MEANING[w]}`).join('. ') + '.'),
      summary: x.sentence.replace('___', x.words[0]),
      options,
      answer,
    };
  },
};

// ================= Phonics (Grades 2 and 3) =================

type TypeItem = { t: number; w: string };

const syllableTypes: Maker<TypeItem> = {
  pool: () => SYLLABLE_TYPES.flatMap((st, t) => st.words.map((w) => ({ t, w }))),
  id: (x) => x.w,
  make: ({ t, w }, rng) => {
    const right = SYLLABLE_TYPES[t];
    const others = choose(rng, 2, SYLLABLE_TYPES.filter((_, j) => j !== t));
    const { options, answer } = withAnswer(rng, word(right.type), others.map((o) => word(o.type)));
    return {
      kind: 'pick',
      layout: 'words',
      sentence: `**${w}**`,
      prompt: { text: 'What kind of syllable is this?', say: [`${w}.`, { gap: 300 }, 'What kind of syllable is this?'] },
      hint: plain('Look at the end of the word. Does it end with a vowel? A silent e? Are two vowels together? Is there an r after the vowel?'),
      summary: `${w}: ${right.type}`,
      options,
      answer,
    };
  },
};

const multisyllable: Maker<(typeof LONG_WORDS)[number]> = {
  pool: () => LONG_WORDS,
  id: (x) => x.w,
  make: (x, rng) => {
    const otherChunks = [...new Set(LONG_WORDS.filter((o) => o.w !== x.w).flatMap((o) => o.chunks))].filter((c) => !x.chunks.includes(c));
    return {
      kind: 'build',
      chunks: true,
      word: x.w,
      emoji: x.emoji,
      slots: x.chunks.map((g) => ({ g })),
      tiles: shuffle(rng, [...x.chunks, ...choose(rng, 2, otherChunks)]),
      prompt: { text: 'Build the word from its parts.', say: ['Build the word', `${x.w}.`] },
      hint: { text: `Clap it: ${x.chunks.join(' … ')}`, say: ['Clap it.', ...x.chunks.flatMap((c, i) => (i ? [{ gap: 400 }, c] : [c]))] },
      summary: `${x.w}: ${x.chunks.join(' + ')}`,
    };
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MAKERS_5: Record<string, Maker<any>> = {
  'sight:first-words': sightGrade('prek'),
  'sight:k-words': sightGrade('k'),
  'sight:g1-words': sightGrade('g1'),
  'sight:g2-words': sightGrade('g2'),
  'sight:tricky': tricky,
  'reading:listen': readingMaker('listen'),
  'reading:characters-setting': readingMaker('characters-setting'),
  'reading:retell': readingMaker('retell'),
  'reading:main-topic': readingMaker('main-topic'),
  'reading:problem-solution': readingMaker('problem-solution'),
  'reading:topic-details': readingMaker('topic-details'),
  'reading:main-idea': readingMaker('main-idea'),
  'reading:sequence': readingMaker('sequence'),
  'reading:text-features': readingMaker('text-features'),
  'reading:idea-details': readingMaker('idea-details'),
  'reading:character-traits': readingMaker('character-traits'),
  'reading:cause-effect': readingMaker('cause-effect'),
  'reading:theme': readingMaker('theme'),
  'reading:summarize': readingMaker('summarize'),
  'reading:point-of-view': readingMaker('point-of-view'),
  'reading:text-structure': readingMaker('text-structure'),
  'reading:inference': readingMaker('inference'),
  'reading:compare-accounts': readingMaker('compare-accounts'),
  'reading:quote-evidence': readingMaker('quote-evidence'),
  'grammar:capitals': capitals,
  'grammar:end-marks': endMarks,
  'grammar:sentence-types': sentenceTypes,
  'grammar:plurals': plurals,
  'grammar:endings': endings,
  'grammar:adjectives-adverbs': adjectivesAdverbs,
  'grammar:list-commas': listCommas,
  'grammar:compound': compound,
  'grammar:there-their': thereTheir,
  'grammar:verb-tense': verbTense,
  'grammar:complex': complex,
  'vocab:sort': sort,
  'vocab:two-meanings': twoMeanings,
  'vocab:synonyms-antonyms': synonymsAntonyms,
  'vocab:shades': shades,
  'vocab:prefix-suffix': vocabPrefixSuffix,
  'vocab:context': contextMaker(),
  'vocab:homophones': homophones,
  'phonics:syllable-types': syllableTypes,
  'phonics:prefix-suffix': phonicsPrefixSuffix,
  'phonics:multisyllable': multisyllable,
};

