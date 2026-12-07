// A Python lesson: the shared lesson shell (src/coding/ui/LessonShell.tsx) filled with Python exercises.
// This file draws one exercise: code, choices, tiles, the bee grid, and what running the code showed.

import { useMemo, useRef, useState, type ReactNode } from 'react';
import { FeedbackSheet, LessonShell, type ExerciseViewProps, type Result as ShellResult } from '../../coding/ui/LessonShell';
import { boopSound, catchSound } from '../../games/sound';
import { newSeed, seededRng, shuffle } from '../../math/random';
import type { SetOutcome } from '../../progress/history';
import { speak } from '../../practice/ui/speech';
import { buildLesson, nodeById } from '../course';
import { buildCode, fillCode, type Build, type Exercise, type Match } from '../exercises';
import { runPython, type BeeState, type RunResult } from '../interp/run';
import { BeeGrid } from './BeeGrid';
import { CodeView, OutputView, beeArrow, colorLine } from './CodeView';
import './python.css';

interface Props {
  nodeId: string;
  autoRead: boolean;
  /** Saves the finished lesson; returns the XP earned and the streak */
  onFinished: () => { xp: number; streak: number };
  onSetDone?: (o: SetOutcome) => void;
  onExit: () => void;
}

type Result = ShellResult<RunResult>;
type ViewProps = ExerciseViewProps<Exercise, RunResult>;

export function LessonScreen({ nodeId, autoRead, onFinished, onSetDone, onExit }: Props) {
  const node = nodeById(nodeId)!;
  const [seed] = useState(newSeed);
  const exercises = useMemo(() => buildLesson(nodeId, seededRng(seed)), [nodeId, seed]);
  return (
    <LessonShell<Exercise, RunResult>
      exercises={exercises}
      title={node.review ? `${node.unit.title} review` : node.lesson!.title}
      autoRead={autoRead}
      onFinished={onFinished}
      onSetDone={onSetDone}
      onExit={onExit}
      view={(p) => <ExerciseView {...p} />}
    />
  );
}

// ---------- one exercise ----------

function ExerciseView({ ex, result, onJudge, onNext }: ViewProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [flight, setFlight] = useState<BeeState[] | null>(null);
  const [run, setRun] = useState<RunResult | null>(null);
  const pendingJudge = useRef<(() => void) | null>(null);
  const locked = result !== null;

  const check = () => {
    if (ex.kind === 'pick' || ex.kind === 'fill') {
      if (picked === null) return;
      const ok = picked === ex.right;
      if (ex.world) {
        const code = ex.kind === 'fill' ? fillCode(ex.code, ex.choices[picked]) : ex.choices[picked];
        const r = runPython(code, ex.world);
        pendingJudge.current = () => onJudge(ok, { run: r });
        setFlight(r.bee);
        return;
      }
      onJudge(ok);
    }
    if (ex.kind === 'build') {
      const tiles = order.map((i) => ex.tiles[i]);
      const r = runPython(buildCode(ex, tiles), ex.world);
      const ok = !r.error && (ex.world ? r.onFlower : r.output.join('\n') === ex.goal);
      if (ex.world) {
        pendingJudge.current = () => onJudge(ok, { run: r });
        setFlight(r.bee);
        return;
      }
      onJudge(ok, { run: r });
    }
  };

  const flown = () => {
    const j = pendingJudge.current;
    pendingJudge.current = null;
    j?.();
  };

  const runTeach = () => {
    if (ex.kind !== 'teach') return;
    const r = runPython(ex.code, ex.world);
    setRun(r);
    if (ex.world) setFlight(r.bee);
    else speak(r.output.join('. ') || 'nothing');
  };

  const canCheck = ex.kind === 'build' ? order.length > 0 : picked !== null;
  const flying = pendingJudge.current !== null;

  return (
    <>
      <main className="py-body">
        {ex.kind === 'teach' && <div className="py-new">New idea</div>}
        <h2 className="py-prompt">{ex.kind === 'teach' ? ex.title : ex.prompt}</h2>
        {ex.kind === 'teach' && <p className="py-say">{ex.say}</p>}

        {ex.world && <BeeGrid world={ex.world} path={flight} onFlown={flown} />}

        {ex.kind === 'teach' && (
          <>
            <CodeView code={ex.code} />
            {run && !ex.world && <OutputView text={run.output.join('\n')} error={run.error?.message} />}
          </>
        )}

        {ex.kind === 'pick' && (
          <>
            {ex.code && <CodeView code={ex.code} />}
            <div className={`py-choices${ex.choicesAreCode ? ' code' : ''}`} role="group" aria-label="Choices">
              {ex.choices.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  className={choiceClass(i, picked, result, ex.right)}
                  aria-pressed={picked === i}
                  disabled={locked || flying}
                  onClick={() => setPicked(i)}
                >
                  {ex.choicesAreCode ? <CodeView code={c} small /> : <pre className="py-out-choice" translate="no">{c === '' ? '(nothing)' : c}</pre>}
                </button>
              ))}
            </div>
          </>
        )}

        {ex.kind === 'fill' && (
          <>
            <CodeView
              code={ex.code}
              gap={<span className={`py-gap${picked !== null ? ' filled' : ''}`}>{picked !== null ? <TileLabel text={ex.choices[picked]} /> : ' '}</span>}
            />
            <div className="py-tiles" role="group" aria-label="Tiles">
              {ex.choices.map((c, i) => (
                <button key={i} type="button" className={`py-tile${picked === i ? ' used' : ''}`} disabled={locked || flying} onClick={() => setPicked(picked === i ? null : i)}>
                  <TileLabel text={c} />
                </button>
              ))}
            </div>
          </>
        )}

        {ex.kind === 'build' && <BuildView ex={ex} order={order} setOrder={setOrder} locked={locked || flying} />}

        {ex.kind === 'match' && <MatchView ex={ex} locked={locked} onDone={(m) => onJudge(true, { note: m ? 'All matched!' : undefined })} />}
      </main>

      <footer className={`py-foot${result ? (result.ok ? ' ok' : ' notyet') : ''}`}>
        {result ? (
          <Feedback ex={ex} result={result} onNext={onNext} />
        ) : ex.kind === 'teach' ? (
          <div className="py-foot-row">
            <button type="button" className="py-run" onClick={runTeach} disabled={flight !== null && pendingJudge.current !== null}>
              ▶ Run
            </button>
            <button type="button" className={`py-check${run ? '' : ' quiet'}`} onClick={onNext}>
              Continue
            </button>
          </div>
        ) : ex.kind === 'match' ? (
          <p className="py-foot-hint">Tap a code, then what it prints.</p>
        ) : (
          <button type="button" className="py-check" disabled={!canCheck || flying} onClick={check}>
            Check
          </button>
        )}
      </footer>
    </>
  );
}

function choiceClass(i: number, picked: number | null, result: Result, right: number) {
  let c = 'py-choice';
  if (picked === i) c += ' picked';
  if (result && i === right) c += ' right';
  if (result && !result.ok && picked === i) c += ' wrong';
  return c;
}

/** A tile's face: bee steps get a big arrow. */
function TileLabel({ text }: { text: string }) {
  const arrow = beeArrow(text);
  const indent = text.length - text.trimStart().length;
  return (
    <span className="py-tile-face" translate="no">
      {indent > 0 && <span className="py-indent" aria-label="moved in" />}
      {arrow && <span className="py-arrow">{arrow}</span>}
      <code>{colorLine(text.trimStart())}</code>
    </span>
  );
}

function BuildView({ ex, order, setOrder, locked }: { ex: Build; order: number[]; setOrder: (o: number[]) => void; locked: boolean }) {
  const lines = ex.join === '\n';
  return (
    <>
      <div className={`py-answer${lines ? ' lines' : ''}`} aria-label="Your code">
        {order.length === 0 && <span className="py-answer-hint">Tap the tiles below</span>}
        {order.map((t, k) => (
          <button key={t} type="button" className="py-tile placed" disabled={locked} onClick={() => setOrder(order.filter((_, j) => j !== k))}>
            <TileLabel text={ex.tiles[t]} />
          </button>
        ))}
      </div>
      <div className={`py-tiles${lines ? ' lines' : ''}`} role="group" aria-label="Tiles">
        {ex.tiles.map((t, i) => (
          <button key={i} type="button" className={`py-tile${order.includes(i) ? ' used' : ''}`} disabled={locked || order.includes(i)} onClick={() => setOrder([...order, i])}>
            <TileLabel text={t} />
          </button>
        ))}
      </div>
    </>
  );
}

function MatchView({ ex, locked, onDone }: { ex: Match; locked: boolean; onDone: (missed: number) => void }) {
  const [right] = useState(() => shuffle(Math.random, ex.pairs.map((_, i) => i)));
  const [left, setLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const missed = useRef(0);
  const tapRight = (i: number) => {
    if (left === null) return speak('First tap a code.');
    if (i === left) {
      catchSound(matched.length);
      const m = [...matched, i];
      setMatched(m);
      setLeft(null);
      if (m.length === ex.pairs.length) onDone(missed.current);
    } else {
      boopSound();
      missed.current++;
      setShake(i);
      window.setTimeout(() => setShake(null), 400);
    }
  };
  return (
    <div className="py-match">
      <div className="py-match-col">
        {ex.pairs.map(([code], i) => (
          <button key={i} type="button" className={`py-choice${left === i ? ' picked' : ''}${matched.includes(i) ? ' done' : ''}`} disabled={locked || matched.includes(i)} onClick={() => setLeft(i)}>
            <CodeView code={code} small />
          </button>
        ))}
      </div>
      <div className="py-match-col">
        {right.map((i) => (
          <button key={i} type="button" className={`py-choice${matched.includes(i) ? ' done' : ''}${shake === i ? ' shake' : ''}`} disabled={locked || matched.includes(i)} onClick={() => tapRight(i)}>
            <pre className="py-out-choice" translate="no">{ex.pairs[i][1]}</pre>
          </button>
        ))}
      </div>
    </div>
  );
}

function Feedback({ ex, result, onNext }: { ex: Exercise; result: NonNullable<Result>; onNext: () => void }) {
  const ok = result.ok;
  let answer: ReactNode = null;
  if (!ok) {
    if (ex.kind === 'pick') answer = ex.choicesAreCode ? <CodeView code={ex.choices[ex.right]} small /> : <pre className="py-out-choice">{ex.choices[ex.right]}</pre>;
    if (ex.kind === 'fill') answer = <CodeView code={fillCode(ex.code, ex.choices[ex.right])} small />;
    if (ex.kind === 'build') answer = <CodeView code={ex.answer.join(ex.join)} small />;
  }
  const run = result.run;
  let said: ReactNode = null;
  if (run && !ex.world && ex.kind === 'build') {
    said = (
      <>
        Your code says: <code>{run.error ? `Oops: ${run.error.message}` : run.output.join(' / ') || '(nothing)'}</code>
      </>
    );
  } else if (ex.world && !ok && run) {
    said = run.error ? `Oops: ${run.error.message}` : 'The bee did not land on the flower.';
  }
  return <FeedbackSheet ok={ok} note={result.note} said={said} answer={answer} onNext={onNext} />;
}
