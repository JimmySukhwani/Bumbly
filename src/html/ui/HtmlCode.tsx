// HTML code in big, colour-coded letters: tags, attribute names, values in quotes, and the words.

import { Fragment, type ReactNode } from 'react';

type Tok = { cls: string; text: string } | { gap: true };

/** Splits one line into coloured pieces. A ___ can sit anywhere, even inside a tag or quotes. */
export function tokens(line: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  let inTag = false;
  let inStr = false;
  const push = (cls: string, text: string) => text && out.push({ cls, text });
  while (i < line.length) {
    if (line.startsWith('___', i)) {
      out.push({ gap: true });
      i += 3;
      continue;
    }
    const rest = line.slice(i);
    const upTo = (re: RegExp) => {
      const m = re.exec(rest);
      return m ? m.index : rest.length;
    };
    if (inStr) {
      const end = upTo(/"|___/);
      const closes = rest[end] === '"';
      push('py-s', rest.slice(0, closes ? end + 1 : end));
      i += closes ? end + 1 : end;
      if (closes) inStr = false;
    } else if (!inTag) {
      if (rest[0] === '<') {
        const m = /^<\/?[a-zA-Z0-9]*/.exec(rest)!;
        push('py-k', m[0]);
        i += m[0].length;
        inTag = true;
      } else {
        const end = upTo(/<|___/);
        push('', rest.slice(0, Math.max(end, 1)));
        i += Math.max(end, 1);
      }
    } else if (rest[0] === '>' || rest.startsWith('/>')) {
      const t = rest[0] === '>' ? '>' : '/>';
      push('py-k', t);
      i += t.length;
      inTag = false;
    } else if (rest[0] === '"') {
      inStr = true;
      push('py-s', '"');
      i += 1;
    } else {
      const m = /^[a-zA-Z-]+|^\s+|^./.exec(rest)!;
      push(/^[a-zA-Z]/.test(m[0]) ? 'py-v' : m[0] === '=' ? 'py-o' : '', m[0]);
      i += m[0].length;
    }
  }
  return out;
}

export function colorHtml(line: string, gap?: ReactNode): ReactNode[] {
  return tokens(line).map((t, k) =>
    'gap' in t ? (
      <Fragment key={k}>{gap ?? <span className="py-gap" />}</Fragment>
    ) : t.cls ? (
      <span key={k} className={t.cls}>
        {t.text}
      </span>
    ) : (
      <Fragment key={k}>{t.text}</Fragment>
    ),
  );
}

export function HtmlCode({ code, gap, small }: { code: string; gap?: ReactNode; small?: boolean }) {
  return (
    <pre className={`py-code hp-code${small ? ' small' : ''}`} translate="no">
      {code.split('\n').map((line, i) => (
        <div key={i} className="py-line">
          {colorHtml(line, gap)}
        </div>
      ))}
    </pre>
  );
}
