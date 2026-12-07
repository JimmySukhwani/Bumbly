// Grades 4–5 English: grammar, vocabulary and word study from fresh question banks
// (src/english/data/upperGrammar.ts and upperWords.ts). Georgia: 4.L, 4.F.P.4, 5.L, 5.F.P.4, 4.T.SS.2, 5.T.SS.2.

import type { BankItem } from './data/bank45';
import { GRAMMAR_BANKS } from './data/upperGrammar';
import { WORD_BANKS } from './data/upperWords';
import { plain, speakable, withAnswer, type Maker } from './helpers';
import type { Option, Prompt } from './types';

const opt = (s: string): Option => ({ id: s, text: s, say: [speakable(s)] });

/** The question line shows plain words (bold only shows in the sentence). */
function prompt(x: BankItem): Prompt {
  const q = x.q.replace(/\*\*/g, '');
  if (!x.sentence) return plain(q);
  return { text: q, say: [speakable(x.sentence), { gap: 400 }, speakable(q)] };
}

/** A maker that asks every item of a bank once before any repeats. */
export function bankMaker(items: BankItem[]): Maker<BankItem> {
  return {
    pool: () => items,
    id: (x) => `${x.sentence ?? ''}|${x.q}|${x.options[0]}`,
    make: (x, rng) => {
      const { options, answer } = withAnswer(rng, opt(x.options[0]), x.options.slice(1).map(opt));
      const long = x.options.some((o) => o.length > 26);
      const right = x.options[0];
      const summary = x.sentence?.includes('___') ? x.sentence.replace('___', right).replace(/\*\*/g, '') : `${x.q.replace(/\*\*/g, '')} ${right}`;
      return {
        kind: 'pick',
        layout: long ? 'sentences' : 'words',
        sentence: x.sentence,
        prompt: prompt(x),
        hint: plain(x.hint),
        summary,
        options,
        answer,
      };
    },
  };
}

const bank = (b: Record<string, BankItem[]>, key: string) => {
  const items = b[key];
  if (!items?.length) throw new Error(`No question bank "${key}"`);
  return bankMaker(items);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MAKERS_45: Record<string, Maker<any>> = {
  'phonics:roots-4': bank(WORD_BANKS, 'roots-4'),
  'phonics:affix-meaning-4': bank(WORD_BANKS, 'affix-meaning-4'),
  'phonics:roots-5': bank(WORD_BANKS, 'roots-5'),
  'phonics:affix-pos-5': bank(WORD_BANKS, 'affix-pos-5'),
  'sight:confused': bank(GRAMMAR_BANKS, 'confused'),
  'grammar:relative-pronouns': bank(GRAMMAR_BANKS, 'relative-pronouns'),
  'grammar:progressive': bank(GRAMMAR_BANKS, 'progressive'),
  'grammar:prepositions': bank(GRAMMAR_BANKS, 'prepositions'),
  'grammar:comparatives': bank(GRAMMAR_BANKS, 'comparatives'),
  'grammar:dialogue': bank(GRAMMAR_BANKS, 'dialogue'),
  'grammar:intro-commas': bank(GRAMMAR_BANKS, 'intro-commas'),
  'grammar:perfect-tense': bank(GRAMMAR_BANKS, 'perfect-tense'),
  'grammar:correlative': bank(GRAMMAR_BANKS, 'correlative'),
  'grammar:tense-shift': bank(GRAMMAR_BANKS, 'tense-shift'),
  'grammar:indefinite-pronouns': bank(GRAMMAR_BANKS, 'indefinite-pronouns'),
  'grammar:subordinating': bank(GRAMMAR_BANKS, 'subordinating'),
  'vocab:context-4': bank(WORD_BANKS, 'context-4'),
  'vocab:homographs': bank(WORD_BANKS, 'homographs'),
  'vocab:figurative-4': bank(WORD_BANKS, 'figurative-4'),
  'vocab:figurative-5': bank(WORD_BANKS, 'figurative-5'),
  'vocab:analogies': bank(WORD_BANKS, 'analogies'),
  'vocab:shades-5': bank(WORD_BANKS, 'shades-5'),
};
