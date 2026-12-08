import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LESSON_LENGTH, REVIEW_LENGTH } from '../coding/path';
import { READY } from '../coding/courses';
import { seededRng } from '../math/random';
import { COURSE, DESIGN_PATH, PATH, buildLesson } from './course';
import { DESIGNS } from './designs';
import { PARTS, PART_IDS, design, testDesign, type Diagram, type Exercise, type PartId } from './exercises';

const SEEDS = 150;

function checkDiagram(d: Diagram, where: string) {
  const ids = d.nodes.map((n) => n.id);
  assert.equal(new Set(ids).size, ids.length, `${where}: node ids are all different`);
  for (const n of d.nodes) {
    assert.ok(n.part === '?' || n.part in PARTS, `${where}: ${n.part} is a part`);
    assert.ok(n.x >= 5 && n.x <= 95 && n.y >= 5 && n.y <= 95, `${where}: ${n.id} is inside the picture`);
  }
  for (const [a, b] of d.links) assert.ok(ids.includes(a) && ids.includes(b), `${where}: link ${a}-${b} joins two parts`);
  d.hops.forEach((h, i) => {
    assert.ok(ids.includes(h.from) && ids.includes(h.to) && h.note.length > 0, `${where}: hop ${i} is whole`);
    if (i > 0) assert.equal(h.from, d.hops[i - 1].to, `${where}: hop ${i} starts where the last one ended`);
    assert.ok(d.links.some(([a, b]) => (a === h.from && b === h.to) || (a === h.to && b === h.from)), `${where}: the bee flies along a line (${h.from} to ${h.to})`);
  });
}

function checkExercise(ex: Exercise, where: string) {
  assert.ok(ex.prompt && ex.say && ex.text, `${where}: has words`);
  if (ex.diagram) checkDiagram(ex.diagram, where);
  if (ex.table) {
    assert.ok(ex.table.rows.length >= 2, `${where}: table has rows`);
    assert.equal(new Set(ex.table.rows.map((r) => r[0])).size, ex.table.rows.length, `${where}: table rows are all different`);
  }
  if (ex.kind === 'pick') {
    assert.ok(ex.choices.length >= 3 && ex.choices.length <= 4, `${where}: 3 or 4 choices`);
    assert.equal(new Set(ex.choices).size, ex.choices.length, `${where}: choices are all different`);
    assert.ok(ex.right >= 0 && ex.right < ex.choices.length, `${where}: one right answer`);
    if (ex.diagram) assert.ok(!ex.diagram.nodes.some((n) => n.part === '?') || ex.diagram.hops.length === 0, `${where}: a picture with a missing part has no bee trip`);
  }
  if (ex.kind === 'order') {
    assert.ok(ex.answer.length >= 3 && ex.answer.length <= 6, `${where}: 3 to 6 steps`);
    assert.deepEqual([...ex.tiles].sort(), [...ex.answer].sort(), `${where}: tiles are the steps`);
    assert.notDeepEqual(ex.tiles, ex.answer, `${where}: tiles do not start in order`);
  }
  if (ex.kind === 'design') {
    assert.ok(ex.needs.length >= 2, `${where}: says what the app needs`);
    assert.ok(ex.slots.length >= 1 && ex.tray.length >= ex.slots.length + 2 && ex.tray.length <= 5, `${where}: a tray with a few parts that do not belong`);
    assert.equal(new Set(ex.tray).size, ex.tray.length, `${where}: tray parts are all different`);
    assert.ok(ex.diagram.hops.length >= 3, `${where}: the bee tests the design`);
    assert.ok(testDesign(ex, Object.fromEntries(ex.slots.map((s) => [s.id, s.part]))).ok, `${where}: the right parts work`);
  }
  if (ex.kind === 'match') {
    assert.equal(ex.pairs.length, 3, `${where}: three pairs`);
    assert.equal(new Set(ex.pairs.map((p) => p[1])).size, 3, `${where}: right sides are all different`);
  }
}

test('How Apps Work: 11 levels of 3 lessons, ids all different, on the Coding tab', () => {
  assert.equal(COURSE.length, 11);
  for (const u of COURSE) assert.equal(u.lessons.length, 3, u.title);
  assert.equal(new Set(PATH.map((n) => n.id)).size, PATH.length);
  assert.equal(PATH.length, 44);
  assert.equal(DESIGN_PATH.key, 'bumbly:design:v1');
  assert.ok(READY.some((c) => c.id === 'design' && c.nodes.length === 44));
});

test('every lesson and review builds well-formed exercises, for many seeds', () => {
  for (const node of PATH) {
    const texts = new Set<string>();
    const rightSpots = new Set<number>();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const list = buildLesson(node.id, seededRng(seed));
      const practice = list.filter((e) => e.kind !== 'teach');
      assert.equal(practice.length, node.review ? REVIEW_LENGTH : LESSON_LENGTH, node.id);
      if (!node.review) assert.ok(list[0].kind === 'teach', `${node.id} starts with a new idea`);
      list.forEach((ex, i) => {
        checkExercise(ex, `${node.id} seed ${seed} #${i}`);
        if (ex.kind !== 'teach') texts.add(ex.text);
        if (ex.kind === 'pick') rightSpots.add(ex.right);
      });
    }
    assert.ok(texts.size >= 8, `${node.id} has at least 8 different questions (has ${texts.size})`);
    assert.ok(rightSpots.size >= 3, `${node.id}: the right answer is not always in the same spot`);
  }
});

test('the same seed makes the same lesson', () => {
  for (const node of PATH) assert.deepEqual(buildLesson(node.id, seededRng(7)), buildLesson(node.id, seededRng(7)), node.id);
});

test('every part is taught: it shows up in a diagram or a question', () => {
  const seen = new Set<string>();
  for (const node of PATH)
    for (let seed = 1; seed <= 20; seed++)
      for (const ex of buildLesson(node.id, seededRng(seed))) {
        for (const n of ex.diagram?.nodes ?? []) seen.add(n.part);
        const words = JSON.stringify(ex);
        for (const id of PART_IDS) if (words.includes(PARTS[id].name)) seen.add(id);
      }
  for (const id of PART_IDS) assert.ok(seen.has(id), `${id} is used`);
});

test('Design it: only the right parts work, and a wrong design says what breaks', () => {
  for (const [name, spec] of Object.entries(DESIGNS)) {
    const ex = design(seededRng(3), spec);
    const right = Object.fromEntries(ex.slots.map((s) => [s.id, s.part])) as Record<string, PartId>;
    const good = testDesign(ex, right);
    assert.ok(good.ok && good.wrong.length === 0 && !good.broken, `${name}: the right parts work`);
    checkDiagram(good.built, name);
    assert.equal(good.built.hops.length, ex.diagram.hops.length, `${name}: the bee flies the whole trip`);

    // Nothing filled in, and each part that does not belong, in each spot
    assert.equal(testDesign(ex, {}).ok, false, `${name}: an empty design does not work`);
    for (const slot of ex.slots)
      for (const part of ex.tray.filter((p) => !ex.slots.some((s) => s.part === p))) {
        const r = testDesign(ex, { ...right, [slot.id]: part });
        assert.ok(!r.ok && r.wrong.includes(slot.id) && r.broken === slot.broken && r.built.hops.length === 0, `${name}: ${part} in place of ${slot.part}`);
      }

    // Two right parts the other way round: fine only when both spots join the same parts
    if (ex.slots.length === 2) {
      const [a, b] = ex.slots;
      const joined = (id: string) => ex.diagram.links.flatMap(([x, y]) => (x === id ? [y] : y === id ? [x] : [])).sort().join();
      const r = testDesign(ex, { [a.id]: b.part, [b.id]: a.part });
      assert.equal(r.ok, joined(a.id) === joined(b.id), `${name}: swapped parts`);
      if (r.ok) checkDiagram(r.built, `${name} swapped`);
      else assert.match(r.broken!, /wrong spot/, `${name}: says the part is in the wrong spot`);
    }
  }
});

test('Design it shows up from level 5 on, and every made-up app is used', () => {
  const apps = new Set<string>();
  const levels = new Set<string>();
  for (const node of PATH)
    for (let seed = 1; seed <= 40; seed++)
      for (const ex of buildLesson(node.id, seededRng(seed)))
        if (ex.kind === 'design') {
          apps.add(ex.app);
          levels.add(node.unit.id);
        }
  assert.equal(apps.size, Object.keys(DESIGNS).length);
  assert.deepEqual([...levels].sort(), ['break', 'fast', 'many', 'queue', 'safe', 'you']);
});
