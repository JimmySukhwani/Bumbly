// Grades 4–5 pictures: place value chart with disks, area model, angle with a protractor,
// coordinate grid and a box made of unit cubes. Drawn fresh, in the style of the models classes use.

import type { Visual } from '../types';
import { BLUE, INK, ORANGE, PALE } from './core';
import './e.css';

type V<K extends Visual['kind']> = { v: Extract<Visual, { kind: K }>; small?: boolean };
const FONT = 'Nunito, sans-serif';
const T = ({ x, y, s, size = 15, weight = 800, anchor = 'middle', fill = INK }: { x: number; y: number; s: string; size?: number; weight?: number; anchor?: 'start' | 'middle' | 'end'; fill?: string }) => (
  <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontFamily={FONT} fontWeight={weight} fontSize={size} fill={fill}>
    {s}
  </text>
);

// ---------- Place value chart with disks ----------

const DISK_VALUE: Record<string, string> = { millions: '1M', 'hundred thousands': '100K', 'ten thousands': '10K', thousands: '1,000', hundreds: '100', tens: '10', ones: '1', tenths: '0.1', hundredths: '0.01', thousandths: '0.001' };

export function PvChartView({ v, small }: V<'pvchart'>) {
  const colW = 96;
  const head = 40;
  const rows = Math.max(...v.counts.map((c) => Math.ceil(c / 3)), 1);
  const H = head + rows * 30 + 14;
  const W = v.places.length * colW;
  return (
    <svg className={`tv-svg tv-pv ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W} role="img" aria-label={`Place value chart: ${v.places.map((p, i) => `${v.counts[i]} ${p}`).join(', ')}`}>
      {v.places.map((p, i) => {
        const x = i * colW;
        const disks = [];
        for (let k = 0; k < v.counts[i]; k++) {
          const cx = x + 20 + (k % 3) * 28;
          const cy = head + 18 + Math.floor(k / 3) * 30;
          disks.push(
            <g key={k}>
              <circle cx={cx} cy={cy} r={13} fill={i % 2 ? '#FFE9C7' : PALE} stroke={i % 2 ? ORANGE : BLUE} strokeWidth={2} />
              <T x={cx} y={cy} s={DISK_VALUE[p] ?? ''} size={DISK_VALUE[p]?.length > 3 ? 8 : 10} />
            </g>,
          );
        }
        return (
          <g key={p}>
            <rect x={x} y={0} width={colW} height={H} fill="#fff" stroke="#C9D3E6" strokeWidth={1.5} />
            <rect x={x} y={0} width={colW} height={head} fill={PALE} stroke="#C9D3E6" strokeWidth={1.5} />
            <T x={x + colW / 2} y={head / 2} s={p} size={p.length > 10 ? 11 : 13} />
            {disks}
          </g>
        );
      })}
    </svg>
  );
}

// ---------- Area model ----------

export function AreaModelView({ v, small }: V<'areamodel'>) {
  const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const W = 300;
  const H = v.rows.length > 1 ? 170 : 110;
  const left = 56;
  const top = 30;
  // Widths roughly to scale, but no part thinner than 60.
  const widths = scaled(v.cols, W);
  const heights = scaled(v.rows, H);
  const xs = widths.map((_, i) => left + total(widths.slice(0, i)));
  const ys = heights.map((_, i) => top + total(heights.slice(0, i)));
  return (
    <svg className={`tv-svg tv-area ${small ? 'small' : ''}`} viewBox={`0 0 ${left + W + 10} ${top + H + 10}`} width={(left + W + 10) * 1.05} role="img" aria-label={`Area model: ${v.rows.join(' + ')} by ${v.cols.join(' + ')}`}>
      {v.cols.map((c, i) => (
        <T key={`c${i}`} x={xs[i] + widths[i] / 2} y={top - 14} s={c.toLocaleString('en-US')} />
      ))}
      {v.rows.map((r, j) => (
        <T key={`r${j}`} x={left - 8} y={ys[j] + heights[j] / 2} s={r.toLocaleString('en-US')} anchor="end" />
      ))}
      {v.rows.map((_, j) =>
        v.cols.map((_, i) => {
          const cell = v.cells[j]?.[i] ?? '';
          return (
            <g key={`${j}-${i}`}>
              <rect x={xs[i]} y={ys[j]} width={widths[i]} height={heights[j]} fill={(i + j) % 2 ? '#fff' : PALE} stroke={INK} strokeWidth={2} />
              <T x={xs[i] + widths[i] / 2} y={ys[j] + heights[j] / 2} s={cell} size={cell === '?' ? 22 : 16} fill={cell === '?' ? ORANGE : INK} />
            </g>
          );
        }),
      )}
    </svg>
  );
}

function scaled(parts: number[], size: number): number[] {
  const sum = parts.reduce((a, b) => a + b, 0) || 1;
  const min = Math.min(70, size / parts.length);
  const raw = parts.map((p) => Math.max(min, (p / sum) * size));
  const k = size / raw.reduce((a, b) => a + b, 0);
  return raw.map((r) => r * k);
}

// ---------- Angle with a protractor ----------

export function AngleView({ v, small }: V<'angle'>) {
  const cx = 160;
  const cy = 150;
  const R = 120;
  const rad = (d: number) => (d * Math.PI) / 180;
  const end = { x: cx + R * Math.cos(rad(v.deg)), y: cy - R * Math.sin(rad(v.deg)) };
  const arcR = 34;
  const arcEnd = { x: cx + arcR * Math.cos(rad(v.deg)), y: cy - arcR * Math.sin(rad(v.deg)) };
  const ticks = [];
  if (v.protractor)
    for (let d = 0; d <= 180; d += 10) {
      const r1 = R + 4;
      const r2 = d % 30 === 0 ? R + 16 : R + 10;
      ticks.push(
        <line key={d} x1={cx + r1 * Math.cos(rad(d))} y1={cy - r1 * Math.sin(rad(d))} x2={cx + r2 * Math.cos(rad(d))} y2={cy - r2 * Math.sin(rad(d))} stroke="#5b6478" strokeWidth={1.5} />,
      );
      if (d % 30 === 0) ticks.push(<T key={`l${d}`} x={cx + (R + 30) * Math.cos(rad(d))} y={cy - (R + 30) * Math.sin(rad(d))} s={String(d)} size={12} weight={700} fill="#5b6478" />);
    }
  return (
    <svg className={`tv-svg tv-angle ${small ? 'small' : ''}`} viewBox="0 -22 320 197" width={330} role="img" aria-label={v.protractor ? `An angle on a protractor` : `An angle`}>
      {v.protractor && <path d={`M${cx - R - 4},${cy} A${R + 4},${R + 4} 0 0 1 ${cx + R + 4},${cy}`} fill="#F4F7FD" stroke="#9AA8C4" strokeWidth={1.5} />}
      {ticks}
      <path d={`M${cx + arcR},${cy} A${arcR},${arcR} 0 0 0 ${arcEnd.x},${arcEnd.y}`} fill="none" stroke={ORANGE} strokeWidth={3} />
      <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke={BLUE} strokeWidth={4} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={5} fill={INK} />
    </svg>
  );
}

// ---------- Coordinate grid ----------

export function CoordsView({ v, small }: V<'coords'>) {
  const cell = 26;
  const left = 30;
  const top = 26;
  const size = v.max * cell;
  const X = (x: number) => left + x * cell;
  const Y = (y: number) => top + size - y * cell;
  const lines = [];
  for (let i = 0; i <= v.max; i++) {
    lines.push(<line key={`v${i}`} x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(v.max)} stroke="#D5DEEE" />);
    lines.push(<line key={`h${i}`} x1={X(0)} y1={Y(i)} x2={X(v.max)} y2={Y(i)} stroke="#D5DEEE" />);
    lines.push(<T key={`xl${i}`} x={X(i)} y={Y(0) + 14} s={String(i)} size={11} weight={700} />);
    if (i) lines.push(<T key={`yl${i}`} x={X(0) - 12} y={Y(i)} s={String(i)} size={11} weight={700} />);
  }
  return (
    <svg className={`tv-svg tv-coords ${small ? 'small' : ''}`} viewBox={`0 0 ${left + size + 20} ${top + size + 30}`} width={left + size + 20} role="img" aria-label={`A coordinate grid with points ${v.points.map((p) => p.label).join(', ')}`}>
      {lines}
      <line x1={X(0)} y1={Y(0)} x2={X(v.max) + 8} y2={Y(0)} stroke={INK} strokeWidth={2.5} />
      <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(v.max) - 8} stroke={INK} strokeWidth={2.5} />
      {v.points.map((p) => (
        <g key={p.label}>
          <circle cx={X(p.x)} cy={Y(p.y)} r={6} fill={ORANGE} stroke={INK} strokeWidth={1.5} />
          <T x={X(p.x) + 12} y={Y(p.y) - 12} s={p.label} size={15} />
        </g>
      ))}
    </svg>
  );
}

// ---------- A box of unit cubes ----------

export function PrismView({ v, small }: V<'prism'>) {
  const s = Math.min(34, 190 / Math.max(v.l + v.w * 0.6, v.h + v.w * 0.5));
  const dx = s * 0.55;
  const dy = s * 0.45;
  const ox = 50;
  const oy = 20 + v.w * dy + v.h * s;
  // Front face corner (x, y) for cube column i, layer k (bottom = 0), depth j (front = 0).
  const P = (i: number, j: number, k: number) => [ox + i * s + j * dx, oy - k * s - j * dy] as const;
  const poly = (pts: (readonly [number, number])[], fill: string, key: string) => <polygon key={key} points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={INK} strokeWidth={v.cubes ? 1.2 : 2.5} strokeLinejoin="round" />;
  const faces = [];
  if (v.cubes) {
    // Front, top and right faces of the visible cubes.
    for (let k = 0; k < v.h; k++) for (let i = 0; i < v.l; i++) faces.push(poly([P(i, 0, k), P(i + 1, 0, k), P(i + 1, 0, k + 1), P(i, 0, k + 1)], PALE, `f${i}-${k}`));
    for (let j = 0; j < v.w; j++) for (let i = 0; i < v.l; i++) faces.push(poly([P(i, j, v.h), P(i + 1, j, v.h), P(i + 1, j + 1, v.h), P(i, j + 1, v.h)], '#FFE9C7', `t${i}-${j}`));
    for (let j = 0; j < v.w; j++) for (let k = 0; k < v.h; k++) faces.push(poly([P(v.l, j, k), P(v.l, j + 1, k), P(v.l, j + 1, k + 1), P(v.l, j, k + 1)], '#C9D8F7', `r${j}-${k}`));
  } else {
    faces.push(poly([P(0, 0, 0), P(v.l, 0, 0), P(v.l, 0, v.h), P(0, 0, v.h)], PALE, 'f'));
    faces.push(poly([P(0, 0, v.h), P(v.l, 0, v.h), P(v.l, v.w, v.h), P(0, v.w, v.h)], '#FFE9C7', 't'));
    faces.push(poly([P(v.l, 0, 0), P(v.l, v.w, 0), P(v.l, v.w, v.h), P(v.l, 0, v.h)], '#C9D8F7', 'r'));
  }
  const u = v.unit ? ` ${v.unit}` : '';
  const [bx, by] = P(v.l / 2, 0, 0);
  const [hx, hy] = P(0, 0, v.h / 2);
  const [wx, wy] = P(v.l, v.w / 2, 0);
  const W = ox + v.l * s + v.w * dx + 70;
  const H = oy + 34;
  return (
    <svg className={`tv-svg tv-prism ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W * 1.1} role="img" aria-label={v.labels ? `A box ${v.l} by ${v.w} by ${v.h}${u}` : 'A box made of unit cubes'}>
      {faces}
      {v.labels && (
        <>
          <T x={bx} y={by + 16} s={`${v.l}${u}`} />
          <T x={hx - 8} y={hy} s={`${v.h}${u}`} anchor="end" />
          <T x={wx + 10} y={wy + 6} s={`${v.w}${u}`} anchor="start" />
        </>
      )}
    </svg>
  );
}
