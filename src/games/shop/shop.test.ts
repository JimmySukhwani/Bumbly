import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { GradeId } from '../../curriculum';
import { seededRng } from '../../math/random';
import {
  MAX_COUNTER,
  ORDERS,
  basketGroups,
  checkChange,
  checkCount,
  checkPay,
  countAloud,
  fewestPieces,
  gameOrders,
  priceText,
  totalOf,
  type CountOrder,
  type Order,
  type PayOrder,
  type Piece,
} from './rules';

const GRADES: GradeId[] = ['prek', 'k', 'g1', 'g2', 'g3', 'g4', 'g5'];

const games = (g: GradeId, seeds = 80): Order[][] => Array.from({ length: seeds }, (_, s) => gameOrders(g, seededRng(s + 1)));

test('a game is 6 orders, the same for the same seed', () => {
  for (const g of GRADES) {
    for (let seed = 1; seed <= 30; seed++) {
      const a = gameOrders(g, seededRng(seed));
      assert.equal(a.length, ORDERS);
      assert.deepEqual(gameOrders(g, seededRng(seed)), a, `${g} seed ${seed}`);
    }
    assert.notDeepEqual(gameOrders(g, seededRng(1)), gameOrders(g, seededRng(2)));
  }
});

test('Pre-K and K: basket orders; Pre-K within 5, K within 10', () => {
  for (const [g, max] of [['prek', 5], ['k', 10]] as const) {
    let two = 0;
    for (const game of games(g))
      for (const o of game) {
        assert.equal(o.kind, 'count');
        const c = o as CountOrder;
        const total = c.wants.reduce((s, w) => s + w.n, 0);
        assert.ok(total >= 1 && total <= max, `${g}: ${c.text}`);
        assert.ok(c.wants.every((w) => w.n >= 1));
        assert.ok(c.max >= total + 2 && c.max <= MAX_COUNTER, 'room to put too many in');
        // Every wanted fruit is on the shelf, and there is something else to choose from.
        for (const w of c.wants) assert.ok(c.shelf.some((f) => f.id === w.food.id));
        assert.ok(c.shelf.length > c.wants.length);
        assert.equal(new Set(c.shelf.map((f) => f.id)).size, c.shelf.length, 'no fruit twice on the shelf');
        if (c.wants.length === 2) two++;
        if (g === 'prek') assert.equal(c.wants.length, 1, 'Pre-K: one kind at a time');
      }
    for (const game of games(g))
      for (let i = 1; i < game.length; i++)
        assert.notEqual((game[i] as CountOrder).wants[0].food.id, (game[i - 1] as CountOrder).wants[0].food.id, 'a new fruit each customer');
    if (g === 'k') assert.ok(two > 20, 'K sometimes asks for two kinds');
  }
});

test('the wanted fruit is not always in the same spot on the shelf', () => {
  for (const g of ['prek', 'k'] as const) {
    const spots = new Set<number>();
    for (const game of games(g)) for (const o of game) spots.add((o as CountOrder).shelf.findIndex((f) => f.id === (o as CountOrder).wants[0].food.id));
    assert.ok(spots.size >= 2, `${g}: ${[...spots]}`);
  }
});

test('basket checks: right, too many, too few, the wrong fruit', () => {
  const o = gameOrders('k', seededRng(5)).find((x) => x.kind === 'count') as CountOrder;
  const right = o.wants.flatMap((w) => Array(w.n).fill(w.food.id));
  assert.ok(checkCount(o, right).ok);
  assert.ok(checkCount(o, [...right].reverse()).ok, 'order of taps does not matter');
  const more = checkCount(o, [...right, o.wants[0].food.id]);
  assert.ok(!more.ok && /Take one back/.test(more.text), more.text);
  if (o.wants[0].n > 1) assert.ok(/Add one more/.test(checkCount(o, right.slice(1)).text));
  const other = o.shelf.find((f) => !o.wants.some((w) => w.food.id === f.id))!;
  const wrong = checkCount(o, [...right, other.id]);
  assert.ok(!wrong.ok && wrong.text.includes(other.many), wrong.text);
  assert.ok(!checkCount(o, []).ok);
});

test('Ava counts the basket out loud', () => {
  const o: CountOrder = gameOrders('prek', seededRng(2))[0] as CountOrder;
  const id = o.wants[0].food.id;
  assert.equal(countAloud(o, [id, id, id]), '1, 2, 3!');
  const k = games('k').flat().find((x) => x.kind === 'count' && x.wants.length === 2) as CountOrder;
  const [a, b] = k.wants;
  const said = countAloud(k, [b.food.id, a.food.id, b.food.id]);
  assert.equal(said, `1 ${a.food.one}. 1, 2 ${b.food.many}.`);
  assert.deepEqual(
    basketGroups(k, [b.food.id, a.food.id]).map((g) => g.food.id),
    [a.food.id, b.food.id],
    'shown in the order asked',
  );
});

test('every pay order is payable with the coins in the purse, and fits the counter', () => {
  for (const g of ['g1', 'g2', 'g3'] as const)
    for (const game of games(g))
      for (const o of game) {
        if (o.kind !== 'pay') continue;
        const way = fewestPieces(o.price, o.tray);
        assert.ok(way, `${g}: ${o.price} with ${o.tray}`);
        assert.equal(totalOf(way!), o.price);
        assert.ok(way!.length <= MAX_COUNTER - 4, `${g}: ${o.price} needs ${way!.length} pieces`);
        assert.ok(checkPay(o, way!).ok);
      }
});

test('money ranges by grade', () => {
  const pays = (g: GradeId) => games(g, 120).flat().filter((o): o is PayOrder => o.kind === 'pay');
  // 1st: up to 50¢ with pennies, dimes and sometimes nickels; the total shows.
  for (const o of pays('g1')) {
    assert.ok(o.price >= 5 && o.price <= 50, `${o.price}`);
    assert.ok(o.tray.includes('penny') && o.tray.includes('dime') && !o.tray.includes('quarter') && !o.tray.includes('bill1'));
    assert.ok(o.showTotal);
  }
  assert.ok(pays('g1').some((o) => o.tray.includes('nickel')));
  // 2nd: under $1 with all four coins; sometimes a $1 bill, up to $2. The total is hidden.
  const g2 = pays('g2');
  for (const o of g2) {
    assert.ok(!o.showTotal);
    if (o.tray.includes('bill1')) assert.ok(o.price > 100 && o.price < 200, `${o.price}`);
    else assert.ok(o.price >= 10 && o.price <= 99, `${o.price}`);
    for (const c of ['quarter', 'dime', 'nickel', 'penny'] as Piece[]) assert.ok(o.tray.includes(c));
  }
  const withBill = g2.filter((o) => o.tray.includes('bill1')).length;
  assert.ok(withBill > 0 && withBill < g2.length / 3, `bills sometimes: ${withBill} of ${g2.length}`);
  // 3rd: up to $5.
  for (const o of pays('g3')) assert.ok(o.price >= 100 && o.price <= 500 && o.tray.includes('bill1'), `${o.price}`);
});

test('wrong payments say what was given and which way to go', () => {
  const o = games('g2').flat().find((x): x is PayOrder => x.kind === 'pay' && x.price === 35) ?? ({ ...(games('g2')[0][0] as PayOrder), price: 35 } as PayOrder);
  const over = checkPay(o, ['quarter', 'dime', 'nickel']);
  assert.equal(over.text, 'You gave 40¢. It costs 35¢. Take some back!');
  assert.equal(over.say, 'You gave 40 cents. It costs 35 cents. Take some back!');
  assert.equal(checkPay(o, ['quarter']).text, 'You gave 25¢. It costs 35¢. Add some more!');
  assert.ok(checkPay(o, ['quarter', 'dime']).ok);
  assert.equal(priceText(135), '$1.35');
  assert.equal(priceText(200), '$2');
});

test('3rd grade: pick the change; the right one is always there, once, and moves around', () => {
  const spots = new Set<number>();
  let n = 0;
  for (const game of games('g3', 150)) {
    assert.equal(game.filter((o) => o.kind === 'change').length, 2);
    assert.notEqual(game[0].kind, 'change', 'starts with paying');
    for (const o of game) {
      if (o.kind !== 'change') continue;
      n++;
      const right = o.paid - o.price;
      assert.ok(o.price > 0 && o.price < o.paid && o.paid <= 500);
      assert.equal(o.options.length, 3);
      assert.equal(new Set(o.options.map((x) => x.cents)).size, 3, 'no option twice');
      const at = o.options.findIndex((x) => x.cents === right);
      assert.ok(at >= 0);
      spots.add(at);
      for (const x of o.options) {
        assert.equal(x.coins.reduce((s, c) => s + totalOf([c]), 0) + x.bills.length * 100, x.cents, 'the coins show the amount');
        assert.ok(x.cents > 0);
        assert.equal(checkChange(o, x).ok, x.cents === right);
      }
    }
  }
  assert.ok(n > 200);
  assert.equal(spots.size, 3, 'the right change sits in every spot sometimes');
});
