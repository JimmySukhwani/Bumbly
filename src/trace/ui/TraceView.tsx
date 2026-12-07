// Drawing pieces shared by the tracing screen and the tracing worksheet:
// writing lines, dotted guides, start dots with numbers, and direction arrows.

import { arrowOf, pathOf, type LaidStroke } from '../glyphs';

/** Top line, dashed middle line, base line, and a faint line for tails. */
export function WritingLines({ x0, x1 }: { x0: number; x1: number }) {
  return (
    <g className="tr-lines" aria-hidden="true">
      <line x1={x0} x2={x1} y1={0} y2={0} className="tr-line top" />
      <line x1={x0} x2={x1} y1={50} y2={50} className="tr-line mid" />
      <line x1={x0} x2={x1} y1={100} y2={100} className="tr-line base" />
      <line x1={x0} x2={x1} y1={140} y2={140} className="tr-line tail" />
    </g>
  );
}

/** A stroke as gray dots to trace over (a dot stroke is one bigger dot). */
export function DottedStroke({ s, className = '' }: { s: LaidStroke; className?: string }) {
  if (s.dot) return <circle className={`tr-dotted-dot ${className}`} cx={s.pts[0][0]} cy={s.pts[0][1]} r={6} />;
  return <path className={`tr-dotted ${className}`} d={pathOf(s.pts)} />;
}

/** A stroke drawn solid (finished, or the model on paper). */
export function SolidStroke({ s, className = '' }: { s: LaidStroke; className?: string }) {
  if (s.dot) return <circle className={`tr-solid-dot ${className}`} cx={s.pts[0][0]} cy={s.pts[0][1]} r={6.5} />;
  return <path className={`tr-solid ${className}`} d={pathOf(s.pts)} />;
}

/** The green start dot with the stroke's number, and an arrow showing the way. */
export function StartMark({ s, arrow = true, small = false }: { s: LaidStroke; arrow?: boolean; small?: boolean }) {
  const [x, y] = s.pts[0];
  const a = arrow && !s.dot ? arrowOf(s.pts, small ? 18 : 24) : null;
  const r = small ? 6 : 9;
  return (
    <g className="tr-start" aria-hidden="true">
      {a && (
        <path
          className="tr-arrow"
          d="M-7 -6 L5 0 L-7 6"
          transform={`translate(${a.at[0].toFixed(1)} ${a.at[1].toFixed(1)}) rotate(${a.angle.toFixed(0)})`}
        />
      )}
      <circle className="tr-start-dot" cx={x} cy={y} r={r} />
      <text className="tr-start-num" x={x} y={y} dy="0.36em" fontSize={small ? 9 : 12}>
        {s.num}
      </text>
    </g>
  );
}
