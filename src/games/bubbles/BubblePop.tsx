import { useEffect, useMemo, useRef, useState } from 'react';
import type { GradeId } from '../../curriculum';
import { BackIcon, BeeLogo, SpeakerIcon } from '../../components/Icons';
import { newSeed, seededRng } from '../../math/random';
import { primeSpeech, speak, stopSpeaking } from '../../practice/ui/speech';
import type { Answered, SetOutcome } from '../../progress/history';
import { useSetReport } from '../../progress/useSetReport';
import { boopSound, cheerSound, popSound, unlockGameSound } from '../sound';
import { LETTER_RULES } from './letters';
import { SCIENCE_RULES } from './science';
import { PACE, gameRules, nextBubble, type Bubble, type Rule } from './rules';
import './bubbles.css';

/** A round ends after this long even if the goal isn't reached (no one gets stuck). */
const ROUND_MS = 75_000;
const ROUNDS = 3;

interface Live {
  id: number;
  b: Bubble;
  /** Left edge, % of the field */
  x: number;
  hue: number;
  state: 'up' | 'pop' | 'wrong';
}

type Phase = 'intro' | 'play' | 'cheer' | 'end';

interface Props {
  grade: GradeId;
  /** 'letters': Letter Bubbles (English); 'science': Science Bubbles */
  mode?: 'math' | 'letters' | 'science';
  onExit: () => void;
  /** Called once per game, for the progress page */
  onSetDone?: (o: SetOutcome) => void;
}

export function BubblePop({ grade, mode = 'math', onExit, onSetDone }: Props) {
  const [run, setRun] = useState(0);
  return <Game key={run} grade={grade} mode={mode} onExit={onExit} onSetDone={onSetDone} onAgain={() => setRun((r) => r + 1)} />;
}

function Game({ grade, mode, onExit: leave, onSetDone, onAgain }: Props & { onAgain: () => void }) {
  const pace = PACE[grade];
  const young = grade === 'prek' || grade === 'k';
  const rng = useMemo(() => seededRng(newSeed()), []);
  const rules = useMemo<Rule[]>(() => gameRules(grade, rng, mode === 'letters' ? LETTER_RULES : mode === 'science' ? SCIENCE_RULES : undefined), [grade, rng, mode]);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [bubbles, setBubbles] = useState<Live[]>([]);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const answered = useRef<Answered[]>([]);
  const nextId = useRef(1);
  const wrongRun = useRef(0);
  const lastX = useRef(50);
  const ending = useRef(false);
  const field = useRef<HTMLDivElement>(null);
  const [fieldH, setFieldH] = useState(700);

  // The bubbles rise the field's full height: measure it (and again when the screen turns).
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    const measure = () => setFieldH(el.clientHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [phase === 'end']);
  const rule = rules[round];

  const leftEarly = useSetReport(phase === 'end', () => answered.current, false, onSetDone);
  const onExit = () => {
    leftEarly();
    stopSpeaking();
    leave();
  };

  const sayRule = () => speak(rule.say ?? rule.text);

  // Read the rule when each round's card shows.
  useEffect(() => {
    if (phase === 'intro') sayRule();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round]);
  useEffect(() => () => stopSpeaking(), []);

  // New bubbles while playing.
  useEffect(() => {
    if (phase !== 'play') return;
    const spawn = () =>
      setBubbles((list) => {
        if (list.filter((l) => l.state === 'up').length >= pace.maxOnScreen) return list;
        const b = nextBubble(rule, rng, pace.rightShare, wrongRun.current);
        wrongRun.current = b.right ? 0 : wrongRun.current + 1;
        let x = 0;
        for (let i = 0; i < 6; i++) {
          x = 4 + rng() * 76;
          if (Math.abs(x - lastX.current) > 16) break;
        }
        lastX.current = x;
        const id = nextId.current++;
        // Gone off the top: remove it even if the browser never says the animation ended.
        setTimeout(() => remove(id), pace.riseMs + 400);
        return [...list, { id, b, x, hue: Math.floor(rng() * 360), state: 'up' }];
      });
    spawn();
    const t = setInterval(spawn, pace.everyMs);
    const limit = setTimeout(() => finishRound(), ROUND_MS);
    return () => {
      clearInterval(t);
      clearTimeout(limit);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round]);

  function finishRound() {
    if (ending.current) return;
    ending.current = true;
    setPhase('cheer');
    cheerSound();
    speak(round + 1 < ROUNDS ? 'Great popping!' : 'You did it! Amazing!');
    setTimeout(() => {
      ending.current = false;
      setBubbles([]);
      setScore(0);
      if (round + 1 < ROUNDS) {
        setRound((r) => r + 1);
        setPhase('intro');
      } else setPhase('end');
    }, 1800);
  }

  const remove = (id: number) => setBubbles((list) => list.filter((l) => l.id !== id));

  const tap = (live: Live) => {
    if (phase !== 'play' || live.state !== 'up') return;
    setBubbles((list) => list.map((l) => (l.id === live.id ? { ...l, state: live.b.right ? 'pop' : 'wrong' } : l)));
    setTimeout(() => remove(live.id), live.b.right ? 320 : 650);
    if (live.b.right) {
      popSound(score);
      if (young) speak(live.b.say);
      answered.current.push({ misses: 0, open: false, text: `${rule.text}: ${live.b.say}` });
      setTotal((t) => t + 1);
      const s = score + 1;
      setScore(s);
      if (s >= pace.goal) finishRound();
    } else {
      boopSound();
      if (young) speak(`That one is ${live.b.say}.`);
      answered.current.push({ misses: 1, open: false, text: `${rule.text}: tapped ${live.b.label || live.b.say}` });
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
          <h1 className="bp-end-title">You popped {total} bubbles!</h1>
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
    <main className="bp">
      <div className="bp-top">
        <button type="button" className="icon-btn" aria-label="Back to setup" onClick={onExit}>
          <BackIcon />
        </button>
        <button type="button" className="bp-rule" onClick={sayRule} aria-label={`${rule.text}. Hear it again`}>
          <SpeakerIcon />
          <span>{rule.text}</span>
        </button>
        <div className="bp-goal" role="progressbar" aria-valuemin={0} aria-valuemax={pace.goal} aria-valuenow={score} aria-label={`${score} of ${pace.goal} popped`}>
          {Array.from({ length: pace.goal }, (_, i) => (
            <span key={i} className={i < score ? 'full' : ''} />
          ))}
        </div>
      </div>

      <div ref={field} className="bp-field" style={{ ['--rise' as string]: `${pace.riseMs}ms`, ['--field-h' as string]: `${fieldH}px` }}>
        {bubbles.map((l) => (
          <button
            key={l.id}
            type="button"
            className={`bubble ${l.state} ${young ? 'big' : ''}`}
            style={{ left: `${l.x}%`, ['--hue' as string]: l.hue }}
            aria-label={l.b.say}
            onPointerDown={() => tap(l)}
            onAnimationEnd={(e) => {
              if (e.animationName === 'bubble-rise') remove(l.id);
            }}
          >
            <span className="bubble-in">
              {l.b.dots ? (
                <span className={`bubble-dots n${l.b.dots}`}>
                  {Array.from({ length: l.b.dots }, (_, i) => (
                    <i key={i} />
                  ))}
                </span>
              ) : l.b.emoji ? (
                <span className="bubble-picture">
                  <span className="bubble-emoji">{l.b.emoji}</span>
                  {l.b.label && <span className={`bubble-word ${l.b.label.length > 9 ? 'long' : ''}`}>{l.b.label}</span>}
                </span>
              ) : (
                <span className={`bubble-label len${Math.min(l.b.label.length, 8)}`}>{l.b.label}</span>
              )}
            </span>
          </button>
        ))}

        {phase === 'intro' && (
          <div className="bp-card">
            <div className="bp-card-round">
              Round {round + 1} of {ROUNDS}
            </div>
            <div className="bp-card-rule">{rule.text}</div>
            <button type="button" className="bp-btn" onClick={go}>
              Go!
            </button>
          </div>
        )}
        {phase === 'cheer' && (
          <div className="bp-card cheer" role="status">
            <div className="bp-card-rule">{round + 1 < ROUNDS ? 'Great popping! 🎉' : 'You did it! 🎉'}</div>
          </div>
        )}
      </div>
    </main>
  );
}
