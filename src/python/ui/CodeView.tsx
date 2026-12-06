// Code in big, colour-coded letters. Bee steps also get an arrow, so pre-readers can follow.

import { Fragment, type ReactNode } from 'react';

const KEYWORDS = new Set(['for', 'in', 'range', 'if', 'elif', 'else', 'while', 'def', 'return', 'and', 'or', 'not', 'True', 'False', 'None']);
const BUILTINS = new Set(['print', 'len', 'str', 'int', 'upper', 'lower', 'append', 'pop', 'sum', 'max', 'min', 'abs']);

/** The arrow for a bee step: ↑ forward, ↰ left, ↱ right. */
export function beeArrow(line: string): string | null {
  const t = line.trim();
  if (t.startsWith('bee.forward')) return '↑';
  if (t === 'bee.left()') return '↰';
  if (t === 'bee.right()') return '↱';
  return null;
}

/** Colours one line: words, text, numbers and symbols. */
export function colorLine(line: string, gap?: ReactNode): ReactNode[] {
  const parts = line.match(/"[^"]*"?|'[^']*'?|___|[A-Za-z_][A-Za-z0-9_]*|\d+|\s+|./g) ?? [];
  return parts.map((p, i) => {
    let cls = '';
    if (p === '___') return <Fragment key={i}>{gap ?? <span className="py-gap" />}</Fragment>;
    if (p[0] === '"' || p[0] === "'") cls = 'py-s';
    else if (/^\d/.test(p)) cls = 'py-n';
    else if (KEYWORDS.has(p)) cls = 'py-k';
    else if (BUILTINS.has(p)) cls = 'py-b';
    else if (p === 'bee') cls = 'py-bee';
    else if (/^[A-Za-z_]/.test(p)) cls = 'py-v';
    else if (/\S/.test(p)) cls = 'py-o';
    return cls ? (
      <span key={i} className={cls}>
        {p}
      </span>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    );
  });
}

export function CodeView({ code, gap, small, arrows = true }: { code: string; gap?: ReactNode; small?: boolean; arrows?: boolean }) {
  const lines = code.split('\n');
  return (
    <pre className={`py-code${small ? ' small' : ''}`} translate="no">
      {lines.map((line, i) => {
        const arrow = arrows ? beeArrow(line) : null;
        return (
          <div key={i} className="py-line">
            {arrow && (
              <span className="py-arrow" aria-hidden="true">
                {arrow}
              </span>
            )}
            {colorLine(line, gap)}
          </div>
        );
      })}
    </pre>
  );
}

/** What Python printed, in a little screen. */
export function OutputView({ text, error }: { text: string; error?: string | null }) {
  return (
    <div className="py-output" aria-live="polite">
      <div className="py-output-label">Python says</div>
      <pre translate="no">
        {text}
        {error && <span className="py-oops">{text ? '\n' : ''}Oops: {error}</span>}
        {!text && !error && <span className="py-empty">(nothing)</span>}
      </pre>
    </div>
  );
}
