import assert from 'node:assert/strict';
import { test } from 'node:test';
import { curriculum } from '../curriculum';
import type { GradeId } from '../curriculum';
import { LETTER_SOUND, PICTURE_WORDS, RHYMES, SOUND_CHANGES, TWO_SYLLABLE, WORDS, pictureOf } from './bank';
import { englishReady, generateEnglishSet, sayText } from './generator';
import { CAPITALS, COMPLEX, END_MARK, ENDINGS, JOINERS, SENTENCES, TENSES, THERE } from './data/grammar';
import { READINGS } from './data/reading';
import { AFFIXED, AFFIX_MEANING, ANTONYMS, CONTEXT, GROUPS, HOMOPHONES, LONG_WORDS, SHADES, SYLLABLE_TYPES, SYNONYMS, TWO_MEANINGS } from './data/vocab';
import { PHONEMES } from './phonemes';
import {
  answerTiles,
  canCheck,
  currentItem,
  englishReducer,
  englishResult,
  fromEnglishQuestions,
  retryEnglish,
  showHint,
  type EnglishSession,
} from './session';
import type { BuildQuestion, EnglishQuestion, PickQuestion } from './types';
import { isTraceFocus } from '../trace/set';

const PHASE4_SKILLS = ['letters', 'sounds', 'phonics'];

/** Every grade + focus that Phase 4 builds. */
function readyCombos() {
  const out: { grade: GradeId; skill: string; focus: string }[] = [];
  for (const skill of curriculum.english.skills) {
    for (const [grade, list] of Object.entries(skill.focus)) {
      for (const f of list ?? []) {
        if (englishReady({ skill: skill.id, focus: f.id }) && !isTraceFocus(f.id)) out.push({ grade: grade as GradeId, skill: skill.id, focus: f.id });
      }
    }
  }
  return out;
}

const soundsIn = (q: EnglishQuestion) => q.prompt.say.filter((p): p is { s: string } => typeof p === 'object' && 's' in p).map((p) => p.s);

test('every Pre-K to Grade 1 focus of letters, sound play and phonics is ready', () => {
  for (const skill of curriculum.english.skills.filter((s) => PHASE4_SKILLS.includes(s.id))) {
    for (const grade of ['prek', 'k', 'g1'] as const) {
      for (const f of skill.focus[grade] ?? []) {
        assert.ok(englishReady({ skill: skill.id, focus: f.id }), `${grade} ${skill.id}:${f.id}`);
      }
    }
  }
});

test('word bank: every sound exists, and no picture stands for two words', () => {
  for (const w of WORDS) for (const p of w.parts) if (p.p) assert.ok(PHONEMES[p.p], `${w.w}: ${p.p}`);
  for (const c of SOUND_CHANGES) for (const s of [c.in, c.out]) if (s) assert.ok(PHONEMES[s], `${c.from}: ${s}`);
  for (const s of Object.values(LETTER_SOUND)) assert.ok(PHONEMES[s]);
  const owner = new Map<string, string>();
  for (const x of [...PICTURE_WORDS, ...WORDS, ...TWO_SYLLABLE]) {
    const prev = owner.get(x.emoji);
    assert.ok(!prev || prev === x.w, `${x.emoji} is both ${prev} and ${x.w}`);
    owner.set(x.emoji, x.w);
  }
  for (const g of RHYMES) for (const w of g) assert.ok(pictureOf(w), `rhyme word without a picture: ${w}`);
});

test('every ready focus makes full sets with valid, distinct choices', () => {
  const combos = readyCombos();
  assert.ok(combos.length >= 20);
  for (const c of combos) {
    for (const seed of [1, 2, 3]) {
      const set = generateEnglishSet({ ...c, count: 40, seed });
      const label = `${c.grade} ${c.skill}:${c.focus}`;
      assert.equal(set.length, 40, label);
      assert.equal(new Set(set.map((q) => q.key)).size, 40, `${label} keys`);
      set.forEach((q, i) => {
        assert.ok(q.prompt.text.length > 0 && q.hint.text.length > 0 && q.summary.length > 0, label);
        const id = q.key.split('-').slice(1).join('-');
        if (i > 0) assert.notEqual(id, set[i - 1].key.split('-').slice(1).join('-'), `${label}: same item twice in a row`);
        if (q.kind === 'pick') {
          assert.ok(q.answer >= 0 && q.answer < q.options.length, label);
          assert.equal(new Set(q.options.map((o) => o.id)).size, q.options.length, `${label}: repeated choice in ${q.key}`);
          assert.ok(q.options.length >= (c.focus === 'homophones' ? 2 : 3), label);
          assert.equal(new Set(q.options.map((o) => o.text ?? o.emoji ?? o.letter ?? '')).size, q.options.length, `${label}: two choices look the same in ${q.key}`);
        } else {
          const tiles = [...q.tiles];
          for (const sl of q.slots.filter((s) => !s.given)) {
            const at = tiles.indexOf(sl.g);
            assert.ok(at >= 0, `${label}: no tile for ${sl.g} in ${q.word}`);
            tiles.splice(at, 1);
          }
        }
      });
    }
  }
});

test('the same seed gives the same set', () => {
  const o = { grade: 'k' as const, skill: 'sounds', focus: 'rhyme', count: 20, seed: 42 };
  assert.deepEqual(generateEnglishSet(o), generateEnglishSet(o));
});

test('first sound: only the answer starts with the sound', () => {
  const first = new Map([...PICTURE_WORDS.map((p) => [p.w, p.first] as const), ...WORDS.map((w) => [w.w, w.parts[0].p!] as const)]);
  for (const q of generateEnglishSet({ grade: 'prek', skill: 'sounds', focus: 'first-sound', count: 40, seed: 7 }) as PickQuestion[]) {
    const [s] = soundsIn(q);
    q.options.forEach((o, i) => assert.equal(first.get(o.id) === s, i === q.answer, `${q.key}: ${o.id}`));
  }
});

test('rhyme: only the answer rhymes with the word asked about', () => {
  for (const q of generateEnglishSet({ grade: 'k', skill: 'sounds', focus: 'rhyme', count: 40, seed: 3 }) as PickQuestion[]) {
    const target = q.subject!.say![0] as string;
    const group = RHYMES.find((g) => g.includes(target))!;
    q.options.forEach((o, i) => assert.equal(group.includes(o.id), i === q.answer, `${q.key}: ${o.id}`));
  }
});

test('letter sounds: only the answer makes the sound (c and k never together)', () => {
  for (const q of generateEnglishSet({ grade: 'k', skill: 'letters', focus: 'letter-sounds', count: 40, seed: 5 }) as PickQuestion[]) {
    const [s] = soundsIn(q);
    q.options.forEach((o, i) => assert.equal(LETTER_SOUND[o.letter!] === s, i === q.answer, `${q.key}: ${o.letter}`));
  }
});

test('Pre-K letter names are big letters with 3 choices; K uses 4', () => {
  const prek = generateEnglishSet({ grade: 'prek', skill: 'letters', focus: 'letter-names', count: 26, seed: 1 }) as PickQuestion[];
  for (const q of prek) {
    assert.equal(q.options.length, 3);
    for (const o of q.options) assert.equal(o.letter, o.letter!.toUpperCase());
  }
  const k = generateEnglishSet({ grade: 'k', skill: 'letters', focus: 'letter-names', count: 26, seed: 1 }) as PickQuestion[];
  for (const q of k) assert.equal(q.options.length, 4);
});

test('syllables: Pre-K words have at most 3 claps', () => {
  for (const q of generateEnglishSet({ grade: 'prek', skill: 'sounds', focus: 'syllables', count: 40, seed: 9 }) as PickQuestion[]) {
    assert.equal(q.options.length, 3);
    assert.ok(q.answer <= 2);
  }
});

test('short vowels: only the vowel box is open', () => {
  for (const q of generateEnglishSet({ grade: 'k', skill: 'phonics', focus: 'short-vowels', count: 20, seed: 2 }) as BuildQuestion[]) {
    const open = q.slots.filter((s) => !s.given);
    assert.equal(open.length, 1);
    assert.ok('aeiou'.includes(open[0].g));
  }
});

test('silent e words mark the e as silent', () => {
  for (const q of generateEnglishSet({ grade: 'g1', skill: 'phonics', focus: 'silent-e', count: 20, seed: 2 }) as BuildQuestion[]) {
    const last = q.slots[q.slots.length - 1];
    assert.ok(last.silent && last.g === 'e', q.word);
  }
});

// ---------- session ----------

const pickQ: PickQuestion = {
  kind: 'pick',
  key: '0-cat',
  layout: 'pictures',
  prompt: { text: 'Which one?', say: [] },
  hint: { text: 'Hint', say: [] },
  summary: 'cat',
  options: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
  answer: 1,
};

const buildQ: BuildQuestion = {
  kind: 'build',
  key: '1-tent',
  word: 'tent',
  emoji: '⛺',
  slots: [{ g: 't' }, { g: 'e' }, { g: 'n' }, { g: 't' }],
  tiles: ['n', 't', 'a', 'e', 't'],
  prompt: { text: 'Build', say: [] },
  hint: { text: 'Hint', say: [] },
  summary: 'tent',
};

const run = (s: EnglishSession, ...actions: Parameters<typeof englishReducer>[1][]) => actions.reduce(englishReducer, s);

test('pick: right answer gives a star', () => {
  const s = run(fromEnglishQuestions([pickQ]), { type: 'select', option: 1 }, { type: 'check' });
  assert.equal(currentItem(s).status, 'right');
  assert.equal(s.stars, 1);
});

test('pick: hint after 2 misses, answer shown after 3', () => {
  let s = fromEnglishQuestions([pickQ]);
  assert.equal(canCheck(currentItem(s)), false);
  s = run(s, { type: 'select', option: 0 }, { type: 'check' });
  assert.equal(currentItem(s).selected, null);
  assert.equal(s.lastWrong, true);
  s = run(s, { type: 'select', option: 2 }, { type: 'check' });
  assert.equal(showHint(currentItem(s)), true);
  s = run(s, { type: 'select', option: 0 }, { type: 'check' });
  assert.equal(currentItem(s).status, 'shown');
  assert.equal(currentItem(s).selected, 1);
  assert.equal(s.stars, 0);
  s = run(s, { type: 'next' });
  assert.equal(s.finished, true);
});

test('build: tiles fill boxes in order, a wrong check sends back only the wrong tiles', () => {
  let s = fromEnglishQuestions([buildQ]);
  // t, a (wrong), n, t
  s = run(s, { type: 'place', tile: 1 }, { type: 'place', tile: 2 }, { type: 'place', tile: 0 }, { type: 'place', tile: 4 });
  assert.deepEqual(currentItem(s).placed, [1, 2, 0, 4]);
  s = run(s, { type: 'place', tile: 3 }); // no empty box
  assert.deepEqual(currentItem(s).placed, [1, 2, 0, 4]);
  s = run(s, { type: 'check' });
  assert.deepEqual(currentItem(s).placed, [1, null, 0, 4]);
  s = run(s, { type: 'place', tile: 3 }, { type: 'check' });
  assert.equal(currentItem(s).status, 'right');
  assert.equal(s.stars, 1);
});

test('build: taking a tile out frees its box, and a shown answer fills every box', () => {
  let s = fromEnglishQuestions([buildQ]);
  s = run(s, { type: 'place', tile: 2 }, { type: 'unplace', slot: 0 });
  assert.deepEqual(currentItem(s).placed, [null, null, null, null]);
  for (let i = 0; i < 3; i++) s = run(s, { type: 'place', tile: 2 }, { type: 'place', tile: 0 }, { type: 'place', tile: 1 }, { type: 'place', tile: 4 }, { type: 'check' });
  const it = currentItem(s);
  assert.equal(it.status, 'shown');
  assert.deepEqual(it.placed, answerTiles(buildQ));
  assert.deepEqual(it.placed.map((t) => buildQ.tiles[t!]).join(''), 'tent');
});

test('practice the ones I missed keeps only missed questions', () => {
  let s = fromEnglishQuestions([pickQ, { ...pickQ, key: '2-dog' }]);
  s = run(s, { type: 'select', option: 0 }, { type: 'check' }, { type: 'select', option: 1 }, { type: 'check' }, { type: 'next' });
  s = run(s, { type: 'select', option: 1 }, { type: 'check' }, { type: 'next' });
  assert.equal(s.finished, true);
  assert.equal(englishResult(s).firstTry, 1);
  const again = retryEnglish(s, 1)!;
  assert.deepEqual(again.items.map((it) => it.q.key), ['0-cat']);
  assert.equal(again.items[0].misses, 0);
});

// ---------- Phase 5 ----------

const pick = (q: EnglishQuestion) => q as PickQuestion;
const answerText = (q: EnglishQuestion) => {
  const o = pick(q).options[pick(q).answer];
  return o.text ?? o.letter ?? o.emoji ?? '';
};
const set = (grade: GradeId, skill: string, focus: string, extra: { kidName?: string; count?: number; seed?: number } = {}) =>
  generateEnglishSet({ grade, skill, focus, count: extra.count ?? 60, seed: extra.seed ?? 7, kidName: extra.kidName });

test('every English focus in every grade is ready', () => {
  for (const skill of curriculum.english.skills) {
    for (const [grade, list] of Object.entries(skill.focus)) {
      for (const f of list ?? []) {
        assert.ok(englishReady({ skill: skill.id, focus: f.id }), `${grade} ${skill.id}:${f.id}`);
        if (isTraceFocus(f.id)) continue; // its own screen and tests: src/trace
        assert.ok(set(grade as GradeId, skill.id, f.id, { count: 5 }).length === 5, `${grade} ${skill.id}:${f.id} makes questions`);
      }
    }
  }
});

test('sight words: the answer is the word that is said', () => {
  for (const [grade, focus] of [['prek', 'first-words'], ['k', 'k-words'], ['g1', 'g1-words'], ['g2', 'g2-words']] as const) {
    for (const q of set(grade, 'sight', focus)) {
      const said = q.prompt.say.filter((p): p is string => typeof p === 'string').join(' ');
      assert.ok(said.endsWith(`${answerText(q)}.`), `${focus}: "${said}" vs ${answerText(q)}`);
    }
  }
  for (const q of set('g3', 'sight', 'tricky')) {
    assert.ok(sayText(q.prompt.say).includes(` ${answerText(q)}?`), q.summary);
  }
});

test('"Find your name" only appears for a real name', () => {
  const withName = set('prek', 'sight', 'first-words', { kidName: 'Asha', count: 60 });
  const named = withName.filter((q) => q.prompt.text === 'Find your name!');
  assert.ok(named.length >= 1);
  for (const q of named) assert.equal(answerText(q), 'Asha');
  assert.equal(set('prek', 'sight', 'first-words', { kidName: 'Kid 1' }).filter((q) => q.prompt.text === 'Find your name!').length, 0);
  assert.equal(set('prek', 'sight', 'first-words').filter((q) => q.prompt.text === 'Find your name!').length, 0);
});

test('reading: the right answer is the first one written, and young readers hear the story', () => {
  for (const r of READINGS) {
    for (const rq of r.questions) {
      // Grades 4–5 questions may have 4 choices.
      const older = r.grades.some((g) => g === 'g4' || g === 'g5');
      assert.ok(rq.options.length === 3 || (older && rq.options.length === 4), `${r.id}: ${rq.q}`);
      const texts = rq.options.map((o) => (typeof o === 'string' ? o : o[1]));
      assert.equal(new Set(texts).size, rq.options.length, `${r.id}: ${rq.q}`);
    }
  }
  for (const [grade, focus] of [['prek', 'listen'], ['k', 'retell'], ['g2', 'text-features'], ['g3', 'cause-effect']] as const) {
    for (const q of set(grade, 'reading', focus, { count: 20 })) {
      const p = pick(q);
      assert.ok(p.passage, focus);
      const r = READINGS.find((x) => x.passage === p.passage)!;
      const rq = r.questions.find((x) => x.q === p.prompt.text)!;
      const first = rq.options[0];
      assert.equal(answerText(q), typeof first === 'string' ? first : first[1]);
      const young = grade === 'prek' || grade === 'k';
      assert.equal(p.prompt.say.length > 1, young, `${grade}: story read aloud`);
    }
  }
});

test('grammar: capitals and commas have exactly one right sentence', () => {
  for (const q of set('k', 'grammar', 'capitals')) {
    assert.ok(CAPITALS.includes(answerText(q)));
    assert.equal(pick(q).options.filter((o) => CAPITALS.includes(o.text!)).length, 1);
  }
  for (const q of set('g2', 'grammar', 'list-commas')) {
    assert.match(answerText(q), /\w, \w+, and \w+\.$/);
  }
  for (const list of [ENDINGS, JOINERS, THERE, TENSES, COMPLEX, HOMOPHONES]) {
    for (const x of list) assert.equal(x.sentence.split('___').length, 2, x.sentence);
  }
});

test('grammar: end marks and sentence types match the sentence', () => {
  for (const q of set('k', 'grammar', 'end-marks')) {
    const s = SENTENCES.find((x) => `${x.text} ___` === pick(q).sentence)!;
    assert.equal(answerText(q), END_MARK[s.type]);
  }
  for (const q of set('g1', 'grammar', 'sentence-types')) {
    const s = SENTENCES.find((x) => `${x.text}${END_MARK[x.type]}` === pick(q).sentence)!;
    assert.equal(answerText(q), s.type);
  }
});

test('synonyms and antonyms: no wrong choice is also right', () => {
  for (const q of set('g1', 'vocab', 'synonyms-antonyms', { count: 72 })) {
    const m = q.prompt.text.match(/(same as|opposite of) (\w+)\?/)!;
    const same = m[1] === 'same as';
    const pairs = same ? SYNONYMS : ANTONYMS;
    const rightOnes = pick(q).options.filter((o) => pairs.some((p) => p.includes(m[2]) && p.includes(o.text!) && o.text !== m[2]));
    assert.equal(rightOnes.length, 1, q.prompt.text + ' ' + pick(q).options.map((o) => o.text).join(','));
  }
});

test('shades: strongest is last, weakest is first, and order builds all three', () => {
  for (const grade of ['g1', 'g3'] as const) {
    for (const q of set(grade, 'vocab', 'shades')) {
      const group = SHADES[grade].find((g) => q.summary.startsWith(g.words.join(' → ')))!;
      assert.ok(group, q.summary);
      if (q.kind === 'build') {
        assert.equal(grade, 'g3');
        assert.deepEqual(q.slots.map((s) => s.g), group.words);
      } else {
        assert.equal(answerText(q), q.prompt.text.includes('means the most') ? group.words[2] : group.words[0]);
      }
    }
  }
});

test('vocabulary: sort, two meanings and context answers', () => {
  for (const grade of ['prek', 'k'] as const) {
    for (const q of set(grade, 'vocab', 'sort')) {
      const p = pick(q);
      const groupOf = (w: string) => GROUPS.findIndex((g) => g.items.some((i) => i[0] === w));
      const groups = p.options.map((o) => groupOf(o.text!));
      if (p.prompt.text === 'Which one does not belong?') {
        assert.equal(grade, 'k');
        const odd = groups[p.answer];
        assert.equal(groups.filter((g) => g === odd).length, 1);
        assert.equal(new Set(groups.filter((g) => g !== odd)).size, 1);
      } else {
        assert.equal(new Set(groups).size, 3, 'three different groups');
      }
    }
  }
  for (const q of set('k', 'vocab', 'two-meanings')) {
    const p = pick(q);
    const entry = TWO_MEANINGS.find((t) => t.senses.some((s) => p.sentence === s[2].replace(new RegExp(`\\b(${t.word})\\b`, 'i'), '**$1**')))!;
    assert.ok(entry, p.sentence);
    const sense = entry.senses.find((s) => p.sentence!.replace(/\*\*/g, '') === s[2])!;
    assert.equal(p.options[p.answer].emoji, sense[0]);
  }
  for (const grade of ['g2', 'g3'] as const) {
    for (const q of set(grade, 'vocab', 'context')) {
      const c = CONTEXT[grade].find((x) => x.sentence === pick(q).sentence)!;
      assert.ok(c, `${grade} context list`);
      assert.equal(answerText(q), c.meanings[0]);
    }
  }
});

test('phonics: long words split into their parts; syllable types match', () => {
  for (const w of LONG_WORDS) assert.equal(w.chunks.join(''), w.w);
  for (const q of set('g3', 'phonics', 'multisyllable')) assert.equal(q.kind, 'build');
  for (const q of set('g2', 'phonics', 'syllable-types')) {
    const w = pick(q).sentence!.replace(/\*\*/g, '');
    assert.ok(SYLLABLE_TYPES.find((t) => t.type === answerText(q))!.words.includes(w));
  }
  for (const q of set('g3', 'phonics', 'prefix-suffix')) {
    const x = AFFIXED.find((a) => a.word === answerText(q))!;
    assert.ok(q.prompt.text.includes(AFFIX_MEANING[x.affix](x.root)));
  }
});

test('grades 4 and 5: every bank question keeps its right answer, and stories cover every focus', async () => {
  const { GRAMMAR_BANKS } = await import('./data/upperGrammar');
  const { WORD_BANKS } = await import('./data/upperWords');
  const { READINGS } = await import('./data/reading');
  const { generateEnglishSet } = await import('./generator');
  const { curriculum } = await import('../curriculum');
  for (const b of [GRAMMAR_BANKS, WORD_BANKS])
    for (const [k, items] of Object.entries(b)) {
      assert.ok(items.length >= 10, k);
      for (const x of items) {
        assert.ok(x.options.length >= 3 && x.options.length <= 4, `${k}: ${x.q}`);
        assert.equal(new Set(x.options).size, x.options.length, `${k}: repeated choice`);
      }
    }
  for (const g of ['g4', 'g5'] as const)
    for (const skill of curriculum.english.skills)
      for (const f of skill.focus[g] ?? []) {
        const set = generateEnglishSet({ grade: g, skill: skill.id, focus: f.id, count: 10, seed: 4 });
        assert.equal(set.length, 10, `${g} ${skill.id}:${f.id}`);
        if (skill.id === 'reading') assert.ok(set.every((q) => q.kind === 'pick' && READINGS.some((r) => r.grades.includes(g) && r.passage.title === q.passage?.title)), `${g} reading ${f.id} uses its own stories`);
      }
});
