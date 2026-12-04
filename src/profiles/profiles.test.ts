import { test } from 'node:test';
import assert from 'node:assert/strict';
import { curriculum } from '../curriculum';
import {
  MAX_KIDS,
  changeGrade,
  defaultData,
  focusList,
  normalizeData,
  normalizeEnglish,
  normalizeMath,
  levelsForGrade,
  regroupForGrade,
  skillsForGrade,
  strategiesForGrade,
  strategyFits,
} from './model';
import { activeKid, reducer } from './reducer';
import { STORAGE_KEY, loadData, saveData, type KeyValueStore } from './storage';
import { englishSummary, mathExample, mathSummary } from './summary';

function memoryStore(initial: Record<string, string> = {}): KeyValueStore & { data: Record<string, string> } {
  const data = { ...initial };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
}

// ---------- Curriculum data ----------

test('every grade has at least one English skill, and every skill has a focus list', () => {
  for (const g of curriculum.grades) {
    const skills = skillsForGrade(g.id);
    assert.ok(skills.length > 0, `grade ${g.id} has no skills`);
    for (const s of skills) assert.ok(focusList(g.id, s.id).length > 0);
  }
});

test('sound play stops after grade 1 and grammar starts in kindergarten (Georgia ELA)', () => {
  const ids = (g: Parameters<typeof skillsForGrade>[0]) => skillsForGrade(g).map((s) => s.id);
  assert.ok(ids('g1').includes('sounds'));
  assert.ok(!ids('g2').includes('sounds'));
  assert.ok(!ids('prek').includes('grammar'));
  assert.ok(ids('k').includes('grammar'));
});

// ---------- Settings fit the grade (PLAN.md 3c) ----------

test('every grade default is one the grade sees, and fits its level', () => {
  for (const g of curriculum.grades) {
    const d = curriculum.math.defaults[g.id];
    const fit = curriculum.math.fit[g.id];
    assert.ok(fit.levels.includes(d.level), g.id);
    assert.ok(fit.strategies.includes(d.strategy), g.id);
    assert.ok(strategyFits(d.strategy, d.level), g.id);
    if (!fit.regroup) assert.equal(d.regroup, 'off', g.id);
  }
});

test('Pre-K math: Starter and Easy, ten frames and blocks, no make a ten', () => {
  assert.deepEqual(levelsForGrade('prek').map((l) => l.id), ['starter', 'easy']);
  assert.deepEqual(strategiesForGrade('prek').map((s) => s.id), ['frame', 'blocks']);
  assert.equal(regroupForGrade('prek'), false);
  assert.ok(!levelsForGrade('k').some((l) => l.id === 'impossible' || l.id === 'hard'));
  assert.ok(!strategiesForGrade('k').some((s) => s.id === 'stack'));
  assert.ok(!levelsForGrade('g2').some((l) => l.id === 'starter'));
  assert.equal(regroupForGrade('g1'), true);
});

test('saved settings that do not fit the grade move to ones that do', () => {
  const m = normalizeMath({ operation: 'add', level: 'hard', regroup: 'on', strategy: 'stack', count: 20 }, 'prek');
  assert.equal(m.level, 'starter');
  assert.equal(m.regroup, 'off');
  assert.ok(['frame', 'blocks'].includes(m.strategy));
  const k = normalizeMath({ operation: 'add', level: 'easy', regroup: 'mix', strategy: 'stack', count: 20 }, 'k');
  assert.equal(k.level, 'easy');
  assert.equal(k.regroup, 'off');
  assert.notEqual(k.strategy, 'stack');
  // A Pre-K kid saved on Hard before this change loads on Starter.
  const d = normalizeData({ version: 1, activeKidId: 'a', kids: [{ id: 'a', name: 'A', grade: 'prek', math: { level: 'hard', strategy: 'stack', regroup: 'on' } }] });
  assert.equal(d.kids[0].math.level, 'starter');
  assert.equal(d.kids[0].math.strategy, 'frame');
  // Moving a kid up a grade keeps working settings.
  const g1 = changeGrade(d.kids[0], 'g1');
  assert.equal(g1.math.level, 'easy');
  assert.equal(g1.math.regroup, 'mix');
});

test('every grade has math defaults that exist in the curriculum', () => {
  const levels = curriculum.math.levels.map((l) => l.id);
  const strategies = curriculum.math.strategies.map((s) => s.id);
  for (const g of curriculum.grades) {
    const d = curriculum.math.defaults[g.id];
    assert.ok(levels.includes(d.level));
    assert.ok(strategies.includes(d.strategy));
  }
});

// ---------- First run and storage ----------

test('first run makes Kid 1 (Pre-K) and Kid 2 (Grade 2)', () => {
  const d = loadData(memoryStore());
  assert.deepEqual(
    d.kids.map((k) => [k.name, k.grade]),
    [
      ['Kid 1', 'prek'],
      ['Kid 2', 'g2'],
    ],
  );
  assert.equal(d.kids[0].math.level, 'starter');
  assert.equal(d.kids[1].math.level, 'medium');
  assert.equal(d.kids[0].english.skill, 'letters');
});

test('saved data loads back the same', () => {
  const store = memoryStore();
  let d = defaultData();
  d = reducer(d, { type: 'updateMath', patch: { level: 'hard', count: 40 } });
  d = reducer(d, { type: 'setSubject', subject: 'english' });
  assert.equal(saveData(store, d), true);
  assert.deepEqual(loadData(store), d);
});

test('broken or tampered storage falls back safely', () => {
  assert.deepEqual(loadData(memoryStore({ [STORAGE_KEY]: '{not json' })), defaultData());
  assert.deepEqual(loadData(memoryStore({ [STORAGE_KEY]: '{"kids":[]}' })), defaultData());
  const d = loadData(
    memoryStore({
      [STORAGE_KEY]: JSON.stringify({
        kids: [{ id: 'a', name: '   ', grade: 'g9', color: 'plaid', math: { level: 'huge', count: 7 }, english: { skill: 'grammar' } }],
        activeKidId: 'missing',
      }),
    }),
  );
  const k = d.kids[0];
  assert.equal(k.name, 'Kid 1');
  assert.equal(k.grade, 'k');
  assert.equal(k.color, 'orange');
  assert.equal(k.math.level, 'easy');
  assert.equal(k.math.count, 20);
  assert.equal(k.english.skill, 'grammar'); // kindergarten covers grammar
  assert.equal(d.activeKidId, 'a');
});

test('a browser that refuses to save reports false instead of crashing', () => {
  const store: KeyValueStore = {
    getItem: () => null,
    setItem: () => {
      throw new Error('QuotaExceeded');
    },
  };
  assert.equal(saveData(store, defaultData()), false);
  assert.equal(saveData(undefined, defaultData()), false);
});

test('duplicate kid ids and too many kids are trimmed', () => {
  const kid = defaultData().kids[0];
  const d = normalizeData({ kids: Array.from({ length: 10 }, (_, i) => ({ ...kid, id: i < 2 ? 'same' : `k${i}` })) });
  assert.equal(new Set(d.kids.map((k) => k.id)).size, d.kids.length);
  assert.ok(d.kids.length <= MAX_KIDS);
});

// ---------- English settings stay valid ----------

test('picking a grade that lacks the current skill moves to a skill it has', () => {
  const e = normalizeEnglish({ grade: 'prek', skill: 'grammar', focus: 'there-their', count: 10 }, 'prek');
  assert.equal(e.grade, 'prek');
  assert.notEqual(e.skill, 'grammar');
  assert.equal(e.focus, focusList('prek', e.skill)[0].id);
  assert.equal(e.count, 10);
});

test('changing English grade or skill resets focus to the first in the list', () => {
  let d = defaultData(); // Kid 2, Grade 2
  d = reducer(d, { type: 'updateEnglish', patch: { skill: 'phonics' } });
  d = reducer(d, { type: 'updateEnglish', patch: { focus: 'diphthongs' } });
  assert.equal(activeKid(d).english.focus, 'diphthongs');
  d = reducer(d, { type: 'updateEnglish', patch: { grade: 'g3' } });
  assert.equal(activeKid(d).english.skill, 'phonics');
  assert.equal(activeKid(d).english.focus, 'prefix-suffix');
});

// ---------- Kids ----------

test('each kid keeps their own settings', () => {
  let d = defaultData();
  d = reducer(d, { type: 'updateMath', patch: { level: 'impossible' } }); // Kid 2
  d = reducer(d, { type: 'selectKid', id: 'kid-1' });
  d = reducer(d, { type: 'setSubject', subject: 'english' });
  assert.equal(d.kids[0].subject, 'english');
  assert.equal(d.kids[0].math.level, 'starter');
  assert.equal(d.kids[1].subject, 'math');
  assert.equal(d.kids[1].math.level, 'impossible');
});

test('add, rename and remove kids', () => {
  let d = defaultData();
  d = reducer(d, { type: 'addKid', name: '  Maya  ', grade: 'g1', color: 'green', id: 'kid-3' });
  assert.equal(d.kids.length, 3);
  assert.equal(d.activeKidId, 'kid-3');
  assert.equal(activeKid(d).name, 'Maya');
  assert.equal(activeKid(d).math.strategy, 'bond');

  d = reducer(d, { type: 'editKid', id: 'kid-3', name: '', grade: 'g3', color: 'pink' });
  assert.equal(activeKid(d).name, 'Maya'); // empty name keeps the old one
  assert.equal(activeKid(d).grade, 'g3');
  assert.equal(activeKid(d).math.level, 'hard');

  d = reducer(d, { type: 'removeKid', id: 'kid-3' });
  assert.equal(d.kids.length, 2);
  assert.equal(d.activeKidId, 'kid-1');
  d = reducer(d, { type: 'removeKid', id: 'kid-1' });
  d = reducer(d, { type: 'removeKid', id: 'kid-2' });
  assert.equal(d.kids.length, 1, 'the last profile is never removed');
});

test('cannot add more than the maximum number of kids', () => {
  let d = defaultData();
  for (let i = 0; i < 10; i++) d = reducer(d, { type: 'addKid', name: `K${i}`, grade: 'k', color: 'blue' });
  assert.equal(d.kids.length, MAX_KIDS);
});

test('changing a kid to a grade keeps the same grade untouched', () => {
  const k = defaultData().kids[1];
  assert.equal(changeGrade(k, k.grade), k);
});

// ---------- Summaries ----------

test('math summary uses Georgia wording', () => {
  const k = defaultData().kids[1];
  assert.equal(mathSummary(k.math).title, '20 questions of 2-digit · within 100 addition');
  assert.match(mathSummary(k.math).detail, /^Make a ten \(carrying\) · Strategy: Stacking/);
  assert.match(mathSummary({ ...k.math, operation: 'sub' }).detail, /^Break a ten/);
  const ex = mathExample({ ...k.math, operation: 'sub' }, 5);
  assert.equal(ex.sign, '−');
  assert.match(ex.a, /^\d\d$/);
  assert.deepEqual(mathExample(k.math, 5), mathExample(k.math, 5), 'same seed, same example');
  assert.match(mathExample({ ...k.math, level: 'impossible' }, 1).a, /^\d,\d{3}$/);
});

test('english summary names the skill, focus and grade', () => {
  const k = defaultData().kids[1];
  const s = englishSummary({ ...k.english, skill: 'phonics', focus: 'r-controlled' });
  assert.equal(s.title, '20 questions · Phonics & spelling');
  assert.equal(s.detail, 'R-controlled vowels · Grade 2');
});
