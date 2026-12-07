// Part 0 pictures, the models children see in class (Eureka Math² uses them too, drawn here fresh):
// tape diagrams for story problems.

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
