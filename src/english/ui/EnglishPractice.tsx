import { useEffect, useReducer, useRef, useState } from 'react';
import { SpeakerIcon } from '../../components/Icons';
import { newSeed } from '../../math/random';
import type { EnglishSettings } from '../../profiles/model';
import { EndScreen } from '../../practice/ui/EndScreen';
import { PracticeTop } from '../../practice/ui/PracticeTop';
import '../../practice/ui/practice.css';
import {
  canCheck,
  currentItem,
  englishReducer,
  englishResult,
  openSlots,
  retryEnglish,
  showHint,
  startEnglish,
  usedTiles,
  type EnglishSession,
  type Item,
} from '../session';
import { sayText, speakable } from '../helpers';
import type { BuildQuestion, Option, Passage, PickQuestion, SayPart } from '../types';
import { preloadSounds, say, soundIds, stopAudio, unlockAudio } from './audio';
import type { SetOutcome } from '../../progress/history';
import type { Face } from '../../feedback/feedback';
import { useSetReport } from '../../progress/useSetReport';
import './english.css';

const PRAISE = ['Yes!', 'Great job!', 'You got it!', 'Super!', 'Nice work!', 'Way to go!'];

interface Props {
  settings: EnglishSettings;
  kidName?: string;
  onExit: () => void;
  /** Called once per set, for the progress page */
  onSetDone?: (o: SetOutcome) => void;
  /** The faces at the end of a set */
  onRate?: (face: Face, setId: string) => void;
}

export function EnglishPractice({ settings, kidName, onExit, onSetDone, onRate }: Props) {
  const [session, setSession] = useState<EnglishSession>(() => startEnglish(settings, newSeed(), kidName));
  const [retry, setRetry] = useState(false);
  const [runId, setRunId] = useState(0);
  const restart = (s: EnglishSession, isRetry = false) => {
    setRetry(isRetry);
    setSession(s);
    setRunId((r) => r + 1);
  };
  return (
    <Run
      key={runId}
      initial={session}
      retry={retry}
      onSetDone={onSetDone}
      onRate={onRate}
      onExit={onExit}
      onRetry={(done) => {
        const s = retryEnglish(done, newSeed());
        if (s) restart(s, true);
      }}
      onNewSet={() => restart(startEnglish(settings, newSeed(), kidName))}
    />
  );
}

function allSounds(s: EnglishSession): Set<string> {
  const ids = new Set<string>();
  for (const { q } of s.items) {
    for (const parts of [q.prompt.say, q.hint.say, ...(q.kind === 'pick' ? q.options.map((o) => o.say ?? []) : [])]) {
      soundIds(parts).forEach((id) => ids.add(id));
    }
  }
  return ids;
}

/** What the answer sounds like, for "The answer is …". */
function answerSay(it: Item): SayPart[] {
  if (it.q.kind === 'build') return [it.q.word];
  const o = it.q.options[it.q.answer];
  return o.say ?? [o.text ?? o.letter ?? ''];
}

function answerText(it: Item): string {
  if (it.q.kind === 'build') return it.q.word;
  const o = it.q.options[it.q.answer];
  return o.text ?? o.letter ?? '';
}

function Run({
  initial,
  retry,
  onSetDone,
  onRate,
  onExit: leave,
  onRetry,
  onNewSet,
}: {
  initial: EnglishSession;
  retry: boolean;
  onSetDone?: (o: SetOutcome) => void;
  onRate?: (face: Face, setId: string) => void;
  onExit: () => void;
  onRetry: (s: EnglishSession) => void;
  onNewSet: () => void;
}) {
  const [s, dispatch] = useReducer(englishReducer, initial);
  const leftEarly = useSetReport(
    s.finished,
    () => s.items.map((x) => ({ misses: x.misses, open: x.status === 'open', text: x.q.summary })),
    retry,
    onSetDone,
  );
  const onExit = () => {
    leftEarly();
    leave();
  };
  const it = currentItem(s);
  const q = it.q;
  const done = it.status !== 'open';
  const hint = showHint(it);
  const passage = q.kind === 'pick' ? q.passage : undefined;

  useEffect(() => preloadSounds(allSounds(initial)), [initial]);

  // Say the question when it appears.
  useEffect(() => {
    if (!s.finished) void say(currentItem(s).q.prompt.say);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.index, s.finished]);
  useEffect(() => () => stopAudio(), []);

  // Say how it went after each check, so non-readers hear it too.
  const checks = it.misses + (it.status === 'right' ? 1 : 0);
  const lastChecks = useRef({ key: q.key, checks });
  useEffect(() => {
    const prev = lastChecks.current;
    lastChecks.current = { key: q.key, checks };
    if (prev.key !== q.key || prev.checks === checks) return;
    if (it.status === 'right') void say([PRAISE[s.index % PRAISE.length]]);
    else if (it.status === 'shown') void say(['The answer is', ...answerSay(it)]);
    else if (hint) void say(['Here is a hint.', ...q.hint.say]);
    else void say(['Not yet. Try again!']);
  }, [checks, it, hint, q, s.index]);

  // Keyboard on a computer: 1-9 picks, Backspace takes a tile out, Enter checks.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[1-9]$/.test(e.key)) {
        const n = Number(e.key) - 1;
        dispatch(q.kind === 'pick' ? { type: 'select', option: n } : { type: 'place', tile: n });
      } else if (e.key === 'Backspace' && q.kind === 'build') {
        const filled = openSlots(q).filter((i) => it.placed[i] !== null);
        if (filled.length) dispatch({ type: 'unplace', slot: filled[filled.length - 1] });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        dispatch({ type: done ? 'next' : 'check' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [q, it, done]);

  if (s.finished) {
    const r = englishResult(s);
    return (
      <EndScreen
        stars={r.stars}
        firstTry={r.firstTry}
        total={r.total}
        missed={r.missed.map((m) => ({ key: m.q.key, text: m.q.summary }))}
        onRetry={() => onRetry(s)}
        onNewSet={onNewSet}
        onExit={onExit}
        onRate={onRate}
      />
    );
  }

  let feedback: { kind: string; text: string };
  const stop = /[.?!]$/.test(q.summary) ? '' : '.';
  if (it.status === 'right') feedback = { kind: 'right', text: `${PRAISE[s.index % PRAISE.length]} ${q.summary}${stop}` };
  else if (it.status === 'shown') feedback = { kind: 'shown', text: `The answer is ${answerText(it)}. Let’s try the next one!` };
  else if (hint) feedback = { kind: 'hint', text: q.hint.text };
  else if (s.lastWrong) feedback = { kind: 'wrong', text: 'Not yet. Try again!' };
  else feedback = { kind: 'idle', text: q.kind === 'build' ? 'Tap the tiles to fill the boxes. Tap a box to take a tile out.' : 'Tap your answer, then tap Check.' };

  return (
    <div className="practice english-practice" onPointerDownCapture={unlockAudio}>
      <PracticeTop index={s.index} total={s.items.length} stars={s.stars} onExit={onExit} />

      <div className={`e-body ${passage ? 'has-passage' : ''}`}>
        {passage && <PassageCard passage={passage} />}
        <div className="e-main">
        <section className="e-card" aria-label="Question">
          <div className="e-prompt">
            <button type="button" className="e-hear" aria-label="Hear the question again" onClick={() => void say(q.prompt.say)}>
              <SpeakerIcon />
            </button>
            <p className="e-prompt-text">{q.prompt.text}</p>
          </div>
          {q.kind === 'pick' ? (
            <PickView key={q.key} q={q} it={it} dispatch={dispatch} />
          ) : (
            <BuildView key={q.key} q={q} it={it} dispatch={dispatch} />
          )}
        </section>

        <div className={`feedback ${feedback.kind}`} role="status" aria-live="polite">
          {feedback.kind === 'hint' && (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" />
            </svg>
          )}
          <span>{feedback.text}</span>
          {feedback.kind === 'hint' && (
            <button type="button" className="e-hint-hear" aria-label="Hear the hint" onClick={() => void say(q.hint.say)}>
              <SpeakerIcon />
            </button>
          )}
        </div>

        {done ? (
          <button type="button" className="e-action next" onClick={() => dispatch({ type: 'next' })}>
            Next
          </button>
        ) : (
          <button type="button" className="e-action" disabled={!canCheck(it)} onClick={() => dispatch({ type: 'check' })}>
            Check
          </button>
        )}
        </div>
      </div>
    </div>
  );
}

type Dispatch = (a: Parameters<typeof englishReducer>[1]) => void;

// ---------- Tap one ----------

function optionState(it: Item, i: number): string {
  const q = it.q as PickQuestion;
  if (it.status !== 'open' && i === q.answer) return it.status === 'right' ? 'right' : 'shown';
  if (it.selected === i) return 'selected';
  return '';
}

function PickView({ q, it, dispatch }: { q: PickQuestion; it: Item; dispatch: Dispatch }) {
  const done = it.status !== 'open';
  const tap = (i: number, o: Option) => {
    if (o.say) void say(o.say);
    dispatch({ type: 'select', option: i });
  };
  return (
    <>
      {q.subject && (
        <button
          type="button"
          className={`e-subject ${q.subject.letter ? 'letter' : ''}`}
          aria-label={q.subject.letter ? `Letter ${q.subject.letter}` : 'Hear the word'}
          onClick={() => q.subject?.say && void say(q.subject.say)}
        >
          {q.subject.emoji ?? q.subject.letter}
        </button>
      )}
      {q.sentence && (
        <p className="e-sentence">
          <Rich text={q.sentence} fill={done ? (q.options[q.answer].text ?? q.options[q.answer].letter) : undefined} />
        </p>
      )}
      {q.clap && <ClapCounter />}
      <div className={`e-options ${q.layout} n${q.options.length} ${it.selected === null && it.misses > 0 && !done ? 'shake' : ''}`} key={it.misses}>
        {q.options.map((o, i) => (
          <button
            key={o.id}
            type="button"
            className={`e-option ${optionState(it, i)}`}
            aria-pressed={it.selected === i}
            aria-label={o.text ?? o.letter ?? (o.say ? sayText(o.say) : o.id)}
            disabled={done}
            onClick={() => tap(i, o)}
          >
            {q.layout === 'pictures' && <span className="e-emoji">{o.emoji}</span>}
            {q.layout === 'letters' && <span className="e-letter">{o.letter}</span>}
            {q.layout === 'numbers' && <span className="e-number">{o.text}</span>}
            {q.layout === 'sounds' && (
              <>
                <span className="e-letter small">{o.letter}</span>
                <span className="e-sound-icon" aria-hidden="true">
                  <SpeakerIcon />
                </span>
              </>
            )}
            {q.layout === 'words' && (
              <>
                {o.emoji && <span className="e-emoji small">{o.emoji}</span>}
                <span className="e-word">{o.text}</span>
              </>
            )}
            {q.layout === 'sentences' && <span className="e-sentence-text">{o.text}</span>}
            {(q.layout === 'pictures' || q.layout === 'words' || q.layout === 'sentences') && o.say && (
              <span className="e-ear" aria-hidden="true">
                <SpeakerIcon />
              </span>
            )}
          </button>
        ))}
      </div>
    </>
  );
}

/** Tap once per part you hear. Just a helper: it is not graded. */
function ClapCounter() {
  const [claps, setClaps] = useState(0);
  return (
    <div className="e-clap">
      <button type="button" className="e-clap-btn" onClick={() => setClaps((c) => Math.min(c + 1, 6))}>
        <span aria-hidden="true">👏</span> Clap
      </button>
      <div className="e-clap-dots" aria-label={`${claps} claps`}>
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className={i < claps ? 'on' : ''} />
        ))}
      </div>
      <button type="button" className="e-clap-reset" onClick={() => setClaps(0)} disabled={claps === 0}>
        Start over
      </button>
    </div>
  );
}

// ---------- Build the word ----------

function BuildView({ q, it, dispatch }: { q: BuildQuestion; it: Item; dispatch: Dispatch }) {
  const done = it.status !== 'open';
  const used = usedTiles(it);
  const boxState = it.status === 'right' ? 'right' : it.status === 'shown' ? 'shown' : '';
  return (
    <>
      {q.emoji && (
        <button type="button" className="e-subject" aria-label="Hear the word" onClick={() => void say([q.word])}>
          {q.emoji}
        </button>
      )}
      <div className={`e-boxes ${q.chunks ? 'chunks' : ''} ${boxState} ${it.misses > 0 && !done ? 'shake' : ''}`} key={it.misses}>
        {q.slots.map((sl, i) => {
          const tile = it.placed[i];
          const text = sl.given ? sl.g : tile !== null ? q.tiles[tile] : '';
          return (
            <div key={i} className="e-box-wrap">
              <button
                type="button"
                className={`e-box ${sl.given ? 'given' : ''} ${sl.silent ? 'silent' : ''} ${text ? 'filled' : ''}`}
                disabled={done || sl.given || tile === null}
                aria-label={sl.given ? `${sl.g}, already there` : text ? `Box ${i + 1}: ${text}. Tap to take it out.` : `Box ${i + 1}, empty`}
                onClick={() => dispatch({ type: 'unplace', slot: i })}
              >
                {text}
              </button>
              {sl.silent && <span className="e-silent-label">silent</span>}
            </div>
          );
        })}
      </div>
      <div className={`e-tiles ${q.chunks ? 'chunks' : ''}`} role="group" aria-label="Letter tiles">
        {q.tiles.map((t, i) => (
          <button key={i} type="button" className="e-tile" disabled={done || used.has(i)} onClick={() => dispatch({ type: 'place', tile: i })}>
            {t}
          </button>
        ))}
      </div>
    </>
  );
}

// ---------- Reading ----------

/** Text with **bold** words and a ___ blank (filled in once answered). */
function Rich({ text, fill }: { text: string; fill?: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|_{3,})/).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
        if (p.startsWith('___')) {
          return fill ? (
            <span key={i} className="e-blank filled">
              {fill}
            </span>
          ) : (
            <span key={i} className="e-blank" aria-label="blank" />
          );
        }
        // A filled end mark sits right after the last word.
        const next = parts[i + 1];
        const trim = fill && /^[.?!]$/.test(fill) && next?.startsWith('___');
        return <span key={i}>{trim ? p.trimEnd() : p}</span>;
      })}
    </>
  );
}

function PassageCard({ passage }: { passage: Passage }) {
  const read = () => void say([speakable([passage.title + '.', ...passage.paragraphs].join(' '))]);
  return (
    <article className="e-passage" aria-label="Story">
      <header className="e-passage-head">
        {passage.emoji && !passage.caption && (
          <span className="e-passage-emoji" aria-hidden="true">
            {passage.emoji}
          </span>
        )}
        <h2>{passage.title}</h2>
        <button type="button" className="e-read" onClick={read}>
          <SpeakerIcon /> Read to me
        </button>
      </header>
      {passage.caption && (
        <figure className="e-figure">
          <span className="e-passage-emoji" aria-hidden="true">
            {passage.emoji}
          </span>
          <figcaption>{passage.caption}</figcaption>
        </figure>
      )}
      {passage.paragraphs.map((p, i) => (
        <p key={i}>
          <Rich text={p} />
        </p>
      ))}
      {passage.glossary && (
        <aside className="e-glossary" aria-label="Glossary">
          <h3>Glossary</h3>
          <dl>
            {passage.glossary.map((g) => (
              <div key={g.word}>
                <dt>{g.word}</dt>
                <dd>{g.meaning}</dd>
              </div>
            ))}
          </dl>
        </aside>
      )}
    </article>
  );
}
