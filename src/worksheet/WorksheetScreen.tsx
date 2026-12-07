import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { BackIcon, BeeLogo, PrintIcon, ShuffleIcon } from '../components/Icons';
import type { BuildQuestion, Passage, PickQuestion } from '../english/types';
import { digitsOf } from '../math/columns';
import { formatNumber, type MathQuestion } from '../math/generator';
import { newSeed } from '../math/random';
import { tapeFor } from '../practice/tape';
import { wordProblem } from '../practice/words';
import type { Kid } from '../profiles/model';
import { FracText } from '../topics/visuals/core';
import { TapeView } from '../topics/visuals/d';
import { VisualView } from '../topics/visuals/VisualView';
import { makeWorksheet, type EnglishItem, type Item, type MathItem, type TopicItem } from './worksheet';
import './worksheet.css';

interface Props {
  kid: Kid;
  onBack: () => void;
}

const f = formatNumber;
const sign = (q: MathQuestion) => (q.op === '+' ? '+' : '−');

export function WorksheetScreen({ kid, onBack }: Props) {
  const [seed, setSeed] = useState(newSeed);
  const [withKey, setWithKey] = useState(true);
  const ws = useMemo(() => makeWorksheet(kid, seed), [kid, seed]);
  const subjectName = ws.subject === 'math' ? 'Math' : ws.subject === 'science' ? 'Science' : 'English';

  return (
    <div className="ws-screen">
      <div className="ws-toolbar no-print">
        <button type="button" className="icon-btn" aria-label="Back to setup" onClick={onBack}>
          <BackIcon />
        </button>
        <div className="ws-toolbar-title">
          <h1>Worksheet</h1>
          <span>
            {kid.name} · {subjectName} · {ws.items.length} questions
          </span>
        </div>
        <button type="button" className="ws-tool" onClick={() => setSeed(newSeed())}>
          <ShuffleIcon />
          New set
        </button>
        <button type="button" className="ws-tool" aria-pressed={withKey} onClick={() => setWithKey((k) => !k)}>
          <span className="ws-check" aria-hidden="true">
            {withKey ? '✓' : ''}
          </span>
          Answer key
        </button>
        <button type="button" className="btn-primary ws-print" onClick={() => window.print()}>
          <PrintIcon />
          Print or save PDF
        </button>
      </div>
      <p className="ws-tip no-print">
        In the print window, pick your printer, or choose <b>Save as PDF</b> to keep a copy.
        {withKey ? ' The answer key prints on its own page at the end.' : ''}
      </p>
      {ws.items.length < ws.requested && (
        <p className="ws-tip no-print">
          This skill has {ws.items.length} different questions, so the sheet has {ws.items.length} instead of {ws.requested}.
        </p>
      )}

      <article className={`ws-sheet ws-${ws.subject}`} aria-label="Worksheet">
        <SheetHeader title={ws.title} detail={ws.detail} total={ws.items.length} subject={subjectName} />
        <div className="ws-grid">
          {ws.items.map((it) => (
            <Fragment key={it.n}>
              {it.kind === 'english' && it.passage && <PassageBlock p={it.passage} />}
              <ItemCell it={it} />
            </Fragment>
          ))}
        </div>
        <footer className="ws-foot">Bumbly · Georgia standards</footer>
      </article>

      {withKey && (
        <article className="ws-sheet ws-key" aria-label="Answer key">
          <header className="ws-key-head">
            <BeeLogo size={26} />
            <h2>Answer key</h2>
            <span>
              {subjectName} · {ws.title}
            </span>
          </header>
          <ol className={`ws-key-list ${ws.subject === 'math' ? 'cols-4' : 'cols-2'}`}>
            {ws.key.map((k, i) => (
              <li key={i}>
                <Rich text={k} />
              </li>
            ))}
          </ol>
        </article>
      )}
    </div>
  );
}

function SheetHeader({ title, detail, total, subject }: { title: string; detail: string; total: number; subject: string }) {
  return (
    <header className="ws-head">
      <div className="ws-brand">
        <BeeLogo size={30} />
        <span>Bumbly</span>
      </div>
      <div className="ws-head-title">
        <h2>
          {subject}: {title}
        </h2>
        <span>{detail}</span>
      </div>
      <div className="ws-head-fill">
        <span>
          Name <i />
        </span>
        <span>
          Date <i className="short" />
        </span>
        <span>
          Score <i className="short" /> / {total}
        </span>
      </div>
    </header>
  );
}

function ItemCell({ it }: { it: Item }) {
  return (
    <section className={`ws-item size-${it.size}`}>
      <span className="ws-n">{it.n}</span>
      {it.kind === 'math' ? <MathCell it={it} /> : it.kind === 'topic' ? <TopicCell it={it} /> : <EnglishCell it={it} />}
    </section>
  );
}

// ---------- Math topics (time, money, shapes…) ----------

function TopicCell({ it }: { it: TopicItem }) {
  const { q } = it;
  const pictures = q.kind === 'pick' && q.options.some((o) => o.visual);
  return (
    <div className="ws-topic">
      <p className="ws-q">
        <FracText text={q.prompt.text.replace(/\bTap\b/g, 'Circle').replace(/\btap\b/g, 'circle')} />
      </p>
      {q.visual && (
        <div className="ws-topic-visual">
          <VisualView v={q.visual} />
        </div>
      )}
      {q.kind === 'pick' ? (
        <ul className={`ws-choices ws-topic-choices${pictures ? ' pictures' : ''}`}>
          {q.options.map((o) => (
            <li key={o.id}>
              {o.visual && <VisualView v={o.visual} small />}
              {o.text && (
                <span className={pictures ? 'ws-choice-label' : 'ws-choice-big'}>
                  <FracText text={o.text} />
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="ws-eq ws-topic-answer">
          {q.before} <Blank wide={q.answer >= 100} /> {q.after}
        </div>
      )}
    </div>
  );
}

// ---------- Math ----------

const Blank = ({ wide = false }: { wide?: boolean }) => <span className={`ws-blank${wide ? ' wide' : ''}`} />;

function Equation({ q }: { q: MathQuestion }) {
  return (
    <div className="ws-eq">
      {f(q.a)} {sign(q)} {f(q.b)} = <Blank wide={q.answer >= 100} />
    </div>
  );
}

function MathCell({ it }: { it: MathItem }) {
  const { q } = it;
  switch (it.strategy) {
    case 'stack':
      return <Stack q={q} />;
    case 'frame':
      return <Frames q={q} />;
    case 'bond':
      return <Bond q={q} />;
    case 'blocks':
      return <BlocksCell q={q} />;
    case 'line':
      return <Line q={q} />;
    case 'tape':
      return (
        <div className="ws-tape">
          <TapeView v={tapeFor(q)} small />
          <Equation q={q} />
        </div>
      );
    case 'word':
      return (
        <div className="ws-word">
          <p>{wordProblem(q).map((p, i) => (typeof p === 'string' ? <span key={i}>{p}</span> : <b key={i}>{f(p.num)}</b>))}</p>
          <div className="ws-work">
            <span>Show your work</span>
            <span className="ws-word-answer">
              Answer: <Blank wide />
            </span>
          </div>
        </div>
      );
  }
}

function Stack({ q }: { q: MathQuestion }) {
  const n = Math.max(String(q.a).length, String(q.b).length, String(q.answer).length);
  const pad = (s: string) => s.padStart(n, ' ').split('');
  const cols = { gridTemplateColumns: `repeat(${n + 1}, 0.8em)` };
  return (
    <div className="ws-stack" role="img" aria-label={`${f(q.a)} ${q.op === '+' ? 'plus' : 'minus'} ${f(q.b)}`}>
      <div className="ws-stack-row" style={cols}>
        <span />
        {pad(String(q.a)).map((d, i) => (
          <span key={i}>{d.trim()}</span>
        ))}
      </div>
      <div className="ws-stack-row ruled" style={cols}>
        <span>{sign(q)}</span>
        {pad(String(q.b)).map((d, i) => (
          <span key={i}>{d.trim()}</span>
        ))}
      </div>
      <div className="ws-stack-row ws-stack-answer" style={cols} />
    </div>
  );
}

function Frames({ q }: { q: MathQuestion }) {
  const total = q.op === '+' ? q.a + q.b : q.a;
  const frames = Math.max(1, Math.ceil(total / 10));
  const cell = (i: number) => {
    if (q.op === '+') return i < q.a ? 'dot' : i < q.a + q.b ? 'ring' : '';
    return i < q.a - q.b ? 'dot' : i < q.a ? 'dot gone' : '';
  };
  return (
    <div className="ws-frames-cell">
      <div className="ws-frames">
        {Array.from({ length: frames }, (_, fi) => (
          <div key={fi} className="ws-frame">
            {Array.from({ length: 10 }, (_, ci) => {
              const k = cell(fi * 10 + ci);
              return <span key={ci}>{k && <i className={k} />}</span>;
            })}
          </div>
        ))}
      </div>
      <Equation q={q} />
    </div>
  );
}

function Bond({ q }: { q: MathQuestion }) {
  const add = q.op === '+';
  const blank = <span className="ws-bond-blank" />;
  return (
    <div className="ws-bond" role="img" aria-label={add ? `Parts ${q.a} and ${q.b}, whole unknown` : `Whole ${q.a}, part ${q.b}, other part unknown`}>
      <svg viewBox="0 0 200 130" aria-hidden="true">
        <path d="M100 34 L48 98 M100 34 L152 98" />
      </svg>
      <div className="ws-bond-c whole">{add ? blank : f(q.a)}</div>
      <div className="ws-bond-c left">{add ? f(q.a) : f(q.b)}</div>
      <div className="ws-bond-c right">{add ? f(q.b) : blank}</div>
    </div>
  );
}

function BlockPile({ n }: { n: number }) {
  const [ones, tens = 0, hundreds = 0] = digitsOf(n);
  return (
    <div className={`ws-blocks${n >= 100 ? ' small' : ''}`}>
      {Array.from({ length: hundreds }, (_, i) => (
        <span key={`h${i}`} className="ws-flat" />
      ))}
      {Array.from({ length: tens }, (_, i) => (
        <span key={`t${i}`} className="ws-rod" />
      ))}
      <span className="ws-cubes">
        {Array.from({ length: ones }, (_, i) => (
          <span key={i} className="ws-cube" />
        ))}
      </span>
    </div>
  );
}

function BlocksCell({ q }: { q: MathQuestion }) {
  return (
    <div className="ws-blocks-cell">
      <div className="ws-blocks-row">
        <BlockPile n={q.a} />
        {q.op === '+' ? (
          <>
            <span className="ws-blocks-op">+</span>
            <BlockPile n={q.b} />
          </>
        ) : (
          <span className="ws-blocks-take">take away {f(q.b)}</span>
        )}
      </div>
      <Equation q={q} />
    </div>
  );
}

function Line({ q }: { q: MathQuestion }) {
  const ticks = q.answer <= 20 && q.a <= 20;
  return (
    <div className="ws-line">
      {ticks ? (
        <svg viewBox="0 0 340 52" aria-hidden="true">
          <path d="M6 22H334" className="axis" />
          {Array.from({ length: 21 }, (_, n) => {
            const x = 10 + n * 16;
            return (
              <g key={n}>
                <path d={`M${x} 22v${n % 5 === 0 ? 10 : 6}`} className="tick" />
                <text x={x} y="46" className={n % 5 === 0 ? 'major' : ''}>
                  {n}
                </text>
              </g>
            );
          })}
        </svg>
      ) : (
        <svg viewBox="0 0 340 52" aria-hidden="true">
          <path d="M6 22H334" className="axis" />
          <path d={q.op === '+' ? 'M24 14v16' : 'M316 14v16'} className="tick" />
          <text x={q.op === '+' ? 24 : 316} y="46" className="major">
            {f(q.a)}
          </text>
        </svg>
      )}
      <div className="ws-line-side">
        <Equation q={q} />
        <span className="ws-line-note">{ticks ? 'Hop on the line.' : 'Draw your hops on the line.'}</span>
      </div>
    </div>
  );
}

// ---------- English ----------

/** **bold** words and ___ blanks. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|_{3,})/);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : /^_{3,}$/.test(p) ? <span key={i} className="ws-fill" /> : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}

function PassageBlock({ p }: { p: Passage }) {
  return (
    <section className="ws-passage">
      <h3>
        {p.emoji && <span aria-hidden="true">{p.emoji} </span>}
        {p.title}
      </h3>
      {p.paragraphs.map((t, i) => (
        <p key={i}>
          <Rich text={t} />
        </p>
      ))}
      {p.caption && <p className="ws-caption">{p.caption}</p>}
      {p.glossary && p.glossary.length > 0 && (
        <dl className="ws-glossary">
          <dt>Glossary</dt>
          {p.glossary.map((g) => (
            <dd key={g.word}>
              <b>{g.word}</b>: {g.meaning}
            </dd>
          ))}
        </dl>
      )}
    </section>
  );
}

function EnglishCell({ it }: { it: EnglishItem }) {
  const { q } = it;
  return (
    <div className="ws-en">
      <p className="ws-q">{it.text}</p>
      {it.readAloud && (
        <p className="ws-read">
          <span aria-hidden="true">🔈</span> Grown-up reads: “{it.readAloud}”
        </p>
      )}
      {q.kind === 'pick' ? <Pick q={q} /> : <Build q={q} />}
    </div>
  );
}

function Pick({ q }: { q: PickQuestion }) {
  const subject: ReactNode = q.subject?.emoji ? (
    <span className="ws-subject-emoji">{q.subject.emoji}</span>
  ) : q.subject?.letter ? (
    <span className="ws-subject-letter">{q.subject.letter}</span>
  ) : null;
  const sentences = q.layout === 'sentences';
  return (
    <>
      {(subject || q.sentence) && (
        <div className="ws-subject">
          {subject}
          {q.sentence && (
            <p className="ws-sentence">
              <Rich text={q.sentence} />
            </p>
          )}
        </div>
      )}
      {sentences ? (
        <ul className="ws-choices-list">
          {q.options.map((o) => (
            <li key={o.id}>
              <span className="ws-bubble" aria-hidden="true" />
              {o.text}
            </li>
          ))}
        </ul>
      ) : (
        <ul className={`ws-choices ws-layout-${q.layout}`}>
          {q.options.map((o) => (
            <li key={o.id}>
              {o.emoji && <span className="ws-choice-emoji">{o.emoji}</span>}
              {o.letter && <span className="ws-choice-big">{o.letter}</span>}
              {o.text && <span className={q.layout === 'pictures' ? 'ws-choice-label' : 'ws-choice-big'}>{o.text}</span>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Build({ q }: { q: BuildQuestion }) {
  return (
    <div className="ws-build">
      {q.emoji && <span className="ws-subject-emoji">{q.emoji}</span>}
      <div className="ws-build-main">
        <div className={`ws-slots${q.chunks ? ' chunks' : ''}`}>
          {q.slots.map((s, i) => (
            <span key={i} className={s.given ? 'given' : s.silent ? 'silent' : ''}>
              {s.given ? s.g : ''}
            </span>
          ))}
        </div>
        <p className="ws-bank">
          {q.chunks ? 'Use: ' : 'Letters: '}
          {q.tiles.map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </p>
      </div>
    </div>
  );
}
