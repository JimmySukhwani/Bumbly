// Science pictures, drawn for Bumbly (nothing copied). Every one is plain SVG,
// so it looks the same on screen and on a printed worksheet.

import type { ReactNode } from 'react';
import type { Diagram, PlantPart, Stage, StageIcon, WeatherTool } from '../types';
import './science.css';

type Of<K extends Diagram['d']> = Extract<Diagram, { d: K }>;

const INK = '#1B2540';
const ARROW = '#FF7A00';

export function SciView({ d, small }: { d: Diagram; small?: boolean }) {
  switch (d.d) {
    case 'plant':
      return <Plant v={d} small={small} />;
    case 'moon':
      return (
        <Svg w={110} h={110} small={small} label="The moon">
          <Moon day={d.day} cx={55} cy={55} r={46} />
        </Svg>
      );
    case 'moonrow':
      return <MoonRow v={d} small={small} />;
    case 'shadow':
      return <Shadow v={d} small={small} />;
    case 'magnets':
      return <Magnets v={d} small={small} />;
    case 'thermo':
      return <Thermo v={d} small={small} />;
    case 'tool':
      return (
        <Svg w={120} h={120} small={small} label={`A ${d.tool}`}>
          <Tool tool={d.tool} />
        </Svg>
      );
    case 'flash':
      return <Flash v={d} small={small} />;
    case 'stage':
      return (
        <Svg w={100} h={100} small={small} label={d.stage.name}>
          <StagePic s={d.stage} cx={50} cy={50} size={80} />
        </Svg>
      );
    case 'cycle':
      return <Cycle v={d} small={small} />;
    case 'rock':
      return <Rock v={d} small={small} />;
  }
}

function Svg({ w, h, small, label, children, wide }: { w: number; h: number; small?: boolean; label: string; children: ReactNode; wide?: boolean }) {
  return (
    <svg className={`tv-svg sci-svg ${wide ? 'sci-wide' : ''} ${small ? 'small' : ''}`} viewBox={`0 0 ${w} ${h}`} width={wide ? undefined : Math.min(w * 1.6, 260)} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 11;
  const p1 = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)];
  const p2 = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
  return (
    <g stroke={ARROW} fill={ARROW} strokeWidth={4} strokeLinecap="round">
      <line x1={x1} y1={y1} x2={x2 - 6 * Math.cos(a)} y2={y2 - 6 * Math.sin(a)} />
      <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} strokeWidth={1} />
    </g>
  );
}

// ---------- Plant ----------

const PART_TARGET: Record<PlantPart, [number, number]> = {
  root: [112, 196],
  stem: [104, 128],
  leaf: [146, 106],
  flower: [122, 50],
};

function Plant({ v, small }: { v: Of<'plant'>; small?: boolean }) {
  const t = v.mark ? PART_TARGET[v.mark] : null;
  return (
    <Svg w={220} h={240} small={small} label={v.mark ? 'A plant with an arrow pointing to one part' : 'A plant'}>
      <rect x={0} y={168} width={220} height={72} fill="#B9814F" />
      <rect x={0} y={164} width={220} height={6} fill="#6AA84F" />
      {/* roots */}
      <g stroke="#E8D9B5" strokeWidth={4} fill="none" strokeLinecap="round">
        <path d="M100 168 C 98 190, 88 200, 76 218" />
        <path d="M100 168 C 104 192, 114 204, 128 222" />
        <path d="M100 170 L 101 226" />
        <path d="M92 196 L 80 202" />
        <path d="M110 200 L 122 204" />
      </g>
      {/* stem */}
      <path d="M100 168 C 98 140, 102 100, 100 64" stroke="#2E8B3A" strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* leaves */}
      <path d="M100 118 C 120 92, 150 92, 160 104 C 146 120, 120 124, 100 118 Z" fill="#43A047" stroke="#2E7D32" strokeWidth={2} />
      <path d="M100 138 C 80 114, 50 116, 42 128 C 58 142, 82 146, 100 138 Z" fill="#43A047" stroke="#2E7D32" strokeWidth={2} />
      {/* flower */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI) / 3;
        return <ellipse key={i} cx={100 + 17 * Math.cos(a)} cy={48 + 17 * Math.sin(a)} rx={12} ry={12} fill={v.color} stroke="#00000022" />;
      })}
      <circle cx={100} cy={48} r={11} fill="#FFD23F" stroke="#C99A00" strokeWidth={2} />
      {t && <Arrow x1={205} y1={t[1] - 22} x2={t[0] + 4} y2={t[1]} />}
    </Svg>
  );
}

// ---------- Moon ----------

const DARK = '#3A3F55';
const LIT = '#F7E9A0';

function Moon({ day, cx, cy, r }: { day: number; cx: number; cy: number; r: number }) {
  const step = ((day % 8) + 8) % 8;
  if (step === 0) return <circle cx={cx} cy={cy} r={r} fill={DARK} stroke="#8A90A8" strokeWidth={2} />;
  if (step === 4) return <circle cx={cx} cy={cy} r={r} fill={LIT} stroke="#C9B24E" strokeWidth={2} />;
  // Waxing (1–3) is lit on the right; waning (5–7) is the mirror image.
  const wax = step < 4 ? step : 8 - step;
  const theta = (wax * Math.PI) / 4;
  const rx = Math.abs(r * Math.cos(theta));
  const sweep = Math.cos(theta) > 0 ? 0 : 1;
  const term = rx < 0.5 ? `L 0 ${-r}` : `A ${rx} ${r} 0 0 ${sweep} 0 ${-r}`;
  const path = `M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} ${term} Z`;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${step < 4 ? 1 : -1} 1)`}>
      <circle r={r} fill={DARK} stroke="#8A90A8" strokeWidth={2} />
      <path d={path} fill={LIT} />
    </g>
  );
}

function MoonRow({ v, small }: { v: Of<'moonrow'>; small?: boolean }) {
  const w = v.days.length * 100;
  return (
    <Svg w={w} h={100} small={small} label="Moon shapes in a row" wide>
      {v.days.map((day, i) =>
        day === null ? (
          <g key={i}>
            <rect x={i * 100 + 8} y={8} width={84} height={84} rx={12} fill="#FFF7E8" stroke={ARROW} strokeWidth={3} strokeDasharray="8 6" />
            <text x={i * 100 + 50} y={64} textAnchor="middle" fontSize={44} fontWeight={800} fill={ARROW}>
              ?
            </text>
          </g>
        ) : (
          <Moon key={i} day={day} cx={i * 100 + 50} cy={50} r={38} />
        ),
      )}
    </Svg>
  );
}

// ---------- Shadows through the day ----------

const SUN_AT = { morning: [34, 70], noon: [130, 22], afternoon: [226, 70] } as const;

function Shadow({ v, small }: { v: Of<'shadow'>; small?: boolean }) {
  const [sx, sy] = SUN_AT[v.time];
  const len = v.time === 'noon' ? 14 : 92;
  const dir = v.time === 'morning' ? 1 : v.time === 'afternoon' ? -1 : 0;
  const base = 130;
  const ground = 150;
  return (
    <Svg w={260} h={176} small={small} label={`A stick and its shadow in the ${v.time}`}>
      <rect x={0} y={0} width={260} height={ground} fill="#DDEBFA" />
      <rect x={0} y={ground} width={260} height={26} fill="#9CCB7A" />
      <text x={8} y={170} fontSize={13} fontWeight={800} fill={INK}>
        East
      </text>
      <text x={252} y={170} fontSize={13} fontWeight={800} fill={INK} textAnchor="end">
        West
      </text>
      {v.sun && (
        <g>
          <circle cx={sx} cy={sy} r={16} fill="#FFC93C" stroke="#E0A400" strokeWidth={2} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={sx + 21 * Math.cos(a)} y1={sy + 21 * Math.sin(a)} x2={sx + 28 * Math.cos(a)} y2={sy + 28 * Math.sin(a)} stroke="#E0A400" strokeWidth={3} strokeLinecap="round" />;
          })}
        </g>
      )}
      {dir === 0 ? (
        <ellipse cx={base} cy={ground + 3} rx={len} ry={7} fill="#2F3B2E" opacity={0.8} />
      ) : (
        <polygon points={`${base - dir * 4},${ground - 3} ${base - dir * 4},${ground + 6} ${base + dir * len},${ground + 9} ${base + dir * len},${ground}`} fill="#2F3B2E" opacity={0.8} />
      )}
      <rect x={base - 4} y={ground - 62} width={8} height={62} rx={3} fill="#8A5A2B" />
    </Svg>
  );
}

// ---------- Magnets ----------

function Bar({ x, poles }: { x: number; poles: 'NS' | 'SN' }) {
  const color = (p: string) => (p === 'N' ? '#D93A3A' : '#2F5FD0');
  return (
    <g>
      <rect x={x} y={20} width={50} height={40} fill={color(poles[0])} />
      <rect x={x + 50} y={20} width={50} height={40} fill={color(poles[1])} />
      <rect x={x} y={20} width={100} height={40} fill="none" stroke={INK} strokeWidth={2} />
      <text x={x + 25} y={48} textAnchor="middle" fontSize={22} fontWeight={800} fill="#fff">
        {poles[0]}
      </text>
      <text x={x + 75} y={48} textAnchor="middle" fontSize={22} fontWeight={800} fill="#fff">
        {poles[1]}
      </text>
    </g>
  );
}

function Magnets({ v, small }: { v: Of<'magnets'>; small?: boolean }) {
  return (
    <Svg w={260} h={80} small={small} label={`Two magnets: ${v.left} and ${v.right}`}>
      <Bar x={10} poles={v.left} />
      <Bar x={150} poles={v.right} />
    </Svg>
  );
}

// ---------- Thermometer and weather tools ----------

function Thermo({ v, small }: { v: Of<'thermo'>; small?: boolean }) {
  const top = 20;
  const bottom = 180;
  const y = (f: number) => bottom - (f / 110) * (bottom - top);
  return (
    <Svg w={130} h={220} small={small} label={`A thermometer at ${v.f} degrees`}>
      <rect x={50} y={top - 8} width={20} height={bottom - top + 20} rx={10} fill="#fff" stroke={INK} strokeWidth={2} />
      <rect x={55} y={y(v.f)} width={10} height={bottom - y(v.f) + 10} fill="#E53935" />
      <circle cx={60} cy={196} r={15} fill="#E53935" stroke={INK} strokeWidth={2} />
      {[0, 20, 40, 60, 80, 100].map((f) => (
        <g key={f}>
          <line x1={70} y1={y(f)} x2={80} y2={y(f)} stroke={INK} strokeWidth={2} />
          <text x={84} y={y(f) + 5} fontSize={13} fontWeight={700} fill={INK}>
            {f}
          </text>
        </g>
      ))}
      <text x={26} y={30} fontSize={14} fontWeight={800} fill={INK}>
        °F
      </text>
    </Svg>
  );
}

function Tool({ tool }: { tool: WeatherTool }) {
  switch (tool) {
    case 'thermometer':
      return (
        <g>
          <rect x={52} y={10} width={16} height={84} rx={8} fill="#fff" stroke={INK} strokeWidth={2} />
          <rect x={56} y={44} width={8} height={56} fill="#E53935" />
          <circle cx={60} cy={102} r={12} fill="#E53935" stroke={INK} strokeWidth={2} />
          {[24, 40, 56, 72].map((y) => (
            <line key={y} x1={68} y1={y} x2={76} y2={y} stroke={INK} strokeWidth={2} />
          ))}
        </g>
      );
    case 'windvane':
      return (
        <g stroke={INK} strokeWidth={3} strokeLinecap="round">
          <line x1={60} y1={34} x2={60} y2={112} />
          <line x1={34} y1={72} x2={86} y2={72} strokeWidth={2} />
          <text x={94} y={76} textAnchor="middle" fontSize={11} fill={INK} stroke="none" fontWeight={800}>
            E
          </text>
          <text x={26} y={76} textAnchor="middle" fontSize={11} fill={INK} stroke="none" fontWeight={800}>
            W
          </text>
          <line x1={22} y1={34} x2={96} y2={34} />
          <polygon points="104,34 90,26 90,42" fill={INK} />
          <polygon points="22,34 10,22 18,34 10,46" fill="#FF9F43" />
        </g>
      );
    case 'raingauge':
      return (
        <g>
          <path d="M40 14 L80 14 L74 30 L74 108 L46 108 L46 30 Z" fill="#fff" stroke={INK} strokeWidth={2} />
          <rect x={47} y={70} width={26} height={37} fill="#4FA3E3" />
          {[40, 52, 64, 76, 88, 100].map((y) => (
            <line key={y} x1={46} y1={y} x2={56} y2={y} stroke={INK} strokeWidth={2} />
          ))}
          <path d="M60 2 C 56 8, 56 10, 60 12 C 64 10, 64 8, 60 2 Z" fill="#4FA3E3" />
        </g>
      );
    case 'barometer':
      return (
        <g>
          <circle cx={60} cy={60} r={46} fill="#fff" stroke={INK} strokeWidth={3} />
          {Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI * (0.8 + (i * 1.4) / 8);
            return <line key={i} x1={60 + 36 * Math.cos(a)} y1={60 + 36 * Math.sin(a)} x2={60 + 42 * Math.cos(a)} y2={60 + 42 * Math.sin(a)} stroke={INK} strokeWidth={2} />;
          })}
          <line x1={60} y1={60} x2={88} y2={40} stroke="#E53935" strokeWidth={3} strokeLinecap="round" />
          <circle cx={60} cy={60} r={4} fill={INK} />
        </g>
      );
    case 'anemometer':
      return (
        <g stroke={INK} strokeWidth={3} strokeLinecap="round" fill="#9FB3D9">
          <line x1={60} y1={50} x2={60} y2={114} />
          <line x1={60} y1={50} x2={22} y2={38} />
          <line x1={60} y1={50} x2={98} y2={38} />
          <line x1={60} y1={50} x2={60} y2={16} />
          <path d="M14 32 a 9 9 0 1 0 16 8 Z" />
          <path d="M90 32 a 9 9 0 1 1 16 8 Z" />
          <path d="M52 12 a 9 9 0 0 0 16 0 Z" />
        </g>
      );
  }
}

// ---------- Light and shadow ----------

function Flash({ v, small }: { v: Of<'flash'>; small?: boolean }) {
  const lx = v.light === 'left' ? 22 : 218;
  const face = v.light === 'left' ? 1 : -1;
  const sx = v.shadow === 'right' ? 1 : -1;
  return (
    <Svg w={240} h={120} small={small} label={`Light from the ${v.light}${v.shadow ? `, shadow on the ${v.shadow}` : ''}`}>
      <rect x={0} y={100} width={240} height={20} fill="#D9CDB6" />
      <polygon points={`${lx + face * 14},60 120,30 120,100 ${lx + face * 14},72`} fill="#FFE66D" opacity={0.55} />
      <rect x={v.light === 'left' ? 4 : 214} y={58} width={22} height={16} rx={3} fill="#555C70" />
      <rect x={v.light === 'left' ? 24 : 210} y={55} width={6} height={22} rx={2} fill="#FFD23F" stroke="#555C70" />
      {v.shadow && <ellipse cx={120 + sx * 52} cy={103} rx={44} ry={8} fill="#2B2F3A" opacity={0.7} />}
      <text x={120} y={98} textAnchor="middle" fontSize={50}>
        {v.emoji}
      </text>
    </Svg>
  );
}

// ---------- Life cycles ----------

function StageIconPic({ icon }: { icon: StageIcon }) {
  switch (icon) {
    case 'chrysalis':
      return (
        <g>
          <line x1={0} y1={-40} x2={0} y2={-26} stroke="#6D4C2F" strokeWidth={3} />
          <path d="M0 -28 C 16 -18, 16 18, 0 34 C -16 18, -16 -18, 0 -28 Z" fill="#7CB342" stroke="#558B2F" strokeWidth={2} />
          <path d="M-8 -6 Q 0 0 8 -6 M-9 8 Q 0 14 9 8" stroke="#558B2F" strokeWidth={2} fill="none" />
        </g>
      );
    case 'frogeggs':
      return (
        <g>
          {[
            [-16, -10],
            [0, -16],
            [16, -8],
            [-20, 8],
            [-4, 2],
            [12, 10],
            [-8, 20],
            [8, 26],
            [24, 24],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={10} fill="#D6EEF5" stroke="#8FBCCB" />
              <circle cx={x} cy={y} r={3.5} fill="#1B2540" />
            </g>
          ))}
        </g>
      );
    case 'tadpole':
      return (
        <g>
          <path d="M8 0 C 20 -10, 30 10, 40 -2" stroke="#3E4A3A" strokeWidth={5} fill="none" strokeLinecap="round" transform="translate(-14 0)" />
          <ellipse cx={-14} cy={0} rx={16} ry={12} fill="#3E4A3A" />
          <circle cx={-20} cy={-4} r={2.5} fill="#fff" />
        </g>
      );
    case 'froglet':
      return (
        <g>
          <path d="M14 6 C 26 10, 30 20, 38 18" stroke="#4E8F3A" strokeWidth={4} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={4} rx={20} ry={13} fill="#6DB33F" />
          <path d="M-16 12 L -26 22 M 10 14 L 18 26" stroke="#4E8F3A" strokeWidth={4} strokeLinecap="round" />
          <circle cx={-8} cy={-8} r={5} fill="#6DB33F" />
          <circle cx={6} cy={-8} r={5} fill="#6DB33F" />
          <circle cx={-8} cy={-9} r={2} fill={INK} />
          <circle cx={6} cy={-9} r={2} fill={INK} />
        </g>
      );
    case 'seed':
      return (
        <g>
          <ellipse cx={0} cy={0} rx={22} ry={14} fill="#B07A47" stroke="#7A4E25" strokeWidth={2} transform="rotate(-20)" />
          <path d="M-6 -4 Q 0 2 8 -2" stroke="#7A4E25" strokeWidth={2} fill="none" />
        </g>
      );
  }
}

function StagePic({ s, cx, cy, size }: { s: Stage; cx: number; cy: number; size: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={size / 2} fill="#F3F7EC" stroke="#C9D8B4" strokeWidth={2} />
      {s.icon ? (
        <g transform={`translate(${cx} ${cy}) scale(${size / 100})`}>
          <StageIconPic icon={s.icon} />
        </g>
      ) : (
        <text x={cx} y={cy + size * 0.18} textAnchor="middle" fontSize={size * 0.5}>
          {s.emoji}
        </text>
      )}
    </g>
  );
}

function Cycle({ v, small }: { v: Of<'cycle'>; small?: boolean }) {
  const n = v.stages.length;
  const step = 130;
  const w = n * step;
  return (
    <Svg w={w} h={170} small={small} label="A life cycle" wide>
      {v.stages.map((s, i) => {
        const cx = i * step + step / 2;
        return (
          <g key={i}>
            {s ? (
              <>
                <StagePic s={s} cx={cx} cy={56} size={84} />
                <text x={cx} y={118} textAnchor="middle" fontSize={15} fontWeight={800} fill={INK}>
                  {s.name}
                </text>
              </>
            ) : (
              <>
                <rect x={cx - 42} y={14} width={84} height={84} rx={14} fill="#FFF7E8" stroke={ARROW} strokeWidth={3} strokeDasharray="8 6" />
                <text x={cx} y={72} textAnchor="middle" fontSize={44} fontWeight={800} fill={ARROW}>
                  ?
                </text>
              </>
            )}
            {i < n - 1 && <Arrow x1={cx + 46} y1={56} x2={cx + step - 46} y2={56} />}
          </g>
        );
      })}
      {/* back to the start */}
      <path d={`M ${w - step / 2} 128 L ${w - step / 2} 150 L ${step / 2} 150 L ${step / 2} 132`} stroke={ARROW} strokeWidth={3} fill="none" strokeDasharray="6 5" />
      <polygon points={`${step / 2},126 ${step / 2 - 7},138 ${step / 2 + 7},138`} fill={ARROW} />
    </Svg>
  );
}

// ---------- Rocks ----------

const ROCK_FILL = { gray: '#8C9099', brown: '#8B5E3C', red: '#B5462F', white: '#ECE8DF', black: '#33363D' } as const;

function Rock({ v, small }: { v: Of<'rock'>; small?: boolean }) {
  const s = [0.42, 0.68, 0.95][v.size - 1];
  const pts = v.rough
    ? [
        [-50, 10],
        [-44, -14],
        [-30, -22],
        [-22, -36],
        [-4, -30],
        [8, -40],
        [24, -30],
        [40, -26],
        [46, -8],
        [54, 6],
        [44, 26],
        [24, 30],
        [6, 36],
        [-16, 30],
        [-36, 32],
      ]
    : null;
  const shape = pts ? (
    <polygon points={pts.map(([x, y]) => `${x},${y}`).join(' ')} />
  ) : (
    <path d="M -50 8 C -52 -20, -20 -36, 6 -34 C 34 -32, 54 -16, 52 8 C 50 30, 20 36, -4 36 C -30 36, -48 28, -50 8 Z" />
  );
  return (
    <Svg w={130} h={100} small={small} label={`A ${v.rough ? 'rough' : 'smooth'} ${v.color} rock`}>
      <g transform={`translate(65 ${92 - 36 * s}) scale(${s})`} fill={ROCK_FILL[v.color]} stroke={INK} strokeWidth={3 / s}>
        {shape}
        {v.rough && (
          <g stroke="none" fill="#00000040">
            <circle cx={-20} cy={0} r={3} />
            <circle cx={10} cy={-14} r={4} />
            <circle cx={28} cy={10} r={3} />
            <circle cx={-4} cy={18} r={3} />
          </g>
        )}
        {!v.rough && <ellipse cx={-14} cy={-14} rx={14} ry={6} fill="#ffffff55" stroke="none" />}
      </g>
    </Svg>
  );
}
