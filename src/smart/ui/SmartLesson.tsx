// A Smart & Safe lesson: the shared lesson shell filled with picture scenes, Bolt's speech bubble,
// choices, things to sort, lines to tap, steps to order and pairs to match.

import { useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { FeedbackSheet, LessonShell, type ExerciseViewProps } from '../../coding/ui/LessonShell';
import { boopSound, catchSound } from '../../games/sound';
import { newSeed, seededRng, shuffle } from '../../math/random';
import type { SetOutcome } from '../../progress/history';
import { speak } from '../../practice/ui/speech';
import type { SmartCourseId } from '../../profiles/model';
import { buildSmartLesson, smartNode } from '../courses';
import type { Card, Chat, Exercise, Fix, Match, Order, Sort, Spot } from '../exercises';
import './smart.css';

interface Props {
  course: SmartCourseId;
  nodeId: string;
  autoRead: boolean;
  /** Saves the finished lesson; returns the XP earned and the streak */
  onFinished: () => { xp: number; streak: number };
  onSetDone?: (o: SetOutcome) => void;
  onExit: () => void;
}

export function SmartLesson({ course, nodeId, autoRead, onFinished, onSetDone, onExit }: Props) {
  const node = smartNode(course, nodeId)!;
  const [seed] = useState(newSeed);
  const exercises = useMemo(() => buildSmartLesson(course, nodeId, seededRng(seed)), [course, nodeId, seed]);
  return (
    <LessonShell<Exercise>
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

function ExerciseView({ ex, result, onJudge, onNext }: ExerciseViewProps<Exercise, unknown>) {
  const [picked, setPicked] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [bins, setBins] = useState<(number | null)[]>(() => (ex.kind === 'sort' ? ex.items.map(() => null) : []));
  const [tapped, setTapped] = useState<number[]>([]);
  const [shown, setShown] = useState(false);
  const locked = result !== null;

  const check = () => {
    if ((ex.kind === 'pick' || ex.kind === 'chat') && picked !== null) onJudge(picked === ex.right);
    if (ex.kind === 'fix') onJudge(ex.parts.every((part, i) => part.private === tapped.includes(i)));
    if (ex.kind === 'order') onJudge(order.length === ex.answer.length && order.every((t, k) => ex.tiles[t] === ex.answer[k]));
    if (ex.kind === 'sort') onJudge(ex.items.every((item, i) => bins[i] === item.bin));
    if (ex.kind === 'spot') onJudge(ex.lines.every((line, i) => line.flag === tapped.includes(i)));
  };
  const canCheck =
    ex.kind === 'order' ? order.length === ex.tiles.length : ex.kind === 'sort' ? bins.every((b) => b !== null) : ex.kind === 'spot' || ex.kind === 'fix' ? tapped.length > 0 : picked !== null;

  const reveal = () => {
    if (ex.kind !== 'teach' || !ex.reveal) return;
    setShown(true);
    speak(`Bolt says: ${ex.reveal.bolt}`);
  };

  return (
    <>
      <main className="py-body sm-body">
        {ex.kind === 'teach' && <div className="py-new">New idea</div>}
        <h2 className="py-prompt">{ex.kind === 'teach' ? ex.title : ex.prompt}</h2>
        {ex.kind === 'teach' && <p className="py-say">{ex.say}</p>}

        {ex.scene && (
          <div className="sm-scene" aria-hidden="true">
            {ex.scene}
          </div>
        )}
        {ex.cards && <Cards cards={ex.cards} />}
        {ex.me && <Mine text={ex.me} />}
        {ex.bolt && <Bubble text={ex.bolt} />}
        {ex.kind === 'teach' && shown && ex.reveal && <Bubble text={ex.reveal.bolt} />}

        {ex.kind === 'pick' && (
          <div className="py-choices sm-choices" role="group" aria-label="Choices">
            {ex.choices.map((c, i) => (
              <button key={i} type="button" className={choiceClass(i, picked, locked, result?.ok ?? false, ex.right)} aria-pressed={picked === i} disabled={locked} onClick={() => setPicked(i)}>
                <span className="sm-choice-text">{c}</span>
              </button>
            ))}
          </div>
        )}

        {ex.kind === 'chat' && <ChatView ex={ex} picked={picked} setPicked={setPicked} locked={locked} ok={result?.ok ?? false} />}
        {ex.kind === 'fix' && <FixView ex={ex} tapped={tapped} setTapped={setTapped} locked={locked} />}
        {ex.kind === 'sort' && <SortView ex={ex} bins={bins} setBins={setBins} locked={locked} />}
        {ex.kind === 'spot' && <SpotView ex={ex} tapped={tapped} setTapped={setTapped} locked={locked} />}
        {ex.kind === 'order' && <OrderView ex={ex} order={order} setOrder={setOrder} locked={locked} />}
        {ex.kind === 'match' && <MatchView ex={ex} locked={locked} onDone={() => onJudge(true, { note: 'All matched!' })} />}
      </main>

      <footer className={`py-foot${result ? (result.ok ? ' ok' : ' notyet') : ''}`}>
        {result ? (
          <FeedbackSheet ok={result.ok} note={result.note} said={ex.kind === 'pick' || ex.kind === 'spot' || ex.kind === 'chat' || ex.kind === 'fix' ? ex.why : undefined} answer={result.ok ? undefined : <Answer ex={ex} />} onNext={onNext} />
        ) : ex.kind === 'teach' ? (
          <div className="py-foot-row">
            {ex.reveal && (
              <button type="button" className="py-run" onClick={reveal}>
                ▶ {ex.reveal.button}
              </button>
            )}
            <button type="button" className={`py-check${!ex.reveal || shown ? '' : ' quiet'}`} onClick={onNext}>
              Continue
            </button>
          </div>
        ) : ex.kind === 'match' ? (
          <p className="py-foot-hint">Tap one on the left, then its partner on the right.</p>
        ) : (
          <button type="button" className="py-check" disabled={!canCheck} onClick={check}>
            {ex.kind === 'chat' ? 'Send to Bolt' : ex.kind === 'fix' ? 'Send it' : 'Check'}
          </button>
        )}
      </footer>
    </>
  );
}

/** The right answer, shown after a miss. */
function Answer({ ex }: { ex: Exercise }) {
  if (ex.kind === 'pick') return <span className="sm-answer">{ex.choices[ex.right]}</span>;
  if (ex.kind === 'chat') return <span className="sm-answer">{ex.options[ex.right].text}</span>;
  if (ex.kind === 'fix')
    return (
      <span className="sm-answer">
        {ex.parts
          .filter((p) => !p.private)
          .map((p) => p.text)
          .join(' ')}
      </span>
    );
  if (ex.kind === 'order')
    return (
      <ol className="sm-answer sm-answer-list">
        {ex.answer.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    );
  if (ex.kind === 'sort')
    return (
      <ul className="sm-answer sm-answer-list">
        {ex.items.map((item) => (
          <li key={item.text}>
            {item.text} → {ex.bins[item.bin]}
          </li>
        ))}
      </ul>
    );
  if (ex.kind === 'spot')
    return (
      <ul className="sm-answer sm-answer-list">
        {ex.lines
          .filter((l) => l.flag)
          .map((l) => (
            <li key={l.text}>{l.text}</li>
          ))}
      </ul>
    );
  return null;
}

/** The second label of a pair is drawn in grey, so the two labels look different. */
const OTHER_TAG = /^(no|treat|cat|night|not .*)$/;

/** What Bolt was shown: small picture cards with their labels. */
function Cards({ cards }: { cards: Card[] }) {
  return (
    <ul className="sm-cards" aria-label="Bolt's examples">
      {cards.map((c, i) => (
        <li key={i} className="sm-card">
          <span className="sm-card-pic" aria-hidden="true">
            {c.pic}
          </span>
          <span className="sm-card-name">{c.name}</span>
          {c.tag && <span className={`sm-tag${OTHER_TAG.test(c.tag) ? ' no' : ''}`}>{c.tag}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Bolt, the pretend robot, saying something. */
function Bubble({ text }: { text: string }) {
  return (
    <div className="sm-bolt">
      <span className="sm-bolt-face" aria-hidden="true">
        🤖
      </span>
      <p className="sm-bubble">
        <span className="sm-bolt-name">Bolt says</span>
        {text}
      </p>
    </div>
  );
}

/** What the child sent to Bolt. */
function Mine({ text }: { text: string }) {
  return (
    <div className="sm-mine">
      <p className="sm-bubble">
        <span className="sm-bolt-name">You ask Bolt</span>
        {text}
      </p>
    </div>
  );
}

/** Chat with Bolt: pick a message; once it is sent, it shows with the answer Bolt gives to it. */
function ChatView({ ex, picked, setPicked, locked, ok }: { ex: Chat; picked: number | null; setPicked: (i: number) => void; locked: boolean; ok: boolean }) {
  return (
    <>
      {locked && picked !== null && (
        <div className="sm-thread" aria-live="polite">
          <Mine text={ex.options[picked].text} />
          <Bubble text={ex.options[picked].reply} />
        </div>
      )}
      <div className="py-choices sm-choices" role="group" aria-label="Messages you can send">
        {ex.options.map((o, i) => (
          <button key={i} type="button" className={choiceClass(i, picked, locked, ok, ex.right)} aria-pressed={picked === i} disabled={locked} onClick={() => setPicked(i)}>
            <span className="sm-tick" aria-hidden="true">
              💬
            </span>
            <span className="sm-choice-text">{o.text}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/** Fix the message: every part can be tapped; a tapped part is crossed out and will not be sent. */
function FixView({ ex, tapped, setTapped, locked }: { ex: Fix; tapped: number[]; setTapped: Dispatch<SetStateAction<number[]>>; locked: boolean }) {
  return (
    <div className="sm-mine sm-fix">
      <div className="sm-bubble" role="group" aria-label="Your message to Bolt">
        <span className="sm-bolt-name">Your message to Bolt</span>
        <span className="sm-parts">
          {ex.parts.map((part, i) => {
            const out = tapped.includes(i);
            let c = 'sm-part';
            if (out) c += ' out';
            if (locked && part.private) c += ' right';
            if (locked && out && !part.private) c += ' wrong';
            return (
              <button key={i} type="button" className={c} aria-pressed={out} aria-label={out ? `${part.text} Taken out.` : part.text} disabled={locked} onClick={() => setTapped((old) => (old.includes(i) ? old.filter((t) => t !== i) : [...old, i]))}>
                {part.text}
              </button>
            );
          })}
        </span>
      </div>
    </div>
  );
}

function choiceClass(i: number, picked: number | null, locked: boolean, ok: boolean, right: number) {
  let c = 'py-choice';
  if (picked === i) c += ' picked';
  if (locked && i === right) c += ' right';
  if (locked && !ok && picked === i) c += ' wrong';
  return c;
}

function SortView({ ex, bins, setBins, locked }: { ex: Sort; bins: (number | null)[]; setBins: Dispatch<SetStateAction<(number | null)[]>>; locked: boolean }) {
  return (
    <ul className="sm-sort">
      {ex.items.map((item, i) => (
        <li key={item.text} className="sm-sort-row">
          <span className="sm-sort-text">{item.text}</span>
          <span className="sm-sort-bins" role="group" aria-label={item.text}>
            {ex.bins.map((bin, b) => {
              let c = 'sm-bin';
              if (bins[i] === b) c += ' picked';
              if (locked && item.bin === b) c += ' right';
              if (locked && bins[i] === b && item.bin !== b) c += ' wrong';
              return (
                <button key={b} type="button" className={c} aria-pressed={bins[i] === b} disabled={locked} onClick={() => setBins((old) => old.map((x, j) => (j === i ? b : x)))}>
                  {bin}
                </button>
              );
            })}
          </span>
        </li>
      ))}
    </ul>
  );
}

function SpotView({ ex, tapped, setTapped, locked }: { ex: Spot; tapped: number[]; setTapped: Dispatch<SetStateAction<number[]>>; locked: boolean }) {
  return (
    <div className="py-choices sm-choices sm-spot" role="group" aria-label="Tap every one that fits">
      {ex.lines.map((line, i) => {
        const on = tapped.includes(i);
        let c = 'py-choice';
        if (on) c += ' picked';
        if (locked && line.flag) c += ' right';
        if (locked && on && !line.flag) c += ' wrong';
        return (
          <button key={i} type="button" className={c} aria-pressed={on} disabled={locked} onClick={() => setTapped((old) => (old.includes(i) ? old.filter((t) => t !== i) : [...old, i]))}>
            <span className="sm-tick" aria-hidden="true">
              {on ? '✓' : ''}
            </span>
            <span className="sm-choice-text">{line.text}</span>
          </button>
        );
      })}
    </div>
  );
}

function OrderView({ ex, order, setOrder, locked }: { ex: Order; order: number[]; setOrder: Dispatch<SetStateAction<number[]>>; locked: boolean }) {
  return (
    <>
      <div className="py-answer lines sm-steps" aria-label="Your order">
        {order.length === 0 && <span className="py-answer-hint">Tap the steps below, first one first</span>}
        {order.map((t, k) => (
          <button key={t} type="button" className="py-tile placed sm-step" disabled={locked} onClick={() => setOrder((old) => old.filter((x) => x !== t))}>
            <b>{k + 1}</b>
            {ex.tiles[t]}
          </button>
        ))}
      </div>
      <div className="py-tiles lines sm-steps" role="group" aria-label="Steps">
        {ex.tiles.map((t, i) => (
          <button key={i} type="button" className={`py-tile sm-step${order.includes(i) ? ' used' : ''}`} disabled={locked || order.includes(i)} onClick={() => setOrder((old) => (old.includes(i) ? old : [...old, i]))}>
            {t}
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
    if (left === null) return speak('First tap one on the left.');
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
    <div className="py-match sm-match">
      <div className="py-match-col">
        {ex.pairs.map(([a], i) => (
          <button key={i} type="button" className={`py-choice${left === i ? ' picked' : ''}${matched.includes(i) ? ' done' : ''}`} disabled={locked || matched.includes(i)} onClick={() => setLeft(i)}>
            <span className="sm-choice-text">{a}</span>
          </button>
        ))}
      </div>
      <div className="py-match-col">
        {right.map((i) => (
          <button key={i} type="button" className={`py-choice${matched.includes(i) ? ' done' : ''}${shake === i ? ' shake' : ''}`} disabled={locked || matched.includes(i)} onClick={() => tapRight(i)}>
            <span className="sm-choice-text">{ex.pairs[i][1]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
