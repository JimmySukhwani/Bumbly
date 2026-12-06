// One lesson, in the style of Duolingo: a progress bar, one exercise at a time, a big Check button,
// a sheet that says "Great job!" or "Not quite", and missed exercises coming back at the end.

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BackIcon, SpeakerIcon } from '../../components/Icons';
import { boopSound, catchSound, cheerSound, unlockGameSound } from '../../games/sound';
import { newSeed, seededRng, shuffle } from '../../math/random';
import type { Answered, SetOutcome } from '../../progress/history';
import { useSetReport } from '../../progress/useSetReport';
import { praise } from '../../practice/ui/cheer';
import { speak, stopSpeaking } from '../../practice/ui/speech';
import { buildLesson, nodeById } from '../course';
import { buildCode, fillCode, type Build, type Exercise, type Match } from '../exercises';
import { runPython, type BeeState, type RunResult } from '../interp/run';
import { BeeGrid } from './BeeGrid';
import { CodeView, OutputView, beeArrow, colorLine } from './CodeView';
import './python.css';

/** After this many misses an exercise does not come back again. */
const MAX_TRIES = 3;

interface Props {
  nodeId: string;
  autoRead: boolean;
  /** Saves the finished lesson; returns the XP earned and the streak */
  onFinished: () => { xp: number; streak: number };
  onSetDone?: (o: SetOutcome) => void;
  onExit: () => void;
}

type Result = { ok: boolean; run?: RunResult; note?: string } | null;

export function LessonScreen({ nodeId, autoRead, onFinished, onSetDone, onExit }: Props) {
  const node = nodeById(nodeId)!;
  const [seed] = useState(newSeed);
  const exercises = useMemo(() => buildLesson(nodeId, seededRng(seed)), [nodeId, seed]);
  const [queue, setQueue] = useState(() => exercises.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [doneCount, setDoneCount] = useState(0);
  const [result, setResult] = useState<Result>(null);
  const [end, setEnd] = useState<{ xp: number; streak: number } | null>(null);
  const misses = useRef<number[]>(exercises.map(() => 0));
  const answered = useRef<Answered[]>([]);
  const finishedOnce = useRef(false);

  const leftEarly = useSetReport(end !== null, () => answered.current, false, onSetDone);
  const index = queue[pos];
  const ex = exercises[index];

  useEffect(() => {
    if (ex && autoRead) speak(ex.say);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos]);
  useEffect(() => () => stopSpeaking(), []);

  const exit = () => {
    stopSpeaking();
    leftEarly();
    onExit();
  };

  /** Called with the answer once the child taps Check (or finishes a match). */
  const judge = (ok: boolean, extra: Omit<NonNullable<Result>, 'ok'> = {}) => {
    if (ex.kind !== 'teach') {
      if (ok) {
        catchSound(0);
        speak(praise(doneCount));
      } else {
        boopSound();
        misses.current[index]++;
        speak('Not quite. Here is the answer.');
      }
    }
    setResult({ ok, ...extra });
  };

  const next = () => {
    stopSpeaking();
    const ok = result?.ok ?? true;
    let q = queue;
    let done = doneCount;
    const m = misses.current[index];
    if (ok || m >= MAX_TRIES || ex.kind === 'match') {
      done++;
      if (ex.kind !== 'teach') answered.current.push({ misses: m, open: false, text: ex.text });
    } else {
      q = [...queue, index]; // comes back at the end
    }
    setQueue(q);
    setDoneCount(done);
    setResult(null);
    if (pos + 1 >= q.length) {
      if (!finishedOnce.current) {
        finishedOnce.current = true;
        cheerSound();
        const r = onFinished();
        setEnd(r);
        speak(`Lesson done! You earned ${r.xp} XP.`);
      }
      return;
    }
    setPos(pos + 1);
  };

  if (end) return <EndCard xp={end.xp} streak={end.streak} answered={answered.current} title={node.review ? `${node.unit.title} review` : node.lesson!.title} onDone={onExit} />;

  return (
    <div className="py-lesson" onPointerDown={unlockGameSound}>
      <div className="py-top">
        <button type="button" className="py-icon-btn" aria-label="Leave the lesson" onClick={exit}>
          <BackIcon />
        </button>
        <div className="py-bar" role="progressbar" aria-valuemin={0} aria-valuemax={exercises.length} aria-valuenow={doneCount}>
          <span style={{ width: `${(doneCount / exercises.length) * 100}%` }} />
        </div>
        <button type="button" className="py-icon-btn" aria-label="Read it to me" onClick={() => speak(ex.say)}>
          <SpeakerIcon />
        </button>
      </div>

      <ExerciseView key={`${pos}-${index}`} ex={ex} result={result} onJudge={judge} onNext={next} />
    </div>
  );
}

// ---------- one exercise ----------

interface ViewProps {
  ex: Exercise;
  result: Result;
  onJudge: (ok: boolean, extra?: Omit<NonNullable<Result>, 'ok'>) => void;
  onNext: () => void;
}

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
  const said = result.run && !ex.world && ex.kind === 'build' ? result.run : null;
  return (
    <div className="py-feedback" role="status">
      <div className="py-feedback-text">
        <strong>{ok ? (result.note ?? 'Great job!') : 'Not quite'}</strong>
        {said && (
          <span className="py-feedback-said">
            Your code says: <code>{said.error ? `Oops: ${said.error.message}` : said.output.join(' / ') || '(nothing)'}</code>
          </span>
        )}
        {ex.world && !ok && result.run && <span className="py-feedback-said">{result.run.error ? `Oops: ${result.run.error.message}` : 'The bee did not land on the flower.'}</span>}
        {answer && (
          <div className="py-feedback-answer">
            <span>Answer:</span>
            {answer}
          </div>
        )}
      </div>
      <button type="button" className="py-check" onClick={onNext} autoFocus>
        Continue
      </button>
    </div>
  );
}

function EndCard({ xp, streak, answered, title, onDone }: { xp: number; streak: number; answered: Answered[]; title: string; onDone: () => void }) {
  const first = answered.filter((a) => a.misses === 0).length;
  const pct = answered.length ? Math.round((first / answered.length) * 100) : 100;
  const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
  return (
    <div className="py-lesson py-end">
      <div className="py-end-card">
        <div className="py-end-bee" aria-hidden="true">
          🐝
        </div>
        <h2>Lesson done!</h2>
        <p className="py-end-title">{title}</p>
        <div className="py-stars" aria-label={`${stars} of 3 stars`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < stars ? 'on' : ''}>
              ★
            </span>
          ))}
        </div>
        <div className="py-end-stats">
          <div className="py-stat xp">
            <b>+{xp}</b>
            <span>XP</span>
          </div>
          <div className="py-stat">
            <b>{pct}%</b>
            <span>first try</span>
          </div>
          <div className="py-stat fire">
            <b>🔥 {streak}</b>
            <span>day{streak === 1 ? '' : 's'} in a row</span>
          </div>
        </div>
        <button type="button" className="py-check" onClick={onDone} autoFocus>
          Continue
        </button>
      </div>
    </div>
  );
}
