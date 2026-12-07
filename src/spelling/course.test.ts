import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seededRng } from '../math/random';
import { ALL_WORDS, BEE_LENGTH, CHALLENGE_LENGTH, CHALLENGE_WORDS, KEYBOARD_FROM, LESSON_LENGTH, MAX_REVIEW, QUIZ_LENGTH, SPELL_PATH, SPELL_UNITS, buildQuiz, buildSpellLesson, isBuildRight, wrongChunks, wrongSpellings, type Exercise } from './course';
import { BAD, BLOCK } from './words';

const SEEDS = 25;

/** Real words that may be shown as wrong on purpose: cap for cape, hoping for hopping. */
const TAUGHT = new Set(SPELL_UNITS.flatMap((u) => u.words.flatMap((w) => u.allowReal?.(w) ?? [])));

function check(ex: Exercise, where: string) {
  assert.ok(ex.prompt && ex.say && ex.text, `${where}: words to show and read`);
  if (ex.kind === 'rule') {
    assert.ok(ex.examples.length >= 3, `${where}: examples`);
    for (const e of ex.examples) assert.ok(e.hi.every((i) => i >= 0 && i < e.parts.length), `${where}: highlight`);
    return;
  }
  if (ex.kind === 'choice') {
    assert.ok(ex.options.length >= 2 && ex.options.length <= 4, `${where}: 2-4 choices (${ex.options.length})`);
    const keys = ex.options.map((o) => o.text ?? o.emoji);
    assert.equal(new Set(keys).size, keys.length, `${where}: choices differ: ${keys}`);
    assert.ok(ex.right >= 0 && ex.right < ex.options.length);
    for (const [i, o] of ex.options.entries()) {
      const spelled: string | null = ex.gap ? ex.gap.parts.map((p, k) => (k === ex.gap!.at ? o.text : p)).join('') : ex.style === 'words' ? o.text! : null;
      if (spelled === null) continue;
      if (i === ex.right) assert.equal(spelled, ex.word, `${where}: the right choice spells the word`);
      else {
        assert.notEqual(spelled, ex.word);
        assert.ok(!BAD.has(spelled), `${where}: "${spelled}" must never be shown`);
        if (!TAUGHT.has(spelled)) assert.ok(!ALL_WORDS.has(spelled), `${where}: "${spelled}" is another word on the path`);
      }
    }
    if (ex.style === 'words') assert.ok(ex.options.length >= 3, `${where}: three spellings to pick from`);
    return;
  }
  // build
  const left = [...ex.tiles];
  for (const t of ex.answer) {
    const i = left.indexOf(t);
    assert.ok(i >= 0, `${where}: the tiles can spell ${ex.word}`);
    left.splice(i, 1);
  }
  assert.ok(isBuildRight(ex, ex.answer));
  assert.ok(left.length >= 1, `${where}: 1 or more spare tiles`);
  if (!ex.keyboard) assert.ok(ex.tiles.length <= 10, `${where}: 10 tiles at most (${ex.tiles.length})`);
  if (ex.fix) assert.ok(ex.fix !== ex.word && !BAD.has(ex.fix));
}

test('words: no repeats, each word in one level, chunks spell the word', () => {
  const seen = new Set<string>();
  for (const u of SPELL_UNITS.slice(1))
    for (const w of u.words) {
      assert.equal(w.parts.join(''), w.w);
      assert.ok(!seen.has(w.w), `${w.w} is in two levels`);
      assert.ok(!BAD.has(w.w));
      seen.add(w.w);
      assert.ok(u.focus(w) >= 0 && u.focus(w) < w.parts.length, `${w.w}: has the level's pattern`);
    }
  assert.ok(seen.size >= 400, `${seen.size} words`);
});

test('every word: 2 or more wrong spellings, never a real word; a gap has a wrong chunk', () => {
  for (const u of SPELL_UNITS.slice(1))
    for (const w of u.words) {
      const wrong = wrongSpellings(u, w);
      assert.ok(wrong.length >= 2, `${w.w}: wrong spellings ${wrong}`);
      for (const x of wrong) {
        assert.ok(!BAD.has(x) && x !== w.w, `${w.w}: ${x}`);
        if (!(u.allowReal?.(w) ?? []).includes(x)) assert.ok(!BLOCK.has(x) && !ALL_WORDS.has(x), `${w.w}: ${x} is a real word`);
      }
      assert.ok(wrongChunks(u, w, u.focus(w)).length >= 1, `${w.w}: a wrong chunk for the gap`);
    }
});

test("the path: 16 levels, each ends with a Spelling Bee round", () => {
  assert.equal(SPELL_UNITS.length, 16);
  assert.equal(new Set(SPELL_PATH.map((n) => n.id)).size, SPELL_PATH.length);
  for (const u of SPELL_UNITS) assert.ok(SPELL_PATH.filter((n) => n.unit === u).at(-1)!.review);
});

test('every lesson, many seeds: valid exercises, no word twice', () => {
  for (const node of SPELL_PATH)
    for (let s = 1; s <= SEEDS; s++) {
      const list = buildSpellLesson(node.id, seededRng(s * 7919 + node.id.length));
      const practice = list.flatMap((e) => (e.kind === 'rule' || e.challenge ? [] : [e]));
      assert.equal(list[0].kind, 'rule', `${node.id}: starts with the rule intro`);
      const challenges = list.filter((e) => e.challenge);
      assert.equal(challenges.length, node.review ? CHALLENGE_LENGTH : 0, `${node.id}: challenges`);
      if (node.review) assert.ok(list.slice(-CHALLENGE_LENGTH).every((e) => e.challenge), `${node.id}: challenges come last`);
      assert.equal(practice.length, node.review ? BEE_LENGTH : LESSON_LENGTH, node.id);
      const words = [...practice, ...challenges].map((e) => (e.kind === 'rule' ? '' : e.word));
      assert.ok(words.every(Boolean));
      assert.equal(new Set(words).size, words.length, `${node.id}: a word comes twice: ${words}`);
      list.forEach((ex, i) => check(ex, `${node.id} seed ${s} #${i} (${ex.kind})`));
      if (node.review && node.unitIndex > 0) assert.ok(practice.every((e) => e.kind === 'build' && e.counts && !e.fix), `${node.id}: the Bee round is spelling with no help`);
    }
});

test('Level 1 needs no reading: letters and pictures only', () => {
  for (const node of SPELL_PATH.filter((n) => n.unitIndex === 0))
    for (const ex of buildSpellLesson(node.id, seededRng(3))) assert.ok(ex.kind === 'rule' || (ex.kind === 'choice' && (ex.style === 'letters' || ex.style === 'pictures')));
});

test('missed words come back: up to two, as spelling with no help', () => {
  const list = buildSpellLesson('magic-e-1', seededRng(5), ['cat', 'ship', 'duck', 'nope']);
  const extra = list.filter((e) => e.kind !== 'rule').slice(LESSON_LENGTH);
  assert.equal(extra.length, MAX_REVIEW);
  for (const e of extra) assert.ok(e.kind === 'build' && e.counts && ['cat', 'ship', 'duck'].includes(e.word));
  assert.equal(buildSpellLesson('first-1', seededRng(5), []).length, LESSON_LENGTH + 1);
});

test('skip-ahead quiz: 10 questions from the levels before', () => {
  for (let u = 1; u < SPELL_UNITS.length; u++)
    for (let s = 1; s <= 10; s++) {
      const quiz = buildQuiz(u, seededRng(s));
      assert.equal(quiz.length, QUIZ_LENGTH);
      const allowed = new Set(SPELL_UNITS.slice(0, u).flatMap((x) => x.words.map((w) => w.w)));
      for (const [i, ex] of quiz.entries()) {
        check(ex, `quiz ${u} seed ${s} #${i}`);
        assert.ok(ex.kind !== 'rule' && allowed.has(ex.word), `quiz ${u} #${i}`);
        if (u > 1) assert.equal(ex.kind, 'build');
      }
      if (u > 1) assert.equal(new Set(quiz.map((e) => (e.kind === 'build' ? e.word : ''))).size, QUIZ_LENGTH);
    }
});

test('the A–Z keyboard: from level 5, only for spelling with no help', () => {
  for (const node of SPELL_PATH)
    for (const ex of buildSpellLesson(node.id, seededRng(9), ['cat', 'cake', 'hopping'])) {
      if (ex.kind !== 'build') continue;
      if (ex.challenge) {
        assert.equal(ex.keyboard, node.unitIndex >= KEYBOARD_FROM, `${node.id}: challenge ${ex.word}`);
        continue;
      }
      // Level 1 has picture words too (cake): look from level 2 on.
      const unit = SPELL_UNITS.findIndex((u, i) => i > 0 && u.words.some((w) => w.w === ex.word));
      assert.equal(ex.keyboard, ex.counts && unit >= KEYBOARD_FROM, `${node.id}: ${ex.word}`);
    }
});

test('-ing and -ed words follow the rules', () => {
  const ending = SPELL_UNITS.find((u) => u.id === 'ending')!;
  const by = (w: string) => ending.words.find((x) => x.w === w)!;
  assert.equal(by('hopping').kind, 'double');
  assert.equal(by('baking').kind, 'drop-e');
  assert.equal(by('cried').kind, 'y-i');
  assert.equal(by('played').kind, 'add');
  assert.equal(by('jumped').kind, 'add');
  assert.ok(wrongSpellings(ending, by('hopping')).includes('hoping'), 'the mistake to learn from');
});

test('rule intros: every level has a tip, and a button with no new rule starts with a reminder', () => {
  for (const u of SPELL_UNITS) assert.ok(u.tip.length > 20, `${u.id}: tip`);
  for (const node of SPELL_PATH) {
    const list = buildSpellLesson(node.id, seededRng(11));
    const intro = list.filter((e) => e.kind === 'rule');
    const lesson = node.review ? undefined : node.unit.lessons[node.index];
    if (lesson && lesson.rules.length > 0) assert.ok(intro.every((r) => r.kind === 'rule' && !r.recap), node.id);
    else assert.ok(intro.length === 1 && intro[0].kind === 'rule' && intro[0].recap && intro[0].say === node.unit.tip, node.id);
  }
});

test('challenge words: harder words, new to the path, 6 a level', () => {
  const seen = new Set<string>();
  for (const u of SPELL_UNITS.slice(1)) {
    assert.ok(u.challenge.length >= CHALLENGE_LENGTH + 2, `${u.id}: challenge words`);
    const longest = Math.max(...u.words.map((w) => w.w.length));
    for (const w of u.challenge) {
      assert.match(w, /^[a-z]+$/);
      assert.ok(!ALL_WORDS.has(w), `${w} is already on the path`);
      assert.ok(!seen.has(w) && !BAD.has(w), w);
      seen.add(w);
      assert.ok(w.length >= Math.min(5, longest), `${u.id}: ${w} is no harder than the level's words`);
    }
  }
  assert.equal(CHALLENGE_WORDS.size, seen.size);
  // Level 1: the last sound, in letters
  for (const ex of buildSpellLesson('first-bee', seededRng(4)).filter((e) => e.challenge)) assert.ok(ex.kind === 'choice' && ex.style === 'letters' && ex.word.endsWith(ex.options[ex.right].text!));
});
