import { useEffect, useMemo, useRef, useState } from 'react';
import type { GradeId } from '../../curriculum';
import { BackIcon, BeeLogo, SpeakerIcon } from '../../components/Icons';
import { newSeed, seededRng } from '../../math/random';
import { primeSpeech, speak, stopSpeaking } from '../../practice/ui/speech';
import type { Answered, SetOutcome } from '../../progress/history';
import { useSetReport } from '../../progress/useSetReport';
import { boopSound, cheerSound, noteSound, unlockGameSound } from '../sound';
import { noteFreq } from './songs';
import { BEAT_PACE, gameTracks, type BeatsMode, type Row, type Track } from './tracks';
import '../bubbles/bubbles.css';
import './beats.css';

const ROUNDS = 3;
/** The tap line, in rows above the bottom of the field. */
const LINE = 0.3;
/** Pre-K and K: how long a row waits at the line before the right tile glows. */
const HINT_MS = 4000;

interface Mark {
  hit?: boolean;
  missed?: boolean;
  /** Tiles tapped by mistake */
  wrong: number[];
}

type Phase = 'intro' | 'play' | 'cheer' | 'end';

interface Props {
  grade: GradeId;
  /** 'letters': ABCs, spelling and sentences (English) */
  mode?: BeatsMode;
  onExit: () => void;
  /** Called once per game, for the progress page */
  onSetDone?: (o: SetOutcome) => void;
}

export function BeeBeats({ grade, mode = 'math', onExit, onSetDone }: Props) {
  const [run, setRun] = useState(0);
  return <Game key={run} grade={grade} mode={mode} onExit={onExit} onSetDone={onSetDone} onAgain={() => setRun((r) => r + 1)} />;
}

const rowText = (t: Track, r: Row) => `${t.title}: ${r.group ? `${r.group.say} (${r.tiles[r.right].label})` : r.tiles[r.right].say}`;

function Game({ grade, mode = 'math', onExit: leave, onSetDone, onAgain }: Props & { onAgain: () => void }) {
  const pace = BEAT_PACE[grade];
  const reduce = useMemo(() => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const rng = useMemo(() => seededRng(newSeed()), []);
  const tracks = useMemo(() => gameTracks(grade, mode, rng), [grade, mode, rng]);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [cur, setCur] = useState(0);
  const [marks, setMarks] = useState<Record<number, Mark>>({});
  const [hint, setHint] = useState(false);
  const [notes, setNotes] = useState(0);
  const track = tracks[round];

  const curRef = useRef(0);
  /** How far the rows have come down, in rows (kept out of React state: it changes every frame) */
  const offset = useRef(LINE + 1 - pace.visible);
  const streak = useRef(0);
  const misses = useRef(0);
  const waitSince = useRef(0);
  const hintOn = useRef(false);
  const ending = useRef(false);
  const answered = useRef<Answered[]>([]);

  const field = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 600, h: 700 });
  const rowH = size.h / pace.visible;
  const laneW = size.w / pace.lanes;
  const rowHRef = useRef(rowH);
  rowHRef.current = rowH;

  // The rows fall the field's full height: measure it (and again when the screen turns).
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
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

  const nowRow = track.rows[Math.min(cur, track.rows.length - 1)];
  const group = nowRow.group;
  const sayRule = () => speak(phase === 'play' && group ? group.say : track.say);

  // Read the instructions when each song's card shows.
  useEffect(() => {
    if (phase === 'intro') speak(track.say);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round]);
  useEffect(() => () => stopSpeaking(), []);

  function advance(i: number) {
    const next = i + 1;
    curRef.current = next;
    setCur(next);
    misses.current = 0;
    waitSince.current = 0;
    hintOn.current = false;
    setHint(false);
    if (next >= track.rows.length) {
      setTimeout(finishRound, 700);
      return;
    }
    const r = track.rows[next];
    // A new word or sentence: read it, just after the note.
    if (r.group && r.at === 0) setTimeout(() => speak(r.group!.say), 350);
  }

  function miss(i: number) {
    answered.current.push({ misses: misses.current + 1, open: false, text: rowText(track, track.rows[i]) });
    streak.current = 0;
    setMarks((m) => ({ ...m, [i]: { ...(m[i] ?? { wrong: [] }), missed: true } }));
    advance(i);
  }

  // The rows come down. Pre-K and K: the next row waits at the line. Older: it keeps going.
  useEffect(() => {
    if (phase !== 'play') return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      const c = curRef.current;
      const boost = pace.wait ? 1 : 1 + Math.min(0.3, Math.floor(streak.current / 6) * 0.05);
      let o = offset.current + (pace.rowsPerSec * (reduce ? 0.8 : 1) * boost * dt) / 1000;
      if (c < track.rows.length) {
        if (pace.wait && o >= c) {
          o = c;
          if (!waitSince.current) waitSince.current = now;
          else if (!hintOn.current && now - waitSince.current > HINT_MS) {
            hintOn.current = true;
            setHint(true);
          }
        } else if (!pace.wait && o > c + LINE + 0.75) miss(c);
      }
      offset.current = o;
      if (stack.current) stack.current.style.transform = `translateY(${o * rowHRef.current}px)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round]);

  function finishRound() {
    if (ending.current) return;
    ending.current = true;
    setPhase('cheer');
    cheerSound();
    speak(round + 1 < ROUNDS ? 'Beautiful music!' : 'You did it! What a song!');
    setTimeout(() => {
      ending.current = false;
      setMarks({});
      setCur(0);
      curRef.current = 0;
      offset.current = LINE + 1 - pace.visible;
      streak.current = 0;
      if (round + 1 < ROUNDS) {
        setRound((r) => r + 1);
        setPhase('intro');
      } else setPhase('end');
    }, 1800);
  }

  const tap = (i: number, k: number) => {
    if (phase !== 'play' || i !== curRef.current) return;
    const row = track.rows[i];
    if (k === row.right) {
      noteSound(noteFreq(row.note.n), row.note.b);
      answered.current.push({ misses: misses.current, open: false, text: rowText(track, row) });
      streak.current++;
      setMarks((m) => ({ ...m, [i]: { ...(m[i] ?? { wrong: [] }), hit: true } }));
      setNotes((n) => n + 1);
      advance(i);
    } else {
      boopSound();
      misses.current++;
      streak.current = 0;
      setMarks((m) => ({ ...m, [i]: { ...(m[i] ?? { wrong: [] }), wrong: [...(m[i]?.wrong ?? []), k] } }));
      if (pace.wait) speak(`Find ${row.tiles[row.right].say}.`);
    }
  };

  const go = () => {
    unlockGameSound();
    primeSpeech();
    setPhase('play');
    const first = track.rows[0].group;
    if (first) setTimeout(() => speak(first.say), 300);
  };

  if (phase === 'end') {
    return (
      <main className="bp-end">
        <div className="bp-end-card">
          <BeeLogo size={80} />
          <h1 className="bp-end-title">You played {notes} notes! 🎵</h1>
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

  const fontFor = (label: string) => {
    const len = Math.max(1, label.length);
    return Math.round(Math.min(rowH * 0.42, (laneW * (len <= 2 ? 0.55 : 1.5)) / Math.max(len, 2.4), 64));
  };
  const from = Math.max(0, cur - Math.ceil(pace.visible) - 1);
  const to = Math.min(track.rows.length, cur + Math.ceil(pace.visible) + 3);
  const done = Math.min(cur, track.rows.length);

  return (
    <main className="bb">
      <div className="bp-top">
        <button type="button" className="icon-btn" aria-label="Back to setup" onClick={onExit}>
          <BackIcon />
        </button>
        <button type="button" className="bp-rule" onClick={sayRule} aria-label={`${track.title}. Hear it again`}>
          <SpeakerIcon />
          <span>{track.title}</span>
        </button>
        <div className="bb-progress" role="progressbar" aria-valuemin={0} aria-valuemax={track.rows.length} aria-valuenow={done} aria-label={`${done} of ${track.rows.length} notes`}>
          <span style={{ width: `${(100 * done) / track.rows.length}%` }} />
        </div>
      </div>

      {group && phase === 'play' && (
        <button type="button" className={`bb-banner ${group.kind}`} onClick={() => speak(group.say)} aria-label={`Hear ${group.say} again`}>
          {group.emoji && <span className="bb-banner-emoji">{group.emoji}</span>}
          <span className="bb-banner-parts">
            {group.parts.map((p, i) => {
              const at = cur >= track.rows.length ? group.parts.length : (nowRow.at ?? 0);
              const shown = i < at ? p : group.ghost ? p : group.kind === 'word' ? '_' : '___';
              return (
                <span key={i} className={i < at ? 'got' : i === at ? 'now' : group.ghost ? 'ghost' : 'blank'}>
                  {shown}
                </span>
              );
            })}
            {group.end && <span className="ghost">{group.end}</span>}
          </span>
          <SpeakerIcon />
        </button>
      )}

      <div
        ref={field}
        className={`bb-field ${pace.wait ? 'young' : ''}`}
        style={{ ['--row-h' as string]: `${rowH}px`, ['--lanes' as string]: pace.lanes }}
      >
        {Array.from({ length: pace.lanes }, (_, l) => (
          <div key={l} className="bb-lane" style={{ left: `${(100 * l) / pace.lanes}%`, width: `${100 / pace.lanes}%` }} />
        ))}
        <div className="bb-line" style={{ bottom: `${LINE * rowH}px` }} />

        <div ref={stack} className="bb-stack" style={{ transform: `translateY(${offset.current * rowH}px)` }}>
          {track.rows.slice(from, to).map((row, j) => {
            const i = from + j;
            const m = marks[i];
            return (
              <div key={`${round}-${i}`} className={`bb-row ${m?.hit ? 'done' : ''}`} style={{ bottom: `${(LINE + i) * rowH}px` }}>
                {row.tiles.map((t, k) => {
                  const state =
                    m?.hit && k === row.right
                      ? 'hit'
                      : m?.missed && k === row.right
                        ? 'missed'
                        : m?.hit || m?.missed
                          ? 'gone'
                          : m?.wrong.includes(k)
                            ? 'wrong'
                            : hint && i === cur && k === row.right
                              ? 'hint'
                              : '';
                  return (
                    <button
                      key={k}
                      type="button"
                      className={`bb-tile ${state}`}
                      style={{ left: `${(100 * row.lanes[k]) / pace.lanes}%`, width: `${100 / pace.lanes}%` }}
                      aria-label={t.say}
                      onPointerDown={() => tap(i, k)}
                    >
                      <span className="bb-tile-in">
                        {t.dots ? (
                          <span className={`bubble-dots n${t.dots}`}>
                            {Array.from({ length: t.dots }, (_, d) => (
                              <i key={d} />
                            ))}
                          </span>
                        ) : (
                          <span className="bb-label" style={{ fontSize: `${fontFor(t.label)}px` }}>
                            {t.label}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {phase === 'intro' && (
          <div className="bp-card">
            <div className="bp-card-round">
              Song {round + 1} of {ROUNDS}
            </div>
            <div className="bp-card-rule">{track.title}</div>
            <div className="bb-card-song">🎵 {track.song.title}</div>
            <button type="button" className="bp-btn" onClick={go}>
              Go!
            </button>
          </div>
        )}
        {phase === 'cheer' && (
          <div className="bp-card cheer" role="status">
            <div className="bp-card-rule">{round + 1 < ROUNDS ? 'Beautiful music! 🎶' : 'You did it! 🎉'}</div>
          </div>
        )}
      </div>
    </main>
  );
}
