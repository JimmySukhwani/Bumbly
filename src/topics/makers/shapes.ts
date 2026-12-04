// Shapes (Pre-K to 3rd): name flat and solid shapes, sides and corners, equal parts
// (halves, thirds, fourths), polygons, quadrilaterals and lines of symmetry.
// Georgia: K.GSR.8.1, 1.GSR.4.1, 1.GSR.4.3, 2.GSR.7.1–7.3, 3.GSR.6.2–6.3; GELDS CD-MA5.

import { fractionWords, near, nums, numberQ, opt, partsName, pick, pickOne, pickSome, randInt, shuffle, type Rng } from '../helpers';
import type { Maker } from '../registry';
import type { ShapeId, TopicOption, TopicPick, TopicQuestion, Visual } from '../types';
import { inOrder } from './round';

export type FlatId = Exclude<ShapeId, 'cube' | 'sphere' | 'cone' | 'cylinder' | 'prism'>;
export type SolidId = Extract<ShapeId, 'cube' | 'sphere' | 'cone' | 'cylinder' | 'prism'>;
export type Line = 'v' | 'h' | 'diag';

export const SHAPE_NAME: Record<ShapeId, string> = {
  circle: 'circle',
  oval: 'oval',
  square: 'square',
  rectangle: 'rectangle',
  triangle: 'triangle',
  rhombus: 'rhombus',
  trapezoid: 'trapezoid',
  parallelogram: 'parallelogram',
  pentagon: 'pentagon',
  hexagon: 'hexagon',
  octagon: 'octagon',
  cube: 'cube',
  sphere: 'sphere',
  cone: 'cone',
  cylinder: 'cylinder',
  prism: 'rectangular prism',
};

/** Straight sides (and corners) of each flat shape as b.tsx draws it. */
export const SIDES: Record<FlatId, number> = {
  circle: 0,
  oval: 0,
  triangle: 3,
  square: 4,
  rectangle: 4,
  rhombus: 4,
  trapezoid: 4,
  parallelogram: 4,
  pentagon: 5,
  hexagon: 6,
  octagon: 8,
};

/**
 * Is a dashed line through the middle a line of symmetry, as b.tsx draws the shape?
 * (Equilateral triangle point up, wide oval and rectangle, tall rhombus, isosceles trapezoid,
 * slanted parallelogram, pentagon point up, hexagon and octagon flat on top.
 * "diag" runs corner to corner of the picture's box.)
 */
export const SYMMETRIC: Record<FlatId, Record<Line, boolean>> = {
  circle: { v: true, h: true, diag: true },
  oval: { v: true, h: true, diag: false },
  square: { v: true, h: true, diag: true },
  rectangle: { v: true, h: true, diag: false },
  triangle: { v: true, h: false, diag: false },
  rhombus: { v: true, h: true, diag: false },
  trapezoid: { v: true, h: false, diag: false },
  parallelogram: { v: false, h: false, diag: false },
  pentagon: { v: true, h: false, diag: false },
  hexagon: { v: true, h: true, diag: false },
  octagon: { v: true, h: true, diag: true },
};

/** How many lines of symmetry (circle: more than you can count). */
export const LINES_OF_SYMMETRY: Record<FlatId, number | 'many'> = {
  circle: 'many',
  oval: 2,
  square: 4,
  rectangle: 2,
  triangle: 3,
  rhombus: 2,
  trapezoid: 1,
  parallelogram: 0,
  pentagon: 5,
  hexagon: 6,
  octagon: 8,
};

const FACT: Record<ShapeId, string> = {
  circle: 'A circle is round and has no corners',
  oval: 'An oval is round but stretched, like an egg',
  square: 'A square has 4 sides that are all the same length and 4 square corners',
  rectangle: 'A rectangle has 4 sides and 4 square corners: 2 long sides and 2 short sides',
  triangle: 'A triangle has 3 sides and 3 corners',
  rhombus: 'A rhombus has 4 sides that are all the same length, tipped like a diamond',
  trapezoid: 'A trapezoid has 4 sides; only the top and bottom are parallel',
  parallelogram: 'A parallelogram has 4 sides; opposite sides are parallel',
  pentagon: 'A pentagon has 5 sides and 5 corners',
  hexagon: 'A hexagon has 6 sides and 6 corners',
  octagon: 'An octagon has 8 sides, like a stop sign',
  cube: 'A cube has 6 square faces, like a block',
  sphere: 'A sphere is round all over, like a ball',
  cone: 'A cone has a round flat bottom and a point, like an ice cream cone',
  cylinder: 'A cylinder has 2 round flat ends, like a can',
  prism: 'A rectangular prism is a box shape with 6 faces',
};

const SOLIDS: SolidId[] = ['cube', 'sphere', 'cone', 'cylinder', 'prism'];

/** "a triangle", "an oval" */
export const an = (word: string) => `${/^[aeiou]/.test(word) ? 'an' : 'a'} ${word}`;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const shapeV = (shape: ShapeId): Visual => ({ kind: 'shape', shape });
/** A picture choice (no name, so the picture is the answer). */
const shapeOpt = (shape: ShapeId): TopicOption => ({ id: shape, visual: shapeV(shape) });
const yesNo = (yes: boolean) => ({ right: opt(yes ? 'Yes' : 'No'), wrong: [opt(yes ? 'No' : 'Yes')] });
const YES_NO = ['Yes', 'No'];
const POLY_ORDER = ['triangle', 'quadrilateral', 'pentagon', 'hexagon'];
const sorted = (xs: string[]) => [...xs].sort().join(',');

/** pick() with the choices in a set order (Yes before No, small to big), wherever the right one is. */
function pickOrdered(rng: Rng, o: Parameters<typeof pick>[1], order: readonly string[] | ((id: string) => number)): TopicPick {
  return inOrder(pick(rng, o), typeof order === 'function' ? order : (id) => order.indexOf(id));
}

// ---------- Name the shape (Pre-K, K) ----------

function whichShape(rng: Rng, pool: ShapeId[], choices: number, prefix = ''): TopicQuestion {
  const target = pickOne(rng, pool);
  const others = pickSome(
    rng,
    pool.filter((s) => s !== target),
    choices - 1,
  );
  return pick(rng, {
    key: `${prefix}which-${target}-${sorted(others)}`,
    prompt: `Which one is ${an(SHAPE_NAME[target])}?`,
    hint: `${FACT[target]}.`,
    summary: FACT[target],
    right: shapeOpt(target),
    wrong: others.map(shapeOpt),
  });
}

function nameShape(rng: Rng, pool: ShapeId[], choices: number, prefix = ''): TopicQuestion {
  const target = pickOne(rng, pool);
  const others = pickSome(
    rng,
    pool.filter((s) => s !== target),
    choices - 1,
  );
  const solid = (SOLIDS as ShapeId[]).includes(target);
  return pick(rng, {
    key: `${prefix}name-${target}-${sorted(others)}`,
    prompt: 'What shape is this?',
    hint: solid
      ? 'Think of things it looks like: a ball, a block, a can, an ice cream cone?'
      : SIDES[target as FlatId] === 0
        ? 'It has no corners. Is it perfectly round, or stretched like an egg?'
        : 'Touch each corner and count. Then look at the sides.',
    summary: FACT[target],
    visual: shapeV(target),
    right: opt(cap(SHAPE_NAME[target])),
    wrong: others.map((o) => opt(cap(SHAPE_NAME[o]))),
  });
}

function flatOrSolid(rng: Rng, flat: ShapeId[]): TopicQuestion {
  const shape = pickOne(rng, [...flat, 'cube', 'sphere', 'cone', 'cylinder'] as ShapeId[]);
  const isSolid = (SOLIDS as ShapeId[]).includes(shape);
  return pickOrdered(rng, {
    key: `fs-${shape}`,
    prompt: 'Is this shape flat or solid?',
    hint: 'A flat shape is like a drawing on paper. A solid shape is like a block or a ball you can hold.',
    summary: `${cap(an(SHAPE_NAME[shape]))} is ${isSolid ? 'solid' : 'flat'}`,
    visual: shapeV(shape),
    right: opt(isSolid ? 'Solid' : 'Flat'),
    wrong: [opt(isSolid ? 'Flat' : 'Solid')],
  }, ['Flat', 'Solid']);
}

/** Real things that look like solid shapes. */
const LOOKS_LIKE: { emoji: string; thing: string; shape: SolidId }[] = [
  { emoji: '⚽', thing: 'ball', shape: 'sphere' },
  { emoji: '🌍', thing: 'globe', shape: 'sphere' },
  { emoji: '🍊', thing: 'orange', shape: 'sphere' },
  { emoji: '🥫', thing: 'can', shape: 'cylinder' },
  { emoji: '🥁', thing: 'drum', shape: 'cylinder' },
  { emoji: '🕯️', thing: 'candle', shape: 'cylinder' },
  { emoji: '🍦', thing: 'ice cream cone', shape: 'cone' },
  { emoji: '🥳', thing: 'party hat', shape: 'cone' },
  { emoji: '🎲', thing: 'number cube', shape: 'cube' },
  { emoji: '🧊', thing: 'ice cube', shape: 'cube' },
  { emoji: '🎁', thing: 'gift box', shape: 'cube' },
];

function looksLike(rng: Rng): TopicQuestion {
  const t = pickOne(rng, LOOKS_LIKE);
  const shapes: SolidId[] = ['cube', 'sphere', 'cone', 'cylinder'];
  const named = (s: SolidId): TopicOption => ({ id: s, text: cap(SHAPE_NAME[s]), visual: shapeV(s) });
  return pick(rng, {
    key: `like-${t.thing}`,
    prompt: `Which shape looks like ${an(t.thing)}?`,
    hint: 'Look at its sides: is it round all over, flat on the ends, pointy, or a box?',
    summary: `${cap(an(t.thing))} looks like ${an(SHAPE_NAME[t.shape])}`,
    visual: { kind: 'scene', emoji: t.emoji },
    right: named(t.shape),
    wrong: pickSome(
      rng,
      shapes.filter((s) => s !== t.shape),
      2,
    ).map(named),
  });
}

// ---------- Sides and corners (1st) ----------

const SIDE_SHAPES: FlatId[] = ['triangle', 'square', 'rectangle', 'rhombus', 'trapezoid', 'pentagon', 'hexagon'];

function sidesCorners(rng: Rng): TopicQuestion {
  const r = rng();
  if (r < 0.6) {
    const shape = pickOne(rng, SIDE_SHAPES);
    const n = SIDES[shape];
    const what = rng() < 0.5 ? 'sides' : 'corners';
    return pick(rng, {
      key: `${what}-${shape}`,
      prompt: `How many ${what} does this shape have?`,
      hint: what === 'sides' ? 'Touch each straight side as you count it. Start at the top.' : 'Put your finger on each pointy corner and count.',
      summary: `${cap(an(SHAPE_NAME[shape]))} has ${n} ${what}`,
      visual: shapeV(shape),
      right: { id: String(n), text: String(n) },
      wrong: nums(...near(rng, n, 3, 2, 2)),
    });
  }
  if (r < 0.85) {
    const target = pickOne(rng, SIDE_SHAPES);
    const n = SIDES[target];
    const pool = (['circle', ...SIDE_SHAPES] as FlatId[]).filter((s) => SIDES[s] !== n);
    // Distinct side counts so only one choice fits.
    const others: FlatId[] = [];
    for (const s of shuffle(rng, pool)) if (others.length < 2 && !others.some((o) => SIDES[o] === SIDES[s])) others.push(s);
    const what = rng() < 0.5 ? 'sides' : 'corners';
    return pick(rng, {
      key: `has${n}${what}-${target}-${sorted(others)}`,
      prompt: `Which shape has ${n} ${what}?`,
      hint: `Count the ${what} on each shape.`,
      summary: `${cap(an(SHAPE_NAME[target]))} has ${n} ${what}`,
      right: shapeOpt(target),
      wrong: others.map(shapeOpt),
    });
  }
  const others = pickSome(rng, SIDE_SHAPES, 2);
  return pick(rng, {
    key: `nocorners-${sorted(others)}`,
    prompt: 'Which shape has no corners?',
    hint: 'A corner is where two straight sides meet. Which shape is round all the way around?',
    summary: 'A circle has no sides and no corners',
    right: shapeOpt('circle'),
    wrong: others.map(shapeOpt),
  });
}

// ---------- Equal parts (1st, 2nd) ----------

type PartShape = 'circle' | 'rect' | 'square';
const partsV = (shape: PartShape, parts: number, shaded: number, equal = true): Visual => ({ kind: 'parts', shape, parts, shaded, equal });
const SHAPE_WORD: Record<PartShape, string> = { circle: 'circle', rect: 'rectangle', square: 'square' };
const NUM_WORD = ['zero', 'one', 'two', 'three', 'four'];

/** "Which shows fourths?": equal parts, the same count unequal, and another equal count. */
function whichShowsParts(rng: Rng, n: number, otherCounts: number[], shape: PartShape, prefix: string): TopicQuestion {
  const other = pickOne(rng, otherCounts);
  return pick(rng, {
    key: `${prefix}which-${n}-${shape}-${other}`,
    prompt: `Which ${SHAPE_WORD[shape]} shows ${partsName(n)}?`,
    hint: `${cap(partsName(n))} means ${n} parts that are all the same size.`,
    summary: `${cap(partsName(n))}: ${n} equal parts`,
    right: { id: 'equal', visual: partsV(shape, n, 0) },
    wrong: [
      { id: 'unequal', visual: partsV(shape, n, 0, false) },
      { id: `equal${other}`, visual: partsV(shape, other, 0) },
    ],
  });
}

function equalOrNot(rng: Rng, counts: number[], prefix: string): TopicQuestion {
  const shape = pickOne(rng, ['circle', 'rect', 'square'] as const);
  const n = pickOne(rng, counts);
  const equal = rng() < 0.5;
  return pickOrdered(rng, {
    key: `${prefix}eq-${shape}-${n}-${equal}`,
    prompt: 'Are these equal parts?',
    hint: 'Equal parts are all exactly the same size. Is any part bigger than another?',
    summary: equal ? `Yes: ${n} equal parts are ${partsName(n)}` : `No: the ${n} parts are not the same size`,
    visual: partsV(shape, n, 0, equal),
    ...yesNo(equal),
  }, YES_NO);
}

function halvesFourths(rng: Rng): TopicQuestion {
  const r = rng();
  const shape = pickOne(rng, ['circle', 'rect', 'square'] as const);
  const n = rng() < 0.5 ? 2 : 4;
  if (r < 0.25) return whichShowsParts(rng, n, [n === 2 ? 4 : 2], shape, '');
  if (r < 0.45) return equalOrNot(rng, [2, 4], '');
  if (r < 0.65) {
    return pickOrdered(rng, {
      key: `count-${shape}-${n}`,
      prompt: 'How many equal parts?',
      hint: 'Touch each part and count.',
      summary: `${n} equal parts are ${partsName(n)}`,
      visual: partsV(shape, n, 0),
      right: { id: String(n), text: String(n) },
      wrong: nums(...[2, 3, 4].filter((x) => x !== n)),
    }, Number);
  }
  if (r < 0.9) {
    const half = n === 2;
    return pickOrdered(rng, {
      key: `shade-${shape}-${n}`,
      prompt: 'How much is shaded: one half or one fourth?',
      hint: 'Count the equal parts. 2 equal parts are halves. 4 equal parts are fourths.',
      summary: half ? '1 of 2 equal parts is one half' : '1 of 4 equal parts is one fourth (one quarter)',
      visual: partsV(shape, n, 1),
      right: opt(half ? 'one half' : 'one fourth'),
      wrong: [opt(half ? 'one fourth' : 'one half')],
    }, ['one half', 'one fourth']);
  }
  return numberQ({
    key: `whole-${n}`,
    prompt: `How many ${partsName(n)} make one whole?`,
    hint: `Cut a shape into ${partsName(n)}. Count the parts.`,
    summary: `${NUM_WORD[n]} ${partsName(n)} make one whole`,
    visual: partsV(shape, n, n),
    answer: n,
    after: partsName(n),
  });
}

function thirds(rng: Rng): TopicQuestion {
  const r = rng();
  const n = pickOne(rng, [2, 3, 4]);
  const shape: PartShape = n === 4 ? pickOne(rng, ['circle', 'rect', 'square'] as const) : pickOne(rng, ['circle', 'rect'] as const);
  if (r < 0.25) {
    return whichShowsParts(
      rng,
      n,
      [2, 3, 4].filter((x) => x !== n),
      shape,
      't-',
    );
  }
  if (r < 0.45) {
    return pick(rng, {
      key: `name-${shape}-${n}`,
      prompt: 'The shape is cut into equal parts. What are the parts called?',
      hint: 'Count the equal parts. 2 parts: halves. 3 parts: thirds. 4 parts: fourths.',
      summary: `${n} equal parts are ${partsName(n)}`,
      visual: partsV(shape, n, 0),
      right: opt(partsName(n)),
      wrong: [2, 3, 4].filter((x) => x !== n).map((x) => opt(partsName(x))),
    });
  }
  if (r < 0.8) {
    const k = randInt(rng, 1, n - 1);
    const right = fractionWords(k, n);
    const wrong = [fractionWords(n - k, n), ...[2, 3, 4].filter((x) => x !== n && x > k).map((x) => fractionWords(k, x)), fractionWords(k + 1, n)].filter(
      (w, i, a) => w !== right && a.indexOf(w) === i,
    );
    return pick(rng, {
      key: `shade-${shape}-${k}-${n}`,
      prompt: 'How much of the shape is shaded?',
      hint: 'Count all the equal parts to name them (halves, thirds or fourths). Then count the shaded parts.',
      summary: `${k} of ${n} equal parts shaded: ${right}`,
      visual: partsV(shape, n, k),
      right: opt(right),
      wrong: wrong.slice(0, 3).map((w) => opt(w)),
    });
  }
  if (r < 0.9) return equalOrNot(rng, [2, 3, 4], 't-');
  return numberQ({
    key: `whole-${n}`,
    prompt: `How many ${partsName(n)} make one whole?`,
    hint: `Picture a shape cut into ${partsName(n)} and count the parts.`,
    summary: `${NUM_WORD[n]} ${partsName(n)} make one whole`,
    visual: partsV(shape, n, n),
    answer: n,
    after: partsName(n),
  });
}

// ---------- Polygons and solids (2nd) ----------

const POLY_NAME: Record<number, string> = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon' };
const POLY_SHAPES: FlatId[] = ['triangle', 'square', 'rectangle', 'rhombus', 'trapezoid', 'parallelogram', 'pentagon', 'hexagon'];
const SOLID_FACTS: Record<'cube' | 'prism', { faces: number; edges: number; vertices: number }> = {
  cube: { faces: 6, edges: 12, vertices: 8 },
  prism: { faces: 6, edges: 12, vertices: 8 },
};

function polygons(rng: Rng): TopicQuestion {
  const r = rng();
  if (r < 0.3) {
    const shape = pickOne(rng, POLY_SHAPES);
    const n = SIDES[shape];
    return pickOrdered(rng, {
      key: `name-${shape}`,
      prompt: 'What is this shape called?',
      hint: 'Count the sides. 3 sides: triangle. 4: quadrilateral. 5: pentagon. 6: hexagon.',
      summary: `It has ${n} sides, so it is ${an(POLY_NAME[n])}`,
      visual: shapeV(shape),
      right: opt(POLY_NAME[n]),
      wrong: [3, 4, 5, 6].filter((x) => x !== n).map((x) => opt(POLY_NAME[x])),
    }, POLY_ORDER);
  }
  if (r < 0.45) {
    const n = pickOne(rng, [3, 4, 5, 6]);
    const angles = rng() < 0.5;
    return pickOrdered(rng, {
      key: `called-${n}-${angles}`,
      prompt: `A shape with ${n} ${angles ? 'angles' : 'sides'} is called…`,
      hint: 'Tri- means 3, quad- means 4, penta- means 5, hexa- means 6.',
      summary: `${cap(an(POLY_NAME[n]))} has ${n} sides and ${n} angles`,
      right: opt(POLY_NAME[n]),
      wrong: [3, 4, 5, 6].filter((x) => x !== n).map((x) => opt(POLY_NAME[x])),
    }, POLY_ORDER);
  }
  if (r < 0.6) {
    const n = pickOne(rng, [3, 4, 5, 6]);
    const what = rng() < 0.5 ? 'angles' : 'sides';
    return numberQ({
      key: `count-${n}-${what}`,
      prompt: `How many ${what} does ${an(POLY_NAME[n])} have?`,
      hint: 'Tri- means 3, quad- means 4, penta- means 5, hexa- means 6.',
      summary: `${cap(an(POLY_NAME[n]))} has ${n} sides and ${n} angles`,
      answer: n,
      after: what,
    });
  }
  if (r < 0.8) {
    const target = pickOne(rng, POLY_SHAPES);
    const n = SIDES[target];
    const others: FlatId[] = [];
    for (const s of shuffle(rng, POLY_SHAPES)) if (others.length < 2 && SIDES[s] !== n && !others.some((o) => SIDES[o] === SIDES[s])) others.push(s);
    return pick(rng, {
      key: `which-${target}-${sorted(others)}`,
      prompt: `Which shape is ${an(POLY_NAME[n])}?`,
      hint: 'Count the sides of each shape. Tri- means 3, quad- means 4, penta- means 5, hexa- means 6.',
      summary: `${cap(an(POLY_NAME[n]))} has ${n} sides`,
      right: shapeOpt(target),
      wrong: others.map(shapeOpt),
    });
  }
  const solid = pickOne(rng, ['cube', 'prism'] as const);
  const what = pickOne(rng, ['faces', 'edges', 'vertices'] as const);
  const n = SOLID_FACTS[solid][what];
  const hints = {
    faces: 'A face is a flat side. Count the ones you see, then the ones hidden at the back, bottom and other side.',
    edges: 'An edge is where two faces meet. Count 4 on top, 4 on the bottom and 4 going up and down.',
    vertices: 'A vertex is a corner. Count 4 corners on top and 4 on the bottom.',
  };
  return pickOrdered(rng, {
    key: `solid-${solid}-${what}`,
    prompt: `How many ${what} does a ${SHAPE_NAME[solid]} have?`,
    hint: hints[what],
    summary: `A ${SHAPE_NAME[solid]} has 6 faces, 12 edges and 8 vertices`,
    visual: shapeV(solid),
    right: { id: String(n), text: String(n) },
    wrong: nums(
      ...pickSome(
        rng,
        [4, 6, 8, 10, 12, 14].filter((x) => x !== n),
        2,
      ),
    ),
  }, Number);
}

// ---------- Symmetry (2nd, 3rd) ----------

const FLATS = Object.keys(SIDES) as FlatId[];
/** Lines the picture can show clearly for each shape (corner-to-corner only on boxy shapes). */
const LINES_FOR: Record<FlatId, Line[]> = {
  circle: ['v', 'h', 'diag'],
  oval: ['v', 'h', 'diag'],
  square: ['v', 'h', 'diag'],
  rectangle: ['v', 'h', 'diag'],
  triangle: ['v', 'h'],
  rhombus: ['v', 'h', 'diag'],
  trapezoid: ['v', 'h'],
  parallelogram: ['v', 'h'],
  pentagon: ['v', 'h'],
  hexagon: ['v', 'h'],
  octagon: ['v', 'h', 'diag'],
};
const LINE_WORD: Record<Line, string> = { v: 'up and down', h: 'across', diag: 'corner to corner' };

function symmetryCase(rng: Rng, fold: boolean): { shape: FlatId; line: Line; fold: boolean } {
  const all = FLATS.flatMap((shape) => LINES_FOR[shape].map((line) => ({ shape, line })));
  // fold=false: the picture draws a line in a direction that does not fold evenly, or off the middle.
  const pool = fold ? all.filter((c) => SYMMETRIC[c.shape][c.line]) : all;
  return { ...pickOne(rng, pool), fold };
}

function symmetry(rng: Rng): TopicQuestion {
  if (rng() < 0.75) {
    const c = symmetryCase(rng, rng() < 0.5);
    const name = SHAPE_NAME[c.shape];
    return pickOrdered(rng, {
      key: `${c.shape}-${c.line}-${c.fold}`,
      prompt: 'Is the dashed line a line of symmetry?',
      hint: 'Imagine folding the shape on the dashed line. Would the two halves match exactly?',
      summary: c.fold
        ? `Yes: fold the ${name} on the line and the halves match`
        : `No: fold the ${name} on that line and the halves do not match`,
      visual: { kind: 'symmetry', ...c },
      ...yesNo(c.fold),
    }, YES_NO);
  }
  const right = symmetryCase(rng, true);
  const wrong = [symmetryCase(rng, false), symmetryCase(rng, false)];
  const id = (c: { shape: FlatId; line: Line; fold: boolean }) => `${c.shape}-${c.line}-${c.fold}`;
  const asOpt = (c: { shape: FlatId; line: Line; fold: boolean }): TopicOption => ({ id: id(c), visual: { kind: 'symmetry', ...c } });
  return pick(rng, {
    key: `which-${id(right)}-${sorted(wrong.map(id))}`,
    prompt: 'Which dashed line is a line of symmetry?',
    hint: 'Imagine folding on each line. A line of symmetry makes two halves that match exactly.',
    summary: `The ${SHAPE_NAME[right.shape]} folds evenly on a line going ${LINE_WORD[right.line]}`,
    right: asOpt(right),
    wrong: wrong.map(asOpt),
  });
}

const linesText = (n: number | 'many') => (n === 'many' ? 'Too many to count' : String(n));

function symmetry3(rng: Rng): TopicQuestion {
  if (rng() < 0.65) {
    const shape = pickOne(rng, FLATS);
    const n = LINES_OF_SYMMETRY[shape];
    const wrong = n === 'many' ? [1, 2, 4] : near(rng, n, 3, 2, 0);
    return pick(rng, {
      key: `count-${shape}`,
      prompt: 'How many lines of symmetry does this shape have?',
      hint: 'Try folding it in your mind: up and down, across, and corner to corner. Count every fold where the halves match.',
      summary:
        n === 'many'
          ? 'A circle has more lines of symmetry than you can count: any line through the middle works'
          : `${cap(an(SHAPE_NAME[shape]))} has ${n} ${n === 1 ? 'line' : 'lines'} of symmetry`,
      visual: shapeV(shape),
      right: opt(linesText(n)),
      wrong: wrong.map((w) => opt(String(w))),
    });
  }
  const counted = FLATS.filter((s) => LINES_OF_SYMMETRY[s] !== 'many' && s !== 'oval');
  const target = pickOne(rng, counted);
  const n = LINES_OF_SYMMETRY[target] as number;
  const others: FlatId[] = [];
  for (const s of shuffle(rng, counted)) if (others.length < 2 && LINES_OF_SYMMETRY[s] !== n && !others.some((o) => LINES_OF_SYMMETRY[o] === LINES_OF_SYMMETRY[s])) others.push(s);
  return pick(rng, {
    key: `has-${target}-${sorted(others)}`,
    prompt: n === 0 ? 'Which shape has no lines of symmetry?' : `Which shape has exactly ${n} ${n === 1 ? 'line' : 'lines'} of symmetry?`,
    hint: 'For each shape, count the ways you could fold it so the halves match.',
    summary: `${cap(an(SHAPE_NAME[target]))} has ${n} ${n === 1 ? 'line' : 'lines'} of symmetry`,
    right: shapeOpt(target),
    wrong: others.map(shapeOpt),
  });
}

// ---------- Quadrilaterals (3rd) ----------

type Quad = 'square' | 'rectangle' | 'rhombus' | 'trapezoid' | 'parallelogram';
const QUADS: Quad[] = ['square', 'rectangle', 'rhombus', 'trapezoid', 'parallelogram'];
const QUAD_FACT: Record<Quad, { right: number; parallel: number }> = {
  square: { right: 4, parallel: 2 },
  rectangle: { right: 4, parallel: 2 },
  rhombus: { right: 0, parallel: 2 },
  parallelogram: { right: 0, parallel: 2 },
  trapezoid: { right: 0, parallel: 1 },
};
/** Names that are wrong for each drawn shape (a square is also a rectangle, so never both). */
const NOT_NAMES: Partial<Record<Quad, Quad[]>> = {
  rectangle: ['rhombus', 'square'],
  rhombus: ['rectangle', 'square'],
  parallelogram: ['rectangle', 'rhombus', 'square'],
  trapezoid: ['parallelogram', 'rectangle', 'rhombus'],
};
const CLUES: { shape: Quad; clue: string; wrong: Quad[] }[] = [
  { shape: 'square', clue: '4 right angles and 4 sides that are all the same length', wrong: ['rectangle', 'rhombus', 'parallelogram'] },
  { shape: 'rectangle', clue: '4 right angles, but its sides are not all the same length', wrong: ['square', 'rhombus', 'trapezoid'] },
  { shape: 'rhombus', clue: '4 sides that are all the same length, but no right angles', wrong: ['square', 'rectangle', 'trapezoid'] },
  { shape: 'trapezoid', clue: 'exactly 1 pair of parallel sides', wrong: ['parallelogram', 'rectangle', 'square'] },
  { shape: 'parallelogram', clue: '2 pairs of parallel sides, no right angles, and sides that are not all the same length', wrong: ['rhombus', 'rectangle', 'trapezoid'] },
];
const TRUE_FALSE: { q: string; yes: boolean; why: string }[] = [
  { q: 'Is every square a rectangle?', yes: true, why: 'Yes: a square has 4 right angles, so it is a rectangle' },
  { q: 'Is every rectangle a square?', yes: false, why: 'No: a rectangle can have 2 long sides and 2 short sides' },
  { q: 'Is every square a rhombus?', yes: true, why: 'Yes: a square has 4 sides the same length, so it is a rhombus' },
  { q: 'Is every rhombus a square?', yes: false, why: 'No: a rhombus does not need right angles' },
  { q: 'Is every rhombus a parallelogram?', yes: true, why: 'Yes: a rhombus has 2 pairs of parallel sides' },
  { q: 'Is every parallelogram a rectangle?', yes: false, why: 'No: a parallelogram does not need right angles' },
  { q: 'Is every rectangle a quadrilateral?', yes: true, why: 'Yes: a rectangle has 4 sides, so it is a quadrilateral' },
  { q: 'Is every quadrilateral a rectangle?', yes: false, why: 'No: a trapezoid is a quadrilateral without right angles' },
];

function quadrilaterals(rng: Rng): TopicQuestion {
  const r = rng();
  if (r < 0.25) {
    const shape = pickOne(rng, ['rectangle', 'rhombus', 'parallelogram', 'trapezoid'] as const);
    return pick(rng, {
      key: `name-${shape}`,
      prompt: 'What is the best name for this quadrilateral?',
      hint: 'Check for right angles, sides of the same length, and pairs of parallel sides.',
      summary: FACT[shape],
      visual: shapeV(shape),
      right: opt(shape),
      wrong: NOT_NAMES[shape]!.map((n) => opt(n)),
    });
  }
  if (r < 0.5) {
    const c = pickOne(rng, CLUES);
    return pick(rng, {
      key: `clue-${c.shape}`,
      prompt: `Which shape has ${c.clue}?`,
      hint: 'A right angle is a square corner. Parallel sides go the same way and never meet.',
      summary: FACT[c.shape],
      right: shapeOpt(c.shape),
      wrong: c.wrong.map(shapeOpt),
    });
  }
  if (r < 0.75) {
    const shape = pickOne(rng, QUADS);
    const rightAngles = rng() < 0.5;
    const f = QUAD_FACT[shape];
    if (rightAngles) {
      return pickOrdered(rng, {
        key: `right-${shape}`,
        prompt: 'How many right angles does this shape have?',
        hint: 'A right angle is a square corner, like the corner of a piece of paper. Check each corner.',
        summary: `${cap(an(SHAPE_NAME[shape]))} has ${f.right} right angles`,
        visual: shapeV(shape),
        right: { id: String(f.right), text: String(f.right) },
        wrong: nums(...[0, 2, 4].filter((x) => x !== f.right)),
      }, Number);
    }
    return pickOrdered(rng, {
      key: `par-${shape}`,
      prompt: 'How many pairs of parallel sides does this shape have?',
      hint: 'Parallel sides go the same way and never meet, like train tracks. Check top and bottom, then left and right.',
      summary: `${cap(an(SHAPE_NAME[shape]))} has ${f.parallel} ${f.parallel === 1 ? 'pair' : 'pairs'} of parallel sides`,
      visual: shapeV(shape),
      right: { id: String(f.parallel), text: String(f.parallel) },
      wrong: nums(...[0, 1, 2].filter((x) => x !== f.parallel)),
    }, Number);
  }
  const t = pickOne(rng, TRUE_FALSE);
  return pickOrdered(rng, {
    key: `tf-${t.q}`,
    prompt: t.q,
    hint: 'Think about what the shape must have: right angles? equal sides? parallel sides?',
    summary: t.why,
    ...yesNo(t.yes),
  }, YES_NO);
}

// ---------- The makers ----------

const PREK: FlatId[] = ['circle', 'square', 'triangle', 'rectangle'];
const KSHAPES: FlatId[] = ['circle', 'oval', 'square', 'rectangle', 'triangle', 'hexagon'];
const KSOLIDS: SolidId[] = ['cube', 'sphere', 'cone', 'cylinder'];

export const makers: Record<string, Maker> = {
  'flat-shapes': (rng) => (rng() < 0.5 ? whichShape(rng, PREK, 3) : nameShape(rng, PREK, 3)),

  'flat-shapes-k': (rng) => {
    const r = rng();
    if (r < 0.4) return whichShape(rng, KSHAPES, 4);
    if (r < 0.75) return nameShape(rng, KSHAPES, 4);
    return flatOrSolid(rng, KSHAPES);
  },

  'solid-shapes': (rng) => {
    const r = rng();
    if (r < 0.3) return whichShape(rng, KSOLIDS, 3);
    if (r < 0.55) return nameShape(rng, KSOLIDS, 3);
    if (r < 0.85) return looksLike(rng);
    return flatOrSolid(rng, ['circle', 'square', 'triangle', 'rectangle']);
  },

  'sides-corners': sidesCorners,
  'halves-fourths': halvesFourths,
  polygons,
  thirds,
  symmetry,
  quadrilaterals,
  'symmetry-3': symmetry3,
};
