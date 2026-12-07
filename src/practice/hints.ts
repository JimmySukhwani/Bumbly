import { columnInfo, digitsOf } from '../math/columns';
import { formatNumber, type MathQuestion } from '../math/generator';
import type { ViewStrategy } from './session';
import { tapeHint } from './tape';

const f = formatNumber;
const PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];

/** Make a ten (Georgia K-1): 8 + 5 -> break 5 into 2 and 3; 8 + 2 = 10; 10 + 3 = 13. */
function makeTenHint(q: MathQuestion): string {
  if (q.op === '+') {
    const big = Math.max(q.a, q.b);
    const small = Math.min(q.a, q.b);
    const need = 10 - big;
    if (need <= 0 || need > small) return `Start at ${big} and count on ${small} more.`;
    if (need === small) return `${big} and ${small} make 10!`;
    return `Make a ten! Break ${small} into ${need} and ${small - need}. ${big} + ${need} = 10. Then 10 + ${small - need} = ${q.answer}.`;
  }
  const ones = q.a % 10;
  if (q.a >= 10 && q.b > ones) {
    if (ones === 0) return `Break the ten: 10 − ${q.b} = ${q.answer}.`;
    // Two ways classes use: take from ten (Eureka) and get to ten first (Georgia).
    if (q.a < 20) return `Take from ten: ${q.a} is 10 and ${ones}. 10 − ${q.b} = ${10 - q.b}, then ${10 - q.b} + ${ones} = ${q.answer}. Or get to 10 first: ${q.a} − ${ones} = 10, then 10 − ${q.b - ones} = ${q.answer}.`;
    return `Get to 10 first: ${q.a} − ${ones} = 10. Then take away ${q.b - ones} more: 10 − ${q.b - ones} = ${q.answer}.`;
  }
  return `Start at ${q.a} and count back ${q.b}.`;
}

/** Column by column, ones first (stacking and blocks). */
function columnHint(q: MathQuestion): string {
  const a = digitsOf(q.a);
  const b = digitsOf(q.b);
  const ao = a[0];
  const bo = b[0] ?? 0;
  if (q.op === '+') {
    const s = ao + bo;
    if (s >= 10) return `Ones first: ${ao} + ${bo} = ${s}. That makes a new ten (compose a ten)! Write ${s - 10} in the ones and add the new ten to the tens.`;
    return `Ones first: ${ao} + ${bo} = ${s}. Then add the tens, then the next place.`;
  }
  if (q.acrossZero) {
    // The first place that needs a break where the next place up is a zero.
    const i = columnInfo(q.a, q.b, '-').regroupPlaces.find((p) => a[p + 1] === 0) ?? 0;
    const unit = ['one', 'ten', 'hundred', 'thousand', 'ten thousand', 'hundred thousand', 'million'];
    return `The ${PLACE[i]} need more, but there are 0 ${PLACE[i + 1]}. Break 1 ${unit[i + 2]} into 10 ${PLACE[i + 1]} first. Then break 1 ${unit[i + 1]} into 10 ${PLACE[i]}.`;
  }
  if (ao < bo) return `Ones first: ${ao} is less than ${bo}, so break a ten (decompose a ten into 10 ones). ${ao + 10} − ${bo} = ${ao + 10 - bo}.`;
  return `Ones first: ${ao} − ${bo} = ${ao - bo}. Then subtract the tens, then the next place.`;
}

/** Number line: hop by tens, then by ones (an open number line). */
function lineHint(q: MathQuestion): string {
  const dir = q.op === '+' ? 'forward' : 'back';
  if (q.b < 10 && q.a >= 10) {
    // Make the next ten: 48 + 7 -> 48 + 2 = 50, then 5 more.
    const toTen = q.op === '+' ? 10 - (q.a % 10) : q.a % 10;
    if (toTen > 0 && toTen < q.b) {
      const mid = q.op === '+' ? q.a + toTen : q.a - toTen;
      return `Make the next ten: start at ${f(q.a)}, hop ${dir} ${toTen} to ${f(mid)}, then ${q.b - toTen} more.`;
    }
  }
  if (q.b < 10) return `Start at ${f(q.a)}. Hop ${q.b} ${q.b === 1 ? 'time' : 'times'} ${dir}.`;
  const d = digitsOf(q.b);
  const parts = d
    .map((n, i) => (n ? `${n} ${n === 1 ? PLACE[i].replace(/s$/, '') : PLACE[i]}` : ''))
    .filter(Boolean)
    .reverse();
  return `Start at ${f(q.a)}. Hop ${dir} ${parts.join(', then ')}.`;
}

/** The hint shown after two misses. Uses Georgia's words: make a ten, break a ten. */
export function hintFor(q: MathQuestion, strategy: ViewStrategy): string {
  const small = q.a <= 20 && q.b <= 10;
  switch (strategy) {
    case 'frame':
      return makeTenHint(q);
    case 'bond':
      if (small && q.regroup) return makeTenHint(q);
      return q.op === '+'
        ? `The parts are ${f(q.a)} and ${f(q.b)}. Put the parts together to find the whole.`
        : `The whole is ${f(q.a)}. One part is ${f(q.b)}. What part is missing? Think: ${f(q.b)} + ? = ${f(q.a)}.`;
    case 'line':
      return lineHint(q);
    case 'blocks':
      return q.op === '+'
        ? `Put the ones together, then the tens. 10 ones make 1 ten, so trade them.`
        : `Take away the ones first. If there are not enough ones, trade 1 ten for 10 ones.`;
    case 'word': {
      const base = `Read it, draw a tape diagram, then write the number sentence: ${f(q.a)} ${q.op === '+' ? '+' : '−'} ${f(q.b)}.`;
      // Compensation: 29 is close to 30, so use 30 and fix it after.
      const near = q.b >= 10 && q.b % 10 >= 8 ? Math.ceil(q.b / 10) * 10 : 0;
      if (!near) return base;
      const extra = near - q.b;
      return q.op === '+'
        ? `${base} Try compensation: ${f(q.a)} + ${f(near)} = ${f(q.a + near)}, then take away ${extra}.`
        : `${base} Try compensation: ${f(q.a)} − ${f(near)} = ${f(q.a - near)}, then add ${extra} back.`;
    }
    case 'tape':
      return tapeHint(q);
    case 'stack':
      return small ? makeTenHint(q) : columnHint(q);
  }
}

/** The words "Read to me" says for a number problem. */
export function spokenProblem(q: MathQuestion): string {
  return `What is ${f(q.a)} ${q.op === '+' ? 'plus' : 'minus'} ${f(q.b)}?`;
}
