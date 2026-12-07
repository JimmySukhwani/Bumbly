// Number sentences (grades 1–3): the missing number in any place, true or false and the
// meaning of =, three addends, related facts and fact families, adding tens, adding up to four
// numbers, a letter for the unknown, and break apart and distribute.
// Georgia: 1.NR.2.3–2.7, 1.NR.5.3, 2.NR.2.2–2.4, 3.PAR.2.2, 3.PAR.3.2–3.4, 3.PAR.3.7.
// These are the kinds of number sentences Eureka Math² classes use; every one is made fresh here.

import { fmt, numberQ, opt, pick, pickOne, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicQuestion } from '../types';

const SAY_OP: Record<string, string> = { '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by' };
/** "8 + ? = 13" -> "8 plus what number equals 13?" */
function sayOf(text: string, unknown = '?'): string {
  return (
    text
      .split(' ')
      .map((t) => (t === unknown ? 'what number' : t === '=' ? 'equals' : (SAY_OP[t] ?? t)))
      .join(' ')
      .replace(/[()]/g, '') + '?'
  );
}

// ---------- the missing number ----------

type Form = 'result' | 'change' | 'start';

/**
 * a + b = c or c − b = a with the unknown in one place.
 * add-change: a + ? = c. add-start: ? + b = c. sub-change: c − ? = a. sub-start: ? − b = a.
 */
function missing(_rng: Rng, a: number, b: number, op: '+' | '−', form: Form, letter = '?'): TopicQuestion {
  const c = op === '+' ? a + b : a - b;
  let text: string;
  let answer: number;
  let hint: string;
  if (op === '+') {
    if (form === 'change') [text, answer] = [`${fmt(a)} + ${letter} = ${fmt(c)}`, b];
    else if (form === 'start') [text, answer] = [`${letter} + ${fmt(b)} = ${fmt(c)}`, a];
    else [text, answer] = [`${fmt(a)} + ${fmt(b)} = ${letter}`, c];
    hint =
      form === 'result'
        ? `Add the parts: ${fmt(a)} and ${fmt(b)}.`
        : `Think of a missing part. Start at ${fmt(form === 'change' ? a : b)} and count on to ${fmt(c)}, or take away: ${fmt(c)} − ${fmt(form === 'change' ? a : b)}.`;
  } else {
    if (form === 'change') [text, answer] = [`${fmt(a)} − ${letter} = ${fmt(c)}`, b];
    else if (form === 'start') [text, answer] = [`${letter} − ${fmt(b)} = ${fmt(c)}`, a];
    else [text, answer] = [`${fmt(a)} − ${fmt(b)} = ${letter}`, c];
    hint =
      form === 'start'
        ? `What number did we start with? Put the parts back together: ${fmt(c)} + ${fmt(b)}.`
        : form === 'change'
          ? `How much was taken away? Count up from ${fmt(c)} to ${fmt(a)}.`
          : `Take away ${fmt(b)} from ${fmt(a)}. Think addition: ${fmt(b)} + ? = ${fmt(a)}.`;
  }
  const full = text.replace(letter, fmt(answer));
  return numberQ({
    key: `${op}${form}:${a},${b}${letter === '?' ? '' : letter}`,
    prompt: letter === '?' ? text : `${text}. What is ${letter}?`,
    say: letter === '?' ? sayOf(text) : `${sayOf(text, letter).replace('what number', letter).replace(/\?$/, '')}. What is ${letter}?`,
    hint,
    summary: full,
    answer,
  });
}

function missingFact(rng: Rng, max: number, minPart: number, letter = '?'): TopicQuestion {
  const op = rng() < 0.5 ? '+' : '−';
  const form = pickOne(rng, ['change', 'change', 'start'] as Form[]);
  const c = randInt(rng, Math.max(2 * minPart, Math.ceil(max / 3)), max);
  const a = randInt(rng, minPart, c - minPart);
  // + : a + b = c. − : c − b = a.
  return op === '+' ? missing(rng, a, c - a, '+', form, letter) : missing(rng, c, c - a, '−', form, letter);
}

// ---------- true or false ----------

type Side = { text: string; value: number };

function addSide(rng: Rng, value: number, lo: number, op?: '+' | '−'): Side {
  const which = op ?? (rng() < 0.5 ? '+' : '−');
  if (which === '+') {
    const a = randInt(rng, Math.min(lo, value), value);
    return { text: `${fmt(a)} + ${fmt(value - a)}`, value };
  }
  const b = randInt(rng, 1, Math.max(1, Math.round(value / 2)));
  return { text: `${fmt(value + b)} − ${fmt(b)}`, value };
}

function trueFalse(rng: Rng, left: Side, right: Side, why: string): TopicQuestion {
  const truth = left.value === right.value;
  const text = `${left.text} = ${right.text}`;
  return pick(rng, {
    key: `tf:${text}`,
    prompt: `True or false? ${text}`,
    say: `True or false? ${sayOf(text).replace(/\?$/, '')}.`,
    hint: `Work out each side. The = sign means both sides are worth the same. ${why}`,
    summary: `${text} is ${truth ? 'true' : 'false'} (${fmt(left.value)} and ${fmt(right.value)})`,
    right: opt(truth ? 'True' : 'False'),
    wrong: [opt(truth ? 'False' : 'True')],
    order: ['True', 'False'],
  });
}

function addTrueFalse(rng: Rng, max: number, lo: number): TopicQuestion {
  const value = randInt(rng, Math.max(4, Math.round(max / 3)), max);
  const left = addSide(rng, value, lo);
  const shape = rng();
  let right: Side;
  if (shape < 0.25) right = { text: fmt(value), value }; // 7 + 2 = 9
  else if (shape < 0.4) {
    // The same parts the other way round: 3 + 6 = 6 + 3.
    const [a, b] = left.text.split(' + ');
    right = b && !left.text.includes('−') ? { text: `${b} + ${a}`, value } : addSide(rng, value, lo);
  } else right = addSide(rng, value, lo);
  // About half are false: change one side by a little.
  if (rng() < 0.5) {
    const off = pickOne(rng, [-2, -1, 1, 2]);
    const v = right.value + off;
    if (v >= 1) right = /^\d[\d,]*$/.test(right.text) ? { text: fmt(v), value: v } : addSide(rng, v, Math.min(lo, v));
  }
  // Sometimes the single number goes first: 9 = 4 + 5 (still true!).
  const [l, r] = rng() < 0.2 && /^\d[\d,]*$/.test(right.text) ? [right, left] : [left, right];
  return trueFalse(rng, l, r, 'A number can be on either side of =.');
}

// ---------- multiply and divide ----------

const times = (a: number | string, b: number | string) => `${a} × ${b}`;

function multTrueFalse(rng: Rng): TopicQuestion {
  const a = randInt(rng, 2, 9);
  const b = randInt(rng, 2, 9);
  const v = a * b;
  const shapes: (() => [Side, Side, string])[] = [
    () => [{ text: times(a, b), value: v }, { text: times(b, a), value: v }, 'You can multiply in either order.'],
    () => [{ text: times(a, 2), value: a * 2 }, { text: `${a} + ${a}`, value: a + a }, 'Times 2 is a double.'],
    () => {
      const parts = Array(b).fill(a);
      return b <= 5 ? [{ text: times(a, b), value: v }, { text: parts.join(' + '), value: v }, 'Equal groups: add the same number again and again.'] : [{ text: times(a, b), value: v }, { text: times(b, a), value: v }, 'You can multiply in either order.'];
    },
    () => [{ text: `${a} + ${b}`, value: a + b }, { text: times(a, b), value: v }, 'Plus and times are different.'],
    () => [{ text: `${fmt(v)} ÷ ${b}`, value: a }, { text: fmt(a), value: a }, 'Think multiplication: what times the divisor makes the total?'],
    () => {
      const c = randInt(rng, 2, 3);
      return [{ text: `(${times(a, b)}) × ${c}`, value: v * c }, { text: `${a} × (${times(b, c)})`, value: v * c }, 'You can group the factors in different ways.'];
    },
  ];
  let [l, r, why] = pickOne(rng, shapes)();
  if (rng() < 0.45 && l.value === r.value) {
    // Make it false by changing one number on the right.
    const m = /(\d+)(?!.*\d)/.exec(r.text)!;
    const n = Number(m[1]) + pickOne(rng, [-1, 1]);
    if (n >= 1) {
      const text = r.text.slice(0, m.index) + String(n) + r.text.slice(m.index + m[1].length);
      const value = evaluate(text);
      if (value !== null && value !== l.value) r = { text, value };
    }
  }
  return trueFalse(rng, l, r, why);
}

/** Works out "5 × 4", "(2 × 3) × 4", "4 + 4 + 4", "24 ÷ 6". Null for anything else. */
export function evaluate(text: string): number | null {
  const toks = text.replace(/,/g, '').match(/\d+|[+−×÷()]/g);
  if (!toks || toks.join('') !== text.replace(/[,\s]/g, '')) return null;
  let i = 0;
  const atom = (): number => {
    const t = toks[i++];
    if (t === '(') {
      const v = sum();
      if (toks[i++] !== ')') throw new Error('bracket');
      return v;
    }
    if (!/^\d+$/.test(t ?? '')) throw new Error('number');
    return Number(t);
  };
  const product = (): number => {
    let v = atom();
    while (toks[i] === '×' || toks[i] === '÷') v = toks[i++] === '×' ? v * atom() : v / atom();
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (toks[i] === '+' || toks[i] === '−') v = toks[i++] === '+' ? v + product() : v - product();
    return v;
  };
  try {
    const v = sum();
    return i === toks.length && Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

function factFamily(rng: Rng): TopicQuestion {
  const a = randInt(rng, 2, 9);
  const b = randInt(rng, 2, 9);
  const p = a * b;
  const k = randInt(rng, 0, 2);
  const given = `${times(a, b)} = ${p}`;
  const asks = [
    { text: `${p} ÷ ${b} = ?`, answer: a },
    { text: `${p} ÷ ${a} = ?`, answer: b },
    { text: `${times(b, '?')} = ${p}`, answer: a },
  ][k];
  return numberQ({
    key: `ff:${a}x${b}:${k}`,
    prompt: `${given}. So ${asks.text}`,
    say: `${sayOf(given).replace(/\?$/, '')}. So ${sayOf(asks.text)}`,
    hint: `Multiplication and division are a family: ${a}, ${b} and ${p} make ${times(a, b)}, ${times(b, a)}, ${p} ÷ ${a} and ${p} ÷ ${b}.`,
    summary: `${given}, so ${asks.text.replace('?', String(asks.answer))}`,
    answer: asks.answer,
  });
}

function relatedAdd(rng: Rng, max: number): TopicQuestion {
  const c = randInt(rng, 6, max);
  const a = randInt(rng, 1, c - 1);
  const b = c - a;
  const k = randInt(rng, 0, 2);
  const given = `${fmt(a)} + ${fmt(b)} = ${fmt(c)}`;
  const asks = [
    { text: `${fmt(c)} − ${fmt(b)} = ?`, answer: a },
    { text: `${fmt(c)} − ${fmt(a)} = ?`, answer: b },
    { text: `${fmt(b)} + ${fmt(a)} = ?`, answer: c },
  ][k];
  return numberQ({
    key: `rf:${a}+${b}:${k}`,
    prompt: `${given}. So ${asks.text}`,
    say: `${sayOf(given).replace(/\?$/, '')}. So ${sayOf(asks.text)}`,
    hint: `These are related facts: the same three numbers, ${fmt(a)}, ${fmt(b)} and ${fmt(c)}. The total is ${fmt(c)}.`,
    summary: `${given}, so ${asks.text.replace('?', fmt(asks.answer))}`,
    answer: asks.answer,
  });
}

/** Break apart and distribute: 7 × 6 = 5 × 6 + 2 × 6. */
function distribute(rng: Rng): TopicQuestion {
  const a = randInt(rng, 6, 9);
  const b = randInt(rng, 3, 9);
  const k = randInt(rng, 0, 3);
  const split = rng() < 0.7 ? 5 : a - 2; // break 7 into 5 + 2, or into 5 and the rest
  const s1 = split;
  const s2 = a - split;
  const forms = [
    { text: `${times(a, b)} = ${times(s1, b)} + ${times('?', b)}`, answer: s2 },
    { text: `${times(a, b)} = ${times('?', b)} + ${times(s2, b)}`, answer: s1 },
    { text: `${times(a, b)} = ${s1 * b} + ?`, answer: s2 * b },
    { text: `${times(s1, b)} = ${s1 * b} and ${times(s2, b)} = ${s2 * b}. So ${times(a, b)} = ?`, answer: a * b },
  ][k];
  return numberQ({
    key: `dist:${a}x${b}:${s1}:${k}`,
    prompt: forms.text,
    say: sayOf(forms.text),
    hint: `Break apart and distribute: ${a} is ${s1} + ${s2}, so ${times(a, b)} is ${times(s1, b)} plus ${times(s2, b)}.`,
    summary: `${times(a, b)} = ${times(s1, b)} + ${times(s2, b)} = ${s1 * b} + ${s2 * b} = ${a * b}`,
    answer: forms.answer,
  });
}

/** A letter for the unknown: 345 + n = 812, n × 6 = 42, 24 ÷ n = 6. */
function letterUnknown(rng: Rng): TopicQuestion {
  const letter = pickOne(rng, ['n', 'm', 'k', 'b']);
  const kind = randInt(rng, 0, 3);
  if (kind <= 1) {
    const big = rng() < 0.5;
    const c = big ? randInt(rng, 300, 999) : randInt(rng, 40, 200);
    const a = randInt(rng, Math.round(c / 4), c - 10);
    return kind === 0 ? missing(rng, a, c - a, '+', rng() < 0.5 ? 'change' : 'start', letter) : missing(rng, c, c - a, '−', rng() < 0.5 ? 'change' : 'start', letter);
  }
  const a = randInt(rng, 2, 9);
  const b = randInt(rng, 2, 9);
  const p = a * b;
  const forms = [
    { text: `${times(letter, b)} = ${p}`, answer: a, hint: `What times ${b} makes ${p}? Skip count by ${b}s to ${p}.` },
    { text: `${p} ÷ ${letter} = ${b}`, answer: a, hint: `${p} split into groups of what size gives ${b}? Think: ${times(b, '?')} = ${p}.` },
    { text: `${letter} ÷ ${a} = ${b}`, answer: p, hint: `Think multiplication: ${times(a, b)} = ${letter}.` },
  ];
  const f = forms[randInt(rng, 0, 2)];
  return numberQ({
    key: `let:${letter}:${f.text}`,
    prompt: `${f.text}. What is ${letter}?`,
    say: `${sayOf(f.text, letter).replace('what number', letter).replace(/\?$/, '')}. What is ${letter}?`,
    hint: f.hint,
    summary: `${f.text.replace(letter, String(f.answer))}, so ${letter} = ${f.answer}`,
    answer: f.answer,
  });
}

/** Three addends, often with two that make ten (Grade 1), or up to four 2-digit numbers (Grade 2). */
function threeAddends(rng: Rng): TopicQuestion {
  const tenPair = rng() < 0.75;
  let parts: number[];
  if (tenPair) {
    const x = randInt(rng, 1, 9);
    const y = randInt(rng, 1, 9);
    parts = [x, 10 - x, y];
    // Put the ten pair apart sometimes: 6 + 3 + 4.
    parts = rng() < 0.5 ? [parts[0], parts[2], parts[1]] : parts;
  } else parts = [randInt(rng, 1, 7), randInt(rng, 1, 6), randInt(rng, 1, 6)];
  const sum = parts.reduce((a, b) => a + b, 0);
  const text = `${parts.join(' + ')} = ?`;
  const pair = tenPair ? parts.findIndex((p, i) => parts.some((q, j) => j !== i && p + q === 10)) : -1;
  return numberQ({
    key: `3a:${parts.join('+')}`,
    prompt: text,
    say: sayOf(text),
    hint: pair >= 0 ? 'Look for two numbers that make ten. Add those first, then add the last number.' : 'Add two numbers first, then add the third. Start with the biggest.',
    summary: `${parts.join(' + ')} = ${sum}`,
    answer: sum,
  });
}

function addFour(rng: Rng): TopicQuestion {
  const n = rng() < 0.5 ? 3 : 4;
  const parts = Array.from({ length: n }, () => randInt(rng, 10, 45));
  const sum = parts.reduce((a, b) => a + b, 0);
  const text = `${parts.join(' + ')} = ?`;
  return numberQ({
    key: `add${n}:${parts.join('+')}`,
    prompt: text,
    say: sayOf(text),
    hint: 'Add all the tens, then all the ones, then put them together. Look for ones that make ten.',
    summary: `${parts.join(' + ')} = ${sum}`,
    answer: sum,
  });
}

/** Add and subtract tens: 40 + 30, 70 − 20, 30 + ? = 90. */
function tensAdd(rng: Rng): TopicQuestion {
  const a = randInt(rng, 1, 8) * 10;
  const b = randInt(rng, 1, (100 - a) / 10) * 10;
  const k = randInt(rng, 0, 3);
  if (k === 3) return missing(rng, a, b, '+', 'change');
  if (k === 2) return missing(rng, a + b, b, '−', 'result');
  const q = missing(rng, a, b, '+', 'result');
  return { ...q, hint: { text: `${a / 10} tens and ${b / 10} tens make how many tens?` } };
}

/** 2-digit sentences with the unknown anywhere, including ± 1-digit and ± 100. */
function missing100(rng: Rng): TopicQuestion {
  const k = randInt(rng, 0, 4);
  if (k === 4) {
    // 100 more or less, unknown first: ? + 100 = 523.
    const a = randInt(rng, 100, 899);
    return rng() < 0.5 ? missing(rng, a, 100, '+', 'start') : missing(rng, a + 100, 100, '−', 'start');
  }
  if (k === 3) {
    // 2-digit ± 1-digit.
    const a = randInt(rng, 11, 90);
    const b = randInt(rng, 2, 9);
    return rng() < 0.5 ? missing(rng, a, b, '+', pickOne(rng, ['result', 'change'] as Form[])) : missing(rng, a + b, b, '−', pickOne(rng, ['result', 'start'] as Form[]));
  }
  return missingFact(rng, 100, 10);
}

export const makers: Record<string, Maker> = {
  'missing-20': (rng) => missingFact(rng, 20, 1),
  'true-false-1': (rng) => addTrueFalse(rng, 20, 1),
  'three-addends': threeAddends,
  'related-facts': (rng) => relatedAdd(rng, 20),
  'tens-add': tensAdd,
  'missing-100': missing100,
  'true-false-2': (rng) => addTrueFalse(rng, 100, 10),
  'add-four': addFour,
  'letter-unknown': letterUnknown,
  'fact-families': factFamily,
  distribute,
  'true-false-3': multTrueFalse,
};
