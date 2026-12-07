// Part 0 pictures, the models children see in class (Eureka Math² uses them too, drawn here fresh):
// tape diagrams for story problems.

import { mixedLabel } from '../helpers';
import type { Visual } from '../types';
import { BLUE, INK, ORANGE, PALE } from './core';
import './d.css';

type V<K extends Visual['kind']> = { v: Extract<Visual, { kind: K }>; small?: boolean };

const FONT = 'Nunito, sans-serif';

// ---------- Tape diagram ----------

export function TapeView({ v, small }: V<'tape'>) {
  const left = v.rows.some((r) => r.label) ? 70 : 6;
  const width = 300;
  const rowH = 44;
  const gap = 18;
  const top = v.total ? 40 : 8;
  const longest = Math.max(...v.rows.map((r) => r.parts.reduce((a, p) => a + p.n, 0)), 1);
  const scale = width / longest;
  const H = top + v.rows.length * rowH + (v.rows.length - 1) * gap + 8;
  const W = left + width + 10;
  const firstLen = v.rows[0].parts.reduce((a, p) => a + p.n, 0) * scale;
  const say = v.rows.map((r) => `${r.label ? `${r.label}: ` : ''}${r.parts.map((p) => p.text).join(' and ')}`).join('; ');
  return (
    <svg className={`tv-svg tv-tape ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W * 1.1} role="img" aria-label={`A tape diagram. ${say}${v.total ? `. Total ${v.total}` : ''}`}>
      {v.total && (
        <g>
          <path d={`M${left + 2},${top - 8} v-10 H${left + firstLen - 2} v10`} fill="none" stroke={INK} strokeWidth={2} />
          <Label x={left + firstLen / 2} y={top - 28} text={v.total} />
        </g>
      )}
      {v.rows.map((row, r) => {
        const y = top + r * (rowH + gap);
        let x = left;
        return (
          <g key={r}>
            {row.label && (
              <text x={left - 8} y={y + rowH / 2} textAnchor="end" dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={16} fill={INK}>
                {row.label}
              </text>
            )}
            {row.parts.map((p, i) => {
              const w = Math.max(28, p.n * scale);
              const unknown = p.text === '?';
              const el = (
                <g key={i}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={rowH}
                    fill={unknown ? '#FFF1E3' : p.gap ? '#fff' : PALE}
                    stroke={unknown ? ORANGE : BLUE}
                    strokeWidth={2.5}
                    strokeDasharray={p.gap ? '6 4' : undefined}
                  />
                  <Label x={x + w / 2} y={y + rowH / 2} text={p.text} />
                </g>
              );
              x += w;
              return el;
            })}
          </g>
        );
      })}
    </svg>
  );
}

function Label({ x, y, text }: { x: number; y: number; text: string }) {
  const unknown = text === '?';
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={unknown ? 24 : 18} fill={unknown ? ORANGE : INK}>
      {text}
    </text>
  );
}

// ---------- Tally chart ----------

function Tallies({ n }: { n: number }) {
  const groups = [];
  for (let g = 0; g * 5 < n; g++) {
    const k = Math.min(5, n - g * 5);
    const x0 = g * 46;
    const sticks = [];
    for (let i = 0; i < Math.min(4, k); i++) sticks.push(<line key={i} x1={x0 + 6 + i * 8} y1={4} x2={x0 + 6 + i * 8} y2={30} stroke={INK} strokeWidth={3} strokeLinecap="round" />);
    if (k === 5) sticks.push(<line key="d" x1={x0} y1={26} x2={x0 + 36} y2={8} stroke={INK} strokeWidth={3} strokeLinecap="round" />);
    groups.push(<g key={g}>{sticks}</g>);
  }
  return <>{groups}</>;
}

export function TallyView({ v, small }: V<'tally'>) {
  const rowH = 44;
  const labelW = 130;
  const most = Math.max(...v.rows.map((r) => r.n), 1);
  const W = labelW + Math.ceil(most / 5) * 46 + 20;
  const top = 34;
  const H = top + v.rows.length * rowH + 4;
  return (
    <svg className={`tv-svg tv-tally ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W} role="img" aria-label={`Tally chart: ${v.title}. ${v.rows.map((r) => r.label).join(', ')}`}>
      <text x={W / 2} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={17} fill={INK}>
        {v.title}
      </text>
      {v.rows.map((r, i) => {
        const y = top + i * rowH;
        return (
          <g key={r.label}>
            <rect x={0} y={y} width={W} height={rowH} fill={i % 2 ? '#fff' : PALE} stroke="#C9D3E6" />
            <text x={10} y={y + rowH / 2} dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={17} fill={INK}>
              {r.emoji ? `${r.emoji} ` : ''}
              {r.label}
            </text>
            <g transform={`translate(${labelW + 6}, ${y + 5})`}>
              <Tallies n={r.n} />
            </g>
          </g>
        );
      })}
      <line x1={labelW} y1={top} x2={labelW} y2={H - 4} stroke="#C9D3E6" />
    </svg>
  );
}

// ---------- Line plot ----------

export function LinePlotView({ v, small }: V<'lineplot'>) {
  const ticks = (v.max - v.min) * v.denom;
  const step = 52;
  const left = 24;
  const W = left * 2 + ticks * step;
  const counts = new Map<number, number>();
  for (const m of v.marks) counts.set(m, (counts.get(m) ?? 0) + 1);
  const most = Math.max(...counts.values(), 1);
  const axisY = 40 + most * 22;
  const H = axisY + 50;
  const items = [];
  for (let t = 0; t <= ticks; t++) {
    const units = v.min * v.denom + t;
    const x = left + t * step;
    const whole = units % v.denom === 0;
    items.push(<line key={`t${t}`} x1={x} y1={axisY - 7} x2={x} y2={axisY + 7} stroke={INK} strokeWidth={whole ? 3 : 2} />);
    items.push(
      <text key={`l${t}`} x={x} y={axisY + 26} textAnchor="middle" fontFamily={FONT} fontWeight={whole ? 800 : 700} fontSize={whole ? 17 : 13} fill={INK}>
        {mixedLabel(units, v.denom)}
      </text>,
    );
    const c = counts.get(units) ?? 0;
    for (let k = 0; k < c; k++)
      items.push(
        <text key={`x${t}-${k}`} x={x} y={axisY - 18 - k * 22} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={900} fontSize={20} fill={BLUE}>
          ✕
        </text>,
      );
  }
  return (
    <svg className={`tv-svg tv-lineplot ${small ? 'small' : ''}`} viewBox={`0 0 ${W} ${H}`} width={W} role="img" aria-label={`Line plot: ${v.title}, in ${v.unit}`}>
      <text x={W / 2} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={16} fill={INK}>
        {v.title}
      </text>
      <line x1={left - 10} y1={axisY} x2={W - left + 10} y2={axisY} stroke={INK} strokeWidth={3} />
      {items}
      <text x={W / 2} y={H - 4} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={13} fill="#5b6478">
        {v.unit}
      </text>
    </svg>
  );
}

// ---------- L shape (area of a composite shape) ----------

export function LShapeView({ v, small }: V<'lshape'>) {
  const W = 230;
  const H = 170;
  const x0 = 70;
  const y0 = 34;
  const cutW = (W * v.cw) / v.w;
  const cutH = (H * v.ch) / v.h;
  const d = `M${x0},${y0} H${x0 + W - cutW} V${y0 + cutH} H${x0 + W} V${y0 + H} H${x0} Z`;
  const L = (x: number, y: number, n: number, anchor: 'start' | 'middle' | 'end' = 'middle') => (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={16} fill={INK}>
      {n} {v.unit}
    </text>
  );
  return (
    <svg className={`tv-svg tv-lshape ${small ? 'small' : ''}`} viewBox={`0 0 ${x0 + W + 90} ${y0 + H + 34}`} width={(x0 + W + 90) * 1.05} role="img" aria-label={`An L shape. Sides ${v.w}, ${v.h}, ${v.w - v.cw}, ${v.h - v.ch}, ${v.cw} and ${v.ch} ${v.unit}`}>
      <path d={d} fill={PALE} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {L(x0 + W / 2, y0 + H + 18, v.w)}
      {L(x0 - 8, y0 + H / 2, v.h, 'end')}
      {L(x0 + (W - cutW) / 2, y0 - 14, v.w - v.cw)}
      {L(x0 + W + 8, y0 + cutH + (H - cutH) / 2, v.h - v.ch, 'start')}
      {L(x0 + W - cutW / 2, y0 + cutH + 14, v.cw)}
      {L(x0 + W - cutW + 6, y0 + cutH / 2, v.ch, 'start')}
    </svg>
  );
}
