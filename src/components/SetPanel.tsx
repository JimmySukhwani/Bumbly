import { useState } from 'react';
import type { Kid } from '../profiles/model';
import { englishExample, englishSummary, mathExample, mathSummary, scienceSummary, topicExample, topicSummary } from '../profiles/summary';
import { ADD_SUB } from '../topics/registry';
import { FracText } from '../topics/visuals/core';
import { VisualView } from '../topics/visuals/VisualView';
import { traceSetupOf } from '../trace/set';
import { TraceExample } from '../trace/ui/TraceExample';
import { PlayIcon, PrintIcon, ShuffleIcon, SpeakerIcon } from './Icons';

interface Props {
  kid: Kid;
  onPractice: () => void;
  onWorksheet: () => void;
  /** Math: open the game picker */
  onGame?: () => void;
}

/** The dark "Your set" panel: a summary, an example and the two start buttons. */
export function SetPanel({ kid, onPractice, onWorksheet, onGame }: Props) {
  const isMath = kid.subject === 'math';
  const isScience = kid.subject === 'science';
  // Science sets are topic sets too (same questions, screen and worksheet).
  const isTopic = isScience || (isMath && kid.math.topic !== ADD_SUB);
  const summary = isScience
    ? scienceSummary(kid.science, kid.grade)
    : isTopic
      ? topicSummary(kid.math, kid.grade)
      : isMath
        ? mathSummary(kid.math)
        : englishSummary(kid.english);
  return (
    <aside className="set-panel" aria-labelledby="set-title">
      <div className="set-label">Your set</div>
      <p id="set-title" className="set-title" aria-live="polite">
        {summary.title}
      </p>
      <p className="set-detail">{summary.detail}</p>

      <div className="example">
        <div className="example-label">Example question</div>
        {traceSetupOf(kid) ? (
          <TraceExample setup={traceSetupOf(kid)!} kidName={kid.name} />
        ) : isTopic ? <TopicExample focus={isScience ? kid.science.focus : kid.math.focus} /> : isMath ? <MathExample kid={kid} /> : <EnglishExample kid={kid} />}
      </div>

      {(!isMath || isTopic) && (
        <div className="read-aloud">
          <SpeakerIcon />
          Every question can be read aloud
        </div>
      )}

      <div className="spacer" />
      <button type="button" className="btn-primary" onClick={onPractice}>
        <PlayIcon />
        Practice on screen
      </button>
      <button type="button" className="btn-outline" onClick={onWorksheet}>
        <PrintIcon />
        Make worksheet (PDF)
      </button>
      {onGame && (
        <button type="button" className="btn-outline btn-game" onClick={onGame}>
          <span aria-hidden="true">🎮</span>
          Play a game
        </button>
      )}
    </aside>
  );
}

function MathExample({ kid }: { kid: Kid }) {
  const [seed, setSeed] = useState(1);
  const ex = mathExample(kid.math, seed);
  return (
    <>
      <div className="math-example" aria-label={`${ex.a} ${ex.sign === '+' ? 'plus' : 'minus'} ${ex.b}`}>
        <div>{ex.a}</div>
        <div className="math-example-line">
          <span className="math-sign">{ex.sign}</span>
          {ex.b}
        </div>
        <div className="math-example-q">?</div>
      </div>
      <button type="button" className="btn-another" onClick={() => setSeed((s) => s + 1)}>
        <ShuffleIcon />
        Show another
      </button>
    </>
  );
}

function EnglishExample({ kid }: { kid: Kid }) {
  const [seed, setSeed] = useState(1);
  const ex = englishExample(kid.english, seed);
  return (
    <>
      <div className="english-example-q">{ex.question}</div>
      <div className="english-example-a">{ex.answer}</div>
      {ex.ready ? (
        <button type="button" className="btn-another" onClick={() => setSeed((s) => s + 1)}>
          <ShuffleIcon />
          Show another
        </button>
      ) : (
        <div className="english-example-soon">Practice for this one is coming soon.</div>
      )}
    </>
  );
}

function TopicExample({ focus }: { focus: string }) {
  const [seed, setSeed] = useState(1);
  const ex = topicExample(focus, seed);
  if (!ex) return <div className="english-example-soon">Practice for this one is coming soon.</div>;
  return (
    <>
      <div className="english-example-q">
        <FracText text={ex.q.prompt.text} />
      </div>
      {ex.q.visual && (
        <div className="topic-example-visual">
          <VisualView v={ex.q.visual} small />
        </div>
      )}
      <div className="english-example-a">
        <FracText text={ex.answer} />
      </div>
      <button type="button" className="btn-another" onClick={() => setSeed((s) => s + 1)}>
        <ShuffleIcon />
        Show another
      </button>
    </>
  );
}
