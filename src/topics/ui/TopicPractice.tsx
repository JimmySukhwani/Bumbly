import { useEffect, useReducer, useRef, useState } from 'react';
import { SpeakerIcon } from '../../components/Icons';
import { newSeed } from '../../math/random';
import { EndScreen } from '../../practice/ui/EndScreen';
import { NumberPad } from '../../practice/ui/NumberPad';
import { PracticeTop } from '../../practice/ui/PracticeTop';
import { primeSpeech, speak, stopSpeaking } from '../../practice/ui/speech';
import '../../practice/ui/practice.css';
import type { Face } from '../../feedback/feedback';
import type { SetOutcome } from '../../progress/history';
import { useSetReport } from '../../progress/useSetReport';
import {
  answerOf,
  canCheckTopic,
  currentTopicItem,
  retryTopic,
  showTopicHint,
  startTopic,
  topicReducer,
  topicResult,
  type TopicItem,
  type TopicSession,
} from '../session';
import type { TopicNumber, TopicPick } from '../types';
import { FracText } from '../visuals/core';
import { VisualView } from '../visuals/VisualView';
import './topics.css';

const PRAISE = ['Yes!', 'Great job!', 'You got it!', 'Super!', 'Nice work!', 'Way to go!'];

interface Props {
  focus: string;
  count: number;
  /** Read each question out loud when it appears (Pre-K and K) */
  autoRead: boolean;
  onExit: () => void;
  onSetDone?: (o: SetOutcome) => void;
  onRate?: (face: Face, setId: string) => void;
}

/** "3/4" -> "3 over 4" is read badly; the makers give say text where it matters. */
const sayOf = (p: { text: string; say?: string }) => p.say ?? p.text;

export function TopicPractice({ focus, count, autoRead, onExit, onSetDone, onRate }: Props) {
  const [session, setSession] = useState<TopicSession>(() => startTopic(focus, count, newSeed()));
  const [retry, setRetry] = useState(false);
  const [runId, setRunId] = useState(0);
  const restart = (s: TopicSession, isRetry = false) => {
    setRetry(isRetry);
    setSession(s);
    setRunId((r) => r + 1);
  };
  return (
    <Run
      key={runId}
      initial={session}
      retry={retry}
      autoRead={autoRead}
      onSetDone={onSetDone}
      onRate={onRate}
      onExit={onExit}
      onRetry={(done) => {
        const s = retryTopic(done, newSeed());
        if (s) restart(s, true);
      }}
      onNewSet={() => restart(startTopic(focus, count, newSeed()))}
    />
  );
}

function Run({
  initial,
  retry,
  autoRead,
  onSetDone,
  onRate,
  onExit: leave,
  onRetry,
  onNewSet,
}: {
  initial: TopicSession;
  retry: boolean;
  autoRead: boolean;
  onSetDone?: (o: SetOutcome) => void;
  onRate?: (face: Face, setId: string) => void;
  onExit: () => void;
  onRetry: (s: TopicSession) => void;
  onNewSet: () => void;
}) {
  const [s, dispatch] = useReducer(topicReducer, initial);
  const leftEarly = useSetReport(
    s.finished,
    () => s.items.map((x) => ({ misses: x.misses, open: x.status === 'open', text: x.q.summary })),
    retry,
    onSetDone,
  );
  const onExit = () => {
    stopSpeaking();
    leftEarly();
    leave();
  };
  const it = currentTopicItem(s);
  const q = it.q;
  const done = it.status !== 'open';
  const hint = showTopicHint(it);

  useEffect(() => {
    if (autoRead && !s.finished) speak(sayOf(currentTopicItem(s).q.prompt));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.index, s.finished]);
  useEffect(() => () => stopSpeaking(), []);

  // Say how it went for children who are not reading yet.
  const checks = it.misses + (it.status === 'right' ? 1 : 0);
  const last = useRef({ key: q.key, index: s.index, checks });
  useEffect(() => {
    const prev = last.current;
    last.current = { key: q.key, index: s.index, checks };
    if (!autoRead || prev.index !== s.index || prev.checks === checks) return;
    if (it.status === 'right') speak(PRAISE[s.index % PRAISE.length]);
    else if (it.status === 'shown') speak(`The answer is ${answerOf(q)}`);
    else if (hint) speak(`Here is a hint. ${sayOf(q.hint)}`);
    else speak('Not yet. Try again!');
  }, [checks, it.status, hint, q, s.index, autoRead]);

  // Keyboard on a computer: digits type, 1–4 pick, Backspace, Enter checks.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        if (q.kind === 'number') dispatch({ type: 'digit', digit: e.key });
        else if (e.key !== '0') dispatch({ type: 'select', option: Number(e.key) - 1 });
      } else if (e.key === 'Backspace' && q.kind === 'number') {
        dispatch({ type: 'backspace' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        dispatch({ type: done ? 'next' : 'check' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [q, done]);

  if (s.finished) {
    const r = topicResult(s);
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
  if (it.status === 'right') feedback = { kind: 'right', text: `${PRAISE[s.index % PRAISE.length]} ${q.summary}` };
  else if (it.status === 'shown') feedback = { kind: 'shown', text: `The answer is ${answerOf(q)}. Let’s try the next one!` };
  else if (hint) feedback = { kind: 'hint', text: q.hint.text };
  else if (s.lastWrong) feedback = { kind: 'wrong', text: 'Not yet. Try again!' };
  else feedback = { kind: 'idle', text: q.kind === 'pick' ? 'Tap your answer, then tap Check.' : 'Type your answer, then tap Check.' };

  return (
    <div className="practice topic-practice">
      <PracticeTop index={s.index} total={s.items.length} stars={s.stars} onExit={onExit} />
      <div className="t-body">
        <section className="t-card" aria-label="Question">
          <div className="t-prompt">
            <button
              type="button"
              className="t-hear"
              aria-label="Hear the question"
              onClick={() => {
                primeSpeech();
                speak(sayOf(q.prompt));
              }}
            >
              <SpeakerIcon />
            </button>
            <p className="t-prompt-text">
              <FracText text={q.prompt.text} />
            </p>
          </div>
          {q.visual && (
            <div className="t-visual">
              <VisualView v={q.visual} />
            </div>
          )}
          {q.kind === 'pick' ? <PickChoices key={q.key} q={q} it={it} dispatch={dispatch} /> : <NumberAnswer q={q} it={it} />}
        </section>

        <div className={`feedback ${feedback.kind}`} role="status" aria-live="polite">
          <span>
            <FracText text={feedback.text} />
          </span>
          {feedback.kind === 'hint' && (
            <button type="button" className="t-hint-hear" aria-label="Hear the hint" onClick={() => speak(sayOf(q.hint))}>
              <SpeakerIcon />
            </button>
          )}
        </div>

        {q.kind === 'number' ? (
          <NumberPad
            done={done}
            canCheck={canCheckTopic(it)}
            onDigit={(d) => dispatch({ type: 'digit', digit: d })}
            onBackspace={() => dispatch({ type: 'backspace' })}
            onCheck={() => dispatch({ type: 'check' })}
            onNext={() => dispatch({ type: 'next' })}
          />
        ) : done ? (
          <button type="button" className="t-action next" onClick={() => dispatch({ type: 'next' })}>
            Next
          </button>
        ) : (
          <button type="button" className="t-action" disabled={!canCheckTopic(it)} onClick={() => dispatch({ type: 'check' })}>
            Check
          </button>
        )}
      </div>
    </div>
  );
}

type Dispatch = (a: Parameters<typeof topicReducer>[1]) => void;

function PickChoices({ q, it, dispatch }: { q: TopicPick; it: TopicItem; dispatch: Dispatch }) {
  const done = it.status !== 'open';
  const withPictures = q.options.some((o) => o.visual);
  const state = (i: number) => {
    if (done && i === q.answer) return it.status === 'right' ? 'right' : 'shown';
    return it.selected === i ? 'selected' : '';
  };
  return (
    <div className={`t-options n${q.options.length} ${withPictures ? 'pictures' : 'words'} ${it.misses > 0 && !done && it.selected === null ? 'shake' : ''}`} key={it.misses}>
      {q.options.map((o, i) => (
        <button
          key={o.id}
          type="button"
          className={`t-option ${state(i)}`}
          aria-pressed={it.selected === i}
          aria-label={o.say ?? o.text ?? `Choice ${i + 1}`}
          disabled={done}
          onClick={() => dispatch({ type: 'select', option: i })}
        >
          {o.visual && <VisualView v={o.visual} small />}
          {o.text && (
            <span className="t-option-text">
              <FracText text={o.text} />
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function NumberAnswer({ q, it }: { q: TopicNumber; it: TopicItem }) {
  const state = it.status === 'right' ? 'right' : it.status === 'shown' ? 'shown' : it.entry ? 'filled' : '';
  return (
    <div className="t-number" aria-live="polite">
      {q.before && <span className="t-unit">{q.before}</span>}
      <span className={`t-entry ${state}`} aria-label={it.entry ? `Your answer: ${it.entry}` : 'Answer box, empty'}>
        {it.entry || '?'}
      </span>
      {q.after && <span className="t-unit">{q.after}</span>}
    </div>
  );
}
