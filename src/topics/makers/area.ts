// Area and perimeter (3rd grade): count unit squares, length × width, add the sides,
// find a missing side. Georgia: 3.GSR.7, 3.GSR.8.

import { numberQ, pick, pickOne, randInt, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { TopicQuestion, Visual } from '../types';

const UNITS = [
  { u: 'cm', word: 'centimeters' },
  { u: 'in', word: 'inches' },
  { u: 'ft', word: 'feet' },
  { u: 'm', word: 'meters' },
] as const;
type Unit = (typeof UNITS)[number];

const sq = (u: Unit) => `square ${u.word}`;
/** "6 cm" -> "6 centimeters" for the voice. */
const sayUnits = (text: string, u: Unit) => text.replace(new RegExp(`\\b${u.u}\\b`, 'g'), u.word);

/** Shaded cells of a w × h rectangle, starting at (x, y). */
function rectCells(x: number, y: number, w: number, h: number): [number, number][] {
  const out: [number, number][] = [];
  for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) out.push([c, r]);
  return out;
}

function countSquares(rng: Rng): TopicQuestion {
  const after = 'square units';
  const prompt = 'Each square is 1 square unit. What is the area of the shaded shape?';
  if (rng() < 0.35) {
    // An L-shape: a rectangle with one corner cut out.
    const w = randInt(rng, 3, 7);
    const h = randInt(rng, 3, 6);
    const cw = randInt(rng, 1, w - 2);
    const ch = randInt(rng, 1, h - 1);
    const corner = randInt(rng, 0, 3); // which corner is cut: 0 top-right, 1 top-left, 2 bottom-right, 3 bottom-left
    const cx = corner % 2 === 0 ? w - cw : 0;
    const cy = corner < 2 ? 0 : h - ch;
    const cells = rectCells(0, 0, w, h).filter(([c, r]) => !(c >= cx && c < cx + cw && r >= cy && r < cy + ch));
    const W = w + 1;
    const H = h + (h < 6 ? 1 : 0);
    return numberQ({
      key: `L${w}x${h}-${cw}x${ch}-${corner}`,
      prompt,
      hint: 'Split the shape into two rectangles. Find the area of each one, then add them.',
      summary: `${cells.length} square units`,
      visual: { kind: 'grid', w: W, h: H, cells },
      answer: cells.length,
      after,
    });
  }
  const w = randInt(rng, 2, 8);
  const h = randInt(rng, 2, 6);
  const hint = `Count the squares in one row. Then skip count by ${w}s, once for each row.`;
  if (rng() < 0.4) {
    return numberQ({
      key: `full${w}x${h}`,
      prompt: 'Each square is 1 square unit. What is the area of the rectangle?',
      hint,
      summary: `${h} rows of ${w}: ${h} × ${w} = ${w * h} square units`,
      visual: { kind: 'grid', w, h },
      answer: w * h,
      after,
    });
  }
  // A shaded rectangle inside a bigger grid.
  const W = Math.min(9, w + randInt(rng, 1, 2));
  const H = Math.min(7, h + randInt(rng, 0, 1));
  const x = randInt(rng, 0, W - w);
  const y = randInt(rng, 0, H - h);
  return numberQ({
    key: `in${w}x${h}`,
    prompt,
    hint,
    summary: `${h} rows of ${w}: ${h} × ${w} = ${w * h} square units`,
    visual: { kind: 'grid', w: W, h: H, cells: rectCells(x, y, w, h) },
    answer: w * h,
    after,
  });
}

function areaMultiply(rng: Rng): TopicQuestion {
  const w = randInt(rng, 2, 10);
  const h = randInt(rng, 2, 10);
  const u = pickOne(rng, UNITS);
  const visual: Visual = { kind: 'rect', w, h, unit: u.u };
  const summary = `${w} × ${h} = ${w * h} ${sq(u)}`;
  const hint = 'Area = length × width. Multiply the two side lengths.';
  const hintSay = 'Area equals length times width. Multiply the two side lengths.';
  if (rng() < 0.35) {
    // Kid slips: adding all the sides (perimeter), adding two sides, one row off.
    return pick(rng, {
      key: `${w}x${h}${u.u}`,
      prompt: 'What is the area of the rectangle?',
      hint,
      hintSay,
      summary,
      visual,
      right: { id: String(w * h), text: `${w * h} ${sq(u)}` },
      wrong: [2 * (w + h), w + h, w * h + w].map((n) => ({ id: String(n), text: `${n} ${sq(u)}` })),
    });
  }
  return numberQ({
    key: `${w}x${h}${u.u}`,
    prompt: 'What is the area of the rectangle?',
    hint,
    hintSay,
    summary,
    visual,
    answer: w * h,
    after: sq(u),
  });
}

/** Side lengths that make a real polygon: the longest side is shorter than the others together. */
function polygonSides(rng: Rng, n: number): number[] {
  for (;;) {
    const sides = Array.from({ length: n }, () => randInt(rng, 2, n === 3 ? 9 : 12));
    const total = sides.reduce((a, b) => a + b, 0);
    if (Math.max(...sides) * 2 < total) return sides;
  }
}

function perimeter(rng: Rng): TopicQuestion {
  const u = pickOne(rng, UNITS);
  if (rng() < 0.5) {
    const w = randInt(rng, 2, 10);
    const h = rng() < 0.15 ? w : randInt(rng, 2, 10);
    const p = 2 * (w + h);
    const prompt = `Opposite sides of a ${w === h ? 'square' : 'rectangle'} are equal. What is the perimeter?`;
    const hint = `Add all 4 sides: ${w} + ${h} + ${w} + ${h}.`;
    const summary = `${w} + ${h} + ${w} + ${h} = ${p} ${u.u}`;
    const visual: Visual = { kind: 'rect', w, h, unit: u.u };
    if (rng() < 0.35) {
      // Kid slips: area instead of perimeter, only the two labelled sides.
      return pick(rng, {
        key: `r${w}x${h}${u.u}`,
        prompt,
        hint,
        summary,
        visual,
        right: { id: String(p), text: `${p} ${u.u}`, say: `${p} ${u.word}` },
        wrong: [w * h, w + h, 2 * w + h].map((n) => ({ id: String(n), text: `${n} ${u.u}`, say: `${n} ${u.word}` })),
      });
    }
    return numberQ({ key: `r${w}x${h}${u.u}`, prompt, hint, summary, visual, answer: p, after: u.u });
  }
  const n = randInt(rng, 3, 6);
  const sides = polygonSides(rng, n);
  const p = sides.reduce((a, b) => a + b, 0);
  return numberQ({
    key: `p${sides.join(',')}${u.u}`,
    prompt: `What is the perimeter of the shape?`,
    hint: `Perimeter is the distance all the way around. Add all ${n} sides. Tick each side as you add it.`,
    summary: `${sides.join(' + ')} = ${p} ${u.u}`,
    visual: { kind: 'polygon', sides, unit: u.u },
    answer: p,
    after: u.u,
  });
}

function missingSide(rng: Rng): TopicQuestion {
  const u = pickOne(rng, UNITS);
  const w = randInt(rng, 2, 10);
  const h = randInt(rng, 2, 10);
  const hide = rng() < 0.5 ? 'w' : 'h';
  const [missing, known] = hide === 'w' ? [w, h] : [h, w];
  const visual: Visual = { kind: 'rect', w, h, unit: u.u, hide };
  if (rng() < 0.6) {
    const area = w * h;
    const prompt = `The area of the rectangle is ${area} ${sq(u)}. What is the missing side length?`;
    return numberQ({
      key: `a${w}x${h}-${hide}${u.u}`,
      prompt,
      hint: `Area = length × width. Think: ${known} × ? = ${area}.`,
      hintSay: `Area equals length times width. Think: ${known} times what equals ${area}?`,
      summary: `${known} × ${missing} = ${area}, so the side is ${missing} ${u.u}`,
      visual,
      answer: missing,
      after: u.u,
    });
  }
  const p = 2 * (w + h);
  const prompt = `The perimeter of the rectangle is ${p} ${u.u}. What is the missing side length?`;
  return numberQ({
    key: `p${w}x${h}-${hide}${u.u}`,
    prompt,
    say: sayUnits(prompt, u),
    hint: `Opposite sides are equal. The two ${known} ${u.u} sides make ${known * 2}. The other two sides share what is left of ${p}.`,
    hintSay: `Opposite sides are equal. The two ${known} ${u.word} sides make ${known * 2}. The other two sides share what is left of ${p}.`,
    summary: `${known} + ${missing} + ${known} + ${missing} = ${p}, so the side is ${missing} ${u.u}`,
    visual,
    answer: missing,
    after: u.u,
  });
}

export const makers: Record<string, Maker> = {
  'count-squares': countSquares,
  'area-multiply': areaMultiply,
  perimeter,
  'missing-side': missingSide,
};
