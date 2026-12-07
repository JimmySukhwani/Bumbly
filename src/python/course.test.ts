import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seededRng } from '../math/random';
import { COURSE, LESSON_LENGTH, PATH, REVIEW_LENGTH, buildLesson } from './course';
import { buildWorks, fillCode, outOf, works, type Exercise } from './exercises';
import { runPython } from './interp/run';

const SEEDS = 25;

function check(ex: Exercise, where: string) {
  assert.ok(ex.prompt && ex.say && ex.text, `${where}: words to show and read`);
  switch (ex.kind) {
    case 'teach': {
      const r = runPython(ex.code, ex.world);
      assert.equal(r.error, null, `${where}: teach code runs`);
      if (ex.world) assert.ok(r.onFlower, `${where}: teach bee reaches the flower`);
      return;
    }
    case 'pick': {
      assert.ok(ex.choices.length >= 3 && ex.choices.length <= 4, `${where}: 3-4 choices`);
      assert.equal(new Set(ex.choices).size, ex.choices.length, `${where}: choices differ`);
      if (ex.choicesAreCode) {
        const good = ex.choices.filter((c) => works(c, ex.world ? null : ex.text.replace(/^Which code prints /, ''), ex.world));
        assert.equal(good.length, 1, `${where}: exactly one code choice works: ${ex.choices.join(' | ')}`);
        assert.equal(good[0], ex.choices[ex.right]);
      } else {
        assert.equal(ex.choices[ex.right], outOf(ex.code), `${where}: the right choice is the real output`);
      }
      return;
    }
    case 'build': {
      assert.ok(buildWorks(ex, ex.answer), `${where}: the answer works`);
      const left = [...ex.tiles];
      for (const t of ex.answer) {
        const i = left.indexOf(t);
        assert.ok(i >= 0, `${where}: answer uses the tiles given`);
        left.splice(i, 1);
      }
      assert.ok(left.length >= 1, `${where}: at least one extra tile`);
      assert.ok(ex.tiles.length <= 12, `${where}: not too many tiles (${ex.tiles.length})`);
      return;
    }
    case 'fill': {
      assert.ok(ex.code.includes('___'), `${where}: has a gap`);
      const good = ex.choices.filter((c) => works(fillCode(ex.code, c), ex.goal, ex.world));
      assert.equal(good.length, 1, `${where}: exactly one tile fills the gap: ${ex.choices.join(' | ')}`);
      assert.equal(good[0], ex.choices[ex.right]);
      assert.equal(new Set(ex.choices).size, ex.choices.length);
      return;
    }
    case 'match': {
      assert.ok(ex.pairs.length >= 3);
      assert.equal(new Set(ex.pairs.map((p) => p[1])).size, ex.pairs.length, `${where}: outputs differ`);
      for (const [c, o] of ex.pairs) assert.equal(outOf(c), o);
    }
  }
}

test('the path: 9 levels, each lessons then a trophy review, ids unique', () => {
  assert.equal(COURSE.length, 12);
  assert.equal(new Set(PATH.map((n) => n.id)).size, PATH.length);
  for (const u of COURSE) {
    assert.ok(u.lessons.length >= 3, u.id);
    const nodes = PATH.filter((n) => n.unit === u);
    assert.ok(nodes[nodes.length - 1].review, `${u.id} ends with a review`);
  }
  assert.ok(PATH.length >= 36);
});

test('every lesson, many seeds: valid exercises with exactly one right answer', () => {
  for (const node of PATH) {
    for (let s = 1; s <= SEEDS; s++) {
      const list = buildLesson(node.id, seededRng(s * 7919 + node.id.length));
      const practice = list.filter((e) => e.kind !== 'teach');
      assert.equal(practice.length, node.review ? REVIEW_LENGTH : LESSON_LENGTH, node.id);
      if (!node.review) assert.ok(list[0].kind === 'teach', `${node.id} starts with a new idea`);
      list.forEach((ex, i) => check(ex, `${node.id} seed ${s} #${i} (${ex.kind})`));
    }
  }
});

test('Level 1 is all bee puzzles (no reading needed beyond the pictures)', () => {
  for (const node of PATH.filter((n) => n.unit.id === 'bee'))
    for (let s = 1; s <= 10; s++) for (const ex of buildLesson(node.id, seededRng(s))) assert.ok(ex.world, `${node.id}: ${ex.kind} has a bee`);
});

test('practice again gives different exercises', () => {
  const a = buildLesson('print-1', seededRng(1)).map((e) => e.text).join('|');
  const b = buildLesson('print-1', seededRng(2)).map((e) => e.text).join('|');
  assert.notEqual(a, b);
});
