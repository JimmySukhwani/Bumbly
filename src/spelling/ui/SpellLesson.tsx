// One spelling lesson (or a skip-ahead quiz): a progress bar, one exercise at a time, a Check button,
// a sheet that says "Great job!" or "Not quite", and missed exercises coming back at the end.

import { useEffect, useMemo, useRef, useState } from 'react';
import { BackIcon, SpeakerIcon } from '../../components/Icons';
import { boopSound, catchSound, cheerSound, unlockGameSound } from '../../games/sound';
import { newSeed, seededRng } from '../../math/random';
import type { Answered, SetOutcome } from '../../progress/history';
import { useSetReport } from '../../progress/useSetReport';
import { praise } from '../../practice/ui/cheer';
import { speak, stopSpeaking } from '../../practice/ui/speech';
import { CHALLENGE_XP, QUIZ_PASS, SPELL_UNITS, buildQuiz, buildSpellLesson, isBuildRight, spellNode, type Build, type Choice, type Exercise, type Rule } from '../course';
import type { Spelled } from '../progress';
import type { SpellEnd } from '../useSpelling';
import '../../python/ui/python.css';
import './spelling.css';

/** After this many misses an exercise does not come back again. */
const MAX_TRIES = 3;

export type SpellTask = { kind: 'lesson'; nodeId: string; due: string[] } | { kind: 'quiz'; unitIndex: number };

interface Props {
  task: SpellTask;
  /** Saves the result; returns XP, streak and the words that got honey. challenges: challenge words right */
  onFinished: (spelled: Spelled[], passed: boolean, challenges: number) => SpellEnd;
  onSetDone?: (o: SetOutcome) => void;
  onExit: () => void;
}

export function SpellLesson({ task, onFinished, onSetDone, onExit }: Props) {
  const quiz = task.kind === 'quiz';
  const [seed] = useState(newSeed);
  const exercises = useMemo(
    () => (task.kind === 'quiz' ? buildQuiz(task.unitIndex, seededRng(seed)) : buildSpellLesson(task.nodeId, seededRng(seed), task.due)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seed],
  );
  const [queue, setQueue] = useState(() => exercises.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [doneCount, setDoneCount] = useState(0);
  const [result, setResult] = useState<boolean | null>(null);
  const [end, setEnd] = useState<(SpellEnd & { passed: boolean; right: number; challenge: { right: number; of: number } }) | null>(null);
  const misses = useRef<number[]>(exercises.map(() => 0));
  const answered = useRef<Answered[]>([]);
  const spelled = useRef<Spelled[]>([]);
  /** Challenge words: right on the first (and only) try */
  const challengeRight = useRef(0);
  const challengeCount = exercises.filter((e) => e.challenge).length;
  const finishedOnce = useRef(false);

  const leftEarly = useSetReport(end !== null, () => answered.current, false, onSetDone);
  const index = queue[pos];
  const ex = exercises[index];

  useEffect(() => {
    if (ex) speak(ex.say);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos]);
  useEffect(() => () => stopSpeaking(), []);

  const exit = () => {
    stopSpeaking();
    leftEarly();
    onExit();
  };

  const judge = (ok: boolean) => {
    // The first try at spelling a word with no help is what counts for the honeycomb.
    if (ex.kind === 'build' && ex.counts && misses.current[index] === 0) spelled.current.push({ w: ex.word, ok });
    if (ex.challenge && ok) challengeRight.current++;
    if (ok) {
      catchSound(0);
      speak(ex.challenge ? `Challenge done! ${praise(doneCount)}` : praise(doneCount));
    } else {
      boopSound();
      misses.current[index]++;
      speak(ex.kind === 'rule' ? '' : `Not quite. ${ex.word} is spelled like this.`);
    }
    setResult(ok);
  };

  const next = () => {
    stopSpeaking();
    const ok = result ?? true;
    let q = queue;
    let done = doneCount;
    const m = misses.current[index];
    // A challenge is tried once: it is a bonus, so a miss does not come back.
    if (ok || quiz || ex.challenge || m >= MAX_TRIES) {
      done++;
      if (ex.kind !== 'rule' && !ex.challenge) answered.current.push({ misses: m, open: false, text: ex.text });
    } else {
      // Comes back at the end, but before the challenge words, which stay last.
      const firstChallenge = queue.findIndex((x, i) => i > pos && exercises[x].challenge);
      q = firstChallenge < 0 ? [...queue, index] : [...queue.slice(0, firstChallenge), index, ...queue.slice(firstChallenge)];
    }
    setQueue(q);
    setDoneCount(done);
    setResult(null);
    if (pos + 1 >= q.length) {
      if (!finishedOnce.current) {
        finishedOnce.current = true;
        const right = answered.current.filter((a) => a.misses === 0).length;
        const passed = !quiz || right >= QUIZ_PASS;
        const r = onFinished(spelled.current, passed, challengeRight.current);
        if (passed) cheerSound();
        setEnd({ ...r, passed, right, challenge: { right: challengeRight.current, of: challengeCount } });
        speak(
          (quiz ? (passed ? `You did it! Level ${task.unitIndex + 1} is open.` : 'Good try! Keep going on the path and try again later.') : `Lesson done! You earned ${r.xp} XP.`) +
            (r.rankUp ? ` You are now a ${r.rankUp.name}!` : ''),
        );
      }
      return;
    }
    setPos(pos + 1);
  };

  /** Skip intro: past every rule card in a row, to the first question. */
  const skipIntro = () => {
    stopSpeaking();
    let k = 0;
    while (pos + k < queue.length && exercises[queue[pos + k]].kind === 'rule') k++;
    if (pos + k >= queue.length) return;
    setDoneCount(doneCount + k);
    setResult(null);
    setPos(pos + k);
  };

  if (end) {
    const title = task.kind === 'quiz' ? `Skip to Level ${task.unitIndex + 1}: ${SPELL_UNITS[task.unitIndex].title}` : `${spellNode(task.nodeId)!.unit.title} · ${spellNode(task.nodeId)!.title}`;
    return <EndCard end={end} quiz={quiz} title={title} answered={answered.current} onDone={onExit} />;
  }

  return (
    <div className="py-lesson sp-lesson" onPointerDown={unlockGameSound}>
      <div className="py-top">
        <button type="button" className="py-icon-btn" aria-label={quiz ? 'Leave the quiz' : 'Leave the lesson'} onClick={exit}>
          <BackIcon />
        </button>
        <div className="py-bar" role="progressbar" aria-valuemin={0} aria-valuemax={exercises.length} aria-valuenow={doneCount}>
          <span style={{ width: `${(doneCount / exercises.length) * 100}%` }} />
        </div>
        <button type="button" className="py-icon-btn" aria-label="Read it to me" onClick={() => speak(ex.say)}>
          <SpeakerIcon />
        </button>
      </div>
      {quiz && <div className="sp-quiz-tag">Skip-ahead quiz · get {QUIZ_PASS} of {exercises.length} right</div>}
      {ex.challenge && (
        <div className="sp-quiz-tag sp-challenge-tag">
          ⭐ Challenge {challengeCount - queue.slice(pos + 1).filter((x) => exercises[x].challenge).length} of {challengeCount} · +{CHALLENGE_XP} XP if right
        </div>
      )}
      {ex.kind === 'rule' ? (
        <RuleView key={pos} ex={ex} onNext={next} onSkip={skipIntro} />
      ) : ex.kind === 'choice' ? (
        <ChoiceView key={`${pos}-${index}`} ex={ex} result={result} onJudge={judge} onNext={next} />
      ) : ex.keyboard ? (
        <KeyboardView key={`${pos}-${index}`} ex={ex} result={result} onJudge={judge} onNext={next} />
      ) : (
        <BuildView key={`${pos}-${index}`} ex={ex} result={result} onJudge={judge} onNext={next} />
      )}
    </div>
  );
}

// ---------- pieces ----------

/** How many letters two words share at the start: cap and cape share 3. */
function same(a: string, b: string): number {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
}

/** A word in chunks, with some chunks lit up. */
function Chunks({ parts, hi = [], gapAt, gapText }: { parts: string[]; hi?: number[]; gapAt?: number; gapText?: string | null }) {
  return (
    <span className="sp-word" translate="no">
      {parts.map((p, i) =>
        i === gapAt ? (
          <span key={i} className={`sp-gap${gapText ? ' filled' : ''}`} style={{ minWidth: `${Math.max(1, p.length) * 0.7}em` }}>
            {gapText ?? ''}
          </span>
        ) : (
          <span key={i} className={hi.includes(i) ? 'sp-hi' : ''}>
            {p}
          </span>
        ),
      )}
    </span>
  );
}

function Hear({ word, emoji }: { word: string; emoji?: string }) {
  return (
    <button type="button" className="sp-hear" aria-label="Hear the word" onClick={() => speak(word)}>
      {emoji && (
        <span className="sp-hear-emoji" aria-hidden="true">
          {emoji}
        </span>
      )}
      <span className="sp-hear-btn">
        <SpeakerIcon /> Hear it
      </span>
    </button>
  );
}

function Foot({ result, word, canCheck, onCheck, onNext }: { result: boolean | null; word: string; canCheck: boolean; onCheck: () => void; onNext: () => void }) {
  return (
    <footer className={`py-foot${result === null ? '' : result ? ' ok' : ' notyet'}`}>
      {result === null ? (
        <button type="button" className="py-check" disabled={!canCheck} onClick={onCheck}>
          Check
        </button>
      ) : (
        <div className="py-feedback" role="status">
          <div className="py-feedback-text">
            <strong>{result ? 'Great job!' : 'Not quite'}</strong>
            <div className="py-feedback-answer">
              {!result && <span>Answer:</span>}
              <span className="sp-answer" translate="no">
                {word}
              </span>
            </div>
          </div>
          <button type="button" className="py-check" onClick={onNext} autoFocus>
            Continue
          </button>
        </div>
      )}
    </footer>
  );
}

function RuleView({ ex, onNext, onSkip }: { ex: Rule; onNext: () => void; onSkip: () => void }) {
  return (
    <>
      <main className="py-body">
        <div className={`py-new${ex.recap ? ' sp-recap' : ''}`}>{ex.recap ? 'Remember the rule' : 'New rule'}</div>
        <h2 className="py-prompt sp-rule-title" translate="no">
          {ex.title}
        </h2>
        <p className="py-say">{ex.say}</p>
        {ex.pairs && (
          <div className="sp-pairs">
            {ex.pairs.map((p) => (
              <button key={p.to} type="button" className="sp-pair" onClick={() => speak(`${p.from}. ${p.to}.`)} translate="no">
                <span>{p.from}</span>
                <span className="sp-arrow" aria-hidden="true">
                  {p.op} →
                </span>
                <span>
                  {p.to.slice(0, same(p.from, p.to))}
                  <b>{p.to.slice(same(p.from, p.to))}</b>
                </span>
              </button>
            ))}
          </div>
        )}
        <div className="sp-examples">
          {ex.examples.map((e) => (
            <button key={e.w} type="button" className="sp-example" aria-label={`Hear ${e.w}`} onClick={() => speak(e.w)}>
              {e.emoji && (
                <span className="sp-example-emoji" aria-hidden="true">
                  {e.emoji}
                </span>
              )}
              <Chunks parts={e.parts} hi={e.hi} />
            </button>
          ))}
        </div>
        <p className="sp-tip">Tap a word to hear it.</p>
      </main>
      <footer className="py-foot sp-intro-foot">
        <button type="button" className="sp-skip" onClick={onSkip}>
          Skip intro
        </button>
        <button type="button" className="py-check" onClick={onNext}>
          Continue
        </button>
      </footer>
    </>
  );
}

interface ViewProps<T extends Exercise> {
  ex: T;
  result: boolean | null;
  onJudge: (ok: boolean) => void;
  onNext: () => void;
}

function ChoiceView({ ex, result, onJudge, onNext }: ViewProps<Choice>) {
  const [picked, setPicked] = useState<number | null>(null);
  const locked = result !== null;
  const shown = result !== null ? ex.right : picked;
  return (
    <>
      <main className="py-body">
        <h2 className="py-prompt">{ex.prompt}</h2>
        {ex.letter ? (
          <div className="sp-letter" translate="no">
            {ex.letter}
          </div>
        ) : (
          <Hear word={ex.word} emoji={ex.emoji} />
        )}
        {ex.gap && <Chunks parts={ex.gap.parts} gapAt={ex.gap.at} gapText={shown !== null ? ex.options[shown].text : null} />}
        <div className={`sp-options ${ex.style}`} role="group" aria-label="Choices">
          {ex.options.map((o, i) => (
            <button
              key={i}
              type="button"
              className={`py-choice sp-option${picked === i ? ' picked' : ''}${locked && i === ex.right ? ' right' : ''}${locked && !result && picked === i ? ' wrong' : ''}`}
              aria-pressed={picked === i}
              aria-label={o.say}
              disabled={locked}
              translate="no"
              onClick={() => {
                setPicked(i);
                if (o.say) speak(o.say);
              }}
            >
              {o.emoji ?? o.text}
            </button>
          ))}
        </div>
      </main>
      <Foot result={result} word={ex.style === 'letters' ? `${ex.word[0]} · ${ex.word}` : ex.word} canCheck={picked !== null} onCheck={() => picked !== null && onJudge(picked === ex.right)} onNext={onNext} />
    </>
  );
}

function BuildView({ ex, result, onJudge, onNext }: ViewProps<Build>) {
  const [order, setOrder] = useState<number[]>([]);
  const locked = result !== null;
  return (
    <>
      <main className="py-body">
        <h2 className="py-prompt">{ex.prompt}</h2>
        <Hear word={ex.word} emoji={ex.emoji} />
        {ex.fix && (
          <div className="sp-fix" translate="no" aria-label={`Wrong spelling: ${ex.fix.split('').join(' ')}`}>
            {ex.fix}
          </div>
        )}
        <div className="py-answer sp-slots" aria-label="Your spelling">
          {order.length === 0 && <span className="py-answer-hint">Tap the letters below</span>}
          {order.map((t, k) => (
            <button key={t} type="button" className="py-tile placed sp-tile" disabled={locked} translate="no" onClick={() => setOrder(order.filter((_, j) => j !== k))}>
              {ex.tiles[t]}
            </button>
          ))}
        </div>
        <div className="py-tiles" role="group" aria-label="Letters">
          {ex.tiles.map((t, i) => (
            <button key={i} type="button" className={`py-tile sp-tile${order.includes(i) ? ' used' : ''}`} disabled={locked || order.includes(i)} translate="no" onClick={() => setOrder([...order, i])}>
              <span>{t}</span>
            </button>
          ))}
        </div>
      </main>
      <Foot
        result={result}
        word={ex.word}
        canCheck={order.length > 0}
        onCheck={() =>
          onJudge(
            isBuildRight(
              ex,
              order.map((i) => ex.tiles[i]),
            ),
          )
        }
        onNext={onNext}
      />
    </>
  );
}

const KEY_ROWS = ['abcdefg', 'hijklmn', 'opqrstu', 'vwxyz'];

/** Spell with no help on an A–Z keyboard (letters in ABC order). A computer keyboard works too. */
function KeyboardView({ ex, result, onJudge, onNext }: ViewProps<Build>) {
  const [typed, setTyped] = useState('');
  const locked = result !== null;
  const latest = useRef({ typed, locked });
  latest.current = { typed, locked };
  const add = (ch: string) => setTyped((t) => (t.length >= 14 ? t : t + ch));
  const back = () => setTyped((t) => t.slice(0, -1));
  const check = () => latest.current.typed && onJudge(latest.current.typed === ex.word);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (latest.current.locked || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[a-zA-Z]$/.test(e.key)) add(e.key.toLowerCase());
      else if (e.key === 'Backspace') back();
      else if (e.key === 'Enter') check();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <main className="py-body">
        <h2 className="py-prompt">{ex.prompt}</h2>
        <Hear word={ex.word} emoji={ex.emoji} />
        <div className={`sp-typed${typed ? '' : ' empty'}`} aria-live="polite" aria-label={`You typed: ${typed.split('').join(' ') || 'nothing yet'}`} translate="no">
          {typed || 'Type the word'}
          {!locked && <span className="sp-caret" aria-hidden="true" />}
        </div>
        <div className="sp-keys" role="group" aria-label="Keyboard">
          {KEY_ROWS.map((row, r) => (
            <div key={row} className="sp-key-row">
              {row.split('').map((ch) => (
                <button key={ch} type="button" className="sp-key" disabled={locked} translate="no" onClick={() => add(ch)}>
                  {ch}
                </button>
              ))}
              {r === KEY_ROWS.length - 1 && (
                <button type="button" className="sp-key wide" disabled={locked || !typed} aria-label="Delete a letter" onClick={back}>
                  ⌫
                </button>
              )}
            </div>
          ))}
        </div>
      </main>
      <Foot result={result} word={ex.word} canCheck={typed.length > 0} onCheck={check} onNext={onNext} />
    </>
  );
}

function EndCard({ end, quiz, title, answered, onDone }: { end: SpellEnd & { passed: boolean; right: number; challenge: { right: number; of: number } }; quiz: boolean; title: string; answered: Answered[]; onDone: () => void }) {
  const pct = answered.length ? Math.round((end.right / answered.length) * 100) : 100;
  const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
  const honey = end.mastered.length > 0 ? `🍯 ${end.mastered.join(', ')}: full!` : end.gained.length > 0 ? `🍯 ${end.gained.length} word${end.gained.length === 1 ? '' : 's'} got honey` : '';
  return (
    <div className="py-lesson py-end">
      <div className="py-end-card">
        <div className="py-end-bee" aria-hidden="true">
          🐝
        </div>
        <h2>{quiz ? (end.passed ? 'You skipped ahead!' : 'Good try!') : 'Lesson done!'}</h2>
        <p className="py-end-title">{title}</p>
        {quiz ? (
          <p className="sp-quiz-result">
            {end.right} of {answered.length} right. {end.passed ? 'The level is open.' : `You need ${QUIZ_PASS}. Keep going on the path and try again later.`}
          </p>
        ) : (
          <div className="py-stars" aria-label={`${stars} of 3 stars`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={i < stars ? 'on' : ''}>
                ★
              </span>
            ))}
          </div>
        )}
        <div className="py-end-stats">
          <div className="py-stat xp">
            <b>+{end.xp}</b>
            <span>XP</span>
          </div>
          <div className="py-stat">
            <b>{pct}%</b>
            <span>first try</span>
          </div>
          <div className="py-stat fire">
            <b>🔥 {end.streak}</b>
            <span>day{end.streak === 1 ? '' : 's'} in a row</span>
          </div>
        </div>
        {end.challenge.of > 0 && (
          <p className="sp-challenge-result">
            ⭐ Challenge: {end.challenge.right} of {end.challenge.of} right{end.challenge.right > 0 ? ` (+${end.challenge.right * CHALLENGE_XP} XP)` : ''}
          </p>
        )}
        {honey && <p className="sp-honey">{honey}</p>}
        {end.rankUp && (
          <div className="sp-rankup" role="status">
            <span aria-hidden="true">{end.rankUp.emoji}</span>
            <div>
              <small>New rank!</small>
              <b>{end.rankUp.name}</b>
            </div>
          </div>
        )}
        <button type="button" className="py-check" onClick={onDone} autoFocus>
          Continue
        </button>
      </div>
    </div>
  );
}
