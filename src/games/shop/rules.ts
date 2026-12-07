// Bee Shop: a bug customer comes to Bumbly's shop and the child fills the order.
// Pre-K and K count fruit into a basket; 1st to 3rd pay with coins (and bills) or pick the change.
// Pure logic, no React. Ranges follow topics/makers/money.ts and PLAN.md section 3b.

import type { GradeId } from '../../curriculum';
import { randInt, shuffle, type Rng } from '../../math/random';
import { COIN_CENTS, dollars, speakMoney } from '../../topics/makers/money';
import type { CoinId } from '../../topics/types';

/** Customers in a game. */
export const ORDERS = 6;

/** The most pieces the counter (or basket) holds; every order fits well inside it. */
export const MAX_COUNTER = 20;

export interface Customer {
  emoji: string;
  name: string;
}

export const CUSTOMERS: Customer[] = [
  { emoji: '🐞', name: 'Ladybug' },
  { emoji: '🐛', name: 'Caterpillar' },
  { emoji: '🦋', name: 'Butterfly' },
  { emoji: '🐌', name: 'Snail' },
  { emoji: '🐜', name: 'Ant' },
];

export interface Food {
  id: string;
  emoji: string;
  one: string;
  many: string;
}

export const FOODS: Food[] = [
  { id: 'apple', emoji: '🍎', one: 'apple', many: 'apples' },
  { id: 'pear', emoji: '🍐', one: 'pear', many: 'pears' },
  { id: 'banana', emoji: '🍌', one: 'banana', many: 'bananas' },
  { id: 'strawberry', emoji: '🍓', one: 'strawberry', many: 'strawberries' },
  { id: 'orange', emoji: '🍊', one: 'orange', many: 'oranges' },
  { id: 'lemon', emoji: '🍋', one: 'lemon', many: 'lemons' },
  { id: 'carrot', emoji: '🥕', one: 'carrot', many: 'carrots' },
  { id: 'cookie', emoji: '🍪', one: 'cookie', many: 'cookies' },
];

export const foodById = (id: string) => FOODS.find((f) => f.id === id)!;
const foodWord = (f: Food, n: number) => (n === 1 ? f.one : f.many);

export interface Item {
  emoji: string;
  name: string;
}

const ITEMS: Item[] = [
  { emoji: '🍪', name: 'cookie' },
  { emoji: '🧃', name: 'juice box' },
  { emoji: '🍭', name: 'lollipop' },
  { emoji: '✏️', name: 'pencil' },
  { emoji: '🎈', name: 'balloon' },
  { emoji: '🧁', name: 'cupcake' },
  { emoji: '🍯', name: 'jar of honey' },
  { emoji: '🌻', name: 'sunflower' },
  { emoji: '🪁', name: 'kite' },
  { emoji: '🧸', name: 'teddy bear' },
  { emoji: '⚽', name: 'ball' },
  { emoji: '📒', name: 'notebook' },
];

/** What can go on the counter: a coin or a $1 bill. */
export type Piece = CoinId | 'bill1';

export const VALUE: Record<Piece, number> = { ...COIN_CENTS, bill1: 100 };

/** Biggest first: how pieces are shown and counted. */
export const PIECE_ORDER: Piece[] = ['bill1', 'quarter', 'dime', 'nickel', 'penny'];

export const PIECE_NAME: Record<Piece, string> = { bill1: '1 dollar bill', quarter: 'quarter', dime: 'dime', nickel: 'nickel', penny: 'penny' };

export const totalOf = (pieces: Piece[]) => pieces.reduce((s, p) => s + VALUE[p], 0);

/** 35 -> "35¢", 135 -> "$1.35", 200 -> "$2" */
export const priceText = (cents: number) => (cents < 100 ? `${cents}¢` : cents % 100 === 0 ? `$${cents / 100}` : dollars(cents));

/** Basket orders (Pre-K, K): "Can I have 2 apples and 3 pears, please?" */
export interface CountOrder {
  kind: 'count';
  customer: Customer;
  wants: { food: Food; n: number }[];
  /** Fruit on the shelf to tap (the wanted kinds and one or two others) */
  shelf: Food[];
  /** The most the basket holds */
  max: number;
  text: string;
  say: string;
}

/** Pay with coins (1st to 3rd): the child counts out the customer's coins. */
export interface PayOrder {
  kind: 'pay';
  customer: Customer;
  item: Item;
  price: number;
  /** Pieces in the purse (as many of each as needed) */
  tray: Piece[];
  /** 1st grade sees a running total ("You put 23¢"); older kids tap Pay to check */
  showTotal: boolean;
  text: string;
  say: string;
}

export interface ChangeOption {
  cents: number;
  coins: CoinId[];
  bills: number[];
}

/** Pick the change (3rd): "The kite costs 65¢. Snail paid $1." */
export interface ChangeOrder {
  kind: 'change';
  customer: Customer;
  item: Item;
  price: number;
  paid: number;
  options: ChangeOption[];
  text: string;
  say: string;
}

export type Order = CountOrder | PayOrder | ChangeOrder;

// ---------- making orders ----------

function countOrder(rng: Rng, customer: Customer, max: number, two: boolean, shelfSize: number, used: Set<string>, last?: Order): CountOrder {
  for (let tries = 0; ; tries++) {
    const kinds = shuffle(rng, FOODS);
    let wants: { food: Food; n: number }[];
    if (two) {
      const a = randInt(rng, 1, max - 1);
      const b = randInt(rng, 1, max - a);
      wants = [
        { food: kinds[0], n: a },
        { food: kinds[1], n: b },
      ];
    } else wants = [{ food: kinds[0], n: randInt(rng, 1, max) }];
    const key = wants.map((w) => `${w.n}${w.food.id}`).join('+');
    // A new order each time, and not the same fruit as the customer before.
    const same = last?.kind === 'count' && last.wants.some((w) => w.food.id === kinds[0].id);
    if ((used.has(key) || same) && tries < 30) continue;
    used.add(key);
    const others = kinds.slice(wants.length, wants.length + Math.max(1, shelfSize - wants.length));
    const shelf = shuffle(rng, [...wants.map((w) => w.food), ...others]);
    const words = wants.map((w) => `${w.n} ${foodWord(w.food, w.n)}`).join(' and ');
    const text = `Can I have ${words}, please?`;
    const total = wants.reduce((s, w) => s + w.n, 0);
    return { kind: 'count', customer, wants, shelf, max: Math.min(MAX_COUNTER, total + Math.max(4, max)), text, say: text };
  }
}

function payOrder(rng: Rng, customer: Customer, price: number, tray: Piece[], showTotal: boolean): PayOrder {
  const item = ITEMS[randInt(rng, 0, ITEMS.length - 1)];
  const text = `I want a ${item.name}. It costs ${priceText(price)}. Help me pay!`;
  return { kind: 'pay', customer, item, price, tray, showTotal, text, say: speakMoney(text) };
}

/** The fewest coins (and $1 bills) for an amount: what the change looks like. */
export function changePieces(cents: number): ChangeOption {
  const bills = Array<number>(Math.floor(cents / 100)).fill(1);
  let left = cents % 100;
  const coins: CoinId[] = [];
  for (const c of ['quarter', 'dime', 'nickel', 'penny'] as CoinId[])
    while (left >= COIN_CENTS[c]) {
      coins.push(c);
      left -= COIN_CENTS[c];
    }
  return { cents, coins, bills };
}

function changeOrder(rng: Rng, customer: Customer): ChangeOrder {
  const item = ITEMS[randInt(rng, 0, ITEMS.length - 1)];
  const paid = [100, 100, 200, 500][randInt(rng, 0, 3)];
  // Prices in 5s mostly (like the money stories), sometimes any cents.
  const low = paid === 100 ? 25 : paid === 200 ? 105 : 205;
  const price = rng() < 0.75 ? randInt(rng, low / 5, (paid - 5) / 5) * 5 : randInt(rng, low, paid - 1);
  const right = paid - price;
  const near = shuffle(rng, [5, -5, 10, -10, 25, -25, 1, -1, ...(right > 100 ? [100, -100] : [])])
    .map((d) => right + d)
    .filter((c, i, a) => c > 0 && c < paid && c !== right && a.indexOf(c) === i)
    .slice(0, 2);
  const options = shuffle(rng, [right, ...near]).map(changePieces);
  const text = `The ${item.name} costs ${priceText(price)}. ${customer.name} paid ${priceText(paid)}. Pick the change!`;
  return { kind: 'change', customer, item, price, paid, options, text, say: speakMoney(text) };
}

/** A random price from lo to hi: in 5s about half the time (easier to count). */
const price = (rng: Rng, lo: number, hi: number) => (rng() < 0.5 ? randInt(rng, Math.ceil(lo / 5), Math.floor(hi / 5)) * 5 : randInt(rng, lo, hi));

/** Six orders for one game: the first ones are the easiest. */
export function gameOrders(grade: GradeId, rng: Rng): Order[] {
  const customers: Customer[] = [];
  while (customers.length < ORDERS) customers.push(...shuffle(rng, CUSTOMERS));
  const used = new Set<string>();
  const out: Order[] = [];
  // 3rd grade: two of the six (never the first) are "pick the change"; 4th grade three, 5th grade four.
  const changeAt = new Set(shuffle(rng, [1, 2, 3, 4, 5]).slice(0, grade === 'g5' ? 4 : grade === 'g4' ? 3 : 2));
  for (let i = 0; i < ORDERS; i++) {
    const who = customers[i];
    switch (grade) {
      case 'prek':
        out.push(countOrder(rng, who, i < 2 ? 3 : 5, false, 2, used, out[i - 1]));
        break;
      case 'k':
        out.push(countOrder(rng, who, i < 2 ? 6 : 10, i >= 2 && rng() < 0.45, 3, used, out[i - 1]));
        break;
      case 'g1': {
        const tray: Piece[] = i >= 2 && rng() < 0.6 ? ['dime', 'nickel', 'penny'] : ['dime', 'penny'];
        out.push(payOrder(rng, who, price(rng, i < 2 ? 5 : 11, i < 2 ? 25 : 50), tray, true));
        break;
      }
      case 'g2': {
        const bill = i >= 2 && rng() < 0.35;
        const tray: Piece[] = bill ? ['bill1', 'quarter', 'dime', 'nickel', 'penny'] : ['quarter', 'dime', 'nickel', 'penny'];
        out.push(payOrder(rng, who, bill ? price(rng, 105, 199) : price(rng, i < 2 ? 10 : 26, i < 2 ? 60 : 99), tray, false));
        break;
      }
      case 'g3':
      case 'g4':
      case 'g5':
        out.push(changeAt.has(i) ? changeOrder(rng, who) : payOrder(rng, who, price(rng, i < 1 ? 100 : grade === 'g3' ? 120 : 250, 500), ['bill1', 'quarter', 'dime', 'nickel', 'penny'], false));
        break;
    }
  }
  return out;
}

// ---------- checking ----------

/** The fewest pieces from the tray that make exactly `cents` (or null if none do). */
export function fewestPieces(cents: number, tray: Piece[]): Piece[] | null {
  const best: (Piece[] | null)[] = [[]];
  for (let c = 1; c <= cents; c++) {
    best[c] = null;
    for (const p of tray) {
      const prev = best[c - VALUE[p]];
      if (c >= VALUE[p] && prev && (!best[c] || prev.length + 1 < best[c]!.length)) best[c] = [...prev, p];
    }
  }
  return best[cents] ?? null;
}

export interface Check {
  ok: boolean;
  /** On screen, and read aloud */
  text: string;
  say: string;
}

const tally = (ids: string[]) => ids.reduce<Record<string, number>>((m, id) => ((m[id] = (m[id] ?? 0) + 1), m), {});

/** Basket items grouped the way they are shown and counted: the wanted kinds first. */
export function basketGroups(order: CountOrder, basket: string[]): { food: Food; n: number }[] {
  const t = tally(basket);
  const ids = [...order.wants.map((w) => w.food.id), ...order.shelf.map((f) => f.id)].filter((id, i, a) => a.indexOf(id) === i);
  return ids.filter((id) => t[id]).map((id) => ({ food: foodById(id), n: t[id] }));
}

/** Ava counts the basket: "1, 2, 3!" or, with two kinds, "1, 2 apples. 1, 2, 3 pears." */
export function countAloud(order: CountOrder, basket: string[]): string {
  const groups = basketGroups(order, basket);
  const nums = (n: number) => Array.from({ length: n }, (_, i) => i + 1).join(', ');
  if (groups.length === 1) return `${nums(groups[0].n)}!`;
  return groups.map((g) => `${nums(g.n)} ${foodWord(g.food, g.n)}.`).join(' ');
}

export function checkCount(order: CountOrder, basket: string[]): Check {
  const t = tally(basket);
  const say = (text: string): Check => ({ ok: false, text, say: text });
  if (basket.length === 0) return say(`The basket is empty! Tap the ${order.wants[0].food.many} on the shelf.`);
  const extra = Object.keys(t).find((id) => !order.wants.some((w) => w.food.id === id));
  if (extra) {
    const f = foodById(extra);
    return say(`I don't need ${f.many}. Tap ${t[extra] === 1 ? 'it' : 'them'} to take ${t[extra] === 1 ? 'it' : 'them'} back!`);
  }
  for (const w of order.wants) {
    const c = t[w.food.id] ?? 0;
    if (c === w.n) continue;
    const asked = `I asked for ${w.n} ${foodWord(w.food, w.n)}.`;
    if (c === 0) return say(`${asked} Add some ${w.food.many}!`);
    const have = `That's ${c} ${foodWord(w.food, c)}.`;
    if (c > w.n) return say(`${have} ${asked} Take ${c - w.n === 1 ? 'one' : 'some'} back!`);
    return say(`${have} ${asked} Add ${w.n - c === 1 ? 'one' : 'some'} more!`);
  }
  return { ok: true, text: 'Thank you!', say: 'Thank you!' };
}

export function checkPay(order: PayOrder, counter: Piece[]): Check {
  const total = totalOf(counter);
  if (total === order.price) return { ok: true, text: 'Thank you!', say: 'Thank you!' };
  const text =
    total === 0
      ? `Tap the coins to pay. It costs ${priceText(order.price)}.`
      : `You gave ${priceText(total)}. It costs ${priceText(order.price)}. ${total > order.price ? 'Take some back!' : 'Add some more!'}`;
  return { ok: false, text, say: speakMoney(text) };
}

export function checkChange(order: ChangeOrder, pick: ChangeOption): Check {
  if (pick.cents === order.paid - order.price) return { ok: true, text: 'Thank you!', say: 'Thank you!' };
  const text = `That's ${priceText(pick.cents)}. ${priceText(order.price)} and ${priceText(pick.cents)} make ${priceText(order.price + pick.cents)}, not ${priceText(order.paid)}. Try another!`;
  return { ok: false, text, say: speakMoney(text) };
}

/** For the progress page. */
export function orderLabel(o: Order): string {
  if (o.kind === 'count') return o.wants.map((w) => `${w.n} ${foodWord(w.food, w.n)}`).join(' and ');
  if (o.kind === 'pay') return `Pay ${priceText(o.price)}`;
  return `Change from ${priceText(o.paid)} for ${priceText(o.price)}`;
}
