// Money (K to 2nd): name the coin, coin values, which is worth more, count coins,
// dollars and cents, money word problems.
// Georgia: K.NR.1.4, 1.MDR.6.3, 2.MDR.6.2.

import { numberQ, opt, pick, pickOne, pickSome, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { CoinId, TopicOption, TopicPick, Visual } from '../types';
import { inOrder } from './compare';

export const COIN_CENTS: Record<CoinId, number> = { penny: 1, nickel: 5, dime: 10, quarter: 25 };
const COIN_PLURAL: Record<CoinId, string> = { penny: 'pennies', nickel: 'nickels', dime: 'dimes', quarter: 'quarters' };
/** Biggest value first: the order coins are counted in. */
const ORDER: CoinId[] = ['quarter', 'dime', 'nickel', 'penny'];
const K_COINS: CoinId[] = ['penny', 'nickel', 'dime'];
const ALL_COINS: CoinId[] = ['penny', 'nickel', 'dime', 'quarter'];

/** Total cents of a handful of coins (and dollar bills). */
export const totalCents = (coins: CoinId[], bills: number[] = []) =>
  coins.reduce((s, c) => s + COIN_CENTS[c], 0) + bills.reduce((s, b) => s + b * 100, 0);

/** 135 -> "$1.35" */
export const dollars = (cents: number) => `$${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;

/** Words for the voice: "$1.35" -> "1 dollar and 35 cents", "35¢" -> "35 cents". */
export function speakMoney(s: string): string {
  return s
    .replace(/\$(\d+)\.(\d\d)/g, (_, d, c) => {
      const dd = Number(d);
      const cc = Number(c);
      const dw = `${dd} ${dd === 1 ? 'dollar' : 'dollars'}`;
      if (cc === 0) return dw;
      const cw = `${cc} ${cc === 1 ? 'cent' : 'cents'}`;
      return dd === 0 ? cw : `${dw} and ${cw}`;
    })
    .replace(/\$(\d+)/g, (_, d) => `${d} ${d === '1' ? 'dollar' : 'dollars'}`)
    .replace(/(\d+)¢/g, (_, c) => `${c} ${c === '1' ? 'cent' : 'cents'}`)
    .replace(/−/g, 'minus');
}

const centsOpt = (c: number): TopicOption => opt(`${c}¢`, speakMoney(`${c}¢`));
const nameOpt = (c: CoinId): TopicOption => opt(c, `a ${c}`);
/** A blank coin (no name on it), for "Which coin is a dime?" */
const coinPic = (c: CoinId): TopicOption => ({ id: c, visual: { kind: 'money', coins: [c], labels: 'none' } });

/** Coins as a list, biggest first: { quarter: 2, penny: 3 } -> [quarter, quarter, penny, penny, penny]. */
function coinList(counts: Partial<Record<CoinId, number>>): CoinId[] {
  return ORDER.flatMap((c) => Array<CoinId>(counts[c] ?? 0).fill(c));
}

/** "2 quarters, 1 dime and 3 pennies" */
export function coinWords(coins: CoinId[]): string {
  const parts = ORDER.filter((c) => coins.includes(c)).map((c) => {
    const n = coins.filter((x) => x === c).length;
    return `${n} ${n === 1 ? c : COIN_PLURAL[c]}`;
  });
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
}

/** The fewest coins for an amount (greedy works for US coins). */
function fewestCoins(cents: number): CoinId[] {
  const out: CoinId[] = [];
  for (const c of ORDER) while (cents >= COIN_CENTS[c]) {
    out.push(c);
    cents -= COIN_CENTS[c];
  }
  return out;
}

/** A handful of coins worth 1¢–99¢, at most `max` coins. */
function randomCoins(rng: Rng, max = 9): CoinId[] {
  for (;;) {
    const coins = coinList({ quarter: randInt(rng, 0, 3), dime: randInt(rng, 0, 4), nickel: randInt(rng, 0, 3), penny: randInt(rng, 0, 4) });
    const kinds = new Set(coins).size;
    if (coins.length >= 2 && coins.length <= max && kinds >= 2 && totalCents(coins) < 100) return coins;
  }
}

const countsKey = (coins: CoinId[]) => ORDER.map((c) => coins.filter((x) => x === c).length).join('-');

const COUNT_HINT = 'Start with the coins worth the most. Count on: by 25s for quarters, 10s for dimes, 5s for nickels, 1s for pennies.';

// ---------- Kindergarten and 1st grade: names and values ----------

function coinNames(rng: Rng, set: CoinId[]): TopicPick {
  const c = pickOne(rng, set);
  const r = rng();
  if (r < 0.3) {
    const q = pick(rng, {
      key: `name-${c}`,
      prompt: 'What is this coin called?',
      hint: 'Look at its color and size. The penny is the copper one. The dime is the smallest.',
      summary: `This coin is a ${c}`,
      visual: { kind: 'money', coins: [c], labels: 'none' },
      right: nameOpt(c),
      wrong: set.filter((x) => x !== c).map(nameOpt),
    });
    return inOrder(q, set);
  }
  if (r < 0.6) {
    // Pick the coin by its name. With the quarter, show 3 of the 4 coins.
    const shown = set.length > 3 ? [c, ...pickSome(rng, set.filter((x) => x !== c), rng() < 0.5 ? 2 : 3)] : set;
    const q = pick(rng, {
      key: `find-${c}-${[...shown].sort().join(',')}`,
      prompt: `Which coin is a ${c}?`,
      hint: `The penny is copper. The dime is the smallest silver coin. The nickel is bigger and smooth.${set.includes('quarter') ? ' The quarter is the biggest.' : ''}`,
      summary: `This is a ${c}`,
      right: coinPic(c),
      wrong: shown.filter((x) => x !== c).map(coinPic),
    });
    return inOrder(q, ALL_COINS);
  }
  // How many of one kind in a mix?
  const n = randInt(rng, 1, 4);
  const others = pickSome(rng, set.filter((x) => x !== c), 2);
  const coins = coinList({ [c]: n, [others[0]]: randInt(rng, 1, 3), [others[1]]: randInt(rng, 0, 2) });
  const wrong = [n - 1, n + 1, n + 2].filter((x) => x > 0);
  const q = pick(rng, {
    key: `cnt-${c}-${countsKey(coins)}`,
    prompt: `How many ${COIN_PLURAL[c]} are there?`,
    hint: `Find each ${c} and touch it as you count.`,
    summary: `${n} ${n === 1 ? c : COIN_PLURAL[c]}`,
    visual: { kind: 'money', coins },
    right: opt(String(n)),
    wrong: wrong.map((x) => opt(String(x))),
  });
  return inOrder(q, ['1', '2', '3', '4', '5', '6']);
}

const SAME_AS: { coin: CoinId; right: CoinId[]; wrong: CoinId[][] }[] = [
  { coin: 'nickel', right: Array(5).fill('penny'), wrong: [Array(3).fill('penny'), ['dime']] },
  { coin: 'dime', right: ['nickel', 'nickel'], wrong: [['nickel'], ['penny', 'penny']] },
  { coin: 'dime', right: Array(10).fill('penny'), wrong: [Array(5).fill('penny'), ['nickel', 'penny']] },
];

const money = (coins: CoinId[], bills?: number[]): Visual => ({ kind: 'money', coins, ...(bills ? { bills } : {}) });

export const makers: Record<string, Maker> = {
  'coin-names': (rng) => coinNames(rng, K_COINS),
  'coin-names-q': (rng) => coinNames(rng, ALL_COINS),

  'coin-values': (rng) => {
    const r = rng();
    const c = pickOne(rng, K_COINS);
    const v = COIN_CENTS[c];
    if (r < 0.3) {
      const q = pick(rng, {
        key: `worth-${c}`,
        prompt: `How much is a ${c} worth?`,
        hint: 'A penny is worth 1 cent. A nickel is worth 5 pennies. A dime is worth 10 pennies.',
        summary: `A ${c} is worth ${v}¢`,
        right: centsOpt(v),
        wrong: K_COINS.filter((x) => x !== c).map((x) => centsOpt(COIN_CENTS[x])),
      });
      return inOrder(q, ['1¢', '5¢', '10¢']);
    }
    if (r < 0.55) {
      const q = pick(rng, {
        key: `which-${c}`,
        prompt: `Which coin is worth ${v}¢?`,
        say: `Which coin is worth ${speakMoney(`${v}¢`)}?`,
        hint: 'Penny: 1 cent. Nickel: 5 cents. Dime: 10 cents.',
        summary: `A ${c} is worth ${v}¢`,
        right: nameOpt(c),
        wrong: K_COINS.filter((x) => x !== c).map(nameOpt),
      });
      return inOrder(q, K_COINS);
    }
    if (r < 0.82) {
      const n = randInt(rng, 2, 10);
      const q = pick(rng, {
        key: `pennies${n}`,
        prompt: 'How many cents are these pennies worth?',
        hint: 'Each penny is 1 cent. Count the pennies.',
        summary: `${n} pennies = ${n}¢`,
        visual: money(Array(n).fill('penny')),
        right: centsOpt(n),
        wrong: [n - 1, n + 1, n + 2].filter((x) => x > 0 && x <= 12).map(centsOpt),
      });
      return inOrder(q, Array.from({ length: 13 }, (_, i) => `${i}¢`));
    }
    const s = pickOne(rng, SAME_AS);
    const asOpt = (coins: CoinId[]): TopicOption => ({ id: coins.join(','), visual: money(coins), say: coinWords(coins) });
    return pick(rng, {
      key: `same-${s.coin}-${s.right.length}`,
      prompt: `Which is worth the same as a ${s.coin}?`,
      hint: `A ${s.coin} is worth ${COIN_CENTS[s.coin]} cents. Count the cents in each group.`,
      summary: `${coinWords(s.right)} = 1 ${s.coin} = ${COIN_CENTS[s.coin]}¢`,
      right: asOpt(s.right),
      wrong: s.wrong.map(asOpt),
    });
  },

  'worth-more': (rng) => {
    const r = rng();
    if (r < 0.4) {
      const [a, b] = pickSome(rng, ALL_COINS, 2);
      const more = rng() < 0.6;
      const word = more ? 'more' : 'less';
      const [hi, lo] = COIN_CENTS[a] > COIN_CENTS[b] ? [a, b] : [b, a];
      const right = more ? hi : lo;
      const q = pick(rng, {
        key: `${word}-${hi}-${lo}`,
        prompt: `Which is worth ${word}: a ${a} or a ${b}?`,
        hint: 'Think about how many cents each coin is worth. A bigger coin is not always worth more!',
        summary: `A ${hi} (${COIN_CENTS[hi]}¢) is worth more than a ${lo} (${COIN_CENTS[lo]}¢)`,
        right: nameOpt(right),
        wrong: [nameOpt(right === a ? b : a)],
      });
      return inOrder(q, [a, b]);
    }
    if (r < 0.55) {
      const three = pickSome(rng, ALL_COINS, 3);
      const most = rng() < 0.6;
      const sorted = [...three].sort((x, y) => COIN_CENTS[x] - COIN_CENTS[y]);
      const right = most ? sorted[2] : sorted[0];
      const word = most ? 'the most' : 'the least';
      const q = pick(rng, {
        key: `${most ? 'most' : 'least'}-${sorted.join(',')}`,
        prompt: `Which coin is worth ${word}?`,
        hint: 'Say what each coin is worth in cents, then compare the numbers.',
        summary: `${sorted.map((c) => `${c} ${COIN_CENTS[c]}¢`).join(', ')}: the ${right} is worth ${word}`,
        right: nameOpt(right),
        wrong: three.filter((x) => x !== right).map(nameOpt),
      });
      return inOrder(q, three);
    }
    // Two groups of like coins: which is worth more? (More coins is not always more money.)
    for (;;) {
      const [x, y] = pickSome(rng, ALL_COINS, 2);
      const nx = randInt(rng, 1, 5);
      const ny = randInt(rng, 1, 5);
      const tx = nx * COIN_CENTS[x];
      const ty = ny * COIN_CENTS[y];
      if (tx === ty || tx > 100 || ty > 100) continue;
      const gx = Array<CoinId>(nx).fill(x);
      const gy = Array<CoinId>(ny).fill(y);
      const [hiG, loG] = tx > ty ? [gx, gy] : [gy, gx];
      const asOpt = (coins: CoinId[]): TopicOption => ({ id: coins.join(','), visual: money(coins), say: coinWords(coins) });
      return pick(rng, {
        key: `grp-${hiG.join(',')}|${loG.join(',')}`,
        prompt: 'Which group of coins is worth more?',
        hint: 'Count the cents in each group. Count by 25s, 10s, 5s or 1s.',
        summary: `${coinWords(hiG)} (${totalCents(hiG)}¢) is more than ${coinWords(loG)} (${totalCents(loG)}¢)`,
        right: asOpt(hiG),
        wrong: [asOpt(loG)],
      });
    }
  },

  // ---------- 2nd grade: counting and stories ----------

  'count-coins': (rng) => {
    const coins = randomCoins(rng);
    const total = totalCents(coins);
    return numberQ({
      key: `cc${countsKey(coins)}`,
      prompt: 'How much money is this?',
      hint: COUNT_HINT,
      summary: `${coinWords(coins)} = ${total}¢`,
      visual: money(coins),
      answer: total,
      after: '¢',
    });
  },

  'dollars-cents': (rng) => {
    if (rng() < 0.25) {
      // Writing cents with a dollar sign.
      const c = randInt(rng, 1, 99);
      const right = dollars(c);
      const swapped = `$0.${String(c).padStart(2, '0').split('').reverse().join('')}`;
      const wrong = [`$${c}`, c < 10 ? `$0.${c}0` : `$${Math.floor(c / 10)}.${c % 10}0`, swapped].filter((w, i, a) => w !== right && a.indexOf(w) === i);
      return pick(rng, {
        key: `sign${c}`,
        prompt: `Which is the same as ${c}¢?`,
        say: `Which is the same as ${speakMoney(`${c}¢`)}?`,
        hint: 'With a dollar sign, cents go after the dot and always use two digits. No dollars means a 0 before the dot.',
        summary: `${c}¢ = ${right}`,
        right: opt(right, speakMoney(right)),
        wrong: wrong.map((w) => opt(w, speakMoney(w))),
      });
    }
    const bills = pickOne<number[]>(rng, [[1], [1], [1], [1, 1], [5], [5, 1]]);
    const coins = randomCoins(rng, 7);
    const c = totalCents(coins);
    const b = bills.reduce((s, x) => s + x, 0);
    const total = b * 100 + c;
    const right = dollars(total);
    const cs = String(c).padStart(2, '0');
    const wrong = [
      dollars(c), // forgot the bills
      c < 10 ? `$${b}.${c}0` : `$${b}.${cs[1]}${cs[0]}`, // cents written wrong
      dollars(total + pickOne(rng, [10, 5, -5, -10])), // one coin counted wrong
      dollars(total + 100),
    ].filter((w, i, a) => w !== right && !w.includes('-') && a.indexOf(w) === i);
    return pick(rng, {
      key: `dc${bills.join('+')}-${countsKey(coins)}`,
      prompt: 'How much money is this?',
      hint: 'Count the dollar bills first. Then count the coins, starting with the ones worth the most.',
      summary: `$${b} + ${c}¢ = ${right}`,
      visual: money(coins, bills),
      right: opt(right, speakMoney(right)),
      wrong: wrong.slice(0, 3).map((w) => opt(w, speakMoney(w))),
    });
  },

  'money-story': (rng) => {
    const name = pickOne(rng, NAMES);
    const [i1, i2] = pickSome(rng, ITEMS, 2);
    const price = () => (rng() < 0.7 ? randInt(rng, 1, 12) * 5 : randInt(rng, 6, 60));
    const r = rng();
    if (r < 0.4) {
      let a = price();
      let b = price();
      while (a + b > 99) {
        a = price();
        b = price();
      }
      const text = `${name} buys ${i1.name} for ${a}¢ and ${i2.name} for ${b}¢. How much does ${name} spend in all?`;
      return numberQ({
        key: `tot${a}+${b}`,
        prompt: text,
        say: speakMoney(text),
        hint: 'Add the two prices. Add the tens, then the ones.',
        summary: `${a}¢ + ${b}¢ = ${a + b}¢`,
        visual: {
          kind: 'objects',
          groups: [
            { emoji: i1.emoji, n: 1, label: `${a}¢` },
            { emoji: i2.emoji, n: 1, label: `${b}¢` },
          ],
        },
        answer: a + b,
        after: '¢',
      });
    }
    if (r < 0.75) {
      // Change from $1 (or from coins worth less).
      const has = pickOne(rng, [100, 100, 100, 50, 75]);
      let p = price();
      while (p >= has) p = price();
      const hasText = has === 100 ? '$1' : `${has}¢`;
      const text = `${name} has ${hasText}. ${name} buys ${i1.name} for ${p}¢. How much change does ${name} get?`;
      return numberQ({
        key: `chg${has}-${p}`,
        prompt: text,
        say: speakMoney(text),
        hint: `Count up from ${p}¢ to ${has}¢.`,
        hintSay: `Count up from ${p} cents to ${has} cents.`,
        summary: `${has === 100 ? '$1 = 100¢. ' : ''}${has}¢ − ${p}¢ = ${has - p}¢`,
        visual: has === 100 ? money([], [1]) : money(fewestCoins(has)),
        answer: has - p,
        after: '¢',
      });
    }
    // How much more is needed?
    let cost = price();
    let have = price();
    while (have >= cost) {
      cost = price();
      have = price();
    }
    const text = `${name} has ${have}¢. ${i1.name[0].toUpperCase()}${i1.name.slice(1)} costs ${cost}¢. How much more money does ${name} need?`;
    return numberQ({
      key: `need${have}-${cost}`,
      prompt: text,
      say: speakMoney(text),
      hint: `Count up from ${have}¢ to ${cost}¢.`,
      hintSay: `Count up from ${have} cents to ${cost} cents.`,
      summary: `${cost}¢ − ${have}¢ = ${cost - have}¢`,
      visual: money(fewestCoins(have)),
      answer: cost - have,
      after: '¢',
    });
  },
};

const NAMES = ['Maya', 'Leo', 'Ava', 'Sam', 'Zoe', 'Eli', 'Ana', 'Ben', 'Mia', 'Omar'];

const ITEMS = [
  { emoji: '✏️', name: 'a pencil' },
  { emoji: '⭐', name: 'a sticker' },
  { emoji: '🍎', name: 'an apple' },
  { emoji: '🧃', name: 'a juice box' },
  { emoji: '🍪', name: 'a cookie' },
  { emoji: '🚗', name: 'a toy car' },
  { emoji: '🎈', name: 'a balloon' },
  { emoji: '🔖', name: 'a bookmark' },
  { emoji: '🍌', name: 'a banana' },
  { emoji: '🖍️', name: 'a crayon' },
];
