import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { LevelId } from '../curriculum';
import { generateSet, makeQuestion } from '../math/generator';
import { defaultData, normalizeMath, strategyFits } from '../profiles/model';
import { reducer } from '../profiles/reducer';
import { hintFor, spokenProblem } from './hints';
import {
  HINT_AFTER,
  SHOW_AFTER,
  assignStrategies,
  current,
  result,
  retryMissed,
  cellsEntry,
  sessionReducer,
  stackWidth,
  startSession,
  strategiesFor,
  type Session,
  type SessionAction,
  type ViewStrategy,
} from './session';
import { wordProblem, wordText } from './words';

const LEVELS: LevelId[] = ['starter', 'easy', 'medium', 'hard', 'impossible'];
const settings = { topic: 'addsub', focus: '', operation: 'add' as const, level: 'medium' as const, regroup: 'on' as const, strategy: 'stack' as const, count: 10 as const };

/** Typed answers go left to right in every strategy but stacking (boxes, ones first). */
const typed = { ...settings, strategy: 'word' as const };

function run(s: Session, ...actions: SessionAction[]): Session {
  return actions.reduce(sessionReducer, s);
}
function type(s: Session, text: string): Session {
  return run(s, ...text.split('').map((d) => ({ type: 'digit' as const, digit: d })));
}
function answer(s: Session, value: number | string): Session {
  return run(type(s, String(value)), { type: 'check' });
}

// ---------- Strategies fit the level ----------

test('ten frames are Starter and Easy only; stacking and word problems fit every level from Easy', () => {
  assert.deepEqual(strategiesFor('starter'), ['frame', 'bond', 'line', 'blocks', 'word']);
  assert.deepEqual(strategiesFor('easy'), ['frame', 'bond', 'line', 'blocks', 'stack', 'word', 'tape']);
  assert.deepEqual(strategiesFor('medium'), ['bond', 'line', 'blocks', 'stack', 'word', 'tape']);
  assert.deepEqual(strategiesFor('hard'), ['line', 'blocks', 'stack', 'word', 'tape']);
  assert.deepEqual(strategiesFor('impossible'), ['stack', 'word', 'tape']);
});

test('Mix rotates through every strategy that fits the level', () => {
  for (const level of LEVELS) {
    const list = assignStrategies('mix', level, 20, 9);
    assert.deepEqual(new Set(list), new Set(strategiesFor(level)), level);
  }
  assert.deepEqual(assignStrategies('line', 'medium', 3, 1), ['line', 'line', 'line']);
});

test('Mix only uses strategies the grade sees (no stacking in K)', () => {
  assert.ok(!assignStrategies('mix', 'easy', 40, 9, 'k').includes('stack'));
  assert.deepEqual(new Set(assignStrategies('mix', 'easy', 40, 9, 'prek')), new Set(['frame', 'blocks']));
  assert.ok(assignStrategies('mix', 'easy', 40, 9, 'g2').includes('stack'));
});

test('picking a level a strategy does not fit moves to one that does', () => {
  assert.equal(normalizeMath({ ...settings, level: 'hard', strategy: 'frame' }, 'g3').strategy, 'stack');
  assert.equal(normalizeMath({ ...settings, level: 'easy', strategy: 'frame' }, 'prek').strategy, 'frame');
  // Kid 2 (Grade 2) on ten frames at Easy; moving to Medium switches strategy.
  let d = defaultData();
  d = reducer(d, { type: 'updateMath', patch: { level: 'easy', strategy: 'frame' } });
  assert.equal(d.kids[1].math.strategy, 'frame');
  d = reducer(d, { type: 'updateMath', patch: { level: 'medium' } });
  assert.ok(strategyFits(d.kids[1].math.strategy, 'medium'));
});

// ---------- One question ----------

test('typing, checking and a right answer earns a star', () => {
  let s = startSession(typed, 1);
  const q = current(s).q;
  s = type(s, String(q.answer));
  assert.equal(s.entry, String(q.answer));
  s = run(s, { type: 'check' });
  assert.equal(current(s).status, 'right');
  assert.equal(s.stars, 1);
  // Typing after it is right does nothing; Next moves on.
  assert.equal(run(s, { type: 'digit', digit: '5' }).entry, String(q.answer));
  s = run(s, { type: 'next' });
  assert.equal(s.index, 1);
  assert.equal(s.entry, '');
});

test('a hint after two misses, the answer after three', () => {
  let s = startSession(typed, 2);
  const q = current(s).q;
  const wrong = q.answer + 1;
  s = answer(s, wrong);
  assert.equal(current(s).misses, 1);
  assert.equal(s.entry, '', 'a wrong answer is cleared to try again');
  assert.equal(s.lastWrong, true);
  s = answer(s, wrong);
  assert.equal(current(s).misses, HINT_AFTER);
  assert.equal(current(s).status, 'open');
  s = answer(s, wrong);
  assert.equal(current(s).misses, SHOW_AFTER);
  assert.equal(current(s).status, 'shown');
  assert.equal(s.entry, String(q.answer), 'the right answer is shown');
  assert.equal(s.stars, 0);
});

test('Next does nothing until the question is done; Check needs an answer', () => {
  let s = startSession(typed, 3);
  assert.equal(run(s, { type: 'next' }).index, 0);
  assert.equal(current(run(s, { type: 'check' })).misses, 0);
  s = type(s, '00012');
  assert.equal(s.entry.startsWith('0'), false, 'no leading zeros');
  s = run(s, { type: 'backspace' });
  assert.equal(s.entry.length, 1);
});

test('answers cannot be longer than the answer plus one digit', () => {
  let s = startSession(typed, 4);
  s = type(s, '1234567');
  assert.equal(s.entry.length, String(current(s).q.answer).length + 1);
});

// ---------- Stacking: answer boxes, ones first ----------

test('stacking fills the ones box first, then tens, hundreds…', () => {
  let s = startSession(settings, 7);
  const q = current(s).q;
  const n = stackWidth(q);
  assert.equal(s.cells.length, n);
  assert.equal(s.cursor, n - 1, 'the ones box is ready');
  // Type the answer the way it's worked on paper: ones digit first.
  const digits = String(q.answer).split('').reverse();
  for (const d of digits) s = run(s, { type: 'digit', digit: d });
  assert.equal(s.entry, String(q.answer));
  s = run(s, { type: 'check' });
  assert.equal(current(s).status, 'right');
  s = run(s, { type: 'next' });
  assert.deepEqual(s.cells, Array(stackWidth(current(s).q)).fill(''));
});

test('stacking: tap a box to change it; left to right works too', () => {
  let s = startSession(settings, 8);
  const q = current(s).q;
  const n = stackWidth(q);
  const ans = String(q.answer).padStart(n, ' ');
  const first = n - String(q.answer).length;
  s = run(s, { type: 'select', col: first });
  for (const d of ans.trim()) s = run(s, { type: 'digit', digit: d });
  assert.equal(s.entry, String(q.answer));
  // Change the ones digit by tapping its box.
  const wrongOnes = String((Number(ans[n - 1]) + 1) % 10);
  s = run(s, { type: 'select', col: n - 1 }, { type: 'digit', digit: wrongOnes });
  assert.equal(s.cells[n - 1], wrongOnes);
  assert.notEqual(s.entry, String(q.answer));
});

test('stacking: a gap means no answer yet; backspace and a wrong check clear boxes', () => {
  assert.equal(cellsEntry(['', '', '']), '');
  assert.equal(cellsEntry(['', '4', '2']), '42');
  assert.equal(cellsEntry(['1', '', '2']), '', 'tens box still empty');
  assert.equal(cellsEntry(['0', '0', '7']), '7');
  let s = startSession(settings, 9);
  const n = s.cells.length;
  s = run(s, { type: 'digit', digit: '3' }, { type: 'digit', digit: '1' });
  assert.equal(s.cursor, n - 3 >= 0 ? n - 3 : n - 2);
  s = run(s, { type: 'backspace' });
  assert.equal(s.cells[n - 2], '', 'backspace steps back and clears the tens');
  assert.equal(s.cells[n - 1], '3');
  s = run(s, { type: 'check' });
  assert.equal(s.lastWrong || current(s).status === 'right', true);
  if (current(s).status === 'open') assert.deepEqual(s.cells, Array(n).fill(''));
});

// ---------- Whole set ----------

test('finishing a set, the score, and practicing the missed ones', () => {
  let s = startSession({ ...typed, count: 10 }, 5);
  for (let i = 0; i < 10; i++) {
    const q = current(s).q;
    if (i % 3 === 0) s = answer(s, q.answer + 1); // one miss on questions 0, 3, 6, 9
    s = answer(s, q.answer);
    s = run(s, { type: 'next' });
  }
  assert.equal(s.finished, true);
  const r = result(s);
  assert.equal(r.total, 10);
  assert.equal(r.firstTry, 6);
  assert.equal(r.stars, 10);
  assert.equal(r.missed.length, 4);

  const again = retryMissed(s, 7)!;
  assert.equal(again.items.length, 4);
  assert.deepEqual(new Set(again.items.map((it) => it.q.key)), new Set(r.missed.map((it) => it.q.key)));
  assert.ok(again.items.every((it) => it.misses === 0 && it.status === 'open'));
  assert.equal(again.stars, 0);
});

test('no missed questions means no retry set', () => {
  let s = startSession({ ...typed, count: 10 }, 6);
  for (let i = 0; i < 10; i++) s = run(answer(s, current(s).q.answer), { type: 'next' });
  assert.equal(retryMissed(s, 1), null);
});

// ---------- Hints use Georgia's words ----------

test('make-a-ten hints split the number to reach 10', () => {
  assert.equal(
    hintFor(makeQuestion(8, 5, '+'), 'frame'),
    'Make a ten! Break 5 into 2 and 3. 8 + 2 = 10. Then 10 + 3 = 13.',
  );
  assert.equal(
    hintFor(makeQuestion(13, 5, '-'), 'frame'),
    'Take from ten: 13 is 10 and 3. 10 − 5 = 5, then 5 + 3 = 8. Or get to 10 first: 13 − 3 = 10, then 10 − 2 = 8.',
  );
  assert.equal(hintFor(makeQuestion(6, 4, '+'), 'frame'), '6 and 4 make 10!');
});

test('stacking hints work ones first and name breaking across a zero', () => {
  assert.match(hintFor(makeQuestion(47, 38, '+'), 'stack'), /^Ones first: 7 \+ 8 = 15\. That makes a new ten \(compose a ten\)!/);
  assert.match(hintFor(makeQuestion(52, 17, '-'), 'stack'), /2 is less than 7, so break a ten \(decompose a ten into 10 ones\)\. 12 − 7 = 5/);
  assert.equal(
    hintFor(makeQuestion(503, 186, '-'), 'stack'),
    'The ones need more, but there are 0 tens. Break 1 hundred into 10 tens first. Then break 1 ten into 10 ones.',
  );
  assert.match(hintFor(makeQuestion(4086, 1293, '-'), 'stack'), /^The tens need more, but there are 0 hundreds\. Break 1 thousand/);
});

test('number line hints hop by place', () => {
  assert.equal(hintFor(makeQuestion(7, 5, '+'), 'line'), 'Start at 7. Hop 5 times forward.');
  assert.equal(hintFor(makeQuestion(47, 38, '+'), 'line'), 'Start at 47. Hop forward 3 tens, then 8 ones.');
  assert.equal(hintFor(makeQuestion(503, 110, '-'), 'line'), 'Start at 503. Hop back 1 hundred, then 1 ten.');
});

test('every question at every level and strategy gets a hint', () => {
  for (const level of LEVELS)
    for (const strategy of strategiesFor(level) as ViewStrategy[])
      for (const q of generateSet({ level, operation: 'mix', regroup: 'mix', count: 40, seed: 11 })) {
        const h = hintFor(q, strategy);
        assert.ok(h.length > 10 && !h.includes('undefined') && !h.includes('NaN'), `${q.key} ${strategy}: ${h}`);
      }
});

// ---------- Word problems ----------

test('word problems include both numbers and stay the same for a question', () => {
  for (const level of LEVELS)
    for (const q of generateSet({ level, operation: 'mix', regroup: 'mix', count: 40, seed: 3 })) {
      const pieces = wordProblem(q);
      const nums = pieces.filter((p): p is { num: number } => typeof p !== 'string').map((p) => p.num);
      assert.deepEqual(nums, [q.a, q.b], q.key);
      assert.deepEqual(wordProblem(q), pieces);
      assert.ok(wordText(pieces).endsWith('?'));
    }
});

test('word problems say "1 sticker", not "1 stickers"', () => {
  for (let a = 2; a <= 9; a++) {
    const text = wordText(wordProblem(makeQuestion(a, 1, '+'))) + wordText(wordProblem(makeQuestion(a, 1, '-')));
    assert.doesNotMatch(text, /\b1 (stickers|apples|crayons|shells|blocks|cookies|balloons|marbles)\b/, text);
    assert.doesNotMatch(text, /\b1 of them are\b/, text);
  }
});

test('Read to me says the problem in words', () => {
  assert.equal(spokenProblem(makeQuestion(4786, 2459, '-')), 'What is 4,786 minus 2,459?');
});

