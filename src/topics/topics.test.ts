import { test } from 'node:test';
import assert from 'node:assert/strict';
import { curriculum } from '../curriculum';
import { seededRng } from '../math/random';
import { defaultData, normalizeMath } from '../profiles/model';
import { reducer } from '../profiles/reducer';
import { generateTopicSet, MAKERS, topicFocusList, topicsForGrade } from './registry';
import { answerOf, canCheckTopic, fromTopicQuestions, topicReducer } from './session';
import type { TopicQuestion, Visual } from './types';
import { isTraceFocus } from '../trace/set';

/** Every focus id in the curriculum data (tracing has its own screen and tests: src/trace). */
const FOCUS_IDS = [...new Set(curriculum.math.topics.flatMap((t) => Object.values(t.focus ?? {}).flatMap((list) => list!.map((f) => f.id))))].filter((id) => !isTraceFocus(id));

function checkVisual(v: Visual | undefined, where: string) {
  if (!v) return;
  const nums = JSON.stringify(v).match(/-?\d+(\.\d+)?/g) ?? [];
  for (const n of nums) assert.ok(Number.isFinite(Number(n)), `${where}: bad number in visual`);
  switch (v.kind) {
    case 'clock':
      assert.ok(v.h >= 1 && v.h <= 12 && v.m >= 0 && v.m <= 59, `${where}: clock ${v.h}:${v.m}`);
      break;
    case 'objects':
      for (const g of v.groups) assert.ok(g.n >= 0 && g.n <= 30, `${where}: ${g.n} objects`);
      break;
    case 'parts':
      assert.ok(v.shaded >= 0 && v.shaded <= v.parts, `${where}: shaded ${v.shaded} of ${v.parts}`);
      break;
    case 'numberline':
      assert.ok(v.max > v.min, `${where}: number line ${v.min}–${v.max}`);
      if (v.point !== undefined) assert.ok(v.point >= v.min && v.point <= v.max, `${where}: point off the line`);
      break;
    default:
      break;
  }
}

/** The rules every question follows, whatever the topic. */
function checkQuestion(q: TopicQuestion, where: string) {
  assert.ok(q.key, `${where}: no key`);
  assert.ok(q.prompt.text.trim().length > 3, `${where}: no prompt`);
  assert.ok(q.hint.text.trim().length > 3, `${where}: no hint`);
  assert.ok(q.summary.trim().length > 0, `${where}: no summary`);
  assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(q)), `${where}: undefined or NaN in ${q.key}`);
  checkVisual(q.visual, where);
  if (q.kind === 'pick') {
    assert.ok(q.options.length >= 2 && q.options.length <= 4, `${where}: ${q.options.length} options in ${q.key}`);
    assert.ok(q.answer >= 0 && q.answer < q.options.length, `${where}: answer index`);
    const ids = q.options.map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, `${where}: repeated option ids in ${q.key}`);
    const shown = q.options.map((o) => o.text ?? JSON.stringify(o.visual));
    assert.equal(new Set(shown).size, shown.length, `${where}: two choices look the same in ${q.key}`);
    for (const o of q.options) {
      assert.ok(o.text || o.visual, `${where}: empty option`);
      checkVisual(o.visual, where);
    }
  } else {
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0, `${where}: answer ${q.answer} in ${q.key}`);
    assert.ok(String(q.answer).length <= 6, `${where}: answer too long to type`);
  }
}

test('every focus in the curriculum has a maker', () => {
  const missing = FOCUS_IDS.filter((id) => !MAKERS[id]);
  assert.deepEqual(missing, [], `no maker yet for: ${missing.join(', ')}`);
});

test('every maker makes good questions, for many seeds', () => {
  for (const id of Object.keys(MAKERS)) {
    const rng = seededRng(12345);
    for (let i = 0; i < 300; i++) checkQuestion(MAKERS[id](rng), id);
  }
});

test('the same key always means the same question (so a set has no look-alike repeats)', () => {
  for (const id of Object.keys(MAKERS)) {
    const rng = seededRng(777);
    const byKey = new Map<string, string>();
    for (let i = 0; i < 300; i++) {
      const q = MAKERS[id](rng);
      // The story words may change (piano or the play); the math and the answer may not.
      const text = `${q.summary}|${q.kind === "number" ? q.answer : q.options[q.answer].id}`;
      const before = byKey.get(q.key);
      if (before) assert.equal(text, before, `${id}: key ${q.key} used for two questions`);
      byKey.set(q.key, text);
    }
  }
});

test('every focus has enough different questions for a 10-question set', () => {
  for (const id of Object.keys(MAKERS)) {
    const set = generateTopicSet({ focus: id, count: 10, seed: 3, repeats: false });
    assert.ok(set.length >= 10, `${id}: only ${set.length} different questions`);
  }
});

test('sets are the asked-for size, and the same seed gives the same set', () => {
  for (const id of Object.keys(MAKERS)) {
    const a = generateTopicSet({ focus: id, count: 40, seed: 9 });
    assert.equal(a.length, 40, id);
    assert.deepEqual(generateTopicSet({ focus: id, count: 40, seed: 9 }), a, id);
  }
});

test('each grade sees add and subtract plus the topics Georgia teaches it', () => {
  const ids = (g: Parameters<typeof topicsForGrade>[0]) => topicsForGrade(g).map((t) => t.id);
  for (const g of curriculum.grades) assert.equal(ids(g.id)[0], 'addsub');
  assert.ok(ids('g1').includes('time'));
  assert.ok(ids('g2').includes('money'));
  assert.ok(!ids('prek').includes('multiply'));
  assert.ok(!ids('g2').includes('area'));
});

test('a new topic starts at its first focus; a focus the grade does not see moves to one it does', () => {
  let d = defaultData();
  d = reducer(d, { type: 'updateMath', patch: { topic: 'time' } }); // Kid 2, Grade 2
  assert.equal(d.kids[1].math.topic, 'time');
  assert.equal(d.kids[1].math.focus, topicFocusList('time', 'g2')[0].id);
  const m = normalizeMath({ topic: 'time', focus: 'hour-half' }, 'g2');
  assert.equal(m.focus, 'five-min');
  assert.equal(normalizeMath({ topic: 'multiply', focus: 'divide' }, 'prek').topic, 'addsub');
});

test('a topic session: pick, wrong twice gives a hint, third time shows the answer', () => {
  const q = MAKERS['hour-half'](seededRng(1));
  let s = fromTopicQuestions([q]);
  if (q.kind !== 'pick') return;
  const wrong = (q.answer + 1) % q.options.length;
  for (let i = 0; i < 3; i++) {
    s = topicReducer(s, { type: 'select', option: wrong });
    assert.ok(canCheckTopic(s.items[0]) || s.items[0].status !== 'open');
    s = topicReducer(s, { type: 'check' });
  }
  assert.equal(s.items[0].status, 'shown');
  assert.equal(s.items[0].selected, q.answer);
  s = topicReducer(s, { type: 'next' });
  assert.equal(s.finished, true);
});

test('a number question: type, check, right answer earns a star', () => {
  const q = MAKERS['one-more'](seededRng(5));
  assert.equal(q.kind, 'number');
  let s = fromTopicQuestions([q]);
  for (const d of String(q.kind === 'number' ? q.answer : '')) s = topicReducer(s, { type: 'digit', digit: d });
  s = topicReducer(s, { type: 'check' });
  assert.equal(s.items[0].status, 'right');
  assert.equal(s.stars, 1);
  assert.ok(answerOf(q).length > 0);
});

test('the right answer is not always in the same spot', () => {
  for (const id of Object.keys(MAKERS)) {
    const rng = seededRng(2024);
    const spots = new Map<number, number>();
    let picks = 0;
    for (let i = 0; i < 300; i++) {
      const q = MAKERS[id](rng);
      if (q.kind !== 'pick') continue;
      picks++;
      spots.set(q.answer, (spots.get(q.answer) ?? 0) + 1);
    }
    if (picks < 30) continue;
    const most = Math.max(...spots.values());
    assert.ok(most / picks < 0.8, `${id}: answer is in the same spot ${Math.round((most / picks) * 100)}% of the time`);
  }
});
