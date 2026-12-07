import { useState } from 'react';
import { ShuffleIcon } from '../../components/Icons';
import { layoutText } from '../glyphs';
import { makeTraceSet, type TraceSetup } from '../set';
import { DottedStroke, StartMark, WritingLines } from './TraceView';
import './trace.css';

/** The "Your set" panel example for tracing: one item in dots, with its start dots. */
export function TraceExample({ setup, kidName }: { setup: TraceSetup; kidName: string }) {
  const [seed, setSeed] = useState(1);
  const [t] = makeTraceSet({ focus: setup.focus, count: 1, seed, kidName });
  const l = layoutText(t.text);
  const w = Math.max(150, l.w);
  const x0 = -(w - l.w) / 2;
  return (
    <>
      <div className="english-example-q">{t.prompt}</div>
      <svg className="tr-example" viewBox={`${x0} -16 ${w} 170`} role="img" aria-label={t.prompt}>
        <WritingLines x0={x0} x1={x0 + w} />
        {l.strokes.map((s, i) => (
          <DottedStroke key={i} s={s} />
        ))}
        {l.strokes.map((s, i) => (
          <StartMark key={`m${i}`} s={s} small />
        ))}
      </svg>
      <button type="button" className="btn-another" onClick={() => setSeed((s) => s + 1)}>
        <ShuffleIcon />
        Show another
      </button>
    </>
  );
}
