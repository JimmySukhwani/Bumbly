// Math topics beyond add and subtract (PLAN.md section 3b, Phase 8): time, money,
// shapes, fractions and the rest. Every topic makes questions in these two shapes,
// so one practice screen and one worksheet layout serve them all.

import type { Diagram } from '../science/types';

export type CoinId = 'penny' | 'nickel' | 'dime' | 'quarter';

export type ShapeId =
  | 'circle'
  | 'oval'
  | 'square'
  | 'rectangle'
  | 'triangle'
  | 'rhombus'
  | 'trapezoid'
  | 'parallelogram'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'cube'
  | 'sphere'
  | 'cone'
  | 'cylinder'
  | 'prism';

/**
 * A picture drawn with the question (or inside an answer choice).
 * All are SVG or plain HTML, so they print the same on a worksheet.
 */
export type Visual =
  // ---- core (src/topics/visuals/core.tsx) ----
  /** Things to count: one or more labelled groups of the same picture. */
  | { kind: 'objects'; groups: { emoji: string; n: number; label?: string }[] }
  /** One big picture with an optional caption ("🌅 Morning"). */
  | { kind: 'scene'; emoji: string; caption?: string }
  /** A row of pictures or numbers; "?" is the blank (patterns, skip counting). */
  | { kind: 'sequence'; items: string[] }
  /** One or two ten frames with n dots (teen numbers). */
  | { kind: 'tenframes'; n: number }
  /** An analog clock. */
  | { kind: 'clock'; h: number; m: number }
  /** rows × cols dots or pictures. */
  | { kind: 'array'; rows: number; cols: number; emoji?: string }
  /** Equal groups: `groups` circles with `each` pictures in each. */
  | { kind: 'equalgroups'; groups: number; each: number; emoji: string }
  /** A shape cut into parts, some shaded. equal=false draws unequal parts. */
  | { kind: 'parts'; shape: 'circle' | 'rect' | 'square'; parts: number; shaded: number; equal: boolean }
  /**
   * A number line from min to max with a tick every `step`. labels: which ticks get numbers.
   * denom: a fraction line (0 to max, each whole cut in denom parts, labels as fractions).
   * point: a dot to read; arrow: draws an arrow from min to the point (rounding: "closer to").
   */
  | { kind: 'numberline'; min: number; max: number; step: number; labels: 'all' | 'ends' | number[]; point?: number; denom?: number }
  // ---- batch A (src/topics/visuals/a.tsx) ----
  /**
   * Coins and dollar bills (bills: dollar values such as 1 or 5). Coins show their name
   * ("DIME"), like real coins do, so the value is still the child's to know;
   * labels 'none' leaves them blank, for "Which coin is a dime?".
   */
  | { kind: 'money'; coins: CoinId[]; bills?: number[]; labels?: 'name' | 'none' }
  /** Base-ten blocks: thousands cubes, hundreds flats, tens rods, ones cubes. */
  | { kind: 'blocks'; thousands?: number; hundreds: number; tens: number; ones: number }
  /** n dots set in pairs, for odd and even (an odd one sits alone). */
  | { kind: 'pairs'; n: number; emoji?: string }
  // ---- batch B (src/topics/visuals/b.tsx) ----
  /** A flat or solid shape. */
  | { kind: 'shape'; shape: ShapeId; color?: string }
  /** A shape with a dashed line: "Is this a line of symmetry?" */
  | { kind: 'symmetry'; shape: ShapeId; line: 'v' | 'h' | 'diag'; fold: boolean }
  /** Bars to compare (longer, taller). vertical=true stands them up (taller). */
  | { kind: 'lengths'; items: { label: string; length: number; color: string }[]; vertical?: boolean }
  /** A bar measured with a row of cubes or paper clips underneath (non-standard units). */
  | { kind: 'units'; length: number; unit: 'cube' | 'clip'; label: string }
  /** One or more bars on an inch ruler. denom: ruler marks (1, 2 or 4 per inch). start: where the first bar starts. */
  | { kind: 'ruler'; bars: { length: number; label: string; color: string; start?: number }[]; denom: 1 | 2 | 4; inches: number }
  /** A picture graph. each: how many one picture stands for (scaled graphs). */
  | { kind: 'picgraph'; title: string; rows: { label: string; emoji: string; n: number }[]; each?: number }
  /** A bar graph with a scale every `step` up to max. */
  | { kind: 'bargraph'; title: string; bars: { label: string; n: number }[]; step: number; max: number }
  // ---- batch C (src/topics/visuals/c.tsx) ----
  /** Square grid w × h with some cells shaded (area by counting). cells: [col,row] shaded; all shaded when absent. */
  | { kind: 'grid'; w: number; h: number; cells?: [number, number][] }
  /** A rectangle with labelled sides. hide: the side shown as "?". */
  | { kind: 'rect'; w: number; h: number; unit: string; hide?: 'w' | 'h' }
  /** A polygon with each side labelled (perimeter). hide: index of the side shown as "?". */
  | { kind: 'polygon'; sides: number[]; unit: string; hide?: number }
  // ---- Eureka models, part 0 (src/topics/visuals/d.tsx) ----
  /**
   * A tape diagram: one or two bars cut into parts. n sizes each part (to scale),
   * text is its label ("?" for the unknown). total: a bracket over the first bar.
   * Two rows compare: the shorter row shows the difference as a dashed "?" part.
   */
  | { kind: 'tape'; rows: { label?: string; parts: { n: number; text: string; gap?: boolean }[] }[]; total?: string }
  /** A tally chart: each row shows n as tally marks (groups of five). */
  | { kind: 'tally'; title: string; rows: { label: string; emoji?: string; n: number }[] }
  /**
   * A line plot from min to max with a tick every 1/denom; X marks stacked above.
   * marks: each X's value, in units of 1/denom (so with denom 4, 9 means 2 1/4).
   */
  | { kind: 'lineplot'; title: string; unit: string; min: number; max: number; denom: 1 | 2 | 4; marks: number[] }
  /** An L shape: a w × h rectangle with a cw × ch corner cut from the top right. Sides labelled, not to scale. */
  | { kind: 'lshape'; w: number; h: number; cw: number; ch: number; unit: string }
  // ---- grades 4–5 (src/topics/visuals/e.tsx) ----
  /** A place value chart with disks: counts[i] disks in column i; places are the column names, biggest first. */
  | { kind: 'pvchart'; places: string[]; counts: number[] }
  /** An area model: a rectangle split by place value (rows × cols). cells: the product in each part, or "?". */
  | { kind: 'areamodel'; rows: number[]; cols: number[]; cells: string[][] }
  /** An angle of deg degrees opening from a ray to the right; protractor draws a protractor over it. */
  | { kind: 'angle'; deg: number; protractor: boolean }
  /** A first-quadrant coordinate grid from 0 to max with labelled points. */
  | { kind: 'coords'; max: number; points: { x: number; y: number; label: string }[] }
  /** A box (rectangular prism) l × w × h; cubes draws the unit cubes; labels shows the edge lengths. */
  | { kind: 'prism'; l: number; w: number; h: number; cubes: boolean; labels: boolean; unit?: string }
  // ---- Science (src/science/ui/SciView.tsx) ----
  /** A Science diagram: plant parts, moon shapes, shadows, magnets, life cycles… */
  | { kind: 'sci'; sci: Diagram };

export type VisualKind = Visual['kind'];

/** What the child sees and what the app reads out loud. */
export interface Prompt {
  text: string;
  /** Plain words for the voice; defaults to text */
  say?: string;
}

export interface TopicOption {
  id: string;
  /** Words or a number on the button. "3/4" is drawn as a fraction. */
  text?: string;
  /** A picture on the button (which clock, which shape) */
  visual?: Visual;
  /** Read out when tapped (defaults to text) */
  say?: string;
}

interface Base {
  /** Unique within a focus: two questions with the same key are the same question */
  key: string;
  prompt: Prompt;
  /** Shown and read after two misses */
  hint: Prompt;
  /** End screen and answer key: "3:30", "25¢", "4 tens 7 ones = 47" */
  summary: string;
  /** The picture for the question, if any */
  visual?: Visual;
}

/** Tap one of 2–4 choices. The right choice is options[answer]. */
export interface TopicPick extends Base {
  kind: 'pick';
  options: TopicOption[];
  answer: number;
}

/** Type a whole number on the number pad. */
export interface TopicNumber extends Base {
  kind: 'number';
  answer: number;
  /** Shown around the answer box: "¢", "inches", "square units" */
  before?: string;
  after?: string;
}

export type TopicQuestion = TopicPick | TopicNumber;
