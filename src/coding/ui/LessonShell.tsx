// One lesson, in the style of Duolingo: a progress bar, one exercise at a time,
// a sheet that says "Great job!" or "Not quite", and missed exercises coming back at the end.
// Shared by every Coding course: the course builds the exercises and draws each one (the `view`);
// this shell keeps the order, the score, the sounds and the end card.

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { BackIcon, SpeakerIcon } from '../../components/Icons';
import { boopSound, catchSound, cheerSound, unlockGameSound } from '../../games/sound';
import type { Answered, SetOutcome } from '../../progress/history';
import { useSetReport } from '../../progress/useSetReport';
import { praise } from '../../practice/ui/cheer';
import { speak, stopSpeaking } from '../../practice/ui/speech';
import '../../python/ui/python.css';

/** After this many misses an exercise does not come back again. */
const MAX_TRIES = 3;

/** What the shell needs from an exercise. "teach" cards are not scored; a "match" never comes back. */
export interface ShellExercise {
  kind: string;
  /** Read aloud */
  say: string;
  /** Short text for Progress when missed */
  text: string;
}

/** The answer just given: right or not, and what running it showed (R is the course's own run result). */
export type Result<R> = { ok: boolean; run?: R; note?: string } | null;
export type Judge<R> = (ok: boolean, extra?: Omit<NonNullable<Result<R>>, 'ok'>) => void;

export interface ExerciseViewProps<E, R> {
  ex: E;
  result: Result<R>;
  /** Called with the answer once the child taps Check (or finishes a match) */
  onJudge: Judge<R>;
  onNext: () => void;
}

interface Props<E extends ShellExercise, R> {
  exercises: E[];
  /** On the end card: "Forward!" or "Bee Moves review" */
  title: string;
  autoRead: boolean;
  /** Saves the finished lesson; returns the XP earned and the streak */
  onFinished: () => { xp: number; streak: number };
  onSetDone?: (o: SetOutcome) => void;
  onExit: () => void;
  /** Draws one exercise: its body and its footer */
  view: (p: ExerciseViewProps<E, R>) => ReactNode;
}

export function LessonShell<E extends ShellExercise, R = unknown>({ exercises, title, autoRead, onFinished, onSetDone, onExit, view }: Props<E, R>) {
  const [queue, setQueue] = useState(() => exercises.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [doneCount, setDoneCount] = useState(0);
  const [result, setResult] = useState<Result<R>>(null);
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

  const judge: Judge<R> = (ok, extra = {}) => {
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

  if (end) return <EndCard xp={end.xp} streak={end.streak} answered={answered.current} title={title} onDone={onExit} />;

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

      <Fragment key={`${pos}-${index}`}>{view({ ex, result, onJudge: judge, onNext: next })}</Fragment>
    </div>
  );
}

/** The sheet after an answer: "Great job!" or "Not quite", what the child's answer did, and the right answer. */
export function FeedbackSheet({ ok, note, said, answer, onNext }: { ok: boolean; note?: string; said?: ReactNode; answer?: ReactNode; onNext: () => void }) {
  return (
    <div className="py-feedback" role="status">
      <div className="py-feedback-text">
        <strong>{ok ? (note ?? 'Great job!') : 'Not quite'}</strong>
        {said && <span className="py-feedback-said">{said}</span>}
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
