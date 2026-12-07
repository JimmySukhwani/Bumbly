import { useEffect, useMemo, useReducer, useState } from 'react';
import { curriculum, type GradeId } from '../../curriculum';
import { formatNumber } from '../../math/generator';
import { newSeed } from '../../math/random';
import type { MathSettings } from '../../profiles/model';
import { SpeakerIcon } from '../../components/Icons';
import { hintFor, spokenProblem } from '../hints';
import { HINT_AFTER, current, result, retryMissed, sessionReducer, startSession, type QuestionState, type Session } from '../session';
import { wordProblem, wordText } from '../words';
import { EndScreen } from './EndScreen';
import { PracticeTop } from './PracticeTop';
import { NumberPad } from './NumberPad';
import { ScratchCanvas, ScratchModes, ScratchPaper, ScratchProvider, ScratchTools, useScratch } from './scratch';
import { canSpeak, speak, stopSpeaking } from './speech';
import { NEXT_ONE, SHOWN_INTRO, praise, tryAgain } from './cheer';
import { BlocksView, BondView, FrameView, LineView, StackView, TapeStrategyView, WordView, type AnswerState, type ViewProps } from './views';
import type { SetOutcome } from '../../progress/history';
import type { Face } from '../../feedback/feedback';
import { useSetReport } from '../../progress/useSetReport';
import './practice.css';


const WIDE = '(min-width: 900px)';

function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches);
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
}

interface Props {
  settings: MathSettings;
  /** The kid's grade: "Mix" only uses strategies the grade sees */
  grade?: GradeId;
  onExit: () => void;
  /** Called once per set, for the progress page */
  onSetDone?: (o: SetOutcome) => void;
  /** The faces at the end of a set */
  onRate?: (face: Face, setId: string) => void;
}

const missedText = (q: QuestionState['q']) => `${formatNumber(q.a)} ${q.op === '+' ? '+' : '−'} ${formatNumber(q.b)} = ${formatNumber(q.answer)}`;

export function PracticeScreen({ settings, grade, onExit, onSetDone, onRate }: Props) {
  const [session, setSession] = useState<Session>(() => startSession(settings, newSeed(), grade));
  const [retry, setRetry] = useState(false);
  // A new session object (retry or new set) restarts the reducer.
  const [runId, setRunId] = useState(0);
  const restart = (s: Session, isRetry = false) => {
    setRetry(isRetry);
    setSession(s);
    setRunId((r) => r + 1);
  };
  return (
    <Run
      key={runId}
      initial={session}
      settings={settings}
      retry={retry}
      onSetDone={onSetDone}
      onRate={onRate}
      onExit={onExit}
      onRetry={(done) => {
        const s = retryMissed(done, newSeed());
        if (s) restart(s, true);
      }}
      onNewSet={() => restart(startSession(settings, newSeed(), grade))}
    />
  );
}

function Run({
  initial,
  settings,
  retry,
  onSetDone,
  onRate,
  onExit: leave,
  onRetry,
  onNewSet,
}: {
  initial: Session;
  settings: MathSettings;
  retry: boolean;
  onSetDone?: (o: SetOutcome) => void;
  onRate?: (face: Face, setId: string) => void;
  onExit: () => void;
  onRetry: (s: Session) => void;
  onNewSet: () => void;
}) {
  const [s, dispatch] = useReducer(sessionReducer, initial);
  const leftEarly = useSetReport(
    s.finished,
    () => s.items.map((it) => ({ misses: it.misses, open: it.status === 'open', text: missedText(it.q) })),
    retry,
    onSetDone,
  );
  const onExit = () => {
    leftEarly();
    leave();
  };
  const wide = useWide();
  const [sheetOpen, setSheetOpen] = useState(false);
  const item = current(s);
  const done = item.status !== 'open';
  const cursor = s.cursor;

  // Keyboard on a computer: digits, Backspace, Enter.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement)?.closest?.('input, textarea, select')) return;
      if (/^[0-9]$/.test(e.key)) dispatch({ type: 'digit', digit: e.key });
      else if (e.key === 'Backspace') dispatch({ type: 'backspace' });
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') dispatch({ type: 'select', col: cursor + (e.key === 'ArrowLeft' ? -1 : 1) });
      else if (e.key === 'Enter') {
        e.preventDefault();
        dispatch({ type: done ? 'next' : 'check' });
      } else return;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, cursor]);

  useEffect(() => {
    setSheetOpen(false);
    stopSpeaking();
  }, [s.index]);
  useEffect(() => () => stopSpeaking(), []);

  if (s.finished) {
    const r = result(s);
    const missed = r.missed.map((it) => ({
      key: it.q.key,
      text: missedText(it.q),
    }));
    return <EndScreen stars={r.stars} firstTry={r.firstTry} total={r.total} missed={missed} onRetry={() => onRetry(s)} onNewSet={onNewSet} onExit={onExit} onRate={onRate} />;
  }

  const q = item.q;
  const answer: AnswerState = item.status === 'right' ? 'right' : item.status === 'shown' ? 'shown' : s.lastWrong ? 'wrong' : 'idle';
  const level = settings.level;
  const levelName = curriculum.math.levels.find((l) => l.id === level)?.label ?? '';
  const strategyName = curriculum.math.strategies.find((st) => st.id === item.strategy)?.label ?? '';
  const sentence = `${formatNumber(q.a)} ${q.op === '+' ? '+' : '−'} ${formatNumber(q.b)} = ${formatNumber(q.answer)}`;

  let feedback: { kind: 'idle' | 'right' | 'wrong' | 'hint' | 'shown'; text: string };
  if (item.status === 'right') feedback = { kind: 'right', text: `${praise(s.index)} ${sentence}.` };
  else if (item.status === 'shown') feedback = { kind: 'shown', text: `${SHOWN_INTRO} ${formatNumber(q.answer)}. ${sentence}. ${NEXT_ONE}` };
  else if (item.misses >= HINT_AFTER) feedback = { kind: 'hint', text: hintFor(q, item.strategy) };
  else if (s.lastWrong) feedback = { kind: 'wrong', text: tryAgain(item.misses) };
  else feedback = { kind: 'idle', text: item.strategy === 'word' ? 'Read the story, then type the answer.' : item.strategy === 'stack' ? 'Start with the ones. Tap any box to change it.' : item.strategy === 'tape' ? 'Look at the tape. Which part is missing?' : 'Type the answer, then tap Check.' };

  const readAloud = () => speak(item.strategy === 'word' ? wordText(wordProblem(q)) : spokenProblem(q));
  const viewProps: ViewProps = {
    q,
    level,
    entry: s.entry,
    answer,
    ...(item.strategy === 'stack' && { cells: s.cells, cursor: s.cursor, onSelect: (col: number) => dispatch({ type: 'select', col }) }),
  };

  return (
    <ScratchProvider resetKey={`${s.index}-${q.key}`} overlayEnabled={wide || sheetOpen}>
      <div className="practice">
        <PracticeTop index={s.index} total={s.items.length} stars={s.stars} onExit={onExit} />

        <div className="practice-body">
          <div className="q-col">
            <QuestionCard
              label={`${levelName} · ${strategyName}`}
              onRead={canSpeak ? readAloud : undefined}
              view={<StrategyView strategy={item.strategy} {...viewProps} />}
            />

            <div className={`feedback ${feedback.kind}`} role="status" aria-live="polite">
              {feedback.kind === 'hint' && (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" />
                </svg>
              )}
              <span>{feedback.text}</span>
            </div>

            {!wide && <ScratchButton onOpen={() => setSheetOpen(true)} />}

            <NumberPad
              done={done}
              canCheck={s.entry !== ''}
              onDigit={(d) => dispatch({ type: 'digit', digit: d })}
              onBackspace={() => dispatch({ type: 'backspace' })}
              onCheck={() => dispatch({ type: 'check' })}
              onNext={() => dispatch({ type: 'next' })}
            />
          </div>

          {wide ? (
            <section className="scratch-panel" aria-label="Scratch pad">
              <div className="scratch-head">
                <h2 className="scratch-title">Scratch pad</h2>
                <ScratchModes />
              </div>
              <ScratchTools />
              <ScratchPaper />
            </section>
          ) : (
            <div className={`scratch-sheet ${sheetOpen ? 'open' : ''}`} role="dialog" aria-label="Scratch pad" aria-hidden={!sheetOpen}>
              <div className="sheet-handle" />
              <div className="sheet-head">
                <ScratchModes />
                <button type="button" className="btn-done" onClick={() => setSheetOpen(false)}>
                  Done
                </button>
              </div>
              <ScratchTools compact />
              <ScratchPaper />
            </div>
          )}
        </div>
      </div>
    </ScratchProvider>
  );
}

function StrategyView({ strategy, ...p }: ViewProps & { strategy: string }) {
  // Keyed by question, so hops and new-ten boxes reset for each question.
  const key = `${p.q.key}-${strategy}`;
  switch (strategy) {
    case 'frame':
      return <FrameView key={key} {...p} />;
    case 'bond':
      return <BondView key={key} {...p} />;
    case 'line':
      return <LineView key={key} {...p} />;
    case 'blocks':
      return <BlocksView key={key} {...p} />;
    case 'word':
      return <WordView key={key} {...p} />;
    case 'tape':
      return <TapeStrategyView key={key} {...p} />;
    default:
      return <StackView key={key} {...p} />;
  }
}

function QuestionCard({ label, onRead, view }: { label: string; onRead?: () => void; view: JSX.Element }) {
  const { overlayActive } = useScratch();
  return (
    <div className={`q-card ${overlayActive ? 'drawing' : ''}`}>
      <div className="q-head">
        <span className="q-label">{overlayActive ? 'Draw on the problem' : label}</span>
        {onRead && (
          <button type="button" className="read-btn" onClick={onRead}>
            <SpeakerIcon />
            Read to me
          </button>
        )}
      </div>
      <div className="q-problem">
        {view}
        <ScratchCanvas layer="question" active={overlayActive} label="Draw on the question" />
      </div>
    </div>
  );
}

function ScratchButton({ onOpen }: { onOpen: () => void }) {
  const { store, version } = useScratch();
  const has = useMemo(() => store.hasInk(), [store, version]);
  return (
    <button type="button" className="scratch-btn" onClick={onOpen}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2457D6" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16.5 3.5l4 4L8 20H4v-4z" />
        <path d="M14 6l4 4" />
      </svg>
      {has ? 'Scratch pad (has your work)' : 'Scratch pad'}
    </button>
  );
}
