import { useEffect, useMemo, useRef, useState } from 'react';
import type { GradeId } from '../../curriculum';
import { BackIcon, BeeLogo, SpeakerIcon } from '../../components/Icons';
import { newSeed, seededRng } from '../../math/random';
import { primeSpeech, speak, stopSpeaking } from '../../practice/ui/speech';
import type { Answered, SetOutcome } from '../../progress/history';
import { useSetReport } from '../../progress/useSetReport';
import { VisualView } from '../../topics/visuals/VisualView';
import { boopSound, catchSound, cheerSound, unlockGameSound } from '../sound';
import { PACE, gameRounds, nextCard, pickLane, type Card, type RoundPlan, type Target } from './rules';
import '../bubbles/bubbles.css';
import './clock.css';

/** A round ends after this long even if the goal isn't reached (no one gets stuck). */
const ROUND_MS = 75_000;
const ROUNDS = 3;

interface Live {
  id: number;
  c: Card;
  lane: number;
  born: number;
  state: 'fall' | 'caught' | 'wrong' | 'gone';
}

type Phase = 'intro' | 'play' | 'cheer' | 'end';

interface Props {
  grade: GradeId;
  onExit: () => void;
  /** Called once per game, for the progress page */
  onSetDone?: (o: SetOutcome) => void;
}

export function ClockCatch({ grade, onExit, onSetDone }: Props) {
  const [run, setRun] = useState(0);
  return <Game key={run} grade={grade} onExit={onExit} onSetDone={onSetDone} onAgain={() => setRun((r) => r + 1)} />;
}

function Game({ grade, onExit: leave, onSetDone, onAgain }: Props & { onAgain: () => void }) {
  const pace = PACE[grade];
  const young = grade === 'prek' || grade === 'k';
  const rng = useMemo(() => seededRng(newSeed()), []);
  const plans = useMemo<RoundPlan[]>(() => gameRounds(grade, rng), [grade, rng]);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [target, setTargetState] = useState<Target>(() => plans[0].next(rng));
  const targetRef = useRef(target);
  const [cards, setCards] = useState<Live[]>([]);
  const cardsRef = useRef<Live[]>([]);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const answered = useRef<Answered[]>([]);
  const nextId = useRef(1);
  const wrongRun = useRef(0);
  const lastLane = useRef(-1);
  const ending = useRef(false);
  const alive = useRef(true);
  const timers = useRef<number[]>([]);
  const field = useRef<HTMLDivElement>(null);
  const [fieldH, setFieldH] = useState(700);

  // Cards live in a ref too, so a tap or a timer never works from an old list
  // (and nothing random happens inside a state updater, which React may run twice).
  const put = (list: Live[]) => {
    cardsRef.current = list;
    setCards(list);
  };
  const setTarget = (t: Target) => {
    targetRef.current = t;
    setTargetState(t);
  };
  const later = (fn: () => void, ms: number) => {
    if (alive.current) timers.current.push(window.setTimeout(() => alive.current && fn(), ms));
  };
  // (Set again on mount: React's strict mode mounts twice while developing.)
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      timers.current.forEach(clearTimeout);
      stopSpeaking();
    };
  }, []);

  // The cards fall the field's full height: measure it (and again when the screen turns).
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    const measure = () => setFieldH(el.clientHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [phase === 'end']);

  const leftEarly = useSetReport(phase === 'end', () => answered.current, false, onSetDone);
  const onExit = () => {
    leftEarly();
    stopSpeaking();
    leave();
  };

  const sayTarget = () => speak(targetRef.current.say);

  // Read the target when each round's card shows.
  useEffect(() => {
    if (phase === 'intro') sayTarget();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round]);

  const remove = (ids: number[]) => put(cardsRef.current.filter((l) => !ids.includes(l.id)));

  function spawn() {
    const list = cardsRef.current;
    const falling = list.filter((l) => l.state === 'fall');
    if (falling.length >= pace.maxOnScreen) return;
    const c = nextCard(targetRef.current, rng, pace.rightShare, wrongRun.current, falling.map((l) => l.c.key));
    wrongRun.current = c.right ? 0 : wrongRun.current + 1;
    const now = Date.now();
    // Lanes with a card still near the top are busy, so cards never stack up.
    const busy = falling.filter((l) => now - l.born < pace.fallMs * 0.45).map((l) => l.lane);
    const lane = pickLane(rng, pace.lanes, busy, lastLane.current);
    lastLane.current = lane;
    const id = nextId.current++;
    // Gone off the bottom: remove it even if the browser never says the animation ended.
    later(() => remove([id]), pace.fallMs + 400);
    put([...list, { id, c, lane, born: now, state: 'fall' }]);
  }

  // New cards while playing.
  useEffect(() => {
    if (phase !== 'play') return;
    spawn();
    const t = setInterval(spawn, pace.everyMs);
    const limit = setTimeout(() => finishRound(), ROUND_MS);
    return () => {
      clearInterval(t);
      clearTimeout(limit);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round]);

  function finishRound(said?: string) {
    if (ending.current) return;
    ending.current = true;
    setPhase('cheer');
    cheerSound();
    speak(`${said ? `${said} ` : ''}${round + 1 < ROUNDS ? 'Great catching!' : 'You did it! Amazing!'}`);
    later(() => {
      ending.current = false;
      put([]);
      setScore(0);
      wrongRun.current = 0;
      if (round + 1 < ROUNDS) {
        setTarget(plans[round + 1].next(rng, targetRef.current));
        setRound((r) => r + 1);
        setPhase('intro');
      } else setPhase('end');
    }, 1900);
  }

  const tap = (live: Live) => {
    if (phase !== 'play' || live.state !== 'fall') return;
    const t = targetRef.current;
    if (live.c.right) {
      catchSound(score);
      answered.current.push({ misses: 0, open: false, text: `${t.label}: ${live.c.say.replace(/!$/, '')}` });
      setTotal((n) => n + 1);
      const s = score + 1;
      setScore(s);
      // The others drift away; a new target and new cards come.
      const done = cardsRef.current.filter((l) => l.state === 'fall').map((l) => l.id);
      put(cardsRef.current.map((l) => (l.id === live.id ? { ...l, state: 'caught' } : l.state === 'fall' ? { ...l, state: 'gone' } : l)));
      later(() => remove(done), 520);
      if (s >= pace.goal) {
        finishRound(young ? live.c.say : undefined);
        return;
      }
      const next = plans[round].next(rng, t);
      setTarget(next);
      wrongRun.current = 0;
      if (young) speak(`${live.c.say} Now, ${next.say.charAt(0).toLowerCase()}${next.say.slice(1)}.`);
      else if (next.say !== t.say) speak(next.say);
      later(spawn, 650);
    } else {
      boopSound();
      if (young && live.c.why) speak(live.c.why);
      answered.current.push({ misses: 1, open: false, text: `${t.label}: tapped ${live.c.say.replace(/!$/, '')}` });
      put(cardsRef.current.map((l) => (l.id === live.id ? { ...l, state: 'wrong' } : l)));
      later(() => remove([live.id]), 650);
    }
  };

  const go = () => {
    unlockGameSound();
    primeSpeech();
    setPhase('play');
  };

  if (phase === 'end') {
    return (
      <main className="bp-end">
        <div className="bp-end-card">
          <BeeLogo size={80} />
          <h1 className="bp-end-title">You caught {total} cards!</h1>
          <div className="bp-end-stars" aria-label={`${ROUNDS} stars`}>
            {Array.from({ length: ROUNDS }, (_, i) => (
              <svg key={i} width="48" height="48" viewBox="0 0 24 24" fill="#FF9F43" aria-hidden="true" style={{ animationDelay: `${i * 160}ms` }}>
                <path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z" />
              </svg>
            ))}
          </div>
          <button type="button" className="bp-btn" onClick={onAgain}>
            Play again
          </button>
          <button type="button" className="bp-btn ghost" onClick={onExit}>
            Back
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="bp cc">
      <div className="bp-top">
        <button type="button" className="icon-btn" aria-label="Back to setup" onClick={onExit}>
          <BackIcon />
        </button>
        <button type="button" className={`bp-rule cc-target ${target.clock ? 'with-clock' : ''}`} onClick={sayTarget} aria-label={`${target.say}. Hear it again`}>
          <SpeakerIcon />
          <span>{target.text}</span>
          {target.clock && (
            <span key={target.label} className="cc-target-clock">
              <VisualView v={{ kind: 'clock', ...target.clock }} small />
            </span>
          )}
        </button>
        <div className="bp-goal" role="progressbar" aria-valuemin={0} aria-valuemax={pace.goal} aria-valuenow={score} aria-label={`${score} of ${pace.goal} caught`}>
          {Array.from({ length: pace.goal }, (_, i) => (
            <span key={i} className={i < score ? 'full' : ''} />
          ))}
        </div>
      </div>

      <div ref={field} className="bp-field cc-field" style={{ ['--fall' as string]: `${pace.fallMs}ms`, ['--field-h' as string]: `${fieldH}px` }}>
        {cards.map((l) => (
          <button
            key={l.id}
            type="button"
            className={`cc-card ${l.state} ${young ? 'big' : ''} ${cardKind(l.c)}`}
            style={{ left: `${((l.lane + 0.5) / pace.lanes) * 100}%` }}
            aria-label={l.c.say}
            onPointerDown={() => tap(l)}
          >
            <span className="cc-card-in">
              <CardFace c={l.c} />
            </span>
          </button>
        ))}

        {phase === 'intro' && (
          <div className="bp-card">
            <div className="bp-card-round">
              Round {round + 1} of {ROUNDS}
            </div>
            <div className="bp-card-rule">{target.text}</div>
            {target.clock && (
              <div className="cc-intro-clock">
                <VisualView v={{ kind: 'clock', ...target.clock }} small />
              </div>
            )}
            <button type="button" className="bp-btn" onClick={go}>
              Go!
            </button>
          </div>
        )}
        {phase === 'cheer' && (
          <div className="bp-card cheer" role="status">
            <div className="bp-card-rule">{round + 1 < ROUNDS ? 'Great catching! 🎉' : 'You did it! 🎉'}</div>
          </div>
        )}
      </div>
    </main>
  );
}

const cardKind = (c: Card) => (c.clock ? 'analog' : c.emoji && c.time ? 'ampm' : c.emoji ? 'scene' : 'digital');

function CardFace({ c }: { c: Card }) {
  if (c.clock)
    return (
      <span className="cc-clock">
        <VisualView v={{ kind: 'clock', ...c.clock }} small />
      </span>
    );
  return (
    <>
      {c.emoji && (
        <span className="cc-emoji" aria-hidden="true">
          {c.emoji}
        </span>
      )}
      {c.caption && <span className="cc-caption">{c.caption}</span>}
      {c.time && <span className="cc-time">{c.time}</span>}
    </>
  );
}
