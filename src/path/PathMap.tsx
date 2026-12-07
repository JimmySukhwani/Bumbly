// A lesson map: a winding path of round buttons, one coloured level after another.
// Used by the Python path and the Spelling Bee path.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SpeakerIcon } from '../components/Icons';
import { speak } from '../practice/ui/speech';
import '../python/ui/python.css';

export interface MapUnit {
  id: string;
  emoji: string;
  title: string;
  about: string;
  color: string;
}

export interface MapNode {
  id: string;
  unitIndex: number;
  /** Position inside the level (0-based) */
  index: number;
  /** The last button of a level: a trophy round */
  review: boolean;
  title: string;
}

interface Props {
  /** For screen readers: "Python progress" */
  label: string;
  units: MapUnit[];
  nodes: MapNode[];
  /** Button id → times finished */
  done: Record<string, number>;
  /** The chips at the top: streak, XP, level */
  chips: ReactNode;
  kidName: string;
  xpFor: (nodeId: string) => number;
  /** What a trophy round is, on its card: "Mix of all 3 lessons in Bee Moves" */
  reviewNote: (unit: MapUnit, lessons: number) => string;
  /** Something extra on a level's banner (a "Skip to here" button) */
  unitExtra?: (unitIndex: number) => ReactNode;
  /** The line under the path */
  footer: (allDone: boolean) => string;
  onStart: (nodeId: string) => void;
}

/** Left-right sway of the path, in px, repeating. */
const SWAY = [0, 56, 84, 56, 0, -56, -84, -56];

export function PathMap({ label, units, nodes, done, chips, kidName, xpFor, reviewNote, unitExtra, footer, onStart }: Props) {
  const isDone = (id: string) => (done[id] ?? 0) > 0;
  const current = nodes.find((n) => !isDone(n.id))?.id ?? null;
  const unlocked = (id: string) => nodes.slice(0, nodes.findIndex((n) => n.id === id)).every((n) => isDone(n.id));
  const [open, setOpen] = useState<string | null>(null);
  const currentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center', behavior: 'auto' });
  }, []);

  return (
    <div className="py-map">
      <div className="py-stats" aria-label={label}>
        {chips}
      </div>

      {units.map((unit, u) => {
        const inUnit = nodes.filter((n) => n.unitIndex === u);
        const lessons = inUnit.filter((n) => !n.review).length;
        return (
          <section key={unit.id} className="py-unit" style={{ ['--unit' as string]: unit.color }}>
            <header className="py-unit-banner">
              <div>
                <div className="py-unit-level">Level {u + 1}</div>
                <h2>
                  <span aria-hidden="true">{unit.emoji}</span> {unit.title}
                </h2>
                <p>{unit.about}</p>
                {unitExtra?.(u)}
              </div>
              <button type="button" className="py-icon-btn light" aria-label={`Read level ${u + 1} aloud`} onClick={() => speak(`Level ${u + 1}. ${unit.title}. ${unit.about}`)}>
                <SpeakerIcon />
              </button>
            </header>
            <div className="py-path">
              {inUnit.map((n) => {
                const state = isDone(n.id) ? 'done' : n.id === current ? 'current' : unlocked(n.id) ? 'open' : 'locked';
                const sway = SWAY[(nodes.indexOf(n) + u * 2) % SWAY.length];
                const name = n.review ? `${unit.title}: ${n.title}` : n.title;
                const xp = xpFor(n.id);
                return (
                  <div key={n.id} className="py-node-wrap" style={{ transform: `translateX(${sway}px)` }} ref={n.id === current ? currentRef : undefined}>
                    {state === 'current' && open !== n.id && <div className="py-start">START</div>}
                    <button
                      type="button"
                      className={`py-node ${state}${n.review ? ' review' : ''}`}
                      aria-label={`${name}: ${state === 'locked' ? 'locked' : state === 'done' ? 'done' : 'open'}`}
                      aria-expanded={open === n.id}
                      onClick={() => setOpen(open === n.id ? null : n.id)}
                    >
                      <span aria-hidden="true">{state === 'locked' ? '🔒' : n.review ? '🏆' : state === 'done' ? '✓' : '★'}</span>
                    </button>
                    {open === n.id && (
                      <div className="py-node-card" role="dialog" aria-label={name}>
                        <strong>{n.review ? `🏆 ${n.title}` : n.title}</strong>
                        <span>{n.review ? reviewNote(unit, lessons) : `Lesson ${n.index + 1} of ${lessons} · ${unit.title}`}</span>
                        {state === 'locked' ? (
                          <p className="py-node-locked">Finish the buttons above to open this one, {kidName}!</p>
                        ) : (
                          <button
                            type="button"
                            className="py-check"
                            onClick={() => {
                              setOpen(null);
                              onStart(n.id);
                            }}
                          >
                            {state === 'done' ? `Practice again +${Math.ceil(xp / 2)} XP` : `Start +${xp} XP`}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="py-finish">
        <span aria-hidden="true">🌻</span>
        <p>{footer(current === null)}</p>
      </div>
    </div>
  );
}

/** One chip at the top of a map: "🔥 3 days". */
export function MapChip({ icon, value, unit, title, onClick }: { icon: string; value: ReactNode; unit: string; title: string; onClick?: () => void }) {
  const inner = (
    <>
      {icon} {value}
      <small>{unit}</small>
    </>
  );
  return onClick ? (
    <button type="button" className="py-chip tap" title={title} onClick={onClick}>
      {inner}
    </button>
  ) : (
    <span className="py-chip" title={title}>
      {inner}
    </span>
  );
}
