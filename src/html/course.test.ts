import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LESSON_LENGTH, REVIEW_LENGTH } from '../coding/path';
import { seededRng } from '../math/random';
import { COURSE, HTML_PATH, PATH, buildLesson } from './course';
import { buildWorks, fillCode, makes, mistakeOf, pageOf, type Exercise } from './exercises';
import { lineCount, look, readHtml, textOf } from './reader';

const SEEDS = 150;

// ---------- the page reader ----------

test('the reader makes a page from tags', () => {
  const r = readHtml('<h1>Hi</h1>\n<p>I <b>love</b> bees.</p>');
  assert.equal(r.error, null);
  assert.equal(r.page.length, 2);
  assert.equal(textOf(r.page), 'Hi I love bees.');
  assert.equal(look(r.page), look(pageOf('<h1>Hi</h1><p>I <b>love</b>   bees.</p>')), 'spaces and new lines between tags do not change the page');
});

test('the reader says what is wrong, in one sentence', () => {
  const says = (code: string) => readHtml(code).error?.message;
  assert.equal(says('<p>Hi'), 'The <p> is never closed.');
  assert.equal(says('Hi</p>'), '</p> has no <p> to close.');
  assert.equal(says('<h1>Hi</h2>'), 'The <h1> is closed with </h2>. They must match.');
  assert.equal(says('<p><b><i>x</b></i></p>'), '<i> must be closed before </b>.');
  assert.equal(says('<p>Hi<p>'), 'A <p> cannot go inside another <p>. Did you mean </p>?');
  assert.equal(says('<blink>x</blink>'), 'Bumbly does not know the <blink> tag.');
  assert.equal(says('<li>milk</li>'), '<li> goes inside a <ul> or an <ol>.');
  assert.equal(says('<img src="cat.png"></img>'), '<img> has no close tag. Take out the </img>.');
  assert.equal(says('<img src=cat.png>'), 'Put quotes around cat.png.');
  assert.equal(says('<a>Home</a>'), 'The <a> needs href: where the link goes.');
  assert.equal(says('<p Hi</p>'), 'The <p tag is missing its > at the end.');
  assert.equal(readHtml('<p>one\n<b>two\n</p>').error?.line, 3, 'the mistake knows its line');
  assert.equal(readHtml('<p>one</p>\n<p>two').error?.line, 2, 'a tag never closed points at where it opened');
});

test('lines on the page: blocks, list items and <br>', () => {
  assert.equal(lineCount(pageOf('<p>a</p><p>b</p>')), 2);
  assert.equal(lineCount(pageOf('<p>a<br>b<br>c</p>')), 3);
  assert.equal(lineCount(pageOf('<ul><li>a</li><li>b</li></ul>')), 2);
});

test('the reader never loads anything: no scripts, no styles, no unknown tags', () => {
  for (const code of ['<script>alert(1)</script>', '<iframe src="x"></iframe>', '<p onclick="x">Hi</p>', '<img src="https://x.example/a.png" onerror="x">']) {
    assert.ok(readHtml(code).error, code);
  }
});

// ---------- the course ----------

function checkExercise(ex: Exercise, where: string) {
  assert.ok(ex.prompt && ex.say && ex.text, `${where}: has words`);
  if (ex.kind === 'teach') {
    if (ex.mistake) assert.equal(mistakeOf(ex.code), ex.mistake, `${where}: the mistake is the reader's`);
    else assert.equal(mistakeOf(ex.code), null, `${where}: teach code works`);
  }
  if (ex.kind === 'pick') {
    assert.ok(ex.choices.length >= 3 && ex.choices.length <= 4, `${where}: 3 or 4 choices`);
    assert.equal(new Set(ex.choices).size, ex.choices.length, `${where}: choices are all different`);
    assert.ok(ex.right >= 0 && ex.right < ex.choices.length, `${where}: one right answer`);
    if (ex.show === 'page') {
      const looks = ex.choices.map((c) => look(pageOf(c)));
      assert.equal(new Set(looks).size, looks.length, `${where}: every page choice looks different`);
      assert.equal(ex.choices[ex.right], ex.code, `${where}: the right page is the code's own`);
    }
    if (ex.show === 'code' && ex.target) {
      const right = ex.choices.filter((c) => makes(c, ex.target!));
      assert.deepEqual(right, [ex.choices[ex.right]], `${where}: exactly one code makes the page`);
    }
    if (ex.show === 'code' && !ex.target) {
      const bad = ex.choices.filter((c) => mistakeOf(c) !== null);
      assert.deepEqual(bad, [ex.choices[ex.right]], `${where}: exactly one code has a mistake`);
    }
  }
  if (ex.kind === 'fill') {
    assert.ok(ex.code.includes('___'), `${where}: has a gap`);
    const ok = ex.choices.filter((c) => makes(fillCode(ex.code, c), ex.target));
    assert.deepEqual(ok, [ex.choices[ex.right]], `${where}: exactly one tile makes the page`);
  }
  if (ex.kind === 'build') {
    assert.ok(buildWorks(ex, ex.answer), `${where}: the answer makes the page`);
    assert.ok(!buildWorks(ex, ex.tiles), `${where}: the tiles do not start right`);
  }
  if (ex.kind === 'match') {
    assert.equal(ex.pairs.length, 3, `${where}: three pairs`);
    assert.equal(new Set(ex.pairs.map((p) => look(pageOf(p[1])))).size, 3, `${where}: pages all look different`);
  }
}

test('Web pages: 6 levels of 3 lessons, ids all different', () => {
  assert.equal(COURSE.length, 6);
  for (const u of COURSE) assert.equal(u.lessons.length, 3, u.title);
  const ids = PATH.map((n) => n.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(PATH.length, 24);
  assert.equal(HTML_PATH.key, 'bumbly:html:v1');
});

test('every lesson and review, over many seeds: every exercise has exactly one right answer', () => {
  for (const node of PATH) {
    const prompts = new Set<string>();
    for (let s = 1; s <= SEEDS; s++) {
      const exs = buildLesson(node.id, seededRng(s));
      const practice = exs.filter((e) => e.kind !== 'teach');
      assert.equal(practice.length, node.review ? REVIEW_LENGTH : LESSON_LENGTH, node.id);
      if (!node.review) assert.ok(exs[0].kind === 'teach', `${node.id}: starts with a new idea`);
      exs.forEach((ex, i) => {
        checkExercise(ex, `${node.id} seed ${s} #${i}`);
        prompts.add(ex.text);
      });
    }
    assert.ok(prompts.size >= 8, `${node.id}: at least 8 different questions (${prompts.size})`);
  }
});

test('the right choice moves around', () => {
  for (const node of PATH) {
    const spots = new Set<number>();
    for (let s = 1; s <= 60; s++) for (const ex of buildLesson(node.id, seededRng(s))) if (ex.kind === 'pick' || ex.kind === 'fill') spots.add(ex.right);
    assert.ok(spots.size >= 3, `${node.id}: right answer in ${spots.size} spots`);
  }
});
