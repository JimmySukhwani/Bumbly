// A How Apps Work lesson: the shared lesson shell filled with diagrams, choices, steps to order and pairs to match.

import { useMemo, useRef, useState } from 'react';
import { FeedbackSheet, LessonShell, type ExerciseViewProps } from '../../coding/ui/LessonShell';
import { boopSound, catchSound } from '../../games/sound';
import { newSeed, seededRng, shuffle } from '../../math/random';
import type { SetOutcome } from '../../progress/history';
import { speak } from '../../practice/ui/speech';
import { buildLesson, nodeById } from '../course';
import type { Exercise, Match, Order } from '../exercises';
import { DesignIt } from './DesignIt';
import { DiagramView, TableView } from './Diagram';
import './design.css';

interface Props {
  nodeId: string;
  autoRead: boolean;
  /** Saves the finished lesson; returns the XP earned and the streak */
  onFinished: () => { xp: number; streak: number };
  onSetDone?: (o: SetOutcome) => void;
  onExit: () => void;
}

export function DesignLesson({ nodeId, autoRead, onFinished, onSetDone, onExit }: Props) {
  const node = nodeById(nodeId)!;
  const [seed] = useState(newSeed);
  const exercises = useMemo(() => buildLesson(nodeId, seededRng(seed)), [nodeId, seed]);
  return (
    <LessonShell<Exercise>
      exercises={exercises}
      title={node.review ? `${node.unit.title} review` : node.lesson!.title}
      autoRead={autoRead}
      onFinished={onFinished}
      onSetDone={onSetDone}
      onExit={onExit}
      view={(p) => (p.ex.kind === 'design' ? <DesignIt {...p} ex={p.ex} /> : <ExerciseView {...p} />)}
    />
  );
}

function ExerciseView({ ex, result, onJudge, onNext }: ExerciseViewProps<Exercise, unknown>) {
  const [picked, setPicked] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [flight, setFlight] = useState(0);
  const [flying, setFlying] = useState(false);
  const [flown, setFlown] = useState(false);
  const locked = result !== null;
  const hasTrip = (ex.diagram?.hops.length ?? 0) > 0;

  const send = () => {
    setFlying(true);
    setFlight(flight + 1);
  };

  const check = () => {
    if (ex.kind === 'pick' && picked !== null) onJudge(picked === ex.right);
    if (ex.kind === 'order') onJudge(order.length === ex.answer.length && order.every((t, k) => ex.tiles[t] === ex.answer[k]));
  };
  const canCheck = ex.kind === 'order' ? order.length === ex.tiles.length : picked !== null;

  return (
    <>
      <main className="py-body ds-body">
        {ex.kind === 'teach' && <div className="py-new">New idea</div>}
        <h2 className="py-prompt">{ex.kind === 'teach' ? ex.title : ex.prompt}</h2>
        {ex.kind === 'teach' && <p className="py-say">{ex.say}</p>}

        {ex.diagram && (
          <DiagramView
            diagram={ex.diagram}
            flight={ex.kind === 'teach' ? flight : undefined}
            onFlown={() => {
              setFlying(false);
              setFlown(true);
            }}
          />
        )}
        {ex.table && <TableView table={ex.table} />}

        {ex.kind === 'pick' && (
          <div className="py-choices ds-choices" role="group" aria-label="Choices">
            {ex.choices.map((c, i) => (
              <button key={i} type="button" className={choiceClass(i, picked, locked, result?.ok ?? false, ex.right)} aria-pressed={picked === i} disabled={locked} onClick={() => setPicked(i)}>
                <span className="ds-choice-text">{c}</span>
              </button>
            ))}
          </div>
        )}

        {ex.kind === 'order' && <OrderView ex={ex} order={order} setOrder={setOrder} locked={locked} />}

        {ex.kind === 'match' && <MatchView ex={ex} locked={locked} onDone={() => onJudge(true, { note: 'All matched!' })} />}
      </main>

      <footer className={`py-foot${result ? (result.ok ? ' ok' : ' notyet') : ''}`}>
        {result ? (
          <FeedbackSheet
            ok={result.ok}
            note={result.note}
            said={ex.kind === 'pick' ? ex.why : undefined}
            answer={
              result.ok ? undefined : ex.kind === 'pick' ? (
                <span className="ds-answer">{ex.choices[ex.right]}</span>
              ) : ex.kind === 'order' ? (
                <ol className="ds-answer ds-answer-steps">
                  {ex.answer.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              ) : undefined
            }
            onNext={onNext}
          />
        ) : ex.kind === 'teach' ? (
          <div className="py-foot-row">
            {hasTrip && (
              <button type="button" className="py-run" onClick={send} disabled={flying}>
                {flown ? '▶ Send again' : '▶ Send'}
              </button>
            )}
            <button type="button" className={`py-check${!hasTrip || flown ? '' : ' quiet'}`} onClick={onNext}>
              Continue
            </button>
          </div>
        ) : ex.kind === 'match' ? (
          <p className="py-foot-hint">Tap one on the left, then its partner on the right.</p>
        ) : (
          <button type="button" className="py-check" disabled={!canCheck} onClick={check}>
            Check
          </button>
        )}
      </footer>
    </>
  );
}

function choiceClass(i: number, picked: number | null, locked: boolean, ok: boolean, right: number) {
  let c = 'py-choice';
  if (picked === i) c += ' picked';
  if (locked && i === right) c += ' right';
  if (locked && !ok && picked === i) c += ' wrong';
  return c;
}

function OrderView({ ex, order, setOrder, locked }: { ex: Order; order: number[]; setOrder: (o: number[]) => void; locked: boolean }) {
  return (
    <>
      <div className="py-answer lines ds-steps" aria-label="Your order">
        {order.length === 0 && <span className="py-answer-hint">Tap the steps below, first one first</span>}
        {order.map((t, k) => (
          <button key={t} type="button" className="py-tile placed ds-step" disabled={locked} onClick={() => setOrder(order.filter((_, j) => j !== k))}>
            <b>{k + 1}</b>
            {ex.tiles[t]}
          </button>
        ))}
      </div>
      <div className="py-tiles lines ds-steps" role="group" aria-label="Steps">
        {ex.tiles.map((t, i) => (
          <button key={i} type="button" className={`py-tile ds-step${order.includes(i) ? ' used' : ''}`} disabled={locked || order.includes(i)} onClick={() => setOrder([...order, i])}>
            {t}
          </button>
        ))}
      </div>
    </>
  );
}

function MatchView({ ex, locked, onDone }: { ex: Match; locked: boolean; onDone: () => void }) {
  const [right] = useState(() => shuffle(Math.random, ex.pairs.map((_, i) => i)));
  const [left, setLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const done = useRef(false);
  const tapRight = (i: number) => {
    if (left === null) return speak('First tap one on the left.');
    if (i === left) {
      catchSound(matched.length);
      const m = [...matched, i];
      setMatched(m);
      setLeft(null);
      if (m.length === ex.pairs.length && !done.current) {
        done.current = true;
        onDone();
      }
    } else {
      boopSound();
      setShake(i);
      window.setTimeout(() => setShake(null), 400);
    }
  };
  return (
    <div className="py-match ds-match">
      <div className="py-match-col">
        {ex.pairs.map(([a], i) => (
          <button key={i} type="button" className={`py-choice${left === i ? ' picked' : ''}${matched.includes(i) ? ' done' : ''}`} disabled={locked || matched.includes(i)} onClick={() => setLeft(i)}>
            <span className="ds-choice-text">{a}</span>
          </button>
        ))}
      </div>
      <div className="py-match-col">
        {right.map((i) => (
          <button key={i} type="button" className={`py-choice${matched.includes(i) ? ' done' : ''}${shake === i ? ' shake' : ''}`} disabled={locked || matched.includes(i)} onClick={() => tapRight(i)}>
            <span className="ds-choice-text">{ex.pairs[i][1]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
