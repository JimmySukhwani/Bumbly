import { test } from 'node:test';
import assert from 'node:assert/strict';
import { curriculum, type GradeId } from '../curriculum';
import { seededRng } from '../math/random';
import { defaultData, normalizeData, normalizeKid, normalizeScience } from '../profiles/model';
import { reducer } from '../profiles/reducer';
import { normalizeRecord } from '../progress/history';
import { scienceTopic } from '../progress/labels';
import { generateTopicSet, MAKERS } from '../topics/registry';
import type { TopicPick } from '../topics/types';
import { makeWorksheet } from '../worksheet/worksheet';
import { SCIENCE_MAKERS, scienceFocusList, scienceTopicsForGrade } from './registry';

const GRADES: GradeId[] = ['prek', 'k', 'g1', 'g2', 'g3', 'g4', 'g5'];
/** Grades built so far (PLAN.md section 7b, part 1). Every focus they list must have a maker. */
const BUILT: GradeId[] = ['prek', 'k', 'g1', 'g2', 'g3', 'g4', 'g5'];
const SEEDS = 400;

const focusesOf = (g: GradeId) => curriculum.science.topics.flatMap((t) => t.focus[g] ?? []);

test('every focus in a built grade has a maker, and every grade sees Science', () => {
  for (const g of BUILT) {
    for (const f of focusesOf(g)) assert.ok(SCIENCE_MAKERS[f.id], `${g}: no maker for ${f.id}`);
    assert.ok(scienceTopicsForGrade(g).length >= 3, `${g}: too few topics`);
  }
  for (const id of Object.keys(SCIENCE_MAKERS)) {
    assert.ok(GRADES.some((g) => focusesOf(g).some((f) => f.id === id)), `maker ${id} is in no grade's list`);
    assert.equal(MAKERS[id], SCIENCE_MAKERS[id], `${id} is not in the topic makers`);
  }
});

test('every focus has a Georgia standard', () => {
  for (const g of GRADES) {
    for (const f of focusesOf(g)) assert.match(f.std, g === 'prek' ? /^CD-SC[2-5]$/ : /^S[K1-5][ELP]\d$/, `${g} ${f.id}: ${f.std}`);
  }
});

function checkPick(q: TopicPick, where: string) {
  assert.equal(q.kind, 'pick', `${where}: Science is tap only`);
  assert.ok(q.key, `${where}: no key`);
  assert.ok(q.prompt.text.trim().length > 5, `${where}: no prompt`);
  assert.ok(q.hint.text.trim().length > 5, `${where}: no hint`);
  assert.ok(q.summary.trim().length > 2, `${where}: no summary`);
  assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(q)), `${where}: undefined in ${q.key}`);
  assert.ok(q.options.length >= 2 && q.options.length <= 4, `${where}: ${q.options.length} options in ${q.key}`);
  assert.ok(q.answer >= 0 && q.answer < q.options.length, `${where}: answer index`);
  const ids = q.options.map((o) => o.id);
  assert.equal(new Set(ids).size, ids.length, `${where}: repeated option ids in ${q.key}`);
  const shown = q.options.map((o) => `${o.text ?? ''}|${o.visual ? JSON.stringify(o.visual) : ''}`);
  assert.equal(new Set(shown).size, shown.length, `${where}: two choices look the same in ${q.key}`);
  for (const o of q.options) assert.ok(o.text || o.visual, `${where}: empty option`);
}

test('every Science question is well formed over many seeds', () => {
  for (const [id, make] of Object.entries(SCIENCE_MAKERS)) {
    for (let seed = 1; seed <= SEEDS; seed++) checkPick(make(seededRng(seed)), `${id} seed ${seed}`);
  }
});

test('makers are pure: the same seed gives the same question', () => {
  for (const [id, make] of Object.entries(SCIENCE_MAKERS)) {
    for (const seed of [3, 77, 1234]) assert.deepEqual(make(seededRng(seed)), make(seededRng(seed)), id);
  }
});

test('a question with the same key is the same question (one right answer)', () => {
  for (const [id, make] of Object.entries(SCIENCE_MAKERS)) {
    const right = new Map<string, string>();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = make(seededRng(seed));
      const o = q.options[q.answer];
      const a = o.text ?? JSON.stringify(o.visual);
      const was = right.get(q.key);
      if (was !== undefined) assert.equal(a, was, `${id}: ${q.key} has two different right answers`);
      right.set(q.key, a);
    }
  }
});

test('each focus has enough different questions for a 10-question set', () => {
  for (const id of Object.keys(SCIENCE_MAKERS)) {
    const set = generateTopicSet({ focus: id, count: 10, seed: 42, repeats: false });
    assert.equal(set.length, 10, `${id}: only ${set.length} different questions`);
  }
});

test('the right answer is not always in the same spot', () => {
  for (const [id, make] of Object.entries(SCIENCE_MAKERS)) {
    const spots = new Set<number>();
    for (let seed = 1; seed <= 200; seed++) spots.add(make(seededRng(seed)).answer);
    assert.ok(spots.size >= 2, `${id}: answer always at ${[...spots][0]}`);
  }
});

test('old saved kids load unchanged and get Science settings', () => {
  const old = { id: 'a', name: 'Ava', grade: 'g2', color: 'blue', subject: 'spelling', math: { topic: 'addsub', count: 20 }, english: { grade: 'g2', skill: 'reading', count: 10 } };
  const kid = normalizeKid(old, 0)!;
  assert.equal(kid.subject, 'spelling');
  assert.equal(kid.name, 'Ava');
  assert.ok(kid.science.topic && kid.science.focus, 'science filled in');
  assert.ok(scienceFocusList(kid.science.topic, 'g2').some((f) => f.id === kid.science.focus));
  // A kid saved on Science comes back on Science.
  assert.equal(normalizeKid({ ...old, subject: 'science' }, 0)!.subject, 'science');
  assert.equal(normalizeKid({ ...old, subject: 'art' }, 0)!.subject, 'math');
  // Every grade gets a valid choice.
  for (const g of BUILT) {
    const s = normalizeScience(undefined, g);
    assert.ok(SCIENCE_MAKERS[s.focus], `${g}: ${s.focus}`);
  }
});

test('picking a Science topic starts at its first focus; changing grade keeps it valid', () => {
  let d = defaultData();
  d = reducer(d, { type: 'setSubject', subject: 'science' });
  const kid = () => d.kids.find((k) => k.id === d.activeKidId)!;
  const g = kid().grade;
  const topics = scienceTopicsForGrade(g);
  d = reducer(d, { type: 'updateScience', patch: { topic: topics[1].id } });
  assert.equal(kid().science.focus, scienceFocusList(topics[1].id, g)[0].id);
  d = reducer(d, { type: 'updateScience', patch: { count: 30 } });
  assert.equal(kid().science.count, 30);
  d = reducer(d, { type: 'editKid', id: kid().id, name: kid().name, grade: 'prek', color: kid().color });
  assert.ok(scienceFocusList(kid().science.topic, 'prek').some((f) => f.id === kid().science.focus));
  // Saved and loaded again: the same.
  assert.deepEqual(normalizeData(JSON.parse(JSON.stringify(d))), d);
});

test('Science sets are saved in Progress and print as worksheets', () => {
  const r = normalizeRecord({ id: 'x', kidId: 'a', at: 1, total: 10, firstTry: 9, subject: 'science', grade: 'g1', topic: 'science:sci-poles', label: 'Magnets · Pull together or push apart' });
  assert.ok(r && r.subject === 'science');
  for (const g of BUILT) {
    const d = defaultData();
    const base = { ...d.kids[0], grade: g, subject: 'science' as const };
    const kid = { ...base, science: normalizeScience({ count: 20 }, g) };
    const ws = makeWorksheet(kid, 5);
    assert.equal(ws.subject, 'science');
    assert.ok(ws.items.length >= 10, `${g}: ${ws.items.length} questions on the sheet`);
    assert.equal(ws.key.length, ws.items.length);
    assert.equal(ws.title, scienceTopic(kid.science, g).label);
  }
});
