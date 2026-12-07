// Tracing practice (PLAN.md 4b): trace letters, numbers and short words with a
// finger, an Apple Pencil or a mouse, stroke by stroke, following the dots.

import { useEffect, useReducer, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { SpeakerIcon } from '../../components/Icons';
import type { GradeId } from '../../curriculum';
import type { Face } from '../../feedback/feedback';
import { newSeed } from '../../math/random';
import { praise } from '../../practice/ui/cheer';
import { EndScreen } from '../../practice/ui/EndScreen';
import { PracticeTop } from '../../practice/ui/PracticeTop';
import { primeSpeech, speak, stopSpeaking } from '../../practice/ui/speech';
import '../../practice/ui/practice.css';
import type { SetOutcome } from '../../progress/history';
import { useSetReport } from '../../progress/useSetReport';
import '../../topics/ui/topics.css';
import { TOLERANCE, type Miss } from '../check';
import { pathOf, type Pt } from '../glyphs';
import {
  currentTrace,
  itemDone,
  needsHelp,
  retryTrace,
  startTrace,
  traceReducer,
  traceResult,
  type Last,
  type TraceItem,
  type TraceSession,
} from '../session';
import type { TraceFocus } from '../set';
import { DottedStroke, SolidStroke, StartMark, WritingLines } from './TraceView';
import './trace.css';

interface Props {
  focus: TraceFocus;
  count: number;
  grade: GradeId;
  kidName?: string;
  onExit: () => void;
  onSetDone?: (o: SetOutcome) => void;
  onRate?: (face: Face, setId: string) => void;
}

export function TracePractice({ focus, count, grade, kidName, onExit, onSetDone, onRate }: Props) {
  const fresh = () => startTrace({ focus, count, seed: newSeed(), kidName });
  const [run, setRun] = useState(() => ({ id: 0, s: fresh(), retry: false }));
  return (
    <Run
      key={run.id}
      initial={run.s}
      retry={run.retry}
      tol={grade === 'prek' ? TOLERANCE.prek : TOLERANCE.k}
      onSetDone={onSetDone}
      onRate={onRate}
      onExit={onExit}
      onRetry={(done) => {
        const s = retryTrace(done, newSeed());
        if (s) setRun((r) => ({ id: r.id + 1, s, retry: true }));
      }}
      onNewSet={() => setRun((r) => ({ id: r.id + 1, s: fresh(), retry: false }))}
    />
  );
}

const MISS_TEXT: Record<Miss, string> = {
  start: 'Start at the green dot.',
  off: 'Stay on the dots.',
  short: 'Keep going, all the way to the end.',
};

function words(it: TraceItem, last: Last, index: number): { kind: string; text: string } {
  if (itemDone(it)) return { kind: 'right', text: `${it.t.cheer} ${praise(index)}` };
  const nextIsDot = it.layout.strokes[it.done].dot;
  const go = nextIsDot ? 'Tap the dot.' : 'Start at the green dot and follow the arrow.';
  if (last?.kind === 'filled') return { kind: 'hint', text: 'The bee helped with that one. Now the next line!' };
  if (last?.kind === 'miss') {
    if (needsHelp(it)) return { kind: 'hint', text: `Watch the bee, then you try. ${MISS_TEXT[last.why]}` };
    return { kind: 'wrong', text: `${MISS_TEXT[last.why]} Try again!` };
  }
  if (last?.kind === 'ok') return { kind: 'idle', text: nextIsDot ? 'Great! Now tap the dot.' : 'Great! Now the next green dot.' };
  return { kind: 'idle', text: go };
}

function Run({
  initial,
  retry,
  tol,
  onSetDone,
  onRate,
  onExit: leave,
  onRetry,
  onNewSet,
}: {
  initial: TraceSession;
  retry: boolean;
  tol: number;
  onSetDone?: (o: SetOutcome) => void;
  onRate?: (face: Face, setId: string) => void;
  onExit: () => void;
  onRetry: (s: TraceSession) => void;
  onNewSet: () => void;
}) {
  const [s, dispatch] = useReducer(traceReducer, initial);
  const [demo, setDemo] = useState(0);
  const leftEarly = useSetReport(
    s.finished,
    () => s.items.map((x) => ({ misses: x.misses, open: !itemDone(x), text: x.t.summary })),
    retry,
    onSetDone,
  );
  const onExit = () => {
    stopSpeaking();
    leftEarly();
    leave();
  };
  const it = currentTrace(s);
  const done = itemDone(it);

  // Read each item out loud (tracing is Pre-K and K).
  useEffect(() => {
    if (!s.finished) speak(currentTrace(s).t.say);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.index, s.finished]);
  useEffect(() => () => stopSpeaking(), []);

  // Say how a stroke went; show the bee after a few misses.
  useEffect(() => {
    if (!s.last || s.finished) return;
    if (done) speak(`${it.t.cheer} ${praise(s.index)}`);
    else if (s.last.kind === 'miss') {
      speak(needsHelp(it) ? `Watch the bee. ${MISS_TEXT[s.last.why]}` : MISS_TEXT[s.last.why]);
      if (needsHelp(it)) setDemo((d) => d + 1);
    } else if (s.last.kind === 'filled') speak('The bee helped. Now the next line!');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.last]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && done) {
        e.preventDefault();
        dispatch({ type: 'next' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done]);

  if (s.finished) {
    const r = traceResult(s);
    return (
      <EndScreen
        stars={r.stars}
        firstTry={r.firstTry}
        total={r.total}
        missed={r.missed.map((m) => ({ key: m.t.key, text: m.t.summary }))}
        onRetry={() => onRetry(s)}
        onNewSet={onNewSet}
        onExit={onExit}
        onRate={onRate}
      />
    );
  }

  const fb = words(it, s.last, s.index);
  return (
    <div className="practice topic-practice trace-practice">
      <PracticeTop index={s.index} total={s.items.length} stars={s.stars} onExit={onExit} />
      <div className="t-body">
        <section className="t-card" aria-label="Trace">
          <div className="t-prompt">
            <button
              type="button"
              className="t-hear"
              aria-label="Hear it again"
              onClick={() => {
                primeSpeech();
                speak(it.t.say);
              }}
            >
              <SpeakerIcon />
            </button>
            <p className="t-prompt-text">{it.t.prompt}</p>
            {it.t.emoji && (
              <span className="tr-emoji" aria-hidden="true">
                {it.t.emoji}
              </span>
            )}
          </div>
          <TraceBoard key={`${s.index}-${it.t.key}`} it={it} tol={tol} demo={demo} onStroke={(pts, t) => dispatch({ type: 'stroke', pts, tol: t })} />
        </section>

        <div className={`feedback ${fb.kind}`} role="status" aria-live="polite">
          <span>{fb.text}</span>
          {!done && (
            <button type="button" className="tr-show" onClick={() => setDemo((d) => d + 1)}>
              <span aria-hidden="true">🐝</span> Show me
            </button>
          )}
        </div>

        {done && (
          <button type="button" className="t-action next" onClick={() => dispatch({ type: 'next' })}>
            Next
          </button>
        )}
      </div>
    </div>
  );
}

/** Shortest width of the writing area, in units, so one letter still gets long lines. */
const MIN_W = 190;
const TOP = -24;
const BOTTOM = 160;
/** A finger needs at least this much room either side of the line, in screen pixels. */
const MIN_TOL_PX = 22;
const DEMO_MS = 1700;

/**
 * The writing area: dotted guides, the green start dot, the child's ink, and the
 * bee that shows the way. Calls onStroke with each finished stroke, in glyph units.
 */
export function TraceBoard({ it, tol, demo, onStroke }: { it: TraceItem; tol: number; demo: number; onStroke: (pts: Pt[], tol: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const active = useRef<number | null>(null);
  const penSeen = useRef(false);
  const [ink, setInk] = useState<Pt[] | null>(null);
  const [fading, setFading] = useState<{ id: number; pts: Pt[]; doneBefore: number } | null>(null);
  const [bee, setBee] = useState<{ pts: Pt[]; upTo: number } | null>(null);
  const { layout } = it;
  const w = Math.max(MIN_W, layout.w);
  const x0 = -(w - layout.w) / 2;
  const done = itemDone(it);
  const current = done ? null : layout.strokes[it.done];

  // The bee: flies along the next stroke, leaving a trail.
  useEffect(() => {
    if (!demo || !current) return;
    const pts = current.pts;
    const start = performance.now();
    let raf = 0;
    let hide = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (current.dot ? 600 : DEMO_MS));
      setBee({ pts, upTo: Math.max(1, Math.round(t * pts.length)) });
      if (t < 1) raf = requestAnimationFrame(tick);
      else hide = window.setTimeout(() => setBee(null), 700);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(hide);
      setBee(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo]);

  const toUnits = (e: ReactPointerEvent): Pt | null => {
    const m = svg.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  };

  const down = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (done || active.current !== null) return;
    if (e.pointerType === 'pen') penSeen.current = true;
    else if (e.pointerType === 'touch' && penSeen.current) return; // a resting hand while the Pencil writes
    const p = toUnits(e);
    if (!p) return;
    e.preventDefault();
    active.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setBee(null);
    setInk([p]);
  };
  const move = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (active.current !== e.pointerId) return;
    const events = typeof e.nativeEvent.getCoalescedEvents === 'function' ? e.nativeEvent.getCoalescedEvents() : [];
    const m = svg.current?.getScreenCTM()?.inverse();
    if (!m) return;
    const more = (events.length ? events : [e.nativeEvent]).map((ev) => {
      const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m);
      return [p.x, p.y] as Pt;
    });
    setInk((prev) => (prev ? [...prev, ...more] : prev));
  };
  const up = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (active.current !== e.pointerId) return;
    active.current = null;
    const pts = ink ?? [];
    setInk(null);
    if (pts.length === 0) return;
    // Small on screen (a long word on a phone): give a finger at least MIN_TOL_PX either side.
    const scale = svg.current?.getScreenCTM()?.a ?? 1;
    const t = Math.max(tol, MIN_TOL_PX / Math.max(0.1, scale));
    setFading({ id: Date.now(), pts, doneBefore: it.done });
    onStroke(pts, t);
  };

  // Ink that did not count fades away; ink that counted is replaced by the solid stroke.
  useEffect(() => {
    if (!fading) return;
    const id = window.setTimeout(() => setFading(null), 650);
    return () => clearTimeout(id);
  }, [fading]);
  const missed = fading !== null && fading.doneBefore === it.done;

  return (
    <svg
      ref={svg}
      className={`tr-board ${done ? 'done' : ''}`}
      viewBox={`${x0} ${TOP} ${w} ${BOTTOM - TOP}`}
      role="img"
      aria-label={`${it.t.text}: ${it.done} of ${layout.strokes.length} lines traced`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {/* Lines run past the letter to the edges of the board. */}
      <WritingLines x0={x0 - 2000} x1={x0 + w + 2000} />
      <g className="tr-glyph">
        {layout.strokes.map((st, i) => (i < it.done ? <SolidStroke key={i} s={st} /> : <DottedStroke key={i} s={st} className={i === it.done ? 'next' : ''} />))}
      </g>
      {bee && (
        <g className="tr-bee" aria-hidden="true">
          {bee.pts.length > 1 && <path className="tr-bee-trail" d={pathOf(bee.pts.slice(0, bee.upTo))} />}
          <text x={bee.pts[bee.upTo - 1][0]} y={bee.pts[bee.upTo - 1][1]} dy="0.35em" className="tr-bee-icon">
            🐝
          </text>
        </g>
      )}
      {current && !bee && <StartMark s={current} />}
      {fading && missed && <path key={fading.id} className="tr-ink fade" d={pathOf(fading.pts)} />}
      {ink && <path className="tr-ink" d={pathOf(ink)} />}
    </svg>
  );
}
