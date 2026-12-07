// Grades 4 and 5 (Georgia's K–12 Mathematics Standards, 4.NR–4.GSR and 5.NR–5.GSR):
// place value to the hundred thousands and powers of 10, multi-digit multiply (area model) and
// divide (break apart), factors and primes, fractions and decimals, expressions and patterns,
// coordinates, conversions, angles, lines and shapes, and volume.
// Models are the ones classes use (place value chart, area model, tape diagram), drawn fresh.

import { fmt, fractionWords, numberQ, opt, pick, pickOne, pickSome, randInt, shuffle, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { ShapeId, TopicQuestion } from '../types';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const fr = (n: number, d: number) => `${n}/${d}`;
/** 7/4 -> "1 3/4"; 8/4 -> "2"; 3/4 -> "3/4". */
export function mixed(n: number, d: number): string {
  const w = Math.floor(n / d);
  const r = n % d;
  if (r === 0) return String(w);
  return w ? `${w} ${r}/${d}` : `${r}/${d}`;
}
/** "1 3/4" -> 1.75, for keeping wrong choices that are really equal out. */
const valueOf = (t: string) => {
  const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
  return m ? Number(m[1] ?? 0) + Number(m[2]) / Number(m[3]) : Number(t);
};
const notEqual = (target: number) => (t: string) => Math.abs(valueOf(t) - target) > 1e-9;
const simplest = (n: number, d: number) => {
  const g = gcd(n, d);
  return [n / g, d / g] as const;
};
/** 0.35 shown with the right number of places. */
const dec = (n: number, places: number) => n.toFixed(places);
const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];

// ---------- place value ----------

function pv100k(rng: Rng): TopicQuestion {
  const n = randInt(rng, 10000, 999999);
  const digits = String(n).split('').map(Number);
  const k = randInt(rng, 0, 2);
  if (k === 0) {
    // What is the value of the digit in a place?
    const i = randInt(rng, 0, digits.length - 1);
    const place = digits.length - 1 - i;
    const value = digits[i] * 10 ** place;
    if (digits[i] === 0) return pv100k(rng);
    return numberQ({
      key: `pvv:${n}:${i}`,
      prompt: `In ${fmt(n)}, what is the value of the ${digits[i]} in the ${PLACES[place]} place?`,
      hint: `The ${digits[i]} is in the ${PLACES[place]} place, so it is worth ${digits[i]} ${PLACES[place]}.`,
      summary: `${digits[i]} ${PLACES[place]} = ${fmt(value)}`,
      answer: value,
    });
  }
  if (k === 1) {
    // Disks on a chart -> the number.
    const counts = String(randInt(rng, 1000, 99999)).split('').map(Number);
    const places = PLACES.slice(0, counts.length).reverse();
    const value = Number(counts.join(''));
    return numberQ({
      key: `pvc:${value}`,
      prompt: 'What number is on the place value chart?',
      hint: 'Count the disks in each column. That count is the digit for that place.',
      summary: `${places.map((p, i) => `${counts[i]} ${p}`).join(', ')} = ${fmt(value)}`,
      visual: { kind: 'pvchart', places, counts },
      answer: value,
    });
  }
  // A digit in one place is 10 times the same digit one place to the right.
  const d = randInt(rng, 1, 9);
  const place = randInt(rng, 1, 4);
  return numberQ({
    key: `pv10:${d}:${place}`,
    prompt: `${fmt(d * 10 ** place)} is how many times ${fmt(d * 10 ** (place - 1))}?`,
    hint: 'Each place is worth 10 times the place to its right.',
    summary: `${fmt(d * 10 ** place)} = 10 × ${fmt(d * 10 ** (place - 1))}`,
    answer: 10,
  });
}

function compare100k(rng: Rng): TopicQuestion {
  const a = randInt(rng, 10000, 999999);
  // Close numbers: change one digit.
  const s = String(a).split('');
  const i = randInt(rng, 0, s.length - 1);
  s[i] = String((Number(s[i]) + randInt(rng, 1, 8)) % 10);
  if (s[0] === '0') s[0] = '1';
  const b = rng() < 0.15 ? a : Number(s.join(''));
  const right = a > b ? '>' : a < b ? '<' : '=';
  return pick(rng, {
    key: `c100k:${a},${b}`,
    prompt: `${fmt(a)} ? ${fmt(b)}`,
    say: `Which sign goes between ${a} and ${b}?`,
    hint: 'Line up the places. Compare from the left: the first place that is different decides.',
    summary: `${fmt(a)} ${right} ${fmt(b)}`,
    right: opt(right),
    wrong: ['<', '=', '>'].filter((x) => x !== right).map((x) => opt(x)),
    order: ['<', '=', '>'],
  });
}

function roundBig(rng: Rng): TopicQuestion {
  const to = pickOne(rng, [1000, 10000, 100000]);
  const n = randInt(rng, to === 100000 ? 100000 : 10000, 999999);
  const answer = Math.round(n / to) * to;
  if (answer > 999999) return roundBig(rng);
  return numberQ({
    key: `rb:${n}:${to}`,
    prompt: `Round ${fmt(n)} to the nearest ${fmt(to)}.`,
    hint: `Look at the digit to the right of the ${PLACES[Math.log10(to)]} place. 5 or more rounds up; less than 5 rounds down.`,
    summary: `${fmt(n)} ≈ ${fmt(answer)}`,
    answer,
  });
}

/** 5.NR.1: multiply and divide by 10, 100, 1,000; powers of 10. */
function powers10(rng: Rng): TopicQuestion {
  const k = randInt(rng, 0, 3);
  if (k === 0) {
    const n = randInt(rng, 2, 99);
    const p = randInt(rng, 1, 3);
    return numberQ({
      key: `x10:${n}:${p}`,
      prompt: `${n} × ${fmt(10 ** p)} = ?`,
      hint: `Times ${fmt(10 ** p)} moves every digit ${p} ${p === 1 ? 'place' : 'places'} to the left.`,
      summary: `${n} × ${fmt(10 ** p)} = ${fmt(n * 10 ** p)}`,
      answer: n * 10 ** p,
    });
  }
  if (k === 1) {
    const p = randInt(rng, 1, 3);
    const n = randInt(rng, 2, 99) * 10 ** p;
    return numberQ({
      key: `d10:${n}:${p}`,
      prompt: `${fmt(n)} ÷ ${fmt(10 ** p)} = ?`,
      hint: `Divided by ${fmt(10 ** p)} moves every digit ${p} ${p === 1 ? 'place' : 'places'} to the right.`,
      summary: `${fmt(n)} ÷ ${fmt(10 ** p)} = ${fmt(n / 10 ** p)}`,
      answer: n / 10 ** p,
    });
  }
  if (k === 2) {
    const p = randInt(rng, 1, 3);
    return numberQ({
      key: `pow:${p}`,
      prompt: `10${['', '¹', '²', '³'][p]} = ?`,
      say: `10 to the power ${p} equals what?`,
      hint: `The small number says how many 10s to multiply: ${Array(p).fill('10').join(' × ')}.`,
      summary: `10${['', '¹', '²', '³'][p]} = ${fmt(10 ** p)}`,
      answer: 10 ** p,
    });
  }
  // Decimals: 3.4 × 10, 56 ÷ 100.
  const n = randInt(rng, 11, 99);
  const right = dec(n / 100, 2);
  return pick(rng, {
    key: `dd10:${n}`,
    prompt: `${n} ÷ 100 = ?`,
    hint: 'Divided by 100 moves every digit 2 places to the right.',
    summary: `${n} ÷ 100 = ${right}`,
    right: opt(right),
    wrong: [opt(dec(n / 10, 1)), opt(dec(n / 1000, 3)), opt(String(n * 100))],
  });
}

// ---------- multiply and divide ----------

/** Splits 347 into [300, 40, 7] (no zero parts). */
const expand = (n: number) =>
  String(n)
    .split('')
    .map((d, i, a) => Number(d) * 10 ** (a.length - 1 - i))
    .filter((x) => x > 0);

function areaMult(rng: Rng, a: number, b: number): TopicQuestion {
  const cols = expand(a);
  const rows = expand(b);
  const products = rows.map((r) => cols.map((c) => r * c));
  const total = a * b;
  // Sometimes one part is the question; otherwise the whole product.
  if (rng() < 0.4 && products.flat().length > 1) {
    const j = randInt(rng, 0, rows.length - 1);
    const i = randInt(rng, 0, cols.length - 1);
    const cells = products.map((row, jj) => row.map((p, ii) => (jj === j && ii === i ? '?' : fmt(p))));
    return numberQ({
      key: `am-part:${a}x${b}:${j},${i}`,
      prompt: `${fmt(a)} × ${fmt(b)}: what goes in the ? part of the area model?`,
      hint: `Each part is its row number times its column number: ${fmt(rows[j])} × ${fmt(cols[i])}.`,
      summary: `${fmt(rows[j])} × ${fmt(cols[i])} = ${fmt(products[j][i])}`,
      visual: { kind: 'areamodel', rows, cols, cells },
      answer: products[j][i],
    });
  }
  return numberQ({
    key: `am:${a}x${b}`,
    prompt: `${fmt(a)} × ${fmt(b)} = ?`,
    hint: 'Use the area model: find each part (the partial products), then add them all.',
    summary: `${products.flat().map(fmt).join(' + ')} = ${fmt(total)}`,
    visual: { kind: 'areamodel', rows, cols, cells: products.map((row) => row.map(fmt)) },
    answer: total,
  });
}

function divideRem(rng: Rng): TopicQuestion {
  const d = randInt(rng, 2, 9);
  const q = randInt(rng, 12, 1100);
  const r = randInt(rng, 0, d - 1);
  const n = q * d + r;
  if (n > 9999) return divideRem(rng);
  const k = randInt(rng, 0, 2);
  if (k === 2) {
    // What to do with the remainder in a story.
    const bus = randInt(rng, 6, 9);
    const kids = bus * randInt(rng, 3, 9) + randInt(rng, 1, bus - 1);
    const vans = Math.ceil(kids / bus);
    return numberQ({
      key: `remstory:${kids},${bus}`,
      prompt: `${kids} kids are going on a trip. Each van holds ${bus} kids. How many vans do they need so every kid can go?`,
      hint: `${kids} ÷ ${bus} has a remainder. The kids left over still need a van, so round up.`,
      summary: `${kids} ÷ ${bus} = ${Math.floor(kids / bus)} R ${kids % bus}, so ${vans} vans`,
      answer: vans,
    });
  }
  return numberQ({
    key: `drem:${n}/${d}:${k}`,
    prompt: k === 0 ? `${fmt(n)} ÷ ${d} = ? R ${r}. What is the quotient?` : `${fmt(n)} ÷ ${d} = ${fmt(q)} R ?. What is the remainder?`,
    hint: k === 0 ? `Break it apart: take away big groups of ${d} (like ${d} × 100 or ${d} × 10) and add up how many groups.` : `${fmt(q)} groups of ${d} make ${fmt(q * d)}. How many are left from ${fmt(n)}?`,
    summary: `${fmt(n)} ÷ ${d} = ${fmt(q)} R ${r}`,
    answer: k === 0 ? q : r,
  });
}

function divide2(rng: Rng): TopicQuestion {
  const d = randInt(rng, 11, 25);
  const q = randInt(rng, 12, 399);
  const n = q * d;
  if (n > 9999) return divide2(rng);
  return numberQ({
    key: `d2:${n}/${d}`,
    prompt: `${fmt(n)} ÷ ${d} = ?`,
    hint: `Estimate first: about how many ${d}s are in ${fmt(n)}? Take away big groups (${d} × 100, ${d} × 10) and add up the groups.`,
    summary: `${fmt(n)} ÷ ${d} = ${fmt(q)}`,
    answer: q,
  });
}

// ---------- factors, multiples and primes ----------

const factorsOf = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const isPrime = (n: number) => n > 1 && factorsOf(n).length === 2;

function factorPairs(rng: Rng): TopicQuestion {
  const n = pickOne(rng, [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 64, 72, 80, 84, 90, 96, 100]);
  const fs = factorsOf(n);
  const k = randInt(rng, 0, 1);
  if (k === 0) {
    const a = pickOne(rng, fs.filter((f) => f > 1 && f < n));
    const not = shuffle(rng, Array.from({ length: Math.min(n, 15) }, (_, i) => i + 2).filter((x) => n % x !== 0)).slice(0, 3);
    return pick(rng, {
      key: `fp:${n}:${a}`,
      prompt: `Which is a factor of ${n}?`,
      hint: `A factor divides ${n} with nothing left over. Try ${n} ÷ each number.`,
      summary: `${a} × ${n / a} = ${n}`,
      right: opt(String(a)),
      wrong: not.map((x) => opt(String(x))),
    });
  }
  return numberQ({
    key: `fcount:${n}`,
    prompt: `How many factors does ${n} have?`,
    hint: `List factor pairs: 1 × ${n}, 2 × ?… Stop when the pairs start to repeat.`,
    summary: `Factors of ${n}: ${fs.join(', ')}`,
    answer: fs.length,
  });
}

function multiples(rng: Rng): TopicQuestion {
  const m = randInt(rng, 3, 12);
  const k = randInt(rng, 2, 9);
  const right = m * k;
  const wrong = [right + 1, right - 1, right + Math.ceil(m / 2), right + m - 1].filter((x) => x > 0 && x % m !== 0);
  return pick(rng, {
    key: `mul:${m}:${right}`,
    prompt: `Which is a multiple of ${m}?`,
    hint: `Multiples of ${m} are the numbers you say counting by ${m}s.`,
    summary: `${m} × ${k} = ${right}`,
    right: opt(String(right)),
    wrong: shuffle(rng, wrong)
      .slice(0, 3)
      .map((x) => opt(String(x))),
  });
}

function primeComposite(rng: Rng): TopicQuestion {
  const n = randInt(rng, 2, 99);
  const prime = isPrime(n);
  return pick(rng, {
    key: `pc:${n}`,
    prompt: `Is ${n} prime or composite?`,
    hint: 'A prime number has exactly two factors: 1 and itself. A composite number has more.',
    summary: `${n} is ${prime ? 'prime' : `composite (${factorsOf(n).join(', ')})`}`,
    right: opt(prime ? 'prime' : 'composite'),
    wrong: [opt(prime ? 'composite' : 'prime')],
    order: ['prime', 'composite'],
  });
}

// ---------- fractions ----------

function equiv4(rng: Rng): TopicQuestion {
  const d = pickOne(rng, [2, 3, 4, 5, 6, 10]);
  const n = randInt(rng, 1, d - 1);
  const m = d === 10 ? 10 : randInt(rng, 2, Math.max(2, Math.floor(12 / d)));
  const D = d * m;
  return numberQ({
    key: `eq4:${n}/${d}:${D}`,
    prompt: `${fr(n, d)} = ?/${D}`,
    say: `${fractionWords(n, d)} equals how many ${D === 100 ? 'hundredths' : `${D}ths`}?`,
    hint: `${d} × ${m} = ${D}, so multiply the top by ${m} too.`,
    summary: `${fr(n, d)} = ${fr(n * m, D)}`,
    answer: n * m,
  });
}

function compareFrac4(rng: Rng): TopicQuestion {
  const [d1, d2] = pickSome(rng, [2, 3, 4, 5, 6, 8, 10, 12], 2);
  const n1 = randInt(rng, 1, d1 - 1);
  const n2 = randInt(rng, 1, d2 - 1);
  const c = n1 * d2 - n2 * d1;
  const right = c > 0 ? '>' : c < 0 ? '<' : '=';
  return pick(rng, {
    key: `cf4:${n1}/${d1},${n2}/${d2}`,
    prompt: `${fr(n1, d1)} ? ${fr(n2, d2)}`,
    say: `Which sign goes between ${fractionWords(n1, d1)} and ${fractionWords(n2, d2)}?`,
    hint: 'Make the bottoms the same (common denominators), or compare each to 1/2.',
    summary: `${fr(n1, d1)} ${right} ${fr(n2, d2)}`,
    right: opt(right),
    wrong: ['<', '=', '>'].filter((x) => x !== right).map((x) => opt(x)),
    order: ['<', '=', '>'],
  });
}

function addLike(rng: Rng): TopicQuestion {
  const d = pickOne(rng, [3, 4, 5, 6, 8, 10, 12]);
  const sub = rng() < 0.4;
  const mixedNums = rng() < 0.4;
  const a = randInt(rng, mixedNums ? d + 1 : 1, mixedNums ? 3 * d - 1 : d - 1);
  if (sub && a < 2) return addLike(rng);
  const b = randInt(rng, 1, sub ? a - 1 : d - 1);
  const r = sub ? a - b : a + b;
  const show = (x: number) => (mixedNums ? mixed(x, d) : fr(x, d));
  const rightText = mixedNums ? mixed(r, d) : fr(r, d);
  const wrong = [show(r + 1), show(Math.max(1, r - 1)), fr(sub ? a - b : a + b, d * 2), fr(sub ? a - b : a + b, d + d)];
  return pick(rng, {
    key: `al:${a}/${d}${sub ? '-' : '+'}${b}`,
    prompt: `${show(a)} ${sub ? '−' : '+'} ${show(b)} = ?`,
    hint: `Same denominators: ${sub ? 'subtract' : 'add'} the tops and keep the bottom, ${d}.`,
    summary: `${fr(a, d)} ${sub ? '−' : '+'} ${fr(b, d)} = ${fr(r, d)}${mixedNums ? ` = ${mixed(r, d)}` : ''}`,
    right: opt(rightText),
    wrong: [...new Set(wrong)].filter(notEqual(r / d)).map((w) => opt(w)),
  });
}

function decompose(rng: Rng): TopicQuestion {
  const d = pickOne(rng, [4, 5, 6, 8, 10]);
  const n = randInt(rng, 3, d - 1);
  const a = randInt(rng, 1, n - 1);
  return numberQ({
    key: `dc:${n}/${d}:${a}`,
    prompt: `${fr(n, d)} = ${fr(a, d)} + ?/${d}`,
    hint: `Both parts are ${d}ths. What adds to ${a} to make ${n}?`,
    summary: `${fr(n, d)} = ${fr(a, d)} + ${fr(n - a, d)}`,
    answer: n - a,
  });
}

function addUnlike(rng: Rng): TopicQuestion {
  const [d1, d2] = pickOne(rng, [
    [2, 4],
    [2, 3],
    [3, 4],
    [2, 5],
    [3, 6],
    [4, 8],
    [2, 6],
    [4, 6],
    [5, 10],
    [3, 9],
  ] as const);
  const n1 = randInt(rng, 1, d1 - 1);
  const n2 = randInt(rng, 1, d2 - 1);
  const sub = n1 * d2 > n2 * d1 && rng() < 0.4;
  const D = (d1 * d2) / gcd(d1, d2);
  const N = sub ? n1 * (D / d1) - n2 * (D / d2) : n1 * (D / d1) + n2 * (D / d2);
  const [sn, sd] = simplest(N, D);
  const right = sn >= sd ? mixed(sn, sd) : fr(sn, sd);
  const wrongs = [fr(sub ? Math.abs(n1 - n2) || 1 : n1 + n2, d1 + d2), fr(sub ? Math.abs(n1 - n2) || 1 : n1 + n2, D), fr(sn + 1, sd)].filter((w) => w !== right && w !== fr(sn, sd));
  return pick(rng, {
    key: `au:${n1}/${d1}${sub ? '-' : '+'}${n2}/${d2}`,
    prompt: `${fr(n1, d1)} ${sub ? '−' : '+'} ${fr(n2, d2)} = ?`,
    hint: `Make the denominators the same first: both can be ${D}ths. Then ${sub ? 'subtract' : 'add'} the tops.`,
    summary: `${fr(n1 * (D / d1), D)} ${sub ? '−' : '+'} ${fr(n2 * (D / d2), D)} = ${fr(N, D)}${N !== sn ? ` = ${right}` : ''}`,
    right: opt(right),
    wrong: [...new Set(wrongs)].filter(notEqual(N / D)).map((w) => opt(w)),
  });
}

function fracTimesWhole(rng: Rng): TopicQuestion {
  const d = pickOne(rng, [2, 3, 4, 5, 6, 8]);
  const n = randInt(rng, 1, d - 1);
  const w = randInt(rng, 2, 9);
  if ((n * w) % d === 0)
    return numberQ({
      key: `ftw:${n}/${d}x${w}`,
      prompt: `${fr(n, d)} × ${w} = ?`,
      hint: `${fr(n, d)} × ${w} is ${w} groups of ${fr(n, d)}: ${n} × ${w} = ${n * w} ${d}ths.`,
      summary: `${fr(n, d)} × ${w} = ${fr(n * w, d)} = ${(n * w) / d}`,
      answer: (n * w) / d,
    });
  const right = mixed(n * w, d);
  return pick(rng, {
    key: `ftw:${n}/${d}x${w}`,
    prompt: `${fr(n, d)} × ${w} = ?`,
    hint: `Multiply the top by ${w}: ${n} × ${w} = ${n * w}. Keep the bottom, ${d}.`,
    summary: `${fr(n, d)} × ${w} = ${fr(n * w, d)}${n * w > d ? ` = ${right}` : ''}`,
    right: opt(right),
    wrong: [...new Set([fr(n * w, d * w), fr(n + w, d), mixed(n * w + 1, d)])].filter(notEqual((n * w) / d)).map((x) => opt(x)),
  });
}

function fracDivision(rng: Rng): TopicQuestion {
  const k = randInt(rng, 0, 2);
  if (k === 0) {
    // A fraction is a division: 3 ÷ 4 = 3/4.
    const d = randInt(rng, 2, 9);
    const n = randInt(rng, 1, 12);
    const right = n >= d ? mixed(n, d) : fr(n, d);
    return pick(rng, {
      key: `fad:${n}/${d}`,
      prompt: `${n} pizzas are shared equally by ${d} friends. How much pizza does each friend get?`,
      hint: `A fraction is a division: ${n} ÷ ${d} = ${fr(n, d)}.`,
      summary: `${n} ÷ ${d} = ${fr(n, d)}${n >= d ? ` = ${right}` : ''}`,
      right: opt(right),
      wrong: [...new Set([fr(d, n), fr(1, d), fr(n, n + d)])].filter(notEqual(n / d)).map((x) => opt(x)),
    });
  }
  if (k === 1) {
    // Unit fraction ÷ whole: 1/3 ÷ 4 = 1/12.
    const d = randInt(rng, 2, 6);
    const w = randInt(rng, 2, 5);
    return pick(rng, {
      key: `ufw:${d}:${w}`,
      prompt: `${fr(1, d)} ÷ ${w} = ?`,
      hint: `Cut ${fr(1, d)} into ${w} equal parts. Each part is 1 out of ${d} × ${w}.`,
      summary: `${fr(1, d)} ÷ ${w} = ${fr(1, d * w)}`,
      right: opt(fr(1, d * w)),
      wrong: [opt(fr(w, d)), opt(fr(1, d + w)), opt(fr(d, w))].filter((o) => o.id !== fr(1, d * w)),
    });
  }
  // Whole ÷ unit fraction: 6 ÷ 1/2 = 12.
  const d = randInt(rng, 2, 6);
  const w = randInt(rng, 2, 9);
  return numberQ({
    key: `wuf:${w}:${d}`,
    prompt: `${w} ÷ ${fr(1, d)} = ?`,
    say: `${w} divided by one ${fractionWords(1, d).replace('1 ', '')} equals what?`,
    hint: `How many ${fractionWords(1, d).replace('1 ', '')}s fit in ${w}? Each whole has ${d}.`,
    summary: `${w} ÷ ${fr(1, d)} = ${w * d}`,
    answer: w * d,
  });
}

// ---------- decimals ----------

function tenthsHundredths(rng: Rng): TopicQuestion {
  const k = randInt(rng, 0, 2);
  const h = randInt(rng, 1, 99);
  if (k === 0)
    return pick(rng, {
      key: `th:f2d:${h}`,
      prompt: `Write ${fr(h, 100)} as a decimal.`,
      hint: 'Hundredths go two places after the decimal point.',
      summary: `${fr(h, 100)} = ${dec(h / 100, 2)}`,
      right: opt(dec(h / 100, 2)),
      wrong: [...new Set([dec(h / 10, 1), String(h), dec(h / 1000, 3)])].filter((x) => x !== dec(h / 100, 2)).map((x) => opt(x)),
    });
  if (k === 1) {
    const t = randInt(rng, 1, 9);
    return numberQ({
      key: `th:t2h:${t}`,
      prompt: `${fr(t, 10)} = ?/100`,
      hint: '1 tenth is 10 hundredths.',
      summary: `${fr(t, 10)} = ${fr(t * 10, 100)} = ${dec(t / 10, 1)}`,
      answer: t * 10,
    });
  }
  const a = h / 100;
  const b = rng() < 0.5 ? randInt(rng, 1, 9) / 10 : randInt(rng, 1, 99) / 100;
  if (a === b) return tenthsHundredths(rng);
  const right = a > b ? '>' : '<';
  const show = (x: number) => (Math.round(x * 100) % 10 === 0 ? dec(x, 1) : dec(x, 2));
  return pick(rng, {
    key: `th:c:${show(a)},${show(b)}`,
    prompt: `${show(a)} ? ${show(b)}`,
    hint: 'Write both with two decimal places (0.4 = 0.40), then compare like whole numbers.',
    summary: `${show(a)} ${right} ${show(b)}`,
    right: opt(right),
    wrong: ['<', '=', '>'].filter((x) => x !== right).map((x) => opt(x)),
    order: ['<', '=', '>'],
  });
}

function thousandths(rng: Rng): TopicQuestion {
  const k = randInt(rng, 0, 2);
  const n = randInt(rng, 1001, 9999) / 1000;
  if (k === 0) {
    const to = pickOne(rng, ['whole number', 'tenth', 'hundredth'] as const);
    const f = to === 'whole number' ? 1 : to === 'tenth' ? 10 : 100;
    const places = to === 'whole number' ? 0 : to === 'tenth' ? 1 : 2;
    const right = dec(Math.round(n * f) / f, places);
    const wrong = [dec(Math.floor(n * f) / f, places), dec(Math.ceil(n * f) / f, places), dec(n, 3)];
    return pick(rng, {
      key: `r3:${n}:${to}`,
      prompt: `Round ${dec(n, 3)} to the nearest ${to}.`,
      hint: `Look at the digit just to the right of the ${to === 'whole number' ? 'ones' : `${to}s`} place.`,
      summary: `${dec(n, 3)} ≈ ${right}`,
      right: opt(right),
      wrong: [...new Set(wrong)].filter((x) => x !== right).map((x) => opt(x)),
    });
  }
  if (k === 1) {
    const s = dec(n, 3);
    const i = randInt(rng, 2, 4);
    const names = ['', '', 'tenths', 'hundredths', 'thousandths'];
    const digit = Number(s[i]);
    if (!digit) return thousandths(rng);
    return pick(rng, {
      key: `pl3:${s}:${i}`,
      prompt: `In ${s}, what is the value of the ${digit}?`,
      hint: 'After the point: tenths, then hundredths, then thousandths.',
      summary: `The ${digit} in ${s} is ${digit} ${names[i]}`,
      right: opt(dec(digit / 10 ** (i - 1), i - 1)),
      wrong: [2, 3, 4]
        .filter((j) => j !== i)
        .map((j) => opt(dec(digit / 10 ** (j - 1), j - 1)))
        .concat(opt(String(digit))),
    });
  }
  const m = n + pickOne(rng, [-0.01, 0.001, -0.1, 0.01]);
  const right = n > m ? '>' : '<';
  return pick(rng, {
    key: `c3:${dec(n, 3)},${dec(m, 3)}`,
    prompt: `${dec(n, 3)} ? ${dec(m, 3)}`,
    hint: 'Compare place by place from the left: ones, tenths, hundredths, thousandths.',
    summary: `${dec(n, 3)} ${right} ${dec(m, 3)}`,
    right: opt(right),
    wrong: ['<', '=', '>'].filter((x) => x !== right).map((x) => opt(x)),
    order: ['<', '=', '>'],
  });
}

function addDecimals(rng: Rng): TopicQuestion {
  const a = randInt(rng, 101, 999);
  const b = randInt(rng, 11, 499);
  const sub = rng() < 0.5 && a > b;
  const r = sub ? a - b : a + b;
  const show = (x: number) => dec(x / 100, 2);
  const wrong = [show(r + 10), show(Math.max(1, r - 1)), show(sub ? a + b : Math.abs(a - b))];
  return pick(rng, {
    key: `ad:${a}${sub ? '-' : '+'}${b}`,
    prompt: `${show(a)} ${sub ? '−' : '+'} ${show(b)} = ?`,
    hint: 'Line up the decimal points, then add or subtract like whole numbers.',
    summary: `${show(a)} ${sub ? '−' : '+'} ${show(b)} = ${show(r)}`,
    right: opt(show(r)),
    wrong: [...new Set(wrong)].filter((x) => x !== show(r)).map((x) => opt(x)),
  });
}

// ---------- expressions, patterns, coordinates ----------

function inOut(rng: Rng): TopicQuestion {
  const op = pickOne(rng, ['+', '×', '−'] as const);
  const k = op === '×' ? randInt(rng, 2, 9) : randInt(rng, 3, 25);
  const f = (x: number) => (op === '+' ? x + k : op === '−' ? x - k : x * k);
  const ins = shuffle(
    rng,
    Array.from({ length: 12 }, (_, i) => i + (op === '−' ? k + 1 : 1)),
  ).slice(0, 4);
  const shown = ins.slice(0, 3);
  const last = ins[3];
  return numberQ({
    key: `io:${op}${k}:${ins.join(',')}`,
    prompt: `In: ${shown.join(', ')} → Out: ${shown.map(f).join(', ')}. What comes out for ${last}?`,
    hint: 'Find the rule: what was done to each "in" number to get the "out" number? Do the same to the new number.',
    summary: `Rule: ${op === '×' ? 'times' : op === '+' ? 'add' : 'take away'} ${k}. ${last} → ${f(last)}`,
    answer: f(last),
  });
}

function evaluateExpr(rng: Rng): TopicQuestion {
  const a = randInt(rng, 2, 12);
  const b = randInt(rng, 2, 9);
  const c = randInt(rng, 2, 9);
  const forms = [
    { t: `(${a} + ${b}) × ${c}`, v: (a + b) * c },
    { t: `${a} + ${b} × ${c}`, v: a + b * c },
    { t: `${c} × (${a + b} − ${a})`, v: c * b },
    { t: `${a * c} ÷ ${c} + ${b}`, v: a + b },
    { t: `(${a} × ${b}) − ${c}`, v: a * b - c },
  ];
  const f = forms[randInt(rng, 0, forms.length - 1)];
  return numberQ({
    key: `ev:${f.t}`,
    prompt: `${f.t} = ?`,
    hint: 'Do what is in the ( ) first. Then multiply or divide, then add or subtract.',
    summary: `${f.t} = ${f.v}`,
    answer: f.v,
  });
}

function writeExpr(rng: Rng): TopicQuestion {
  const a = randInt(rng, 2, 9);
  const b = randInt(rng, 2, 9);
  const c = randInt(rng, 2, 6);
  const cases = [
    { words: `Add ${a} and ${b}, then multiply by ${c}`, right: `(${a} + ${b}) × ${c}`, wrong: [`${a} + ${b} × ${c}`, `${c} × ${a} + ${b}`, `(${a} × ${b}) + ${c}`] },
    { words: `Multiply ${a} by ${b}, then subtract ${c}`, right: `${a} × ${b} − ${c}`, wrong: [`${a} × (${b} − ${c})`, `(${a} − ${c}) × ${b}`, `${c} − ${a} × ${b}`] },
    { words: `${c} times the sum of ${a} and ${b}`, right: `${c} × (${a} + ${b})`, wrong: [`${c} × ${a} + ${b}`, `${c} + ${a} × ${b}`, `(${c} + ${a}) × ${b}`] },
  ];
  const x = pickOne(rng, cases);
  return pick(rng, {
    key: `we:${x.words}`,
    prompt: `Which expression means: ${x.words}?`,
    hint: 'What happens first goes in the ( ).',
    summary: `${x.words}: ${x.right}`,
    right: opt(x.right),
    wrong: x.wrong.map((w) => opt(w)),
  });
}

function twoRules(rng: Rng): TopicQuestion {
  const r1 = randInt(rng, 2, 6);
  const r2 = r1 * randInt(rng, 2, 3);
  const n = randInt(rng, 4, 6);
  const A = Array.from({ length: n }, (_, i) => i * r1);
  const B = Array.from({ length: n }, (_, i) => i * r2);
  const i = randInt(rng, 2, n - 1);
  return numberQ({
    key: `tr:${r1},${r2},${n},${i}`,
    prompt: `Pattern A starts at 0 and adds ${r1}: ${A.slice(0, i).join(', ')}… Pattern B starts at 0 and adds ${r2}: ${B.slice(0, i).join(', ')}… When A is ${A[i]}, what is B?`,
    hint: `Each B number is ${r2 / r1} times the A number at the same step.`,
    summary: `A: ${A.join(', ')}; B: ${B.join(', ')}. ${A[i]} → ${B[i]}`,
    answer: B[i],
  });
}

function coordinates(rng: Rng): TopicQuestion {
  const max = 8;
  const pts = pickSome(
    rng,
    Array.from({ length: 64 }, (_, k) => ({ x: (k % 8) + 1, y: Math.floor(k / 8) + 1 })),
    3,
  ).map((p, i) => ({ ...p, label: 'ABC'[i] }));
  const target = pickOne(rng, pts);
  const right = `(${target.x}, ${target.y})`;
  const wrong = [`(${target.y}, ${target.x})`, `(${target.x + 1}, ${target.y})`, `(${target.x}, ${Math.max(0, target.y - 1)})`].filter((w) => w !== right);
  return pick(rng, {
    key: `co:${pts.map((p) => `${p.x},${p.y}`).join(';')}:${target.label}`,
    prompt: `What are the coordinates of point ${target.label}?`,
    hint: 'Start at 0. Go across (x) first, then up (y): (across, up).',
    summary: `Point ${target.label} is at ${right}`,
    visual: { kind: 'coords', max, points: pts },
    right: opt(right),
    wrong: [...new Set(wrong)].map((w) => opt(w)),
  });
}

// ---------- measuring ----------

const METRIC: { big: string; small: string; f: number }[] = [
  { big: 'km', small: 'm', f: 1000 },
  { big: 'm', small: 'cm', f: 100 },
  { big: 'kg', small: 'g', f: 1000 },
  { big: 'L', small: 'mL', f: 1000 },
];
const CUSTOM: { big: string; small: string; f: number }[] = [
  { big: 'feet', small: 'inches', f: 12 },
  { big: 'yards', small: 'feet', f: 3 },
  { big: 'pounds', small: 'ounces', f: 16 },
  { big: 'gallons', small: 'quarts', f: 4 },
  { big: 'hours', small: 'minutes', f: 60 },
];

function convert(rng: Rng, list: { big: string; small: string; f: number }[]): TopicQuestion {
  const u = pickOne(rng, list);
  const n = randInt(rng, 2, u.f >= 100 ? 9 : 12);
  if (rng() < 0.3) {
    const extra = randInt(rng, 1, u.f - 1);
    return numberQ({
      key: `cv:${n}${u.big}+${extra}`,
      prompt: `${n} ${u.big} ${extra} ${u.small} = ? ${u.small}`,
      hint: `1 ${u.big.replace(/s$/, '')} is ${fmt(u.f)} ${u.small}. ${n} × ${fmt(u.f)}, then add ${extra}.`,
      summary: `${n} ${u.big} ${extra} ${u.small} = ${fmt(n * u.f + extra)} ${u.small}`,
      answer: n * u.f + extra,
      after: u.small,
    });
  }
  return numberQ({
    key: `cv:${n}${u.big}`,
    prompt: `${n} ${u.big} = ? ${u.small}`,
    hint: `1 ${u.big.replace(/s$/, '')} is ${fmt(u.f)} ${u.small}. Multiply ${n} × ${fmt(u.f)}.`,
    summary: `${n} ${u.big} = ${fmt(n * u.f)} ${u.small}`,
    answer: n * u.f,
    after: u.small,
  });
}

// ---------- angles, lines and shapes ----------

function angleTypes(rng: Rng): TopicQuestion {
  const kind = pickOne(rng, ['acute', 'right', 'obtuse'] as const);
  const deg = kind === 'right' ? 90 : kind === 'acute' ? randInt(rng, 2, 8) * 10 : randInt(rng, 10, 17) * 10;
  return pick(rng, {
    key: `at:${deg}`,
    prompt: 'What kind of angle is this?',
    hint: 'A right angle is a square corner (90°). Acute is smaller than a right angle; obtuse is bigger.',
    summary: `${deg}° is ${kind}`,
    visual: { kind: 'angle', deg, protractor: false },
    right: opt(kind),
    wrong: ['acute', 'right', 'obtuse'].filter((x) => x !== kind).map((x) => opt(x)),
    order: ['acute', 'right', 'obtuse'],
  });
}

function measureAngle(rng: Rng): TopicQuestion {
  const k = randInt(rng, 0, 1);
  if (k === 0) {
    const deg = randInt(rng, 2, 17) * 10;
    return numberQ({
      key: `ma:${deg}`,
      prompt: 'How many degrees is this angle?',
      hint: 'Start at 0 on the protractor where the bottom ray is. Read where the other ray crosses.',
      summary: `${deg}°`,
      visual: { kind: 'angle', deg, protractor: true },
      answer: deg,
      after: '°',
    });
  }
  const a = randInt(rng, 2, 10) * 5;
  const b = randInt(rng, 2, 18) * 5;
  const total = a + b;
  if (total >= 180) return measureAngle(rng);
  return numberQ({
    key: `aa:${a}+${b}`,
    prompt: `Two angles side by side are ${a}° and ${b}°. How big is the whole angle?`,
    hint: 'Angles that share a side add up: put the two parts together.',
    summary: `${a}° + ${b}° = ${total}°`,
    answer: total,
    after: '°',
  });
}

function linesRays(rng: Rng): TopicQuestion {
  const terms = [
    { t: 'line', d: 'goes on forever in both directions' },
    { t: 'ray', d: 'has one end point and goes on forever in one direction' },
    { t: 'line segment', d: 'has two end points' },
    { t: 'parallel lines', d: 'never meet and are always the same distance apart' },
    { t: 'perpendicular lines', d: 'meet to make a right angle' },
  ];
  const x = pickOne(rng, terms);
  if (rng() < 0.5)
    return pick(rng, {
      key: `lrd:${x.t}`,
      prompt: `Which one describes a ${x.t.replace(/s$/, '')}${x.t.endsWith('lines') ? 's' : ''}?`,
      hint: 'A line has no ends, a ray has one, a segment has two. Parallel never meet; perpendicular meet at a square corner.',
      summary: `A ${x.t} ${x.d}`,
      right: opt(`It ${x.d}.`),
      wrong: pickSome(
        rng,
        terms.filter((y) => y.t !== x.t),
        3,
      ).map((y) => opt(`It ${y.d}.`)),
    });
  return pick(rng, {
    key: `lr:${x.t}`,
    prompt: `What is it called? It ${x.d}.`,
    hint: 'A line has no ends, a ray has one, a segment has two. Parallel never meet; perpendicular meet at a square corner.',
    summary: `A ${x.t} ${x.d}`,
    right: opt(x.t),
    wrong: pickSome(
      rng,
      terms.filter((y) => y.t !== x.t).map((y) => y.t),
      3,
    ).map((t) => opt(t)),
  });
}

const POLY: { shape: ShapeId; facts: [string, boolean][] }[] = [
  { shape: 'square', facts: [['is a rectangle', true], ['is a rhombus', true], ['has 4 right angles', true], ['has no parallel sides', false]] },
  { shape: 'rectangle', facts: [['is a parallelogram', true], ['has 4 right angles', true], ['always has 4 equal sides', false]] },
  { shape: 'rhombus', facts: [['has 4 equal sides', true], ['is a parallelogram', true], ['always has 4 right angles', false]] },
  { shape: 'trapezoid', facts: [['has at least one pair of parallel sides', true], ['is a quadrilateral', true], ['has 5 sides', false]] },
  { shape: 'parallelogram', facts: [['has 2 pairs of parallel sides', true], ['always has 4 right angles', false]] },
  { shape: 'triangle', facts: [['has 3 angles', true], ['is a quadrilateral', false]] },
  { shape: 'hexagon', facts: [['is a polygon', true], ['has 6 sides', true], ['is a quadrilateral', false]] },
];

function classifyPoly(rng: Rng): TopicQuestion {
  const p = pickOne(rng, POLY);
  const [fact, truth] = pickOne(rng, p.facts);
  return pick(rng, {
    key: `cp:${p.shape}:${fact}`,
    prompt: `True or false? Every ${p.shape} ${fact}.`,
    hint: 'Think about what the shape must have: number of sides, right angles, parallel sides, equal sides.',
    summary: `Every ${p.shape} ${fact}: ${truth ? 'true' : 'false'}`,
    visual: { kind: 'shape', shape: p.shape },
    right: opt(truth ? 'True' : 'False'),
    wrong: [opt(truth ? 'False' : 'True')],
    order: ['True', 'False'],
  });
}

function areaPerim4(rng: Rng): TopicQuestion {
  const w = randInt(rng, 6, 40);
  const h = randInt(rng, 3, 25);
  const k = randInt(rng, 0, 2);
  if (k === 0)
    return numberQ({ key: `ap:a:${w},${h}`, prompt: `A rectangle is ${w} m long and ${h} m wide. What is its area?`, hint: 'Area = length × width.', summary: `${w} × ${h} = ${w * h} square m`, visual: { kind: 'rect', w, h, unit: 'm' }, answer: w * h, after: 'square m' });
  if (k === 1)
    return numberQ({ key: `ap:p:${w},${h}`, prompt: `A rectangle is ${w} m long and ${h} m wide. What is its perimeter?`, hint: 'Perimeter = 2 × length + 2 × width.', summary: `2 × ${w} + 2 × ${h} = ${2 * (w + h)} m`, visual: { kind: 'rect', w, h, unit: 'm' }, answer: 2 * (w + h), after: 'm' });
  return numberQ({ key: `ap:m:${w},${h}`, prompt: `A rectangle has an area of ${w * h} square m. One side is ${w} m. How long is the other side?`, hint: `Area = length × width, so divide: ${w * h} ÷ ${w}.`, summary: `${w * h} ÷ ${w} = ${h} m`, visual: { kind: 'rect', w, h, unit: 'm', hide: 'h' }, answer: h, after: 'm' });
}

// ---------- volume ----------

function volumeCubes(rng: Rng): TopicQuestion {
  const l = randInt(rng, 2, 5);
  const w = randInt(rng, 1, 3);
  const h = randInt(rng, 1, 4);
  return numberQ({
    key: `vc:${l},${w},${h}`,
    prompt: 'This box is made of unit cubes, with no gaps. How many cubes make it?',
    hint: `Count one layer: ${l} × ${w} = ${l * w} cubes. There are ${h} layers.`,
    summary: `${l} × ${w} × ${h} = ${l * w * h} cubic units`,
    visual: { kind: 'prism', l, w, h, cubes: true, labels: false },
    answer: l * w * h,
    after: 'cubes',
  });
}

function volumeFormula(rng: Rng): TopicQuestion {
  const l = randInt(rng, 2, 12);
  const w = randInt(rng, 2, 8);
  const h = randInt(rng, 2, 10);
  if (rng() < 0.3) {
    const base = l * w;
    return numberQ({
      key: `vb:${base},${h}`,
      prompt: `The base of a box has an area of ${base} square cm. The box is ${h} cm tall. What is its volume?`,
      hint: 'Volume = area of the base × height.',
      summary: `${base} × ${h} = ${base * h} cubic cm`,
      answer: base * h,
      after: 'cubic cm',
    });
  }
  return numberQ({
    key: `vf:${l},${w},${h}`,
    prompt: `A box is ${l} cm long, ${w} cm wide and ${h} cm tall. What is its volume?`,
    hint: 'Volume = length × width × height.',
    summary: `${l} × ${w} × ${h} = ${l * w * h} cubic cm`,
    visual: { kind: 'prism', l: Math.min(l, 6), w: Math.min(w, 4), h: Math.min(h, 5), cubes: false, labels: false },
    answer: l * w * h,
    after: 'cubic cm',
  });
}

export const makers: Record<string, Maker> = {
  'pv-100k': pv100k,
  'compare-100k': compare100k,
  'round-big': roundBig,
  'powers-10': powers10,
  'mult-4x1': (rng) => areaMult(rng, randInt(rng, 101, 9999), randInt(rng, 2, 9)),
  'mult-2x2': (rng) => areaMult(rng, randInt(rng, 11, 99), randInt(rng, 11, 99)),
  'mult-3x2': (rng) => areaMult(rng, randInt(rng, 101, 999), randInt(rng, 11, 99)),
  'divide-rem': divideRem,
  'divide-2digit': divide2,
  'factor-pairs': factorPairs,
  multiples,
  'prime-composite': primeComposite,
  'equiv-4': equiv4,
  'compare-frac-4': compareFrac4,
  'add-like': addLike,
  decompose,
  'add-unlike': addUnlike,
  'frac-times-whole': fracTimesWhole,
  'frac-division': fracDivision,
  'tenths-hundredths': tenthsHundredths,
  thousandths,
  'add-decimals': addDecimals,
  'in-out': inOut,
  'evaluate-expr': evaluateExpr,
  'write-expr': writeExpr,
  'two-rules': twoRules,
  coordinates,
  'convert-metric': (rng) => convert(rng, METRIC),
  'convert-5': (rng) => convert(rng, rng() < 0.5 ? METRIC : CUSTOM),
  'angle-types': angleTypes,
  'measure-angle': measureAngle,
  'lines-rays': linesRays,
  'classify-poly': classifyPoly,
  'area-perimeter-4': areaPerim4,
  'volume-cubes': volumeCubes,
  'volume-formula': volumeFormula,
};

