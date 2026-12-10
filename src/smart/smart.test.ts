import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LESSON_LENGTH, REVIEW_LENGTH } from '../coding/path';
import { seededRng } from '../math/random';
import { HIDDEN_SUBJECTS, makeKid, normalizeKid } from '../profiles/model';
import { reducer } from '../profiles/reducer';
import { normalizeRecord } from '../progress/history';
import { SMART_COURSES, SMART_READY, buildSmartLesson, smartPath } from './courses';
import type { Exercise } from './exercises';

const SEEDS = 150;

/** Words this subject never uses (PLAN.md section 7d: no scary stories). */
const BANNED = /predator|stranger danger|kidnap|pervert|creep|\bkill|\bdie\b|\bhe\b|\bshe\b/i;

function checkExercise(ex: Exercise, where: string) {
  assert.ok(ex.prompt && ex.say && ex.text, `${where}: has words`);
  assert.ok(!BANNED.test(JSON.stringify(ex)), `${where}: no banned words (Bolt is "it")`);
  for (const c of ex.cards ?? []) assert.ok(c.pic && c.name, `${where}: cards are whole`);
  if (ex.cards) assert.ok(ex.cards.length >= 2 && ex.cards.length <= 6, `${where}: 2 to 6 cards`);
  if (ex.kind === 'teach') assert.ok(ex.say.length > 40 && ex.say.length < 320, `${where}: a new idea is a few short sentences (${ex.say.length})`);
  if (ex.kind === 'pick') {
    assert.ok(ex.choices.length >= 2 && ex.choices.length <= 4, `${where}: 2 to 4 choices`);
    assert.equal(new Set(ex.choices).size, ex.choices.length, `${where}: choices are all different`);
    assert.ok(ex.right >= 0 && ex.right < ex.choices.length, `${where}: one right answer`);
  }
  if (ex.kind === 'sort') {
    assert.ok(ex.bins.length >= 2 && ex.bins.length <= 3, `${where}: 2 or 3 bins`);
    assert.ok(ex.items.length >= 3 && ex.items.length <= 5, `${where}: 3 to 5 things`);
    assert.equal(new Set(ex.items.map((i) => i.text)).size, ex.items.length, `${where}: things are all different`);
    for (const i of ex.items) assert.ok(i.bin >= 0 && i.bin < ex.bins.length, `${where}: ${i.text} has a bin`);
    assert.ok(new Set(ex.items.map((i) => i.bin)).size >= 2, `${where}: more than one bin is used`);
  }
  if (ex.kind === 'spot') {
    assert.ok(ex.lines.length >= 3 && ex.lines.length <= 5, `${where}: 3 to 5 lines`);
    assert.equal(new Set(ex.lines.map((l) => l.text)).size, ex.lines.length, `${where}: lines are all different`);
    assert.ok(ex.lines.some((l) => l.flag) && ex.lines.some((l) => !l.flag), `${where}: some lines fit and some do not`);
  }
  if (ex.kind === 'order') {
    assert.ok(ex.answer.length >= 3 && ex.answer.length <= 6, `${where}: 3 to 6 steps`);
    assert.deepEqual([...ex.tiles].sort(), [...ex.answer].sort(), `${where}: tiles are the steps`);
    assert.notDeepEqual(ex.tiles, ex.answer, `${where}: tiles do not start in order`);
  }
  if (ex.kind === 'chat') {
    assert.equal(ex.options.length, 3, `${where}: three messages`);
    assert.equal(new Set(ex.options.map((o) => o.text)).size, 3, `${where}: messages are all different`);
    assert.ok(ex.right >= 0 && ex.right < 3, `${where}: one best message`);
    for (const o of ex.options) assert.ok(o.text && o.reply, `${where}: Bolt answers every message`);
  }
  if (ex.kind === 'fix') {
    assert.ok(ex.parts.length >= 4 && ex.parts.length <= 8, `${where}: 4 to 8 parts (${ex.parts.length})`);
    assert.equal(new Set(ex.parts.map((p) => p.text)).size, ex.parts.length, `${where}: parts are all different`);
    const out = ex.parts.filter((p) => p.private).length;
    assert.ok(out >= 1 && out <= 3, `${where}: 1 to 3 private parts`);
    assert.ok(ex.parts.filter((p) => !p.private).length >= 3, `${where}: a real ask is left to send`);
  }
  if (ex.kind === 'match') {
    assert.equal(ex.pairs.length, 3, `${where}: three pairs`);
    assert.equal(new Set(ex.pairs.map((p) => p[1])).size, 3, `${where}: right sides are all different`);
  }
}

test('Smart & Safe: four course cards; First steps and AI Smarts are ready', () => {
  assert.deepEqual(SMART_COURSES.map((c) => c.id), ['start', 'ai', 'online', 'gamesafe']);
  assert.deepEqual(SMART_READY.map((c) => c.id), ['start', 'ai']);
  assert.deepEqual(SMART_READY.map((c) => c.path.key), ['bumbly:start:v1', 'bumbly:ai:v1']);
  const start = SMART_READY[0];
  const ai = SMART_READY[1];
  assert.equal(start.units.length, 1);
  assert.equal(start.nodes.length, 4);
  assert.equal(ai.units.length, 12);
  assert.equal(ai.nodes.length, 48);
  for (const c of SMART_READY) {
    assert.equal(new Set(c.path.ids).size, c.path.ids.length, `${c.id}: button ids are all different`);
    assert.equal(c.path.xpFor(c.path.ids[0]), 10);
    assert.equal(c.path.xpFor(c.path.ids[c.path.ids.length - 1]), 20);
  }
});

test('every lesson and review builds well-formed exercises, for many seeds', () => {
  for (const course of SMART_READY) {
    for (const node of smartPath(course.id)) {
      const where = `${course.id} ${node.id}`;
      const texts = new Set<string>();
      const rightSpots = new Set<number>();
      let picks = 0;
      for (let seed = 1; seed <= SEEDS; seed++) {
        const list = buildSmartLesson(course.id, node.id, seededRng(seed));
        const practice = list.filter((e) => e.kind !== 'teach');
        assert.equal(practice.length, node.review ? REVIEW_LENGTH : LESSON_LENGTH, where);
        if (!node.review) assert.ok(list[0].kind === 'teach', `${where} starts with a new idea`);
        list.forEach((ex, i) => {
          checkExercise(ex, `${where} seed ${seed} #${i}`);
          if (ex.kind !== 'teach') texts.add(ex.text);
          if (ex.kind === 'pick') {
            picks++;
            rightSpots.add(ex.right);
          }
        });
      }
      assert.ok(texts.size >= 10, `${where} has at least 10 different questions (has ${texts.size})`);
      if (picks > 0) assert.ok(rightSpots.size >= 2, `${where}: the right answer is not always in the same spot`);
    }
  }
});

test('the same seed makes the same lesson', () => {
  for (const course of SMART_READY)
    for (const node of smartPath(course.id)) assert.deepEqual(buildSmartLesson(course.id, node.id, seededRng(7)), buildSmartLesson(course.id, node.id, seededRng(7)), node.id);
});

test('no question comes twice in one lesson or review', () => {
  for (const course of SMART_READY)
    for (const node of smartPath(course.id))
      for (let seed = 1; seed <= SEEDS; seed++) {
        const practice = buildSmartLesson(course.id, node.id, seededRng(seed)).filter((e) => e.kind !== 'teach');
        assert.equal(new Set(practice.map((e) => e.text)).size, practice.length, `${course.id} ${node.id} seed ${seed}`);
      }
});

test('Bolt sums: exactly one of the four is wrong', () => {
  let seen = 0;
  for (let seed = 1; seed <= 400; seed++)
    for (const ex of buildSmartLesson('ai', 'wrong-1', seededRng(seed))) {
      if (ex.kind !== 'pick' || !ex.prompt.includes('four sums')) continue;
      seen++;
      const wrong = ex.choices.filter((c) => {
        const m = /^(\d+) ([+×]) (\d+) = (-?\d+)$/.exec(c);
        assert.ok(m, c);
        const [a, b, said] = [Number(m![1]), Number(m![3]), Number(m![4])];
        return (m![2] === '+' ? a + b : a * b) !== said;
      });
      assert.deepEqual(wrong, [ex.choices[ex.right]], ex.choices.join(' | '));
    }
  assert.ok(seen > 100);
});

const PRIVATE_WORDS = /name is|live at|go to|goes to|lives at|password|birthday|phone number|by myself|photo|door code/i;

test('fix the message: the private parts are the ones with private facts; chat with Bolt has one clear message', () => {
  let fixes = 0;
  let chats = 0;
  const firstRight = new Set<number>();
  for (let seed = 1; seed <= 300; seed++)
    for (const nodeId of ['private-2', 'private-3', 'ask-1', 'ask-3'])
      for (const ex of buildSmartLesson('ai', nodeId, seededRng(seed))) {
        if (ex.kind === 'fix') {
          fixes++;
          for (const p of ex.parts) assert.equal(PRIVATE_WORDS.test(p.text), p.private, p.text);
        }
        if (ex.kind === 'chat') {
          chats++;
          firstRight.add(ex.right);
          // The clear message is the longest one: it says what, and how long or for whom.
          const longest = ex.options.reduce((a, b) => (b.text.length > a.text.length ? b : a));
          assert.equal(ex.options[ex.right], longest, ex.prompt);
        }
      }
  assert.ok(fixes > 300 && chats > 300);
  assert.equal(firstRight.size, 3, 'the clear message moves around');
});

test('kids: new and old kids get Smart & Safe at its course cards; the reducer opens a course', () => {
  const kid = makeKid('Ada', 'g2', 'blue');
  assert.deepEqual(kid.smart, { course: '' });
  const old = normalizeKid({ id: 'x', name: 'Old', grade: 'g2', color: 'blue', subject: 'math' }, 0)!;
  assert.deepEqual(old.smart, { course: '' });
  assert.deepEqual(normalizeKid({ ...kid, smart: { course: 'nope' } }, 0)!.smart, { course: '' });
  // Smart & Safe is hidden for now (HIDDEN_SUBJECTS): a kid saved on it opens on Math, and keeps its course.
  const saved = normalizeKid({ ...kid, subject: 'smart', smart: { course: 'ai' } }, 0)!;
  assert.equal(saved.subject, HIDDEN_SUBJECTS.includes('smart') ? 'math' : 'smart');
  assert.equal(saved.smart.course, 'ai');
  const data = { version: 1 as const, kids: [kid], activeKidId: kid.id };
  assert.equal(reducer(data, { type: 'setSmartCourse', course: 'ai' }).kids[0].smart.course, 'ai');
  assert.equal(reducer(data, { type: 'setSubject', subject: 'smart' }).kids[0].subject, 'smart');
});

test('Progress keeps sets saved under Smart & Safe', () => {
  const r = normalizeRecord({ id: 's1', kidId: 'k', at: 1, subject: 'smart', grade: 'g2', topic: 'ai:spot-1', label: 'AI Smarts · Spot the AI · What is AI?', total: 8, firstTry: 7, hinted: 0, shown: 1, missed: [], seconds: 60, retry: false, complete: true });
  assert.equal(r?.subject, 'smart');
});
