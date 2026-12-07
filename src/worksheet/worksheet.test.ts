import assert from 'node:assert/strict';
import { test } from 'node:test';
import { curriculum } from '../curriculum';
import { englishReady } from '../english/generator';
import { isTraceFocus } from '../trace/set';
import { defaultData, type Kid } from '../profiles/model';
import { englishWorksheet, makeWorksheet, mathWorksheet, paperText } from './worksheet';

const base = defaultData().kids[1];
const kid = (p: Partial<Kid>): Kid => ({ ...base, ...p });

test('math worksheet: same count as the settings, a key line per question, sizes by strategy', () => {
  const k = kid({ subject: 'math', math: { ...base.math, operation: 'add', level: 'medium', strategy: 'stack', count: 20 } });
  const w = mathWorksheet(k, 42);
  assert.equal(w.items.length, 20);
  assert.equal(w.key.length, 20);
  assert.ok(w.items.every((i) => i.kind === 'math' && i.size === 'quarter'));
  const first = w.items[0];
  assert.ok(first.kind === 'math');
  assert.equal(w.key[0], `${first.q.a} + ${first.q.b} = ${first.q.a + first.q.b}`);
  assert.match(w.title, /Addition · Medium/);
  assert.deepEqual(mathWorksheet(k, 42), w, 'the same seed makes the same sheet');
  assert.notDeepEqual(mathWorksheet(k, 43).key, w.key, 'a new seed makes new questions');
});

test('math "mix" uses several strategies on one sheet', () => {
  const k = kid({ subject: 'math', math: { ...base.math, level: 'easy', strategy: 'mix', count: 10 } });
  const w = makeWorksheet(k, 7);
  const kinds = new Set(w.items.map((i) => (i.kind === 'math' ? i.strategy : '')));
  assert.ok(kinds.size >= 3);
});

test('paper wording: tap becomes circle, build becomes write', () => {
  assert.equal(paperText('Listen, then tap the letter.'), 'Listen, then circle the letter.');
  assert.equal(paperText('Tap your answer.'), 'Circle your answer.');
  assert.equal(paperText('Build the word you hear.'), 'Write the word you hear.');
});

test('english: spoken-only questions get a read-aloud line for the grown-up', () => {
  const w = englishWorksheet(kid({ subject: 'english', english: { grade: 'prek', skill: 'letters', focus: 'letter-names', count: 10 } }), 3);
  const i = w.items[0];
  assert.ok(i.kind === 'english');
  assert.equal(i.text, 'Listen, then circle the letter.');
  assert.match(i.readAloud ?? '', /^Find the letter [A-Z]\.$/);
  const rhyme = englishWorksheet(kid({ subject: 'english', english: { grade: 'prek', skill: 'sounds', focus: 'rhyme', count: 10 } }), 3);
  assert.equal(rhyme.items[0].kind === 'english' && rhyme.items[0].readAloud, undefined, 'a question you can read needs no read-aloud line');
});

test('english reading: each story prints once, with its questions right after it', () => {
  const w = englishWorksheet(kid({ subject: 'english', english: { grade: 'g2', skill: 'reading', focus: 'main-idea', count: 10 } }), 5);
  const titles = w.items.map((i) => (i.kind === 'english' && i.q.kind === 'pick' ? i.q.passage?.title : undefined));
  const printed = w.items.filter((i) => i.kind === 'english' && i.passage).map((i) => (i.kind === 'english' ? i.passage!.title : ''));
  assert.equal(new Set(printed).size, printed.length, 'no story printed twice');
  // Questions about one story are next to each other.
  const runs = titles.filter((t, i) => t !== titles[i - 1]);
  assert.equal(runs.length, new Set(titles).size);
  assert.ok(w.items[0].kind === 'english' && w.items[0].passage, 'the first question comes with its story');
});

test('every english focus makes a worksheet with a key line per question', () => {
  for (const skill of curriculum.english.skills) {
    for (const [grade, list] of Object.entries(skill.focus)) {
      for (const f of list ?? []) {
        if (!englishReady({ skill: skill.id, focus: f.id }) || isTraceFocus(f.id)) continue;
        const w = englishWorksheet(kid({ subject: 'english', english: { grade: grade as Kid['grade'], skill: skill.id, focus: f.id, count: 10 } }), 11);
        assert.ok(w.items.length >= 3 && w.items.length <= 10, `${grade} ${skill.id}:${f.id}: ${w.items.length} questions`);
        assert.equal(w.key.length, w.items.length);
        const ids = w.items.map((i, n) => `${i.kind === 'english' ? i.text : ''}|${w.key[n]}`);
        assert.equal(new Set(ids).size, ids.length, `${grade} ${skill.id}:${f.id} repeats a question`);
        assert.ok(w.key.every((k) => k.trim().length > 0), `${grade} ${skill.id}:${f.id} key`);
        assert.ok(w.items.every((i) => i.kind === 'english' && !/\btap\b/i.test(i.text)), `${grade} ${skill.id}:${f.id} says tap`);
      }
    }
  }
});
