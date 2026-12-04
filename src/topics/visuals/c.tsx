// Batch C pictures: area grids, labelled rectangles and polygons (area and perimeter).
// Plain SVG with clean outlines, so they print the same as on screen. Side lengths
// are labels, not to scale; nothing in the picture gives the answer away.

import type { Visual } from '../types';
import { BLUE, INK, ORANGE, PALE } from './core';
import './c.css';

type V<K extends Visual['kind']> = { v: Extract<Visual, { kind: K }>; small?: boolean };

const FONT = 'Nunito, sans-serif';
const SHADE = '#A9C1F5';
const GRIDLINE = '#8C99B8';

// ---------- Square grid (area by counting) ----------

export function GridView({ v, small }: V<'grid'>) {
  const cell = 32;
  const shaded = new Set((v.cells ?? []).map(([c, r]) => `${c},${r}`));
  const isShaded = (c: number, r: number) => (v.cells ? shaded.has(`${c},${r}`) : c >= 0 && r >= 0 && c < v.w && r < v.h);
  const cells = [];
  const edges = [];
  for (let r = 0; r < v.h; r++) {
    for (let c = 0; c < v.w; c++) {
      const on = isShaded(c, r);
      const x = c * cell;
      const y = r * cell;
      cells.push(<rect key={`${c},${r}`} x={x} y={y} width={cell} height={cell} fill={on ? SHADE : '#fff'} stroke={GRIDLINE} strokeWidth={1.2} />);
      if (!on) continue;
      // A dark outline around the shaded shape: every shaded edge next to an unshaded square.
      if (!isShaded(c, r - 1)) edges.push(`M${x},${y}h${cell}`);
      if (!isShaded(c, r + 1)) edges.push(`M${x},${y + cell}h${cell}`);
      if (!isShaded(c - 1, r)) edges.push(`M${x},${y}v${cell}`);
      if (!isShaded(c + 1, r)) edges.push(`M${x + cell},${y}v${cell}`);
    }
  }
  const W = v.w * cell;
  const H = v.h * cell;
  return (
    <svg className={`tv-svg tv-grid ${small ? 'small' : ''}`} viewBox={`-3 -3 ${W + 6} ${H + 6}`} width={(W + 6) * 1.15} role="img" aria-label={`A grid of squares, ${v.w} across and ${v.h} down, some shaded`}>
      {cells}
      <path d={edges.join('')} stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
    </svg>
  );
}

// ---------- Rectangle with labelled sides ----------

function SideLabel({ x, y, text, anchor = 'middle' }: { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end' }) {
  const unknown = text === '?';
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={unknown ? 26 : 19} fill={unknown ? ORANGE : INK}>
      {text}
    </text>
  );
}

export function RectView({ v, small }: V<'rect'>) {
  // Roughly to proportion, but never a sliver: the aspect ratio is capped.
  const ratio = Math.min(2.4, Math.max(0.55, v.w / v.h));
  const RW = ratio >= 1 ? 220 : Math.max(90, 160 * ratio);
  const RH = ratio >= 1 ? Math.max(80, 220 / ratio) : 160;
  const left = 78;
  const top = 36;
  const label = (n: number, side: 'w' | 'h') => (v.hide === side ? '?' : `${n} ${v.unit}`);
  const W = left + RW + 16;
  const H = top + RH + 14;
  const corner = 12;
  return (
    <svg className={`tv-svg tv-rect ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W * 1.1} role="img" aria-label={`A rectangle with sides ${label(v.w, 'w')} and ${label(v.h, 'h')}`}>
      <rect x={left} y={top} width={RW} height={RH} fill={PALE} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {/* Square-corner marks: it is a rectangle. */}
      <path d={`M${left + corner},${top} v${corner} h${-corner}`} fill="none" stroke={BLUE} strokeWidth={1.6} />
      <path d={`M${left + RW - corner},${top + RH} v${-corner} h${corner}`} fill="none" stroke={BLUE} strokeWidth={1.6} />
      <SideLabel x={left + RW / 2} y={top - 17} text={label(v.w, 'w')} />
      <SideLabel x={left - 10} y={top + RH / 2} text={label(v.h, 'h')} anchor="end" />
    </svg>
  );
}

// ---------- Polygon with labelled sides ----------

/** Small fixed nudges so the shape looks hand-drawn, not perfectly regular (pure: same every time). */
const JITTER: Record<number, number[]> = {
  3: [0, 9, -12],
  4: [8, -6, 10, -12],
  5: [0, 10, -8, 12, -6],
  6: [6, -8, 10, -4, 8, -10],
};
const STRETCH = [1, 0.93, 1.04, 0.95, 1, 0.92];

export function PolygonView({ v, small }: V<'polygon'>) {
  const n = v.sides.length;
  const rx = 100;
  const ry = 72;
  // Odd counts point up; even counts sit on a flat edge.
  const start = n % 2 === 1 ? -90 : -90 - 180 / n;
  const pts = v.sides.map((_, i) => {
    const a = ((start + (360 * i) / n + (JITTER[n]?.[i] ?? 0)) * Math.PI) / 180;
    const k = STRETCH[i % STRETCH.length];
    return [rx * k * Math.cos(a), ry * k * Math.sin(a)] as const;
  });
  const labels = v.sides.map((len, i) => {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    // Push the label outward, square to the side.
    let nx = y2 - y1;
    let ny = -(x2 - x1);
    if (nx * mx + ny * my < 0) [nx, ny] = [-nx, -ny];
    const d = Math.hypot(nx, ny) || 1;
    nx /= d;
    ny /= d;
    const x = mx + nx * 14;
    const y = my + ny * 16;
    const anchor = nx > 0.35 ? 'start' : nx < -0.35 ? 'end' : 'middle';
    return <SideLabel key={i} x={x} y={y} text={v.hide === i ? '?' : `${len} ${v.unit}`} anchor={anchor} />;
  });
  return (
    <svg className={`tv-svg tv-poly ${small ? 'small' : ''}`} viewBox="-180 -112 360 224" width={380} role="img" aria-label={`A shape with ${n} sides: ${v.sides.map((s, i) => (v.hide === i ? 'unknown' : `${s} ${v.unit}`)).join(', ')}`}>
      <polygon points={pts.map(([x, y]) => `${x},${y}`).join(' ')} fill={PALE} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {labels}
    </svg>
  );
}
