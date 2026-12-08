// A picture of an app's parts, with lines between them and a message bee that flies a request around.

import { useEffect, useRef, useState } from 'react';
import { speak } from '../../practice/ui/speech';
import { PARTS, type Diagram, type Table } from '../exercises';

/** How long the bee stays on one hop, in ms: long enough to read the note aloud. */
const hopMs = (note: string) => Math.max(2400, note.split(' ').length * 400);

interface Props {
  diagram: Diagram;
  /** Goes up by one each time the bee should fly (the Send button). Left out: a still picture, no bee. */
  flight?: number;
  onFlown?: () => void;
  /** Design it: the empty spots a child can tap */
  slots?: Slots;
}

export interface Slots {
  ids: string[];
  /** The spot the next part goes into */
  selected: string | null;
  /** Spots holding the wrong part, shown after Test */
  wrong: string[];
  locked: boolean;
  onTap: (id: string) => void;
}

export function DiagramView({ diagram, flight, onFlown, slots }: Props) {
  /** Which hop the bee is on; -1 before it starts */
  const [hop, setHop] = useState(-1);
  const timer = useRef<number>();
  const at = (id: string) => diagram.nodes.find((n) => n.id === id)!;

  useEffect(() => {
    if (!flight || diagram.hops.length === 0) return;
    let i = 0;
    const step = () => {
      setHop(i);
      const note = diagram.hops[i].note;
      speak(note);
      i++;
      timer.current = window.setTimeout(i < diagram.hops.length ? step : () => onFlown?.(), hopMs(note));
    };
    step();
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flight]);

  const hops = flight === undefined ? [] : diagram.hops;
  const bee = hops.length === 0 ? null : hop < 0 ? at(hops[0].from) : at(hops[hop].to);
  const note = hop >= 0 ? hops[hop].note : null;
  const active = hop >= 0 ? [hops[hop].from, hops[hop].to] : [];

  return (
    <div className="ds-diagram-wrap">
      <div className={`ds-diagram${diagram.nodes.every((n) => n.y === diagram.nodes[0].y) ? ' flat' : ''}`} role={slots ? 'group' : 'img'} aria-label={`A picture of: ${diagram.nodes.map((n) => (n.part === '?' ? 'a missing part' : n.label || PARTS[n.part].name)).join(', ')}`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {diagram.links.map(([a, b]) => {
            const on = active.includes(a) && active.includes(b);
            return <line key={`${a}-${b}`} x1={at(a).x} y1={at(a).y} x2={at(b).x} y2={at(b).y} className={on ? 'on' : ''} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        {diagram.nodes.map((n) => {
          const inside = (
            <>
              <span className="ds-node-icon" aria-hidden="true">
                {n.part === '?' ? '?' : PARTS[n.part].emoji}
              </span>
              {n.label !== '' && n.part !== '?' && <span className="ds-node-name">{n.label ?? PARTS[n.part].name}</span>}
            </>
          );
          const cls = `ds-node${n.part === '?' ? ' missing' : ''}${active[1] === n.id ? ' on' : ''}`;
          const style = { left: `${n.x}%`, top: `${n.y}%` };
          if (!slots?.ids.includes(n.id)) {
            return (
              <div key={n.id} className={cls} style={style}>
                {inside}
              </div>
            );
          }
          return (
            <button
              key={n.id}
              type="button"
              className={`${cls} slot${slots.selected === n.id ? ' selected' : ''}${slots.wrong.includes(n.id) ? ' wrong' : ''}`}
              style={style}
              disabled={slots.locked}
              aria-label={n.part === '?' ? 'An empty spot' : `${PARTS[n.part].name}. Tap to take it out.`}
              onClick={() => slots.onTap(n.id)}
            >
              {inside}
            </button>
          );
        })}
        {bee && (
          <div className={`ds-bee${hop >= 0 ? ' flying' : ''}`} style={{ left: `${bee.x}%`, top: `${bee.y}%`, transitionDuration: `${hop >= 0 ? 1100 : 0}ms` }} aria-hidden="true">
            🐝<span className="ds-letter">✉️</span>
          </div>
        )}
      </div>
      {hops.length > 0 && (
        <p className="ds-note" aria-live="polite">
          {note ? (
            <>
              <b>{hop + 1}.</b> {note}
            </>
          ) : (
            'Tap Send to watch the message bee.'
          )}
        </p>
      )}
    </div>
  );
}

/** A small two-column table: a phone book, a score list. */
export function TableView({ table }: { table: Table }) {
  return (
    <table className="ds-table">
      <thead>
        <tr>
          <th>{table.head[0]}</th>
          <th>{table.head[1]}</th>
        </tr>
      </thead>
      <tbody>
        {table.rows.map((r) => (
          <tr key={r[0]}>
            <td>{r[0]}</td>
            <td>{r[1]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
