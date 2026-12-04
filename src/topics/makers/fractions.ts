// Fractions (3rd grade, denominators 2, 3, 4, 6, 8): name a shaded part, read a
// fraction number line, compare (same numerator or same denominator), equivalent
// fractions and whole numbers as fractions. Georgia: 3.NR.4.1–3.NR.4.6.

import { fractionWords, numberQ, opt, partsName, pick, pickOne, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicOption, TopicQuestion, Visual } from '../types';
import { inOrder } from './round';

export const DENOMS = [2, 3, 4, 6, 8] as const;

const frac = (n: number, d: number) => `${n}/${d}`;
/** An option showing "3/4", read as "3 fourths". */
const fracOpt = (n: number, d: number): TopicOption => opt(frac(n, d), fractionWords(n, d));
/** Equal in value: a/b = c/d. */
export const sameValue = (a: number, b: number, c: number, d: number) => a * d === b * c;

const bar = (n: number, d: number): Visual => ({ kind: 'parts', shape: 'rect', parts: d, shaded: n, equal: true });

/** Shapes that cut nicely into d equal parts. */
function shapeFor(rng: Rng, d: number): 'circle' | 'rect' | 'square' {
  if (d === 4) return pickOne(rng, ['circle', 'rect', 'square'] as const);
  return pickOne(rng, ['circle', 'rect'] as const);
}

function nameFraction(rng: Rng): TopicQuestion {
  const d = pickOne(rng, DENOMS);
  const n = randInt(rng, 1, d - 1);
  const shape = shapeFor(rng, d);
  const summary = `${frac(n, d)} (${fractionWords(n, d)}) is shaded`;
  const hint = `Count all the equal parts: that is the bottom number. Count the shaded parts: that is the top number.`;
  if (rng() < 0.3) {
    // Which picture shows 2/3?
    const pic = (sh: number, parts: number): TopicOption => ({ id: `${sh}/${parts}`, visual: { kind: 'parts', shape, parts, shaded: sh, equal: true }, say: fractionWords(sh, parts) });
    const others = DENOMS.filter((x) => x !== d && x > n);
    const wrong = [pic(d - n, d), ...(others.length ? [pic(n, pickOne(rng, others))] : []), n > 1 ? pic(n - 1, d) : pic(n + 1, d)];
    return pick(rng, {
      key: `which${shape}${n}/${d}`,
      prompt: `Which picture shows ${frac(n, d)}?`,
      say: `Which picture shows ${fractionWords(n, d)}?`,
      hint: `${frac(n, d)} means ${d} equal parts with ${n} shaded.`,
      hintSay: `${fractionWords(n, d)} means ${d} equal parts with ${n} shaded.`,
      summary,
      right: pic(n, d),
      wrong,
    });
  }
  // Kid slips: counting the unshaded parts, flipping it, shaded to unshaded, one part.
  const cands: [number, number][] = [[d - n, d]];
  if (n > 1) cands.push([d, n]);
  if (d - n !== n && (DENOMS as readonly number[]).includes(d - n)) cands.push([n, d - n]);
  if (n > 1) cands.push([1, d]);
  cands.push([n, pickOne(rng, DENOMS.filter((x) => x !== d && x !== d - n))]);
  const wrong = cands.filter(([p, q]) => !(p === n && q === d)).map(([p, q]) => fracOpt(p, q));
  return pick(rng, {
    key: `${shape}${n}/${d}`,
    prompt: 'What fraction of the shape is shaded?',
    hint,
    summary,
    visual: { kind: 'parts', shape, parts: d, shaded: n, equal: true },
    right: fracOpt(n, d),
    wrong: wrong.slice(0, 3),
  });
}

function numberLine(rng: Rng): TopicQuestion {
  const d = pickOne(rng, DENOMS);
  const max = rng() < 0.7 ? 1 : 2;
  let k = randInt(rng, 1, max * d - 1);
  if (k % d === 0) k += 1;
  // Kid slips: counting the tick at 0, one jump short, counting tick marks instead of spaces.
  const otherD = pickOne(
    rng,
    DENOMS.filter((x) => x !== d),
  );
  const wrong = [fracOpt(k + 1, d), fracOpt(k - 1 > 0 ? k - 1 : k + 2, d), fracOpt(k, otherD)];
  const wholes = max === 1 ? [0, 1] : [0, 1, 2];
  return pick(rng, {
    key: `nl${k}/${d}-${max}`,
    prompt: 'What fraction is at the dot?',
    hint: `Each whole is cut into ${d} equal parts (${partsName(d)}). Count the jumps from 0 to the dot.`,
    summary: `The dot is at ${frac(k, d)} (${fractionWords(k, d)})`,
    visual: { kind: 'numberline', min: 0, max, step: 1 / d, labels: wholes, point: k / d, denom: d },
    right: fracOpt(k, d),
    wrong: wrong.filter((w) => !sameValue(Number(w.id.split('/')[0]), Number(w.id.split('/')[1]), k, d)),
  });
}

const SIGNS = ['<', '=', '>'];
const SIGN_SAY: Record<string, string> = { '<': 'is less than', '=': 'is equal to', '>': 'is greater than' };

function compareFrac(rng: Rng): TopicQuestion {
  const sameDen = rng() < 0.5;
  let a: number, b: number, c: number, d: number;
  if (sameDen) {
    b = d = pickOne(rng, DENOMS);
    a = randInt(rng, 1, b);
    c = rng() < 0.08 ? a : randInt(rng, 1, b);
    if (c === a && rng() < 0.6) c = a === b ? a - 1 : a + 1;
  } else {
    [b, d] = pickOne(rng, [
      [2, 3], [2, 4], [2, 6], [2, 8], [3, 4], [3, 6], [3, 8], [4, 6], [4, 8], [6, 8],
    ] as const);
    if (rng() < 0.5) [b, d] = [d, b];
    a = c = randInt(rng, 1, Math.min(b, d));
  }
  const cmp = a * d - c * b;
  const sign = cmp < 0 ? '<' : cmp > 0 ? '>' : '=';
  const sumText = `${frac(a, b)} ${sign} ${frac(c, d)}`;
  const bigText = cmp >= 0 ? sumText : `${frac(c, d)} > ${frac(a, b)}`;
  const hint = sameDen
    ? `Both are ${partsName(b)}, so the parts are the same size. More parts is more.`
    : `Both have ${a} part${a === 1 ? '' : 's'}. When a whole is cut into more parts, each part is smaller.`;
  if (cmp !== 0 && rng() < 0.4) {
    // Which is bigger? (with pictures of the same-size whole)
    const [x, y] = cmp > 0 ? [[a, b], [c, d]] : [[c, d], [a, b]];
    const withPic = (n: number, den: number): TopicOption => ({ ...fracOpt(n, den), visual: bar(n, den) });
    const lo = [a, b, c, d].join('-');
    const hi = [c, d, a, b].join('-');
    return pick(rng, {
      key: `big${lo < hi ? lo : hi}`,
      prompt: `Which is greater, ${frac(a, b)} or ${frac(c, d)}?`,
      say: `Which is greater, ${fractionWords(a, b)} or ${fractionWords(c, d)}?`,
      hint,
      summary: bigText,
      right: withPic(x[0], x[1]),
      wrong: [withPic(y[0], y[1])],
    });
  }
  const q = pick(rng, {
    key: `sign${a}/${b}-${c}/${d}`,
    prompt: `${frac(a, b)} ☐ ${frac(c, d)}   Which sign goes in the box?`,
    say: `${fractionWords(a, b)}, ${fractionWords(c, d)}. Which sign goes in the box: less than, equal to, or greater than?`,
    hint,
    summary: sumText,
    right: opt(sign, SIGN_SAY[sign]),
    wrong: SIGNS.filter((s) => s !== sign).map((s) => opt(s, SIGN_SAY[s])),
  });
  return inOrder(q, (id) => SIGNS.indexOf(id));
}

/** Fractions equal to n/d (other than itself) with denominators 2–8. */
function equalsOf(n: number, d: number): [number, number][] {
  const out: [number, number][] = [];
  for (const e of DENOMS) {
    if (e === d) continue;
    if ((n * e) % d === 0) out.push([(n * e) / d, e]);
  }
  return out;
}

/** Proper fractions that have at least one equal fraction among the denominators. */
const EQUIV_START: [number, number][] = DENOMS.flatMap((d) => Array.from({ length: d - 1 }, (_, i) => [i + 1, d] as [number, number])).filter(([n, d]) => equalsOf(n, d).length > 0);

function equivalent(rng: Rng): TopicQuestion {
  const r = rng();
  if (r < 0.25) {
    // Whole numbers as fractions: 6/3 = 2, 4/4 = 1.
    const d = pickOne(rng, DENOMS);
    const w = d >= 6 ? 1 : randInt(rng, 1, d === 4 ? 2 : 3);
    const n = w * d;
    if (rng() < 0.5) {
      return numberQ({
        key: `whole${n}/${d}`,
        prompt: `${frac(n, d)} is how many wholes?`,
        say: `${fractionWords(n, d)} is how many wholes?`,
        hint: `${frac(d, d)} makes 1 whole. How many groups of ${d} are in ${n}?`,
        hintSay: `${fractionWords(d, d)} make 1 whole. How many groups of ${d} are in ${n}?`,
        summary: `${frac(n, d)} = ${w}`,
        answer: w,
        after: w === 1 ? 'whole' : 'wholes',
      });
    }
    const wrong = [fracOpt(w, d), fracOpt(n + 1, d), ...((DENOMS as readonly number[]).includes(n) ? [fracOpt(d, n)] : [fracOpt(n - 1, d)])];
    return pick(rng, {
      key: `isw${n}/${d}`,
      prompt: `Which fraction is equal to ${w}?`,
      hint: `${frac(d, d)} makes 1 whole. ${w === 1 ? 'All the parts are shaded.' : `${w} wholes need ${w} groups of ${d}.`}`,
      hintSay: `${fractionWords(d, d)} make 1 whole.${w === 1 ? ' All the parts are shaded.' : ` ${w} wholes need ${w} groups of ${d}.`}`,
      summary: `${frac(n, d)} = ${w}`,
      visual: w === 1 ? bar(d, d) : undefined,
      right: fracOpt(n, d),
      wrong: wrong.filter((o) => {
        const [p, q] = o.id.split('/').map(Number);
        return !sameValue(p, q, n, d);
      }),
    });
  }
  const [n, d] = pickOne(rng, EQUIV_START);
  const [m, e] = pickOne(rng, equalsOf(n, d));
  if (r < 0.5) {
    // Missing numerator: 1/2 = ?/8
    return numberQ({
      key: `miss${n}/${d}=?/${e}`,
      prompt: `${frac(n, d)} is the same as how many ${partsName(e)}?`,
      say: `${fractionWords(n, d)} is the same as how many ${partsName(e)}?`,
      hint: `Picture a bar cut into ${partsName(d)} and a same-size bar cut into ${partsName(e)}. How many ${partsName(e)} cover the same amount?`,
      summary: `${frac(n, d)} = ${frac(m, e)}`,
      visual: bar(n, d),
      answer: m,
      after: partsName(e),
    });
  }
  // Which fraction is equal? Wrong: same top, same bottom, or the off-by-one.
  const cands: [number, number][] = [
    [n, e],
    [m + 1, e],
    [m - 1, e],
    [n + 1, d],
    [m, d],
  ];
  const wrong = cands
    .filter(([p, q], i, all) => p > 0 && p <= q * 2 && !sameValue(p, q, n, d) && all.findIndex(([x, y]) => x === p && y === q) === i)
    .slice(0, 3)
    .map(([p, q]) => fracOpt(p, q));
  return pick(rng, {
    key: `eq${n}/${d}=${m}/${e}`,
    prompt: `Which fraction is equal to ${frac(n, d)}?`,
    say: `Which fraction is equal to ${fractionWords(n, d)}?`,
    hint: `Equal fractions cover the same amount of the same whole. Imagine cutting each part of the bar into smaller equal parts.`,
    summary: `${frac(n, d)} = ${frac(m, e)}`,
    visual: bar(n, d),
    right: fracOpt(m, e),
    wrong,
  });
}

export const makers: Record<string, Maker> = {
  'name-fraction': nameFraction,
  'number-line-frac': numberLine,
  'compare-frac': compareFrac,
  equivalent,
};
