// Batch A pictures: money (coins and bills), base-ten blocks, pairs (odd and even).
// Plain SVG and HTML, so they look the same on screen and on a printed worksheet.

import type { CoinId, Visual } from '../types';
import { BLUE, INK, ORANGE } from './core';
import './a.css';

type V<K extends Visual['kind']> = { v: Extract<Visual, { kind: K }>; small?: boolean };

const FONT = 'Nunito, sans-serif';

// ---------- Money ----------

/** Real sizes in mm (dime < penny < nickel < quarter), the name printed on each, and colors. */
const COIN: Record<CoinId, { mm: number; label: string; fill: string; edge: string; ridged: boolean }> = {
  dime: { mm: 17.9, label: 'DIME', fill: '#DADFE6', edge: '#5F6B7A', ridged: true },
  penny: { mm: 19.05, label: 'PENNY', fill: '#D9925C', edge: '#8A4B22', ridged: false },
  nickel: { mm: 21.2, label: 'NICKEL', fill: '#C9CED6', edge: '#5F6B7A', ridged: false },
  quarter: { mm: 24.26, label: 'QUARTER', fill: '#E1E5EB', edge: '#5F6B7A', ridged: true },
};

const COIN_ORDER: CoinId[] = ['quarter', 'dime', 'nickel', 'penny'];
const COIN_PLURAL: Record<CoinId, string> = { penny: 'pennies', nickel: 'nickels', dime: 'dimes', quarter: 'quarters' };

function Coin({ c, small, named = true }: { c: CoinId; small?: boolean; named?: boolean }) {
  const k = COIN[c];
  const px = k.mm * (small ? 2.1 : 3.1);
  return (
    <svg className="tv-coin" viewBox="0 0 100 100" width={px} height={px} role="img" aria-label={c}>
      <circle cx={50} cy={50} r={47} fill={k.fill} stroke={k.edge} strokeWidth={4} />
      {k.ridged &&
        Array.from({ length: 48 }, (_, i) => {
          const a = (i * 7.5 * Math.PI) / 180;
          return <line key={i} x1={50 + 41 * Math.cos(a)} y1={50 + 41 * Math.sin(a)} x2={50 + 47 * Math.cos(a)} y2={50 + 47 * Math.sin(a)} stroke={k.edge} strokeWidth={2} />;
        })}
      <circle cx={50} cy={50} r={37} fill="none" stroke={k.edge} strokeWidth={2} opacity={0.6} />
      {named && (
        <text x={50} y={52} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={k.label.length > 5 ? 15 : 19} fill={INK}>
          {k.label}
        </text>
      )}
    </svg>
  );
}

function Bill({ d, small }: { d: number; small?: boolean }) {
  const w = small ? 92 : 150;
  return (
    <svg className="tv-bill" viewBox="0 0 150 66" width={w} height={(w * 66) / 150} role="img" aria-label={`${d} dollar bill`}>
      <rect x={2} y={2} width={146} height={62} rx={5} fill="#D6EDCC" stroke="#2F6B2F" strokeWidth={3} />
      <rect x={9} y={8} width={132} height={50} rx={3} fill="none" stroke="#2F6B2F" strokeWidth={1.5} />
      <ellipse cx={75} cy={33} rx={22} ry={19} fill="#EEF8E8" stroke="#2F6B2F" strokeWidth={1.5} />
      <text x={75} y={34} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#1E4A1E">
        ${d}
      </text>
      <text x={20} y={20} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={13} fill="#1E4A1E">
        {d}
      </text>
      <text x={130} y={47} textAnchor="middle" dominantBaseline="central" fontFamily={FONT} fontWeight={800} fontSize={13} fill="#1E4A1E">
        {d}
      </text>
    </svg>
  );
}

export function MoneyView({ v, small }: V<'money'>) {
  const bills = [...(v.bills ?? [])].sort((a, b) => b - a);
  const groups = COIN_ORDER.map((c) => ({ c, n: v.coins.filter((x) => x === c).length })).filter((g) => g.n > 0);
  const label = [
    ...bills.map((d) => `a ${d} dollar bill`),
    ...groups.map((g) => `${g.n} ${g.n === 1 ? g.c : COIN_PLURAL[g.c]}`),
  ].join(', ');
  return (
    <div className={`tv-money ${small ? 'small' : ''}`} role="img" aria-label={label}>
      {bills.length > 0 && (
        <div className="tv-money-group bills">
          {bills.map((d, i) => (
            <Bill key={i} d={d} small={small} />
          ))}
        </div>
      )}
      {groups.map((g) => (
        <div key={g.c} className="tv-money-group">
          {Array.from({ length: g.n }, (_, i) => (
            <Coin key={i} c={g.c} small={small} named={v.labels !== 'none'} />
          ))}
        </div>
      ))}
    </div>
  );
}

// ---------- Base-ten blocks ----------

const BLOCK_FILL = '#CFE0FF';
const ONE_FILL = '#FFE1BD';

export function BlocksView({ v, small }: V<'blocks'>) {
  const u = 10; // one small cube
  const big = 10 * u; // a rod's length, a flat's side
  const depth = 26; // the 3-D offset of the thousands cube
  const thousands = v.thousands ?? 0;
  const H = big + (thousands ? depth : 0);
  const parts: JSX.Element[] = [];
  let x = 0;
  const groupGap = 22;

  // Thousands: a cube with a grid on its front, top and side.
  for (let i = 0; i < thousands; i++) {
    const x0 = x;
    const y0 = depth;
    const lines: JSX.Element[] = [];
    for (let k = 1; k < 10; k++) {
      lines.push(<line key={`v${k}`} x1={x0 + k * u} y1={y0} x2={x0 + k * u} y2={y0 + big} />);
      lines.push(<line key={`h${k}`} x1={x0} y1={y0 + k * u} x2={x0 + big} y2={y0 + k * u} />);
      const t = (k / 10) * depth;
      lines.push(<line key={`t${k}`} x1={x0 + k * u} y1={y0} x2={x0 + k * u + depth} y2={y0 - depth} />);
      lines.push(<line key={`s${k}`} x1={x0 + big + t} y1={y0 - t} x2={x0 + big + t} y2={y0 + big - t} />);
      lines.push(<line key={`a${k}`} x1={x0 + t} y1={y0 - t} x2={x0 + big + t} y2={y0 - t} />);
      lines.push(<line key={`b${k}`} x1={x0 + big} y1={y0 + k * u} x2={x0 + big + depth} y2={y0 + k * u - depth} />);
    }
    parts.push(
      <g key={`th${i}`}>
        <path d={`M${x0},${y0} l${depth},${-depth} h${big} v${big} l${-depth},${depth} h${-big} z`} fill={BLOCK_FILL} />
        <path d={`M${x0},${y0} l${depth},${-depth} h${big} l${-depth},${depth} z`} fill="#B5CDF7" />
        <path d={`M${x0 + big},${y0} l${depth},${-depth} v${big} l${-depth},${depth} z`} fill="#9DB9EE" />
        <g stroke={BLUE} strokeWidth={0.8} opacity={0.7}>
          {lines}
        </g>
        <path
          d={`M${x0},${y0} h${big} v${big} h${-big} z M${x0},${y0} l${depth},${-depth} h${big} l${-depth},${depth} M${x0 + big + depth},${y0 - depth} v${big} l${-depth},${depth}`}
          fill="none"
          stroke={INK}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      </g>,
    );
    x += big + depth + 14;
  }
  if (thousands) x += groupGap - 14;

  // Hundreds: 10 by 10 flats.
  for (let i = 0; i < v.hundreds; i++) {
    const x0 = x;
    const y0 = H - big;
    parts.push(
      <g key={`h${i}`}>
        <rect x={x0} y={y0} width={big} height={big} fill={BLOCK_FILL} />
        <g stroke={BLUE} strokeWidth={0.8} opacity={0.7}>
          {Array.from({ length: 9 }, (_, k) => (
            <g key={k}>
              <line x1={x0 + (k + 1) * u} y1={y0} x2={x0 + (k + 1) * u} y2={y0 + big} />
              <line x1={x0} y1={y0 + (k + 1) * u} x2={x0 + big} y2={y0 + (k + 1) * u} />
            </g>
          ))}
        </g>
        <rect x={x0} y={y0} width={big} height={big} fill="none" stroke={INK} strokeWidth={2.2} />
      </g>,
    );
    x += big + 10;
  }
  if (v.hundreds) x += groupGap - 10;

  // Tens: 1 by 10 rods standing up.
  for (let i = 0; i < v.tens; i++) {
    const x0 = x;
    const y0 = H - big;
    parts.push(
      <g key={`t${i}`}>
        <rect x={x0} y={y0} width={u} height={big} fill={BLOCK_FILL} />
        <g stroke={BLUE} strokeWidth={0.8} opacity={0.7}>
          {Array.from({ length: 9 }, (_, k) => (
            <line key={k} x1={x0} y1={y0 + (k + 1) * u} x2={x0 + u} y2={y0 + (k + 1) * u} />
          ))}
        </g>
        <rect x={x0} y={y0} width={u} height={big} fill="none" stroke={INK} strokeWidth={2} />
      </g>,
    );
    x += u + 6;
  }
  if (v.tens) x += groupGap - 6;

  // Ones: small cubes in columns of 5, from the bottom up.
  const gap = 5;
  for (let i = 0; i < v.ones; i++) {
    const col = Math.floor(i / 5);
    const row = i % 5;
    const x0 = x + col * (u + gap + 2);
    const y0 = H - u - row * (u + gap);
    parts.push(<rect key={`o${i}`} x={x0} y={y0} width={u} height={u} fill={ONE_FILL} stroke={INK} strokeWidth={2} />);
  }
  if (v.ones) x += Math.ceil(v.ones / 5) * (u + gap + 2) - gap - 2;
  else x -= groupGap;

  const W = Math.max(x, u);
  const scale = small ? 0.8 : 1.6;
  const name = [
    thousands && `${thousands} thousands`,
    v.hundreds && `${v.hundreds} hundreds`,
    v.tens && `${v.tens} tens`,
    v.ones && `${v.ones} ones`,
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <svg className={`tv-svg tv-blocks ${small ? 'small' : ''}`} viewBox={`-3 -3 ${W + 6} ${H + 6}`} width={(W + 6) * scale} role="img" aria-label={`Base-ten blocks: ${name}`}>
      {parts}
    </svg>
  );
}

// ---------- Pairs (odd and even) ----------

export function PairsView({ v, small }: V<'pairs'>) {
  const cols = Math.ceil(v.n / 2);
  // Top row fills first, so an odd one sits alone at the end of the top row.
  const at = (i: number) => ({ col: Math.floor(i / 2), row: i % 2 });
  if (v.emoji) {
    return (
      <div className={`tv-pairs ${small ? 'small' : ''}`} style={{ gridTemplateColumns: `repeat(${cols}, auto)` }} role="img" aria-label={`${v.n} things in two rows`}>
        {Array.from({ length: v.n }, (_, i) => {
          const { col, row } = at(i);
          return (
            <span key={i} aria-hidden="true" style={{ gridColumn: col + 1, gridRow: row + 1 }}>
              {v.emoji}
            </span>
          );
        })}
      </div>
    );
  }
  const cell = 34;
  return (
    <svg className={`tv-svg tv-pairs-svg ${small ? 'small' : ''}`} viewBox={`0 0 ${cols * cell} ${2 * cell}`} width={cols * cell * 1.2} role="img" aria-label={`${v.n} dots in two rows`}>
      {Array.from({ length: v.n }, (_, i) => {
        const { col, row } = at(i);
        return <circle key={i} cx={col * cell + cell / 2} cy={row * cell + cell / 2} r={cell * 0.34} fill={row === 0 ? BLUE : ORANGE} stroke={INK} strokeWidth={1.5} />;
      })}
    </svg>
  );
}
