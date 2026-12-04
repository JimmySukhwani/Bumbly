// Correctness checks for compare, place value, skip counting and money questions:
// the picture, the right answer and the words must all agree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seededRng } from '../../math/random';
import { MAKERS } from '../registry';
import type { TopicQuestion, Visual } from '../types';
import { signOf } from './compare';
import { COIN_CENTS, dollars, speakMoney, totalCents } from './money';
import { expandedParts, numberWords } from './place';

const IDS = {
  compare: ['more-fewer', 'compare-10', 'compare-100', 'compare-1000', 'compare-10000'],
  place: ['tens-ones', 'ten-more', 'hto', 'expanded', 'hundred-more', 'thousands'],
  skip: ['skip-2-5-10', 'skip-5-10-25-100', 'odd-even', 'arrays'],
  money: ['coin-names', 'coin-values', 'coin-names-q', 'worth-more', 'count-coins', 'dollars-cents', 'money-story'],
};

/** Many questions for a focus. */
function many(id: string, count = 400): TopicQuestion[] {
  const rng = seededRng(2024);
  return Array.from({ length: count }, () => MAKERS[id](rng));
}

const num = (s: string) => Number(s.replace(/,/g, ''));
const blocksValue = (v: Extract<Visual, { kind: 'blocks' }>) => (v.thousands ?? 0) * 1000 + v.hundreds * 100 + v.tens * 10 + v.ones;

test('every batch A focus has a maker', () => {
  for (const id of Object.values(IDS).flat()) assert.ok(MAKERS[id], `no maker for ${id}`);
});

test('a question never shows its answer in the prompt or the picture (number answers)', () => {
  for (const id of ['count-coins', 'ten-more', 'hundred-more', 'skip-2-5-10', 'skip-5-10-25-100']) {
    for (const q of many(id)) {
      if (q.kind !== 'number' || q.visual?.kind !== 'sequence') continue;
      assert.ok(!q.visual.items.includes(String(q.answer)), `${id}: ${q.key} shows the answer`);
    }
  }
});

// ---------- Compare ----------

test('more or fewer: the right group is the bigger (or smaller) one', () => {
  for (const q of many('more-fewer')) {
    assert.equal(q.kind, 'pick');
    if (q.kind !== 'pick') continue;
    const ns = q.options.map((o) => (o.visual?.kind === 'objects' ? o.visual.groups[0].n : -1));
    const want = q.prompt.text.includes('more') ? Math.max(...ns) : Math.min(...ns);
    assert.equal(ns[q.answer], want, q.key);
  }
});

test('compare to 10: groups and numerals compared correctly', () => {
  for (const q of many('compare-10')) {
    if (q.kind !== 'pick') continue;
    const right = q.options[q.answer];
    if (q.visual?.kind === 'objects') {
      const [a, b] = q.visual.groups.map((g) => g.n);
      const want = a > b ? 'greater than' : a < b ? 'less than' : 'equal to';
      assert.equal(right.id, want, q.key);
    } else {
      const ns = q.options.map((o) => Number(o.id));
      const want = q.prompt.text.includes('greater') ? Math.max(...ns) : Math.min(...ns);
      assert.equal(Number(right.id), want, q.key);
      assert.deepEqual(ns, [...ns].sort((x, y) => x - y), 'numbers small to big');
    }
  }
});

test('<, =, >: the sign is right, the buttons stay in order, and equal shows up', () => {
  for (const id of ['compare-100', 'compare-1000', 'compare-10000']) {
    let equal = 0;
    let signs = 0;
    for (const q of many(id)) {
      if (q.kind !== 'pick') continue;
      if (q.visual?.kind !== 'sequence') continue;
      signs++;
      const [a, , b] = q.visual.items.map(num);
      assert.equal(q.options.map((o) => o.id).join(''), '<=>', `${id}: buttons in order`);
      assert.equal(q.options[q.answer].id, signOf(a, b), `${id}: ${q.key}`);
      if (a === b) equal++;
    }
    assert.ok(signs > 100, `${id}: sign questions`);
    assert.ok(equal > 5, `${id}: equal pairs appear sometimes (${equal})`);
  }
});

test('greatest and least of a list', () => {
  for (const q of many('compare-10000')) {
    if (q.kind !== 'pick' || q.visual) continue;
    const ns = q.options.map((o) => Number(o.id));
    assert.ok(ns.length >= 3, q.key);
    const want = q.prompt.text.includes('greatest') ? Math.max(...ns) : Math.min(...ns);
    assert.equal(Number(q.options[q.answer].id), want, q.key);
  }
});

// ---------- Place value ----------

test('blocks pictures match the number', () => {
  for (const id of ['tens-ones', 'hto', 'ten-more']) {
    for (const q of many(id)) {
      if (q.visual?.kind !== 'blocks') continue;
      const n = blocksValue(q.visual);
      assert.ok(q.visual.tens <= 9 && q.visual.ones <= 9 && q.visual.hundreds <= 9, q.key);
      if (q.key.startsWith('blk')) assert.equal(q.kind === 'number' && q.answer, n, `${id}: ${q.key}`);
      else assert.ok(q.prompt.text.includes(String(n)), `${id}: blocks show the number in the question`);
    }
  }
});

test('10 or 100 more or less', () => {
  for (const id of ['ten-more', 'hundred-more']) {
    for (const q of many(id)) {
      const m = /What is (\d+) (more|less) than ([\d,]+)\?/.exec(q.prompt.text);
      assert.ok(m && q.kind === 'number', q.key);
      if (!m || q.kind !== 'number') continue;
      const want = m[2] === 'more' ? num(m[3]) + Number(m[1]) : num(m[3]) - Number(m[1]);
      assert.equal(q.answer, want, q.key);
      assert.ok(q.answer >= 0 && q.answer <= 999);
    }
  }
});

test('tens and ones, hundreds tens ones', () => {
  for (const id of ['tens-ones', 'hto']) {
    for (const q of many(id)) {
      let m = /How many (tens|ones) are in (\d+)\?/.exec(q.prompt.text);
      if (m && q.kind === 'number') assert.equal(q.answer, m[1] === 'tens' ? Math.floor(Number(m[2]) / 10) : Number(m[2]) % 10);
      m = /What digit is in the (ones|tens|hundreds) place in (\d+)\?/.exec(q.prompt.text);
      if (m && q.kind === 'number') {
        const p = ['ones', 'tens', 'hundreds'].indexOf(m[1]);
        assert.equal(q.answer, Math.floor(Number(m[2]) / 10 ** p) % 10, q.key);
      }
      if (q.kind === 'pick' && /^\d+$/.test(q.options[q.answer].id)) {
        // "4 tens and 7 ones is…" / "4 hundreds, 0 tens, 6 ones is…"
        const ds = [...q.prompt.text.matchAll(/(\d+) (hundred|ten|one)s?\b/g)];
        const total = ds.reduce((s, d) => s + Number(d[1]) * { hundred: 100, ten: 10, one: 1 }[d[2] as 'one'], 0);
        assert.equal(Number(q.options[q.answer].id), total, q.key);
      }
    }
  }
});

test('expanded form adds up to the number, and words name it', () => {
  assert.deepEqual(expandedParts(405), [400, 5]);
  assert.deepEqual(expandedParts(4732), [4000, 700, 30, 2]);
  assert.equal(numberWords(436), 'four hundred thirty-six');
  assert.equal(numberWords(405), 'four hundred five');
  assert.equal(numberWords(810), 'eight hundred ten');
  assert.equal(numberWords(4019), 'four thousand nineteen');
  let zeros = 0;
  for (const q of many('expanded')) {
    const sum = (s: string) => s.split('+').reduce((a, x) => a + num(x.trim()), 0);
    if (q.kind === 'number') {
      assert.equal(sum(q.prompt.text.replace('= ?', '')), q.answer, q.key);
      if (String(q.answer).includes('0')) zeros++;
    } else {
      const right = q.options[q.answer];
      const m = /Which is (\d+) in expanded form/.exec(q.prompt.text);
      if (m) {
        assert.equal(sum(right.text!), Number(m[1]), q.key);
        for (const o of q.options) if (o !== right) assert.notEqual(o.text, right.text);
      } else {
        const w = /Which number is (.+)\?/.exec(q.prompt.text)!;
        assert.equal(numberWords(Number(right.id)), w[1], q.key);
      }
    }
  }
  assert.ok(zeros > 10, 'numbers with a zero in them come up');
});

test('value of a digit', () => {
  for (const q of many('thousands')) {
    const m = /value of the (\d) in ([\d,]+)\?/.exec(q.prompt.text);
    if (m && q.kind === 'pick') {
      const n = num(m[2]);
      const s = String(n);
      const p = s.length - 1 - s.indexOf(m[1]);
      assert.equal(s.split(m[1]).length, 2, 'the digit appears once');
      assert.equal(Number(q.options[q.answer].id), Number(m[1]) * 10 ** p, q.key);
    }
    const d = /What digit is in the (\w+) place in ([\d,]+)\?/.exec(q.prompt.text);
    if (d && q.kind === 'number') {
      const p = ['ones', 'tens', 'hundreds', 'thousands'].indexOf(d[1]);
      assert.equal(q.answer, Math.floor(num(d[2]) / 10 ** p) % 10, q.key);
    }
  }
});

// ---------- Skip counting, odd and even, arrays ----------

test('skip counting rows have a steady step and the blank fits it', () => {
  for (const id of ['skip-2-5-10', 'skip-5-10-25-100']) {
    for (const q of many(id)) {
      assert.ok(q.kind === 'number' && q.visual?.kind === 'sequence', q.key);
      if (q.kind !== 'number' || q.visual?.kind !== 'sequence') continue;
      const row = q.visual.items.map((x) => (x === '?' ? q.answer : num(x)));
      const step = row[1] - row[0];
      const by = Number(/by (\d+)s/.exec(q.prompt.text)![1]);
      assert.equal(Math.abs(step), by, q.key);
      for (let i = 1; i < row.length; i++) assert.equal(row[i] - row[i - 1], step, q.key);
      assert.ok(Math.min(...row) >= 0 && Math.max(...row) <= (id === 'skip-2-5-10' ? 120 : 1000), q.key);
    }
  }
});

test('odd or even matches n; doubles add up', () => {
  for (const q of many('odd-even')) {
    if (q.kind === 'pick') {
      const n = q.visual?.kind === 'pairs' ? q.visual.n : Number(/Is (\d+) odd/.exec(q.prompt.text)![1]);
      assert.equal(q.options[q.answer].id, n % 2 === 0 ? 'even' : 'odd', q.key);
      assert.deepEqual(q.options.map((o) => o.id), ['even', 'odd']);
    } else {
      assert.equal(q.visual?.kind, 'pairs');
      if (q.visual?.kind === 'pairs') assert.equal(q.answer * 2, q.visual.n, q.key);
    }
  }
});

test('arrays: how many in all, and the matching addition', () => {
  for (const q of many('arrays')) {
    assert.equal(q.visual?.kind, 'array');
    if (q.visual?.kind !== 'array') continue;
    const { rows, cols } = q.visual;
    assert.ok(rows <= 5 && cols <= 5);
    if (q.kind === 'number') assert.equal(q.answer, rows * cols, q.key);
    else {
      const right = q.options[q.answer].text!;
      const terms = right.split(' + ').map(Number);
      assert.equal(terms.length, rows, q.key);
      assert.ok(terms.every((t) => t === cols), q.key);
    }
  }
});

// ---------- Money ----------

test('coin helpers', () => {
  assert.equal(totalCents(['quarter', 'dime', 'nickel', 'penny']), 41);
  assert.equal(totalCents(['dime'], [1, 5]), 610);
  assert.equal(dollars(135), '$1.35');
  assert.equal(dollars(105), '$1.05');
  assert.equal(dollars(75), '$0.75');
  assert.equal(speakMoney('$1.35'), '1 dollar and 35 cents');
  assert.equal(speakMoney('$0.75'), '75 cents');
  assert.equal(speakMoney('Maya has $1. A pencil costs 1¢.'), 'Maya has 1 dollar. A pencil costs 1 cent.');
});

test('K coins are only penny, nickel and dime', () => {
  for (const id of ['coin-names', 'coin-values']) {
    for (const q of many(id)) {
      const s = JSON.stringify(q);
      assert.ok(!s.includes('quarter'), `${id}: ${q.key} has a quarter`);
    }
  }
});

test('name the coin: the picture and the name agree', () => {
  for (const id of ['coin-names', 'coin-names-q']) {
    for (const q of many(id)) {
      if (q.kind !== 'pick') continue;
      const right = q.options[q.answer];
      if (q.prompt.text === 'What is this coin called?' && q.visual?.kind === 'money') assert.equal(right.id, q.visual.coins[0], q.key);
      const which = /Which coin is a (\w+)\?/.exec(q.prompt.text);
      if (which) assert.ok(right.visual?.kind === 'money' && right.visual.coins[0] === which[1], q.key);
      const many_ = /How many (\w+) are there\?/.exec(q.prompt.text);
      if (many_ && q.visual?.kind === 'money') {
        const coin = Object.keys(COIN_CENTS).find((c) => many_[1].startsWith(c.slice(0, 4)))!;
        assert.equal(Number(right.id), q.visual.coins.filter((c) => c === coin).length, q.key);
      }
    }
  }
});

test('coin values and worth more: values compared, not sizes', () => {
  for (const q of many('coin-values')) {
    if (q.kind !== 'pick') continue;
    const right = q.options[q.answer];
    const worth = /How much is a (\w+) worth\?/.exec(q.prompt.text);
    if (worth) assert.equal(right.id, `${COIN_CENTS[worth[1] as 'dime']}¢`);
    if (q.visual?.kind === 'money') assert.equal(right.id, `${totalCents(q.visual.coins)}¢`);
    const same = /worth the same as a (\w+)\?/.exec(q.prompt.text);
    if (same && right.visual?.kind === 'money') {
      assert.equal(totalCents(right.visual.coins), COIN_CENTS[same[1] as 'dime']);
      for (const o of q.options) if (o !== right && o.visual?.kind === 'money') assert.notEqual(totalCents(o.visual.coins), COIN_CENTS[same[1] as 'dime']);
    }
  }
  let dimeNickel = 0;
  for (const q of many('worth-more')) {
    if (q.kind !== 'pick') continue;
    const value = (o: (typeof q.options)[number]) => (o.visual?.kind === 'money' ? totalCents(o.visual.coins) : COIN_CENTS[o.id as 'dime']);
    const vs = q.options.map(value);
    const wantMost = /more|most/.test(q.prompt.text);
    assert.equal(vs[q.answer], wantMost ? Math.max(...vs) : Math.min(...vs), q.key);
    if (q.options.some((o) => o.id === 'dime') && q.options.some((o) => o.id === 'nickel')) dimeNickel++;
  }
  assert.ok(dimeNickel > 5, 'the dime-or-nickel trap comes up');
});

test('count coins: the coins add up to the answer, under $1', () => {
  for (const q of many('count-coins')) {
    assert.ok(q.kind === 'number' && q.visual?.kind === 'money', q.key);
    if (q.kind !== 'number' || q.visual?.kind !== 'money') continue;
    assert.equal(q.answer, totalCents(q.visual.coins), q.key);
    assert.ok(q.answer > 0 && q.answer < 100);
    assert.equal(q.after, '¢');
  }
});

test('dollars and cents: the right choice is the total of bills and coins', () => {
  for (const q of many('dollars-cents')) {
    assert.equal(q.kind, 'pick');
    if (q.kind !== 'pick') continue;
    const right = q.options[q.answer];
    if (q.visual?.kind === 'money') {
      assert.equal(right.text, dollars(totalCents(q.visual.coins, q.visual.bills)), q.key);
    } else {
      const c = Number(/same as (\d+)¢/.exec(q.prompt.text)![1]);
      assert.equal(right.text, dollars(c), q.key);
    }
    for (const o of q.options) assert.match(o.text!, /^\$\d+(\.\d\d)?$/);
  }
});

test('money stories: totals, change and how much more', () => {
  for (const q of many('money-story')) {
    assert.equal(q.kind, 'number');
    if (q.kind !== 'number') continue;
    const cents = [...q.prompt.text.matchAll(/(\d+)¢/g)].map((m) => Number(m[1]));
    const has = q.prompt.text.includes('$1') ? 100 : undefined;
    let want: number;
    if (q.key.startsWith('tot')) want = cents[0] + cents[1];
    else if (q.key.startsWith('chg')) want = has !== undefined ? has - cents[0] : cents[0] - cents[1];
    else want = cents[1] - cents[0];
    assert.equal(q.answer, want, q.key);
    assert.ok(q.answer > 0 && q.answer < 100, q.key);
    assert.ok(!q.prompt.say?.includes('¢') && !q.prompt.say?.includes('$'), 'the voice says cents and dollars');
    if (q.visual?.kind === 'money' && q.key.startsWith('need')) assert.equal(totalCents(q.visual.coins), cents[0]);
  }
});
