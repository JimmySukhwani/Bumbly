import { useState } from 'react';
import type { LevelId } from '../../curriculum';
import { digitsOf } from '../../math/columns';
import { formatNumber, type MathQuestion } from '../../math/generator';
import { TapeView } from '../../topics/visuals/d';
import { tapeFor } from '../tape';
import { wordProblem } from '../words';

export type AnswerState = 'idle' | 'wrong' | 'right' | 'shown';

export interface ViewProps {
  q: MathQuestion;
  level: LevelId;
  entry: string;
  answer: AnswerState;
  /** Stacking: the answer boxes, the selected one, and tapping a box */
  cells?: string[];
  cursor?: number;
  onSelect?: (col: number) => void;
}

const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];

const sign = (q: MathQuestion) => (q.op === '+' ? '+' : '−');
const f = formatNumber;

/** The box where the typed answer appears. */
export function AnswerBox({ entry, answer, wide = false }: { entry: string; answer: AnswerState; wide?: boolean }) {
  return (
    <span className={`answer-box ${answer} ${wide ? 'wide' : ''}`} aria-live="polite" aria-label={entry ? `Your answer: ${entry}` : 'Answer'}>
      {entry ? f(Number(entry)) : '?'}
    </span>
  );
}

/** 47 + 38 = [ ] */
export function Equation({ q, entry, answer }: Omit<ViewProps, 'level'>) {
  const size = Math.max(String(q.a).length, String(q.b).length);
  return (
    <div className={`equation size-${Math.min(size, 4)}`}>
      <span>{f(q.a)}</span>
      <span className="op">{sign(q)}</span>
      <span>{f(q.b)}</span>
      <span>=</span>
      <AnswerBox entry={entry} answer={answer} wide={size >= 3} />
    </div>
  );
}

// ---------- Stacking ----------

export function StackView({ q, entry, answer, cells, cursor, onSelect }: ViewProps) {
  const n = Math.max(String(q.a).length, String(q.b).length, String(q.answer).length);
  const [carries, setCarries] = useState<boolean[]>(() => Array(n).fill(false));
  const pad = (s: string) => s.padStart(n, ' ').split('');
  const a = pad(String(q.a));
  const b = pad(String(q.b));
  const ans = pad(entry);
  const cols = { gridTemplateColumns: `repeat(${n + 1}, minmax(0, 1fr))` };
  return (
    <div className={`stack size-${Math.min(n, 5)}`} role="img" aria-label={`${f(q.a)} ${q.op === '+' ? 'plus' : 'minus'} ${f(q.b)}, stacked`}>
      {q.op === '+' && (
        <div className="stack-row carry-row" style={cols}>
          <span />
          {a.map((_, col) => {
            const place = n - 1 - col;
            if (place === 0) return <span key={col} />;
            return (
              <button
                key={col}
                type="button"
                className="carry-box"
                aria-label={`New ten box above the ${PLACES[place]}`}
                onClick={() => setCarries((c) => c.map((v, i) => (i === col ? !v : v)))}
              >
                {carries[col] ? '1' : ''}
              </button>
            );
          })}
        </div>
      )}
      <div className="stack-row" style={cols}>
        <span />
        {a.map((d, i) => (
          <span key={i}>{d.trim()}</span>
        ))}
      </div>
      <div className="stack-row ruled" style={cols}>
        <span className="op">{sign(q)}</span>
        {b.map((d, i) => (
          <span key={i}>{d.trim()}</span>
        ))}
      </div>
      {cells && cells.length === n ? (
        <div className={`stack-row answer-row boxes ${answer}`} style={cols}>
          <span />
          {cells.map((d, i) => {
            const open = answer === 'idle' || answer === 'wrong';
            return (
              <button
                key={i}
                type="button"
                className={`answer-cell ${open && i === cursor ? 'active' : ''} ${d ? '' : 'empty'}`}
                aria-label={`${PLACES[n - 1 - i]} answer box${d ? `: ${d}` : ', empty'}`}
                aria-pressed={open && i === cursor}
                disabled={!open}
                onClick={() => onSelect?.(i)}
              >
                {d}
              </button>
            );
          })}
        </div>
      ) : (
        <div className={`stack-row answer-row ${answer}`} style={cols}>
          <span />
          {ans.map((d, i) => (
            <span key={i} className={d.trim() ? '' : 'empty'}>
              {d.trim() || (entry === '' && i >= n - String(q.answer).length ? '?' : '')}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Ten frames (Easy) ----------

export function FrameView({ q, entry, answer }: ViewProps) {
  const total = q.op === '+' ? q.a + q.b : q.a;
  const frames = Math.max(1, Math.ceil(total / 10));
  const cell = (i: number) => {
    if (q.op === '+') return i < q.a ? 'first' : i < q.a + q.b ? 'second' : '';
    return i < q.a - q.b ? 'first' : i < q.a ? 'gone' : '';
  };
  return (
    <div className="frames-view">
      <div className="frames" role="img" aria-label={q.op === '+' ? `${q.a} blue counters and ${q.b} orange counters` : `${q.a} counters, ${q.b} crossed out`}>
        {Array.from({ length: frames }, (_, fi) => (
          <div key={fi} className="frame">
            {Array.from({ length: 10 }, (_, ci) => {
              const kind = cell(fi * 10 + ci);
              return <span key={ci} className="frame-cell">{kind && <span className={`counter ${kind}`} />}</span>;
            })}
          </div>
        ))}
      </div>
      <Equation q={q} entry={entry} answer={answer} />
    </div>
  );
}

// ---------- Number bonds ----------

export function BondView({ q, entry, answer }: ViewProps) {
  const add = q.op === '+';
  const box = <AnswerBox entry={entry} answer={answer} />;
  return (
    <div className="bond-view">
      <div className="bond" role="img" aria-label={add ? `Parts ${q.a} and ${q.b}, whole unknown` : `Whole ${q.a}, parts ${q.b} and unknown`}>
        <svg className="bond-lines" viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden="true">
          <path d="M150 50 L70 120 M150 50 L230 120" />
        </svg>
        <div className="bond-circle whole">{add ? box : f(q.a)}</div>
        <div className="bond-circle part left">{add ? f(q.a) : f(q.b)}</div>
        <div className="bond-circle part right">{add ? f(q.b) : box}</div>
      </div>
      <div className="bond-caption">{add ? 'Put the parts together. What is the whole?' : 'The whole and one part are shown. What is the other part?'}</div>
    </div>
  );
}

// ---------- Blocks (base-ten) ----------

function Blocks({ n, label }: { n: number; label: string }) {
  const [ones, tens = 0, hundreds = 0] = digitsOf(n);
  const words = [
    hundreds ? `${hundreds} hundred${hundreds > 1 ? 's' : ''}` : '',
    tens ? `${tens} ten${tens > 1 ? 's' : ''}` : '',
    `${ones} one${ones === 1 ? '' : 's'}`,
  ].filter(Boolean);
  return (
    <div className="blocks-group">
      <div className="blocks" role="img" aria-label={`${label}: ${words.join(', ')}`}>
        {hundreds > 0 && (
          <div className="flats">
            {Array.from({ length: hundreds }, (_, i) => (
              <span key={i} className="flat" />
            ))}
          </div>
        )}
        {tens > 0 && (
          <div className="rods">
            {Array.from({ length: tens }, (_, i) => (
              <span key={i} className="rod" />
            ))}
          </div>
        )}
        <div className="cubes">
          {Array.from({ length: ones }, (_, i) => (
            <span key={i} className="cube" />
          ))}
        </div>
      </div>
      <div className="blocks-label">{words.join(', ')}</div>
    </div>
  );
}

export function BlocksView({ q, entry, answer }: ViewProps) {
  return (
    <div className="blocks-view">
      <Blocks n={q.a} label="First number" />
      {q.op === '+' ? (
        <>
          <div className="blocks-op">+</div>
          <Blocks n={q.b} label="Second number" />
        </>
      ) : (
        <div className="blocks-take">Take away {f(q.b)}</div>
      )}
      <Equation q={q} entry={entry} answer={answer} />
    </div>
  );
}

// ---------- Number line ----------

const HOP_WIDTH: Record<number, number> = { 1: 22, 10: 52, 100: 80, 1000: 96 };

export function LineView({ q, level, entry, answer }: ViewProps) {
  const [hops, setHops] = useState<number[]>([]);
  const dir = q.op === '+' ? 1 : -1;
  const at = q.a + hops.reduce((s, h) => s + h, 0);
  const small = level === 'starter' || level === 'easy';
  const sizes = small ? [1] : level === 'medium' ? [10, 1] : [100, 10, 1];
  const add = (size: number) => setHops((h) => (h.length >= 30 ? h : [...h, size * dir]));
  const symbol = dir > 0 ? '+' : '−';
  return (
    <div className="line-view">
      {small ? <TickLine start={q.a} hops={hops} /> : <OpenLine start={q.a} hops={hops} />}
      <div className="line-controls">
        {sizes.map((s) => (
          <button key={s} type="button" className="hop-btn" onClick={() => add(s)}>
            {small ? (dir > 0 ? 'Hop forward' : 'Hop back') : `${symbol}${s}`}
          </button>
        ))}
        <button type="button" className="hop-btn muted" disabled={hops.length === 0} onClick={() => setHops((h) => h.slice(0, -1))}>
          Undo hop
        </button>
        <span className="line-at" aria-live="polite">
          On <b>{f(at)}</b>
        </span>
      </div>
      <Equation q={q} entry={entry} answer={answer} />
    </div>
  );
}

/** 0 to 20 with a tick for every number (Easy). */
function TickLine({ start, hops }: { start: number; hops: number[] }) {
  const x = (n: number) => 15 + n * 16.5;
  const pts = hops.reduce<number[]>((acc, h) => [...acc, acc[acc.length - 1] + h], [start]);
  return (
    <svg className="numline" viewBox="0 0 360 120" role="img" aria-label={`Number line from 0 to 20. Start at ${start}.`}>
      <path d="M8 80H352" className="nl-axis" />
      {Array.from({ length: 21 }, (_, n) => (
        <g key={n}>
          <path d={`M${x(n)} 80v${n % 5 === 0 ? 14 : 9}`} className="nl-tick" />
          <text x={x(n)} y="110" className={n % 5 === 0 ? 'nl-num major' : 'nl-num'}>
            {n}
          </text>
        </g>
      ))}
      {pts.slice(1).map((p, i) => {
        const from = x(pts[i]);
        const to = x(p);
        return (
          <g key={i}>
            <path d={`M${from} 78 Q${(from + to) / 2} 44 ${to} 78`} className="nl-hop" />
            <text x={(from + to) / 2} y="50" className="nl-hop-label">
              {i + 1}
            </text>
          </g>
        );
      })}
      <circle cx={x(start)} cy="80" r="7" className="nl-start" />
      <text x={x(start)} y="22" className="nl-start-label">
        start
      </text>
      {hops.length > 0 && <circle cx={x(pts[pts.length - 1])} cy="80" r="8" className="nl-at" />}
    </svg>
  );
}

/** An open number line: no ticks, just hops of 100, 10 and 1 (Georgia grades 1 to 3). */
function OpenLine({ start, hops }: { start: number; hops: number[] }) {
  const widths = hops.map((h) => HOP_WIDTH[Math.abs(h)] ?? 22);
  const total = widths.reduce((s, w) => s + w, 0);
  const W = Math.max(360, total + 60);
  const back = hops.some((h) => h < 0);
  const xs = widths.reduce<number[]>((acc, w) => [...acc, acc[acc.length - 1] + (back ? -w : w)], [back ? W - 30 : 30]);
  const vals = hops.reduce<number[]>((acc, h) => [...acc, acc[acc.length - 1] + h], [start]);
  return (
    <svg className="numline" viewBox={`0 0 ${W} 120`} role="img" aria-label={`Open number line starting at ${start}`}>
      <path d={`M8 80H${W - 8}`} className="nl-axis" />
      {hops.map((h, i) => {
        const from = xs[i];
        const to = xs[i + 1];
        const big = Math.abs(h) >= 10;
        return (
          <g key={i}>
            <path d={`M${from} 78 Q${(from + to) / 2} ${big ? 30 : 52} ${to} 78`} className={`nl-hop ${big ? 'big' : ''}`} />
            {(big || i === 0 || Math.abs(hops[i - 1]) !== Math.abs(h)) && (
              <text x={(from + to) / 2} y={big ? 36 : 54} className="nl-hop-label">
                {h > 0 ? '+' : '−'}
                {Math.abs(h)}
              </text>
            )}
          </g>
        );
      })}
      {xs.map((xv, i) =>
        i === 0 || i === xs.length - 1 || Math.abs(hops[i - 1]) !== Math.abs(hops[i] ?? 0) ? (
          <g key={`p${i}`}>
            <path d={`M${xv} 72v16`} className="nl-tick" />
            <text x={xv} y="108" className={i === 0 ? 'nl-num major start' : 'nl-num major'}>
              {formatNumber(vals[i])}
            </text>
          </g>
        ) : null,
      )}
      <circle cx={xs[0]} cy="80" r="7" className="nl-start" />
      {hops.length > 0 && <circle cx={xs[xs.length - 1]} cy="80" r="8" className="nl-at" />}
    </svg>
  );
}

// ---------- Word problems ----------

export function WordView({ q, entry, answer }: ViewProps) {
  return (
    <div className="word-view">
      <p className="word-text">
        {wordProblem(q).map((p, i) => (typeof p === 'string' ? <span key={i}>{p}</span> : <b key={i}>{f(p.num)}</b>))}
      </p>
      <div className="word-answer">
        Answer: <AnswerBox entry={entry} answer={answer} wide={q.answer >= 100} />
      </div>
    </div>
  );
}

// ---------- Tape diagram ----------

export function TapeStrategyView({ q, entry, answer }: ViewProps) {
  return (
    <div className="tape-view">
      <TapeView v={tapeFor(q)} />
      <Equation q={q} entry={entry} answer={answer} />
    </div>
  );
}
