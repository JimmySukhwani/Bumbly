// A tracing worksheet (PLAN.md 4b): one row per item on writing lines, a dark model
// first, then dotted copies to trace. The first copy shows start dots, numbers and
// arrows; the others show start dots only. No answer key.

import { useMemo, useState } from 'react';
import { BackIcon, BeeLogo, PrintIcon, ShuffleIcon } from '../../components/Icons';
import { newSeed } from '../../math/random';
import '../../worksheet/worksheet.css';
import { layoutText } from '../glyphs';
import { makeTraceSet, type TraceSetup } from '../set';
import { DottedStroke, SolidStroke, StartMark, WritingLines } from './TraceView';
import './trace.css';

const TITLES = { 'trace-letters': 'Trace letters', 'trace-words': 'Trace words', 'trace-numbers': 'Trace numbers' } as const;
/** Row width in units: about 4 letters and a model across the page. */
const ROW_W = 900;
const COPY_GAP = 28;

export function TraceSheet({ setup, kidName, subject, onBack }: { setup: TraceSetup; kidName: string; subject: 'Math' | 'English'; onBack: () => void }) {
  const [seed, setSeed] = useState(newSeed);
  const items = useMemo(() => makeTraceSet({ focus: setup.focus, count: setup.count, seed, kidName, repeats: false }), [setup, seed, kidName]);
  const title = TITLES[setup.focus];
  return (
    <div className="ws-screen">
      <div className="ws-toolbar no-print">
        <button type="button" className="icon-btn" aria-label="Back to setup" onClick={onBack}>
          <BackIcon />
        </button>
        <div className="ws-toolbar-title">
          <h1>Worksheet</h1>
          <span>
            {kidName} · {subject} · {items.length} to trace
          </span>
        </div>
        <button type="button" className="ws-tool" onClick={() => setSeed(newSeed())}>
          <ShuffleIcon />
          New set
        </button>
        <button type="button" className="btn-primary ws-print" onClick={() => window.print()}>
          <PrintIcon />
          Print or save PDF
        </button>
      </div>
      <p className="ws-tip no-print">
        In the print window, pick your printer, or choose <b>Save as PDF</b> to keep a copy.
      </p>
      {items.length < setup.count && (
        <p className="ws-tip no-print">
          There are {items.length} different ones, so the sheet has {items.length} rows instead of {setup.count}.
        </p>
      )}

      <article className="ws-sheet ws-trace" aria-label="Worksheet">
        <header className="ws-head">
          <div className="ws-brand">
            <BeeLogo size={30} />
            <span>Bumbly</span>
          </div>
          <div className="ws-head-title">
            <h2>
              {subject}: {title}
            </h2>
            <span>Start at the green dot. Follow the arrow.</span>
          </div>
          <div className="ws-head-fill">
            <span>
              Name <i />
            </span>
            <span>
              Date <i className="short" />
            </span>
          </div>
        </header>
        <div className="tr-rows">
          {items.map((t) => (
            <TraceRow key={t.key} text={t.text} emoji={t.emoji} />
          ))}
        </div>
        <footer className="ws-foot">Bumbly · Georgia standards</footer>
      </article>
    </div>
  );
}

function TraceRow({ text, emoji }: { text: string; emoji?: string }) {
  const l = layoutText(text);
  const copies = Math.max(1, Math.min(4, Math.floor((ROW_W - l.w) / (l.w + COPY_GAP))));
  const w = Math.max(ROW_W, l.w + copies * (l.w + COPY_GAP));
  const xs = Array.from({ length: copies + 1 }, (_, i) => i * (l.w + COPY_GAP));
  return (
    <div className="tr-row">
      {emoji && (
        <span className="tr-row-emoji" aria-hidden="true">
          {emoji}
        </span>
      )}
      <svg viewBox={`0 -14 ${w} 166`} role="img" aria-label={`Trace ${text}`}>
        <WritingLines x0={0} x1={w} />
        {xs.map((x, i) => (
          <g key={i} transform={`translate(${x} 0)`}>
            {l.strokes.map((s, k) => (i === 0 ? <SolidStroke key={k} s={s} /> : <DottedStroke key={k} s={s} />))}
            {i > 0 && l.strokes.map((s, k) => <StartMark key={`m${k}`} s={s} arrow={i === 1} small />)}
          </g>
        ))}
      </svg>
    </div>
  );
}
