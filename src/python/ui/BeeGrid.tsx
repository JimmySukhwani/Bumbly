// The bee's grid: flower, rocks, and the bee flying a path step by step.

import { useEffect, useState } from 'react';
import type { BeeState, BeeWorld } from '../interp/run';

const STEP_MS = 420;
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

interface Props {
  world: BeeWorld;
  /** A path to fly (from runPython). Changing it starts a new flight. */
  path?: BeeState[] | null;
  /** Called once the flight ends */
  onFlown?: () => void;
}

export function BeeGrid({ world, path, onFlown }: Props) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    setStep(0);
    if (!path || path.length <= 1) {
      if (path) onFlown?.();
      return;
    }
    const ms = reduced() ? 150 : STEP_MS;
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      setStep(i);
      if (i >= path.length - 1) {
        window.clearInterval(id);
        window.setTimeout(() => onFlown?.(), 250);
      }
    }, ms);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  const n = world.size;
  const bee = path?.[Math.min(step, path.length - 1)] ?? { ...world.start, did: 'start' as const };
  const trail = path ? path.slice(0, step + 1) : [];
  const atFlower = bee.x === world.flower.x && bee.y === world.flower.y;
  const c = (v: number) => v * 20 + 10;

  return (
    <svg className="py-grid" viewBox={`0 0 ${n * 20} ${n * 20}`} role="img" aria-label={`A ${n} by ${n} grid: the bee and a flower`}>
      {Array.from({ length: n * n }, (_, k) => (
        <rect key={k} x={(k % n) * 20 + 1} y={Math.floor(k / n) * 20 + 1} width={18} height={18} rx={4} className="py-cell" />
      ))}
      {trail.length > 1 && <polyline className="py-trail" points={trail.map((s) => `${c(s.x)},${c(s.y)}`).join(' ')} />}
      {world.rocks?.map((r, k) => (
        <text key={k} x={c(r.x)} y={c(r.y) + 5} className="py-emoji" textAnchor="middle">
          🪨
        </text>
      ))}
      <text x={c(world.flower.x)} y={c(world.flower.y) + 5} className={`py-emoji${atFlower ? ' py-bloom' : ''}`} textAnchor="middle">
        🌼
      </text>
      <g
        className={`py-bee${bee.did === 'bump' ? ' bump' : ''}`}
        style={{ transform: `translate(${c(bee.x)}px, ${c(bee.y)}px)` }}
      >
        <g className="py-bee-turn" style={{ transform: `rotate(${bee.dir * 90}deg)` }}>
          <circle r={8.5} className="py-bee-ring" />
          <path d="M0,-9.6 L3.6,-5.6 L-3.6,-5.6 Z" className="py-bee-nose" />
        </g>
        <text y={4} textAnchor="middle" className="py-emoji py-bee-face">
          🐝
        </text>
      </g>
    </svg>
  );
}
