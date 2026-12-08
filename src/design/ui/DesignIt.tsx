// Design it: a made-up app, what it needs, a picture with empty spots and a tray of parts.
// The child fills the spots and taps Test. A design that works is flown by the message bee.

import { useState } from 'react';
import { FeedbackSheet, type ExerciseViewProps } from '../../coding/ui/LessonShell';
import { PARTS, testDesign, type Design, type Exercise, type PartId } from '../exercises';
import { DiagramView } from './Diagram';

type Fills = Record<string, PartId | undefined>;

export function DesignIt({ ex, result, onJudge, onNext }: Omit<ExerciseViewProps<Exercise, unknown>, 'ex'> & { ex: Design }) {
  const [fills, setFills] = useState<Fills>({});
  const [selected, setSelected] = useState<string | null>(ex.slots[0].id);
  /** Set once the design works: the bee is flying it */
  const [flight, setFlight] = useState<number>();
  const locked = result !== null || flight !== undefined;
  const tested = testDesign(ex, fills);
  const full = ex.slots.every((s) => fills[s.id]);
  /** After a miss, the picture shows the right parts */
  const answer = Object.fromEntries(ex.slots.map((s) => [s.id, s.part]));
  const shown = result && !result.ok ? testDesign(ex, answer).built : tested.built;

  const firstEmpty = (f: Fills, after?: string) => ex.slots.find((s) => !f[s.id] && s.id !== after)?.id ?? null;

  const tapSlot = (id: string) => {
    if (fills[id]) setFills({ ...fills, [id]: undefined });
    setSelected(id);
  };

  const tapPart = (part: PartId) => {
    const spot = selected && !fills[selected] ? selected : firstEmpty(fills);
    if (!spot) return;
    const next = { ...fills, [spot]: part };
    setFills(next);
    setSelected(firstEmpty(next));
  };

  const test = () => {
    if (tested.ok) setFlight(1);
    else onJudge(false);
  };

  return (
    <>
      <main className="py-body ds-body">
        <h2 className="py-prompt">{ex.prompt}</h2>
        <ul className="ds-needs">
          {ex.needs.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
        <DiagramView
          diagram={shown}
          flight={flight}
          onFlown={() => onJudge(true, { note: 'It works!' })}
          slots={{ ids: ex.slots.map((s) => s.id), selected: locked ? null : selected, wrong: result && !result.ok ? tested.wrong : [], locked, onTap: tapSlot }}
        />
        <div className="ds-tray" role="group" aria-label="Parts">
          {ex.tray.map((p) => (
            <button key={p} type="button" className="ds-part" disabled={locked || Object.values(fills).includes(p)} onClick={() => tapPart(p)}>
              <span aria-hidden="true">{PARTS[p].emoji}</span>
              {PARTS[p].name}
            </button>
          ))}
        </div>
      </main>

      <footer className={`py-foot${result ? (result.ok ? ' ok' : ' notyet') : ''}`}>
        {result ? (
          <FeedbackSheet ok={result.ok} note={result.note} said={result.ok ? undefined : tested.broken} answer={result.ok ? undefined : <span className="ds-answer">The picture now shows the right parts.</span>} onNext={onNext} />
        ) : flight !== undefined ? (
          <p className="py-foot-hint">Testing your design…</p>
        ) : full ? (
          <button type="button" className="py-check" onClick={test}>
            Test
          </button>
        ) : (
          <p className="py-foot-hint">Tap an empty spot, then tap the part that belongs there.</p>
        )}
      </footer>
    </>
  );
}
