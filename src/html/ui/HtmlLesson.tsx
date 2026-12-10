// A Web pages lesson: the shared lesson shell (src/coding/ui/LessonShell.tsx) filled with HTML exercises.
// Code on one side, the page it makes on the other.

import { useMemo, useRef, useState, type ReactNode } from 'react';
import { FeedbackSheet, LessonShell, type ExerciseViewProps, type Result as ShellResult } from '../../coding/ui/LessonShell';
import { boopSound, catchSound } from '../../games/sound';
import { newSeed, seededRng, shuffle } from '../../math/random';
import type { SetOutcome } from '../../progress/history';
import { speak } from '../../practice/ui/speech';
import { buildLesson, nodeById } from '../course';
import { buildCode, fillCode, makes, type Build, type Exercise, type Match, type Pick } from '../exercises';
import { readHtml, type ReadResult } from '../reader';
import { HtmlCode, colorHtml } from './HtmlCode';
import { CodePage, PageView } from './PageView';
import './html.css';

interface Props {
  nodeId: string;
  autoRead: boolean;
  /** Saves the finished lesson; returns the XP earned and the streak */
  onFinished: () => { xp: number; streak: number };
  onSetDone?: (o: SetOutcome) => void;
  onExit: () => void;
}

type Result = ShellResult<ReadResult>;

export function HtmlLesson({ nodeId, autoRead, onFinished, onSetDone, onExit }: Props) {
  const node = nodeById(nodeId)!;
  const [seed] = useState(newSeed);
  const exercises = useMemo(() => buildLesson(nodeId, seededRng(seed)), [nodeId, seed]);
  return (
    <LessonShell<Exercise, ReadResult>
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

function ExerciseView({ ex, result, onJudge, onNext }: ExerciseViewProps<Exercise, ReadResult>) {
  const [picked, setPicked] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [ran, setRan] = useState<ReadResult | null>(null);
  const locked = result !== null;

  const check = () => {
    if ((ex.kind === 'pick' || ex.kind === 'fill') && picked !== null) {
      onJudge(picked === ex.right, ex.kind === 'fill' ? { run: readHtml(fillCode(ex.code, ex.choices[picked])) } : undefined);
    }
    if (ex.kind === 'build') {
      const code = buildCode(ex, order.map((i) => ex.tiles[i]));
      onJudge(makes(code, ex.target), { run: readHtml(code) });
    }
  };

  const run = () => {
    if (ex.kind !== 'teach') return;
    const r = readHtml(ex.code);
    setRan(r);
    speak(r.error ? `Oops. ${r.error.message}` : 'Here is your page.');
  };

  const canCheck = ex.kind === 'build' ? order.length > 0 : picked !== null;

  return (
    <>
      <main className="py-body hp-body">
        {ex.kind === 'teach' && <div className="py-new">New idea</div>}
        <h2 className="py-prompt">{ex.kind === 'teach' ? ex.title : ex.prompt}</h2>
        {ex.kind === 'teach' && <p className="py-say">{ex.say}</p>}

        {ex.kind === 'teach' && (
          <div className="hp-split">
            <HtmlCode code={ex.code} />
            {ran ? <PageView page={ran.page} error={ran.error} /> : <div className="hp-waiting">Tap ▶ Run to see the page</div>}
          </div>
        )}

        {ex.kind === 'pick' && <PickView ex={ex} picked={picked} setPicked={setPicked} result={result} />}

        {ex.kind === 'fill' && (
          <div className="hp-split">
            <HtmlCode
              code={ex.code}
              gap={<span className={`py-gap${picked !== null ? ' filled' : ''}`}>{picked !== null ? <code>{colorHtml(ex.choices[picked])}</code> : ' '}</span>}
            />
            <PageView page={ex.target} label="Make this page" />
          </div>
        )}
        {ex.kind === 'fill' && (
          <div className="py-tiles" role="group" aria-label="Tiles">
            {ex.choices.map((c, i) => (
              <button key={i} type="button" className={`py-tile${picked === i ? ' used' : ''}`} disabled={locked} onClick={() => setPicked(picked === i ? null : i)}>
                <TileFace text={c} />
              </button>
            ))}
          </div>
        )}

        {ex.kind === 'build' && <BuildView ex={ex} order={order} setOrder={setOrder} locked={locked} />}

        {ex.kind === 'match' && <MatchView ex={ex} locked={locked} onDone={() => onJudge(true, { note: 'All matched!' })} />}
      </main>

      <footer className={`py-foot${result ? (result.ok ? ' ok' : ' notyet') : ''}`}>
        {result ? (
          <Feedback ex={ex} result={result} onNext={onNext} />
        ) : ex.kind === 'teach' ? (
          <div className="py-foot-row">
            <button type="button" className="py-run" onClick={run}>
              ▶ Run
            </button>
            <button type="button" className={`py-check${ran ? '' : ' quiet'}`} onClick={onNext}>
              Continue
            </button>
          </div>
        ) : ex.kind === 'match' ? (
          <p className="py-foot-hint">Tap a code, then the page it makes.</p>
        ) : (
          <button type="button" className="py-check" disabled={!canCheck} onClick={check}>
            Check
          </button>
        )}
      </footer>
    </>
  );
}

function PickView({ ex, picked, setPicked, result }: { ex: Pick; picked: number | null; setPicked: (i: number) => void; result: Result }) {
  const locked = result !== null;
  return (
    <>
      {(ex.code || ex.target) && (
        <div className={ex.code && ex.target ? 'hp-split' : 'hp-one'}>
          {ex.code && <HtmlCode code={ex.code} />}
          {ex.target && <PageView page={ex.target} label="This page" />}
        </div>
      )}
      <div className={`py-choices hp-choices ${ex.show}`} role="group" aria-label="Choices">
        {ex.choices.map((c, i) => (
          <button key={i} type="button" className={choiceClass(i, picked, result, ex.right)} aria-pressed={picked === i} disabled={locked} onClick={() => setPicked(i)}>
            <Choice show={ex.show} text={c} />
          </button>
        ))}
      </div>
    </>
  );
}

function Choice({ show, text }: { show: Pick['show']; text: string }) {
  if (show === 'page') return <CodePage code={text} small />;
  if (show === 'code') return <HtmlCode code={text} small />;
  return <span className="hp-words">{text}</span>;
}

function choiceClass(i: number, picked: number | null, result: Result, right: number) {
  let c = 'py-choice';
  if (picked === i) c += ' picked';
  if (result && i === right) c += ' right';
  if (result && !result.ok && picked === i) c += ' wrong';
  return c;
}

/** A tile's face: code in colour; a line moved in shows a small bar. */
function TileFace({ text }: { text: string }) {
  const indent = text.length - text.trimStart().length;
  const face = text.trim() === '' ? '␣' : text.trim();
  return (
    <span className="py-tile-face" translate="no">
      {indent > 0 && <span className="py-indent" aria-label="moved in" />}
      <code>{colorHtml(face)}</code>
    </span>
  );
}

function BuildView({ ex, order, setOrder, locked }: { ex: Build; order: number[]; setOrder: (o: number[]) => void; locked: boolean }) {
  const lines = ex.join === '\n';
  return (
    <>
      <PageView page={ex.target} label="Make this page" />
      <div className={`py-answer${lines ? ' lines' : ''}`} aria-label="Your code">
        {order.length === 0 && <span className="py-answer-hint">Tap the tiles below</span>}
        {order.map((t, k) => (
          <button key={t} type="button" className="py-tile placed" disabled={locked} onClick={() => setOrder(order.filter((_, j) => j !== k))}>
            <TileFace text={ex.tiles[t]} />
          </button>
        ))}
      </div>
      <div className={`py-tiles${lines ? ' lines' : ''}`} role="group" aria-label="Tiles">
        {ex.tiles.map((t, i) => (
          <button key={i} type="button" className={`py-tile${order.includes(i) ? ' used' : ''}`} disabled={locked || order.includes(i)} onClick={() => setOrder([...order, i])}>
            <TileFace text={t} />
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
    if (left === null) return speak('First tap a code.');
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
    <div className="py-match hp-match">
      <div className="py-match-col">
        {ex.pairs.map(([code], i) => (
          <button key={i} type="button" className={`py-choice${left === i ? ' picked' : ''}${matched.includes(i) ? ' done' : ''}`} disabled={locked || matched.includes(i)} onClick={() => setLeft(i)}>
            <HtmlCode code={code} small />
          </button>
        ))}
      </div>
      <div className="py-match-col">
        {right.map((i) => (
          <button key={i} type="button" className={`py-choice${matched.includes(i) ? ' done' : ''}${shake === i ? ' shake' : ''}`} disabled={locked || matched.includes(i)} onClick={() => tapRight(i)}>
            <CodePage code={ex.pairs[i][1]} small />
          </button>
        ))}
      </div>
    </div>
  );
}

function Feedback({ ex, result, onNext }: { ex: Exercise; result: NonNullable<Result>; onNext: () => void }) {
  const ok = result.ok;
  let answer: ReactNode = null;
  let said: ReactNode = ex.kind === 'pick' ? ex.why : null;
  if (!ok) {
    if (ex.kind === 'pick') answer = <Choice show={ex.show} text={ex.choices[ex.right]} />;
    if (ex.kind === 'fill') answer = <HtmlCode code={fillCode(ex.code, ex.choices[ex.right])} small />;
    if (ex.kind === 'build') answer = <HtmlCode code={buildCode(ex, ex.answer)} small />;
    const run = result.run;
    if (run && (ex.kind === 'build' || ex.kind === 'fill')) {
      said = run.error ? (
        <>
          Bumbly’s page reader says: <b>{run.error.message}</b>
        </>
      ) : (
        'Your code makes a different page.'
      );
    }
  }
  return <FeedbackSheet ok={ok} note={result.note} said={said ?? undefined} answer={answer} onNext={onNext} />;
}
