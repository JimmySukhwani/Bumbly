// Batch B pictures: flat and solid shapes, symmetry lines, bars to compare, measuring
// with cubes and paper clips, an inch ruler, picture graphs and bar graphs.
// Plain SVG and HTML, no hover states, so they print the same as on screen.

import { useId, type ReactNode } from 'react';
import { SYMMETRIC, type FlatId } from '../makers/shapes';
import type { ShapeId, Visual } from '../types';
import { BLUE, INK, ORANGE } from './core';
import './b.css';

type V<K extends Visual['kind']> = { v: Extract<Visual, { kind: K }>; small?: boolean };

const FONT = 'Nunito, sans-serif';
const GRID = '#C9D3E8';

/** Soft fills, one per shape, so a picture always looks the same. */
const SHAPE_FILL: Record<ShapeId, string> = {
  circle: '#FFD166',
  oval: '#F7B2BD',
  square: '#8FC1FF',
  rectangle: '#9BE3B0',
  triangle: '#FFB077',
  rhombus: '#C7A8F5',
  trapezoid: '#7FD8D2',
  parallelogram: '#F5A3A3',
  pentagon: '#B5E48C',
  hexagon: '#FFE08A',
  octagon: '#FF9C9C',
  cube: '#8FC1FF',
  sphere: '#FFB077',
  cone: '#FFD166',
  cylinder: '#9BE3B0',
  prism: '#C7A8F5',
};

/** Mix a #RRGGBB color toward white (amt > 0) or black (amt < 0). */
function tint(hex: string, amt: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt)));
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/** An id that is safe inside url(#…). */
const useSvgId = () => useId().replace(/[^a-zA-Z0-9_-]/g, '');

// ---------- Shapes ----------

type Pt = [number, number];

/** Regular polygon: n corners, radius r, first corner at `rot` degrees (0 = right, -90 = up). */
function regular(n: number, r: number, cx: number, cy: number, rot: number): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((rot + (i * 360) / n) * Math.PI) / 180;
    return [Math.round((cx + r * Math.cos(a)) * 10) / 10, Math.round((cy + r * Math.sin(a)) * 10) / 10] as Pt;
  });
}

interface Flat {
  pts?: Pt[];
  ellipse?: { cx: number; cy: number; rx: number; ry: number };
  /** Bounding box x0, y0, x1, y1 (symmetry lines run through its middle) */
  box: [number, number, number, number];
}

function boxOf(pts: Pt[]): [number, number, number, number] {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
const poly = (pts: Pt[]): Flat => ({ pts, box: boxOf(pts) });

/**
 * Flat shapes in a 120 × 120 box. These are the drawings the shapes maker reasons about:
 * equilateral triangle point up, tall rhombus (not a square), isosceles trapezoid,
 * slanted parallelogram with unequal sides, pentagon point up, hexagon and octagon flat on top.
 */
const FLAT: Record<FlatId, Flat> = {
  circle: { ellipse: { cx: 60, cy: 60, rx: 52, ry: 52 }, box: [8, 8, 112, 112] },
  oval: { ellipse: { cx: 60, cy: 60, rx: 56, ry: 36 }, box: [4, 24, 116, 96] },
  square: poly([
    [16, 16],
    [104, 16],
    [104, 104],
    [16, 104],
  ]),
  rectangle: poly([
    [6, 30],
    [114, 30],
    [114, 90],
    [6, 90],
  ]),
  triangle: poly([
    [60, 10],
    [112, 100],
    [8, 100],
  ]),
  rhombus: poly([
    [60, 6],
    [98, 60],
    [60, 114],
    [22, 60],
  ]),
  trapezoid: poly([
    [34, 30],
    [86, 30],
    [114, 92],
    [6, 92],
  ]),
  parallelogram: poly([
    [34, 32],
    [114, 32],
    [86, 90],
    [6, 90],
  ]),
  pentagon: poly(regular(5, 56, 60, 64, -90)),
  hexagon: poly(regular(6, 56, 60, 60, 0)),
  octagon: poly(regular(8, 56, 60, 60, 22.5)),
};

const isFlat = (s: ShapeId): s is FlatId => s in FLAT;

function FlatShape({ shape, fill }: { shape: FlatId; fill: string }) {
  const f = FLAT[shape];
  const common = { fill, stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' as const };
  if (f.ellipse) return <ellipse {...f.ellipse} {...common} />;
  return <polygon points={f.pts!.map((p) => p.join(',')).join(' ')} {...common} />;
}

/** Solid shapes, drawn with a lit face and a shaded face; hidden edges dashed. */
function SolidShape({ shape, fill }: { shape: Exclude<ShapeId, FlatId>; fill: string }) {
  // Shape and color in the id: even if two pictures got the same React id, same id = same gradient.
  const id = `tvb-${shape}-${fill.replace(/[^a-zA-Z0-9]/g, '')}-${useSvgId()}`;
  const light = tint(fill, 0.45);
  const dark = tint(fill, -0.22);
  const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const };
  const hidden = { stroke: INK, strokeWidth: 1.6, strokeDasharray: '5 4', fill: 'none' };
  switch (shape) {
    case 'cube':
    case 'prism': {
      // Front face, then the top and the right side going back.
      const [x0, y0, w, h, dx, dy] = shape === 'cube' ? [16, 42, 62, 62, 26, -24] : [8, 54, 78, 46, 26, -24];
      const front = `${x0},${y0} ${x0 + w},${y0} ${x0 + w},${y0 + h} ${x0},${y0 + h}`;
      const top = `${x0},${y0} ${x0 + dx},${y0 + dy} ${x0 + w + dx},${y0 + dy} ${x0 + w},${y0}`;
      const side = `${x0 + w},${y0} ${x0 + w + dx},${y0 + dy} ${x0 + w + dx},${y0 + h + dy} ${x0 + w},${y0 + h}`;
      return (
        <>
          <polygon points={front} fill={fill} {...line} />
          <polygon points={top} fill={light} {...line} />
          <polygon points={side} fill={dark} {...line} />
          <path d={`M${x0},${y0 + h} L${x0 + dx},${y0 + h + dy} L${x0 + w + dx},${y0 + h + dy} M${x0 + dx},${y0 + h + dy} L${x0 + dx},${y0 + dy}`} {...hidden} />
        </>
      );
    }
    case 'sphere':
      return (
        <>
          <defs>
            <radialGradient id={id} cx="0.36" cy="0.32" r="0.75">
              <stop offset="0" stopColor={tint(fill, 0.7)} />
              <stop offset="0.6" stopColor={fill} />
              <stop offset="1" stopColor={dark} />
            </radialGradient>
          </defs>
          <circle cx={60} cy={60} r={52} fill={`url(#${id})`} {...line} />
          <path d="M8,60 A52,15 0 0 1 112,60" {...hidden} />
          <path d="M8,60 A52,15 0 0 0 112,60" fill="none" stroke={INK} strokeWidth={1.8} />
        </>
      );
    case 'cylinder':
      return (
        <>
          <defs>
            <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor={dark} />
              <stop offset="0.35" stopColor={tint(fill, 0.35)} />
              <stop offset="1" stopColor={dark} />
            </linearGradient>
          </defs>
          <path d="M24,24 L24,96 A36,12 0 0 0 96,96 L96,24 Z" fill={`url(#${id})`} {...line} />
          <path d="M24,96 A36,12 0 0 1 96,96" {...hidden} />
          <ellipse cx={60} cy={24} rx={36} ry={12} fill={light} {...line} />
        </>
      );
    case 'cone':
      return (
        <>
          <defs>
            <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor={dark} />
              <stop offset="0.4" stopColor={tint(fill, 0.35)} />
              <stop offset="1" stopColor={dark} />
            </linearGradient>
          </defs>
          <path d="M18,96 L60,8 L102,96 A42,13 0 0 1 18,96 Z" fill={`url(#${id})`} {...line} />
          <path d="M18,96 A42,13 0 0 1 102,96" {...hidden} />
        </>
      );
  }
}

function shapeBody(shape: ShapeId, color?: string): ReactNode {
  const fill = color ?? SHAPE_FILL[shape];
  return isFlat(shape) ? <FlatShape shape={shape} fill={fill} /> : <SolidShape shape={shape} fill={fill} />;
}

export function ShapeView({ v, small }: V<'shape'>) {
  return (
    <svg className={`tv-svg tv-shape ${small ? 'small' : ''}`} viewBox="-4 -4 128 128" width={150} role="img" aria-label="A shape">
      {shapeBody(v.shape, v.color)}
    </svg>
  );
}

// ---------- Symmetry ----------

/**
 * The shape with a dashed line. fold=true: the line runs through the middle in that direction
 * (the shapes maker only asks this where it really folds evenly). fold=false: the direction
 * does not fold evenly, or, where it would, the line is moved well off the middle.
 */
export function SymmetryView({ v, small }: V<'symmetry'>) {
  const shape: FlatId = isFlat(v.shape) ? v.shape : 'square';
  const [x0, y0, x1, y1] = FLAT[shape].box;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const w = x1 - x0;
  const h = y1 - y0;
  const off = !v.fold && SYMMETRIC[shape][v.line];
  const ext = 12;
  let a: Pt;
  let b: Pt;
  if (v.line === 'v') {
    const x = off ? cx + w * 0.24 : cx;
    a = [x, y0 - ext];
    b = [x, y1 + ext];
  } else if (v.line === 'h') {
    const y = off ? cy - h * 0.24 : cy;
    a = [x0 - ext, y];
    b = [x1 + ext, y];
  } else {
    // Corner to corner of the box, a little longer at both ends.
    const len = Math.hypot(w, h);
    const ux = w / len;
    const uy = h / len;
    const shift = off ? Math.min(w, h) * 0.22 : 0;
    // Perpendicular shift (toward the top right).
    const px = uy * shift;
    const py = -ux * shift;
    a = [x0 - ux * ext + px, y0 - uy * ext + py];
    b = [x1 + ux * ext + px, y1 + uy * ext + py];
  }
  return (
    <svg className={`tv-svg tv-shape ${small ? 'small' : ''}`} viewBox="-14 -14 148 148" width={170} role="img" aria-label="A shape with a dashed line">
      {shapeBody(shape)}
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#D7263D" strokeWidth={3.5} strokeDasharray="9 6" strokeLinecap="round" />
    </svg>
  );
}

// ---------- Bars to compare ----------

export function LengthsView({ v, small }: V<'lengths'>) {
  const max = Math.max(...v.items.map((i) => i.length), 1);
  if (v.vertical) {
    const colW = 96;
    const top = 10;
    const tallest = 200;
    const base = top + tallest;
    const W = v.items.length * colW + 20;
    const H = base + 36;
    return (
      <svg className={`tv-svg tv-lengths ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W} role="img" aria-label="Things to compare">
        {v.items.map((it, i) => {
          const h = (it.length / max) * tallest;
          const x = 10 + i * colW + colW / 2;
          return (
            <g key={i}>
              <rect x={x - 22} y={base - h} width={44} height={h} rx={6} fill={it.color} stroke={INK} strokeWidth={2.5} />
              <text x={x} y={base + 26} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={18} fill={INK}>
                {it.label}
              </text>
            </g>
          );
        })}
        <line x1={4} y1={base} x2={W - 4} y2={base} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      </svg>
    );
  }
  const labelW = 92;
  const barW = 380;
  const rowH = 46;
  const W = labelW + barW + 16;
  const H = v.items.length * rowH + 12;
  return (
    <svg className={`tv-svg tv-lengths ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W} role="img" aria-label="Things to compare">
      <line x1={labelW} y1={2} x2={labelW} y2={H - 2} stroke={INK} strokeWidth={2.5} strokeDasharray="6 4" />
      {v.items.map((it, i) => {
        const y = 8 + i * rowH;
        const len = (it.length / max) * barW;
        return (
          <g key={i}>
            <text x={labelW - 10} y={y + 20} textAnchor="end" dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={18} fill={INK}>
              {it.label}
            </text>
            <rect x={labelW} y={y + 6} width={len} height={28} rx={8} fill={it.color} stroke={INK} strokeWidth={2.5} />
          </g>
        );
      })}
    </svg>
  );
}

// ---------- Cubes and paper clips ----------

const CUBE_COLORS = ['#8FC1FF', '#FFB077'];

export function UnitsView({ v, small }: V<'units'>) {
  const u = Math.min(46, 460 / Math.max(1, v.length));
  const x0 = 14;
  const barY = 30;
  const barH = 30;
  const rowY = barY + barH + 12;
  const unitH = v.unit === 'cube' ? u : 22;
  const end = x0 + v.length * u;
  const W = Math.max(end + 14, 160);
  const H = rowY + unitH + 10;
  return (
    <svg className={`tv-svg tv-units ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W} role="img" aria-label={`A ${v.label.toLowerCase()} measured with ${v.unit === 'cube' ? 'cubes' : 'paper clips'}`}>
      <text x={x0} y={18} fontFamily={FONT} fontWeight={800} fontSize={17} fill={INK}>
        {v.label}
      </text>
      <rect x={x0} y={barY} width={end - x0} height={barH} rx={8} fill={ORANGE} stroke={INK} strokeWidth={2.5} />
      {[x0, end].map((x, i) => (
        <line key={i} x1={x} y1={barY - 4} x2={x} y2={H - 4} stroke="#8A97B5" strokeWidth={1.5} strokeDasharray="4 3" />
      ))}
      {Array.from({ length: v.length }, (_, i) => {
        const x = x0 + i * u;
        if (v.unit === 'cube') {
          return <rect key={i} x={x} y={rowY} width={u} height={u} fill={CUBE_COLORS[i % 2]} stroke={INK} strokeWidth={2} />;
        }
        // A paper clip: an outer loop and an inner loop.
        const cy = rowY + unitH / 2;
        return (
          <g key={i} fill="none" stroke="#4A5A7A" strokeWidth={2.2}>
            <rect x={x + 1.5} y={cy - 9} width={u - 3} height={18} rx={9} />
            <rect x={x + 7} y={cy - 4.5} width={Math.max(4, u - 16)} height={9} rx={4.5} />
          </g>
        );
      })}
    </svg>
  );
}

// ---------- Inch ruler ----------

const fracMark = (k: number, denom: number) => (k % denom === 0 ? 'whole' : denom === 4 && k % 2 === 0 ? 'half' : denom === 2 ? 'half' : 'quarter');

export function RulerView({ v, small }: V<'ruler'>) {
  const W = 620;
  const pad = 30;
  const unit = (W - 2 * pad) / v.inches;
  const x = (inch: number) => pad + inch * unit;
  const rowH = 44;
  const top = v.bars.length * rowH + 12;
  const rulerH = 58;
  const H = top + rulerH + 20;
  const marks = Array.from({ length: v.inches * v.denom + 1 }, (_, k) => k);
  const tick = { whole: 28, half: 19, quarter: 12 };
  return (
    <svg className={`tv-svg tv-ruler ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W} role="img" aria-label="An inch ruler">
      {v.bars.map((b, i) => {
        const y = 8 + i * rowH;
        const s = b.start ?? 0;
        const x1 = x(s);
        const x2 = x(s + b.length);
        return (
          <g key={i}>
            <text x={x1} y={y + 10} fontFamily={FONT} fontWeight={800} fontSize={15} fill={INK}>
              {b.label}
            </text>
            {[x1, x2].map((gx, j) => (
              <line key={j} x1={gx} y1={y + 16} x2={gx} y2={top} stroke="#8A97B5" strokeWidth={1.4} strokeDasharray="4 3" />
            ))}
            <rect x={x1} y={y + 16} width={x2 - x1} height={20} rx={5} fill={b.color} stroke={INK} strokeWidth={2} />
          </g>
        );
      })}
      <rect x={x(0) - 16} y={top} width={x(v.inches) - x(0) + 32} height={rulerH} rx={4} fill="#FFF1B8" stroke={INK} strokeWidth={2.5} />
      {marks.map((k) => {
        const kind = fracMark(k, v.denom);
        const mx = x(k / v.denom);
        return (
          <g key={k}>
            <line x1={mx} y1={top} x2={mx} y2={top + tick[kind]} stroke={INK} strokeWidth={kind === 'whole' ? 2.5 : 1.6} />
            {kind === 'whole' && (
              <text x={mx} y={top + 46} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={16} fill={INK}>
                {k / v.denom}
              </text>
            )}
          </g>
        );
      })}
      <text x={x(v.inches) + 16} y={top + rulerH + 15} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={13} fill="#5A6A8A">
        inches
      </text>
    </svg>
  );
}

// ---------- Picture graph ----------

/**
 * Rows of pictures in lined-up columns. n is the amount a row stands for; with `each`
 * one picture stands for `each`, so a row shows n / each pictures (a half picture for a half).
 */
export function PicGraphView({ v, small }: V<'picgraph'>) {
  const each = v.each ?? 1;
  const cols = Math.max(1, ...v.rows.map((r) => Math.ceil(r.n / each)));
  const sameEmoji = v.rows.every((r) => r.emoji === v.rows[0].emoji);
  return (
    <figure className={`tv-picgraph ${small ? 'small' : ''}`}>
      <figcaption className="tv-graph-title">{v.title}</figcaption>
      <table>
        <tbody>
          {v.rows.map((r, i) => {
            const whole = Math.floor(r.n / each);
            const half = r.n % each >= each / 2 && r.n % each > 0;
            return (
              <tr key={i}>
                <th scope="row">{r.label}</th>
                <td>
                  <div className="tv-pg-cells" style={{ gridTemplateColumns: `repeat(${cols}, 1.35em)` }} aria-label={`${r.label}: ${r.n}`}>
                    {Array.from({ length: whole }, (_, j) => (
                      <span key={j} aria-hidden="true">
                        {r.emoji}
                      </span>
                    ))}
                    {half && (
                      <span className="tv-pg-half" aria-hidden="true">
                        <span>{r.emoji}</span>
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {each > 1 && <p className="tv-pg-key">{sameEmoji ? `Key: each ${v.rows[0].emoji} = ${each}` : `Key: each picture = ${each}`}</p>}
    </figure>
  );
}

// ---------- Bar graph ----------

const BAR_COLORS = [BLUE, ORANGE, '#2E9E5B', '#8E5BD6', '#E5484D', '#0FA3B1'];

export function BarGraphView({ v, small }: V<'bargraph'>) {
  const W = 500;
  const left = 50;
  const right = 14;
  const top = 40;
  const bottom = 40;
  const ph = 250;
  const H = top + ph + bottom;
  const pw = W - left - right;
  const y = (n: number) => top + ph * (1 - n / v.max);
  const lines = Array.from({ length: Math.floor(v.max / v.step) + 1 }, (_, i) => i * v.step);
  const labelEvery = lines.length > 11 ? 2 : 1;
  const band = pw / Math.max(1, v.bars.length);
  const barW = Math.min(64, band * 0.56);
  return (
    <svg className={`tv-svg tv-bargraph ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W} role="img" aria-label={`Bar graph: ${v.title}`}>
      <text x={W / 2} y={24} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} fill={INK}>
        {v.title}
      </text>
      {lines.map((n, i) => (
        <g key={n}>
          <line x1={left} y1={y(n)} x2={W - right} y2={y(n)} stroke={GRID} strokeWidth={1.5} />
          {i % labelEvery === 0 && (
            <text x={left - 8} y={y(n)} textAnchor="end" dominantBaseline="central" fontFamily={FONT} fontWeight={700} fontSize={14} fill={INK}>
              {n.toLocaleString('en-US')}
            </text>
          )}
        </g>
      ))}
      {v.bars.map((b, i) => {
        const cx = left + band * i + band / 2;
        return (
          <g key={i}>
            <rect x={cx - barW / 2} y={y(b.n)} width={barW} height={y(0) - y(b.n)} fill={BAR_COLORS[i % BAR_COLORS.length]} stroke={INK} strokeWidth={2} />
            <text x={cx} y={top + ph + 24} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={15} fill={INK}>
              {b.label}
            </text>
          </g>
        );
      })}
      {/* Grid lines again, faint, across the bars so the tops are easy to read. */}
      {lines.map((n) => (
        <line key={`over${n}`} x1={left} y1={y(n)} x2={W - right} y2={y(n)} stroke={INK} strokeOpacity={0.18} strokeWidth={1} />
      ))}
      <line x1={left} y1={top - 6} x2={left} y2={y(0)} stroke={INK} strokeWidth={2.5} />
      <line x1={left} y1={y(0)} x2={W - right} y2={y(0)} stroke={INK} strokeWidth={2.5} />
    </svg>
  );
}
