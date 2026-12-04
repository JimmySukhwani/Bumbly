// Pictures shared by many topics: things to count, ten frames, a row with a blank,
// a clock, arrays and equal groups, fraction shapes and number lines.
// All draw the same on screen and on paper (SVG or plain HTML, no hover states).

import { Fragment, type ReactNode } from 'react';
import type { Visual } from '../types';

type V<K extends Visual['kind']> = { v: Extract<Visual, { kind: K }>; small?: boolean };

export const INK = '#1B2540';
export const BLUE = '#2457D6';
export const ORANGE = '#FF9F43';
export const PALE = '#E8EEFB';

/** Text where "3/4" is drawn as a stacked fraction. */
export function FracText({ text }: { text: string }) {
  const parts = text.split(/(\d+\/\d+)/);
  return (
    <>
      {parts.map((p, i) => {
        const m = /^(\d+)\/(\d+)$/.exec(p);
        if (!m) return <Fragment key={i}>{p}</Fragment>;
        return (
          <span key={i} className="frac" aria-label={`${m[1]} over ${m[2]}`}>
            <span className="frac-n">{m[1]}</span>
            <span className="frac-d">{m[2]}</span>
          </span>
        );
      })}
    </>
  );
}

// ---------- Things to count ----------

export function ObjectsView({ v, small }: V<'objects'>) {
  return (
    <div className={`tv-objects ${small ? 'small' : ''} ${v.groups.length > 1 ? 'many' : ''}`}>
      {v.groups.map((g, gi) => (
        <figure key={gi} className="tv-group">
          <div className={`tv-things ${g.n > 10 ? 'tens' : ''}`} aria-label={`${g.n} ${g.label ?? ''}`.trim()}>
            {Array.from({ length: g.n }, (_, i) => (
              <span key={i} aria-hidden="true">
                {g.emoji}
              </span>
            ))}
          </div>
          {g.label && <figcaption>{g.label}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

export function SceneView({ v, small }: V<'scene'>) {
  return (
    <figure className={`tv-scene ${small ? 'small' : ''}`}>
      <span aria-hidden="true">{v.emoji}</span>
      {v.caption && <figcaption>{v.caption}</figcaption>}
    </figure>
  );
}

export function SequenceView({ v }: V<'sequence'>) {
  return (
    <div className="tv-sequence">
      {v.items.map((x, i) => (
        <span key={i} className={`tv-seq-box ${x === '?' ? 'blank' : ''} ${/^\d/.test(x) ? 'num' : ''}`}>
          {x}
        </span>
      ))}
    </div>
  );
}

// ---------- Ten frames ----------

export function TenFramesView({ v, small }: V<'tenframes'>) {
  const frames = Math.max(1, Math.ceil(v.n / 10));
  const cell = 34;
  const w = 5 * cell;
  const h = 2 * cell;
  const gap = 14;
  return (
    <svg className={`tv-svg ${small ? 'small' : ''}`} viewBox={`-2 -2 ${frames * w + (frames - 1) * gap + 4} ${h + 4}`} width={frames * w * 1.3} role="img" aria-label={`${v.n} dots`}>
      {Array.from({ length: frames }, (_, f) => (
        <g key={f} transform={`translate(${f * (w + gap)},0)`}>
          {Array.from({ length: 10 }, (_, i) => {
            const x = (i % 5) * cell;
            const y = Math.floor(i / 5) * cell;
            const filled = f * 10 + i < v.n;
            return (
              <g key={i}>
                <rect x={x} y={y} width={cell} height={cell} fill="#fff" stroke={INK} strokeWidth={2} />
                {filled && <circle cx={x + cell / 2} cy={y + cell / 2} r={cell * 0.32} fill={f === 0 ? BLUE : ORANGE} />}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

// ---------- Clock ----------

export function ClockView({ v, small }: V<'clock'>) {
  const hourAngle = ((v.h % 12) + v.m / 60) * 30;
  const minAngle = v.m * 6;
  const hand = (angle: number, len: number) => {
    const r = (angle - 90) * (Math.PI / 180);
    return { x2: 100 + len * Math.cos(r), y2: 100 + len * Math.sin(r) };
  };
  return (
    <svg className={`tv-svg tv-clock ${small ? 'small' : ''}`} viewBox="0 0 200 200" width={200} role="img" aria-label="A clock">
      <circle cx={100} cy={100} r={94} fill="#fff" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 60 }, (_, i) => {
        const r = (i * 6 - 90) * (Math.PI / 180);
        const big = i % 5 === 0;
        const r1 = big ? 80 : 85;
        return <line key={i} x1={100 + r1 * Math.cos(r)} y1={100 + r1 * Math.sin(r)} x2={100 + 90 * Math.cos(r)} y2={100 + 90 * Math.sin(r)} stroke={INK} strokeWidth={big ? 3 : 1.3} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const r = (n * 30 - 90) * (Math.PI / 180);
        return (
          <text key={n} x={100 + 66 * Math.cos(r)} y={100 + 66 * Math.sin(r)} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} fill={INK} fontFamily="Nunito, sans-serif">
            {n}
          </text>
        );
      })}
      <line x1={100} y1={100} {...hand(hourAngle, 44)} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <line x1={100} y1={100} {...hand(minAngle, 72)} stroke={BLUE} strokeWidth={5} strokeLinecap="round" />
      <circle cx={100} cy={100} r={6} fill={INK} />
    </svg>
  );
}

// ---------- Arrays and equal groups ----------

export function ArrayView({ v, small }: V<'array'>) {
  const cell = 30;
  if (v.emoji) {
    return (
      <div className={`tv-array ${small ? 'small' : ''}`} style={{ gridTemplateColumns: `repeat(${v.cols}, 1fr)` }} aria-label={`${v.rows} rows of ${v.cols}`}>
        {Array.from({ length: v.rows * v.cols }, (_, i) => (
          <span key={i} aria-hidden="true">
            {v.emoji}
          </span>
        ))}
      </div>
    );
  }
  return (
    <svg className={`tv-svg ${small ? 'small' : ''}`} viewBox={`0 0 ${v.cols * cell} ${v.rows * cell}`} width={v.cols * cell * 1.2} role="img" aria-label={`${v.rows} rows of ${v.cols}`}>
      {Array.from({ length: v.rows * v.cols }, (_, i) => (
        <circle key={i} cx={(i % v.cols) * cell + cell / 2} cy={Math.floor(i / v.cols) * cell + cell / 2} r={cell * 0.34} fill={BLUE} />
      ))}
    </svg>
  );
}

export function EqualGroupsView({ v, small }: V<'equalgroups'>) {
  return (
    <div className={`tv-groups ${small ? 'small' : ''}`} aria-label={`${v.groups} groups of ${v.each}`}>
      {Array.from({ length: v.groups }, (_, g) => (
        <div key={g} className="tv-eq-group">
          {Array.from({ length: v.each }, (_, i) => (
            <span key={i} aria-hidden="true">
              {v.emoji}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

// ---------- Fraction shapes ----------

/** Unequal cuts that still look deliberate: widths that add to 1. */
function unequalWeights(parts: number): number[] {
  const w = Array.from({ length: parts }, (_, i) => (i % 2 === 0 ? 1.7 : 0.8));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / sum);
}

export function PartsView({ v, small }: V<'parts'>) {
  const weights = v.equal ? Array(v.parts).fill(1 / v.parts) : unequalWeights(v.parts);
  const fill = (i: number) => (i < v.shaded ? BLUE : '#fff');
  let body: ReactNode;
  if (v.shape === 'circle') {
    let start = -90;
    body = (
      <>
        {weights.map((w, i) => {
          const a0 = (start * Math.PI) / 180;
          const a1 = ((start + w * 360) * Math.PI) / 180;
          start += w * 360;
          const large = w > 0.5 ? 1 : 0;
          if (v.parts === 1) return <circle key={i} cx={60} cy={60} r={54} fill={fill(i)} stroke={INK} strokeWidth={3} />;
          const d = `M60,60 L${60 + 54 * Math.cos(a0)},${60 + 54 * Math.sin(a0)} A54,54 0 ${large} 1 ${60 + 54 * Math.cos(a1)},${60 + 54 * Math.sin(a1)} Z`;
          return <path key={i} d={d} fill={fill(i)} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
        })}
      </>
    );
    return (
      <svg className={`tv-svg tv-parts ${small ? 'small' : ''}`} viewBox="0 0 120 120" width={130} role="img" aria-label={`A circle in ${v.parts} parts, ${v.shaded} shaded`}>
        {body}
      </svg>
    );
  }
  const W = v.shape === 'square' ? 110 : 160;
  const H = v.shape === 'square' ? 110 : 80;
  // A square in 4 equal parts is drawn as 2 by 2; everything else as strips.
  if (v.shape === 'square' && v.parts === 4 && v.equal) {
    body = [0, 1, 2, 3].map((i) => <rect key={i} x={5 + (i % 2) * 55} y={5 + Math.floor(i / 2) * 55} width={55} height={55} fill={fill(i)} stroke={INK} strokeWidth={3} />);
  } else {
    let x = 5;
    body = weights.map((w, i) => {
      const width = w * W;
      const r = <rect key={i} x={x} y={5} width={width} height={H} fill={fill(i)} stroke={INK} strokeWidth={3} />;
      x += width;
      return r;
    });
  }
  return (
    <svg className={`tv-svg tv-parts ${small ? 'small' : ''}`} viewBox={`0 0 ${W + 10} ${H + 10}`} width={(W + 10) * 1.1} role="img" aria-label={`A shape in ${v.parts} parts, ${v.shaded} shaded`}>
      {body}
    </svg>
  );
}

// ---------- Number line ----------

function fracLabel(k: number, den: number): string {
  if (k % den === 0) return String(k / den);
  return `${k}/${den}`;
}

export function NumberLineView({ v, small }: V<'numberline'>) {
  const W = 600;
  const pad = 36;
  const den = v.denom;
  const span = v.max - v.min;
  const x = (n: number) => pad + ((n - v.min) / span) * (W - 2 * pad);
  const ticks: number[] = [];
  if (den) for (let k = Math.round(v.min * den); k <= Math.round(v.max * den); k++) ticks.push(k / den);
  else for (let n = v.min; n <= v.max + 1e-9; n += v.step) ticks.push(Math.round(n * 1000) / 1000);
  const labelled = (n: number, i: number) =>
    v.labels === 'all' ? true : v.labels === 'ends' ? i === 0 || i === ticks.length - 1 : v.labels.some((l) => Math.abs(l - n) < 1e-9);
  return (
    <svg className={`tv-svg tv-line ${small ? 'small' : ''}`} viewBox={`0 0 ${W} 96`} width={W} role="img" aria-label="A number line">
      <line x1={pad - 18} y1={40} x2={W - pad + 18} y2={40} stroke={INK} strokeWidth={3} />
      <path d={`M${pad - 24},40 l10,-7 v14 z M${W - pad + 24},40 l-10,-7 v14 z`} fill={INK} />
      {ticks.map((n, i) => {
        const whole = !den || Math.abs(n - Math.round(n)) < 1e-9;
        return (
          <g key={i}>
            <line x1={x(n)} y1={whole ? 28 : 32} x2={x(n)} y2={whole ? 52 : 48} stroke={INK} strokeWidth={whole ? 3 : 2} />
            {labelled(n, i) &&
              (den && !whole ? (
                <g fontFamily="Nunito, sans-serif" fontWeight={700} fontSize={15} fill={INK} textAnchor="middle">
                  <text x={x(n)} y={68}>
                    {Math.round(n * den)}
                  </text>
                  <line x1={x(n) - 8} y1={73} x2={x(n) + 8} y2={73} stroke={INK} strokeWidth={1.6} />
                  <text x={x(n)} y={89}>
                    {den}
                  </text>
                </g>
              ) : (
                <text x={x(n)} y={76} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={700} fontSize={17} fill={INK}>
                  {den ? fracLabel(Math.round(n * den), den) : n.toLocaleString('en-US')}
                </text>
              ))}
          </g>
        );
      })}
      {v.point !== undefined && <circle cx={x(v.point)} cy={40} r={9} fill={ORANGE} stroke={INK} strokeWidth={2} />}
    </svg>
  );
}
