// Bumbly Python, part 1: turns code into tokens (words, numbers, text, symbols),
// with INDENT and DEDENT tokens for blocks, like real Python.

export type TokKind = 'name' | 'num' | 'str' | 'fstr' | 'op' | 'nl' | 'indent' | 'dedent' | 'eof';

export interface Tok {
  kind: TokKind;
  text: string;
  line: number;
}

/** A mistake in the code, told in words a child can follow. `line` counts from 1. */
export class PyError extends Error {
  constructor(
    message: string,
    public line: number,
  ) {
    super(message);
  }
}

const OPS = ['==', '!=', '<=', '>=', '//', '+=', '-=', '*=', '(', ')', '[', ']', '{', '}', ',', ':', '.', '+', '-', '*', '/', '%', '<', '>', '='];

export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  const indents = [0];
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  let depth = 0; // inside ( or [, new lines do not end the statement

  for (let ln = 0; ln < lines.length; ln++) {
    const line = lines[ln].replace(/\t/g, '    ');
    const lineNo = ln + 1;
    let i = 0;

    if (depth === 0) {
      const body = line.trim();
      if (body === '' || body.startsWith('#')) continue;
      const width = line.length - line.trimStart().length;
      const top = indents[indents.length - 1];
      if (width <= top && endsWithColon(out)) {
        throw new PyError('After a line ending in ":" the next lines must move in (indent).', lineNo);
      }
      if (width > top) {
        if (!endsWithColon(out)) {
          const head = lastLineStart(out);
          if (head && head.kind === 'name' && ['if', 'elif', 'else', 'for', 'while', 'def'].includes(head.text))
            throw new PyError(`The "${head.text}" line needs a : at the end.`, head.line);
          throw new PyError('This line is moved in, but nothing above it needs a block. Line it up with the line above.', lineNo);
        }
        indents.push(width);
        out.push({ kind: 'indent', text: '', line: lineNo });
      } else if (width < top) {
        while (width < indents[indents.length - 1]) {
          indents.pop();
          out.push({ kind: 'dedent', text: '', line: lineNo });
        }
        if (width !== indents[indents.length - 1]) {
          throw new PyError('This line does not line up with the lines above it.', lineNo);
        }
      }
      i = width;
    }

    while (i < line.length) {
      const ch = line[i];
      if (ch === ' ') {
        i++;
        continue;
      }
      if (ch === '#') break;
      if (ch === '"' || ch === "'") {
        const end = line.indexOf(ch, i + 1);
        if (end < 0) throw new PyError(`Text needs a ${ch} at the end too.`, lineNo);
        out.push({ kind: 'str', text: line.slice(i + 1, end), line: lineNo });
        i = end + 1;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        let j = i;
        while (j < line.length && /[0-9]/.test(line[j])) j++;
        if (/[A-Za-z_]/.test(line[j] ?? '')) throw new PyError('A name cannot start with a number.', lineNo);
        out.push({ kind: 'num', text: line.slice(i, j), line: lineNo });
        i = j;
        continue;
      }
      // f-strings: f"Hi {name}"
      if ((ch === 'f' || ch === 'F') && (line[i + 1] === '"' || line[i + 1] === "'")) {
        const q = line[i + 1];
        const end = line.indexOf(q, i + 2);
        if (end < 0) throw new PyError(`Text needs a ${q} at the end too.`, lineNo);
        out.push({ kind: 'fstr', text: line.slice(i + 2, end), line: lineNo });
        i = end + 1;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
        out.push({ kind: 'name', text: line.slice(i, j), line: lineNo });
        i = j;
        continue;
      }
      const op = OPS.find((o) => line.startsWith(o, i));
      if (!op) {
        if (ch === '“' || ch === '”' || ch === '‘' || ch === '’') throw new PyError('Use straight quotes " in code.', lineNo);
        throw new PyError(`Python does not know the symbol ${ch}`, lineNo);
      }
      if (op === '(' || op === '[' || op === '{') depth++;
      if (op === ')' || op === ']' || op === '}') {
        depth--;
        if (depth < 0) throw new PyError(`There is an extra ${op} here.`, lineNo);
      }
      out.push({ kind: 'op', text: op, line: lineNo });
      i += op.length;
    }

    if (depth === 0 && out.length > 0 && out[out.length - 1].kind !== 'nl') out.push({ kind: 'nl', text: '', line: lineNo });
  }

  const last = lines.length;
  if (depth > 0) throw new PyError('Something is missing: a ) or ] to close the bracket.', last);
  if (endsWithColon(out)) throw new PyError('After a line ending in ":" there must be lines moved in below it.', last);
  while (indents.length > 1) {
    indents.pop();
    out.push({ kind: 'dedent', text: '', line: last });
  }
  out.push({ kind: 'eof', text: '', line: last });
  return out;
}

/** True when the last full statement ended with ":" (so the next line must be a block). */
function endsWithColon(out: Tok[]): boolean {
  const n = out.length;
  return n >= 2 && out[n - 1].kind === 'nl' && out[n - 2].kind === 'op' && out[n - 2].text === ':';
}

/** The first token of the last full line. */
function lastLineStart(out: Tok[]): Tok | undefined {
  let i = out.length - 2;
  while (i >= 0 && out[i].kind !== 'nl') i--;
  let j = Math.max(0, i + 1);
  while (j < out.length && (out[j].kind === 'indent' || out[j].kind === 'dedent')) j++;
  return out[j];
}
