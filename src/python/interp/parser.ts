// Bumbly Python, part 2: turns tokens into a tree of statements and expressions.

import { PyError, tokenize, type Tok } from './lexer';

export type Expr =
  | { k: 'num'; v: number; line: number }
  | { k: 'str'; v: string; line: number }
  | { k: 'const'; v: boolean | null; line: number }
  | { k: 'name'; id: string; line: number }
  | { k: 'list'; items: Expr[]; line: number }
  | { k: 'dict'; keys: Expr[]; values: Expr[]; line: number }
  | { k: 'fstr'; parts: (string | Expr)[]; line: number }
  | { k: 'bin'; op: string; a: Expr; b: Expr; line: number }
  | { k: 'cmp'; ops: string[]; items: Expr[]; line: number }
  | { k: 'bool'; op: 'and' | 'or'; a: Expr; b: Expr; line: number }
  | { k: 'not'; a: Expr; line: number }
  | { k: 'neg'; a: Expr; line: number }
  | { k: 'call'; fn: Expr; args: Expr[]; line: number }
  | { k: 'index'; obj: Expr; at: Expr; line: number }
  | { k: 'attr'; obj: Expr; name: string; line: number };

export type Stmt =
  | { k: 'expr'; e: Expr; line: number }
  | { k: 'assign'; target: Expr; e: Expr; line: number }
  | { k: 'aug'; target: Expr; op: string; e: Expr; line: number }
  | { k: 'if'; branches: { test: Expr; body: Stmt[] }[]; orelse: Stmt[] | null; line: number }
  | { k: 'for'; name: string; iter: Expr; body: Stmt[]; line: number }
  | { k: 'while'; test: Expr; body: Stmt[]; line: number }
  | { k: 'def'; name: string; params: string[]; body: Stmt[]; line: number }
  | { k: 'return'; e: Expr | null; line: number }
  | { k: 'pass' | 'break' | 'continue'; line: number };

const KEYWORDS = new Set(['if', 'elif', 'else', 'for', 'in', 'while', 'def', 'return', 'pass', 'break', 'continue', 'and', 'or', 'not', 'True', 'False', 'None', 'is']);
const CMP = ['==', '!=', '<', '>', '<=', '>='];

export function parse(src: string): Stmt[] {
  const toks = tokenize(src);
  let p = 0;
  const peek = (o = 0): Tok => toks[Math.min(p + o, toks.length - 1)];
  const next = () => toks[p++];
  const isOp = (t: string, o = 0) => peek(o).kind === 'op' && peek(o).text === t;
  const isName = (t: string, o = 0) => peek(o).kind === 'name' && peek(o).text === t;

  const what = (t: Tok) =>
    t.kind === 'nl' || t.kind === 'eof' ? 'the end of the line' : t.kind === 'str' ? `"${t.text}"` : t.kind === 'indent' || t.kind === 'dedent' ? 'a moved-in line' : t.text;

  function expectOp(t: string, help?: string) {
    if (!isOp(t)) throw new PyError(help ?? `Python expected ${t} but found ${what(peek())}.`, peek().line);
    next();
  }

  function expectName(help: string): string {
    const t = peek();
    if (t.kind !== 'name' || KEYWORDS.has(t.text)) throw new PyError(help, t.line);
    next();
    return t.text;
  }

  function endOfLine() {
    const t = peek();
    if (t.kind === 'nl') return void next();
    if (t.kind === 'eof' || t.kind === 'dedent') return;
    if (t.kind === 'name' && !KEYWORDS.has(t.text) && (p > 0 && toks[p - 1].kind === 'name'))
      throw new PyError(`Two words in a row: "${toks[p - 1].text} ${t.text}". Words in text need quotes around them.`, t.line);
    throw new PyError(`Python did not expect ${what(t)} here.`, t.line);
  }

  function block(): Stmt[] {
    expectOp(':', 'This line needs a : at the end.');
    if (peek().kind !== 'nl') throw new PyError('Start a new line after the :', peek().line);
    next();
    if (peek().kind !== 'indent') throw new PyError('After a line ending in ":" the next lines must move in (indent).', peek().line);
    next();
    const body: Stmt[] = [];
    while (peek().kind !== 'dedent' && peek().kind !== 'eof') body.push(statement());
    if (peek().kind === 'dedent') next();
    return body;
  }

  function statement(): Stmt {
    const t = peek();
    const line = t.line;
    if (t.kind === 'indent') throw new PyError('This line is moved in, but it should line up with the line above.', line);
    if (t.kind === 'name') {
      switch (t.text) {
        case 'if': {
          next();
          const branches = [{ test: expr(), body: block() }];
          let orelse: Stmt[] | null = null;
          while (isName('elif')) {
            next();
            branches.push({ test: expr(), body: block() });
          }
          if (isName('else')) {
            next();
            orelse = block();
          }
          return { k: 'if', branches, orelse, line };
        }
        case 'elif':
        case 'else':
          throw new PyError(`"${t.text}" needs an "if" right above it.`, line);
        case 'for': {
          next();
          const name = expectName('After "for" comes a name, like: for i in range(3):');
          if (!isName('in')) throw new PyError('A for loop needs "in", like: for i in range(3):', peek().line);
          next();
          return { k: 'for', name, iter: expr(), body: block(), line };
        }
        case 'while': {
          next();
          return { k: 'while', test: expr(), body: block(), line };
        }
        case 'def': {
          next();
          const name = expectName('After "def" comes the name of your command.');
          expectOp('(', 'A command needs ( ) after its name, like: def hop():');
          const params: string[] = [];
          while (!isOp(')')) {
            params.push(expectName('Inside the ( ) of def go names.'));
            if (!isOp(')')) expectOp(',');
          }
          next();
          return { k: 'def', name, params, body: block(), line };
        }
        case 'return': {
          next();
          const e = peek().kind === 'nl' || peek().kind === 'eof' ? null : expr();
          endOfLine();
          return { k: 'return', e, line };
        }
        case 'pass':
        case 'break':
        case 'continue':
          next();
          endOfLine();
          return { k: t.text, line };
      }
    }
    const e = expr();
    if (isOp('=')) {
      next();
      if (e.k !== 'name' && e.k !== 'index') throw new PyError('Only a name can go on the left of =', line);
      const value = expr();
      endOfLine();
      return { k: 'assign', target: e, e: value, line };
    }
    if (isOp('+=') || isOp('-=') || isOp('*=')) {
      const op = next().text[0];
      if (e.k !== 'name' && e.k !== 'index') throw new PyError(`Only a name can go on the left of ${op}=`, line);
      const value = expr();
      endOfLine();
      return { k: 'aug', target: e, op, e: value, line };
    }
    endOfLine();
    return { k: 'expr', e, line };
  }

  // ----- expressions, lowest priority first -----
  function expr(): Expr {
    return orExpr();
  }
  function orExpr(): Expr {
    let a = andExpr();
    while (isName('or')) {
      const line = next().line;
      a = { k: 'bool', op: 'or', a, b: andExpr(), line };
    }
    return a;
  }
  function andExpr(): Expr {
    let a = notExpr();
    while (isName('and')) {
      const line = next().line;
      a = { k: 'bool', op: 'and', a, b: notExpr(), line };
    }
    return a;
  }
  function notExpr(): Expr {
    if (isName('not')) {
      const line = next().line;
      return { k: 'not', a: notExpr(), line };
    }
    return compare();
  }
  function cmpOp(): string | null {
    const t = peek();
    if (t.kind === 'op' && CMP.includes(t.text)) return t.text;
    if (isName('in')) return 'in';
    if (isName('not') && isName('in', 1)) return 'not in';
    if (t.kind === 'op' && t.text === '=' ) return '=';
    return null;
  }
  function compare(): Expr {
    const first = sum();
    const items = [first];
    const ops: string[] = [];
    for (let op = cmpOp(); op; op = cmpOp()) {
      if (op === '=') {
        // "x = 3" inside an if: a common slip.
        if (ops.length === 0 && p + 1 < toks.length && isInsideTest()) throw new PyError('To check if two things are the same, use == (two equals signs).', peek().line);
        break;
      }
      next();
      if (op === 'not in') next();
      ops.push(op);
      items.push(sum());
    }
    return ops.length ? { k: 'cmp', ops, items, line: first.line } : first;
  }
  /** True while parsing the test of an if, elif or while. */
  function isInsideTest(): boolean {
    for (let i = p - 1; i >= 0; i--) {
      const t = toks[i];
      if (t.kind === 'nl' || t.kind === 'indent' || t.kind === 'dedent') return false;
      if (t.kind === 'name' && (t.text === 'if' || t.text === 'elif' || t.text === 'while')) return true;
    }
    return false;
  }
  function sum(): Expr {
    let a = term();
    while (isOp('+') || isOp('-')) {
      const t = next();
      a = { k: 'bin', op: t.text, a, b: term(), line: t.line };
    }
    return a;
  }
  function term(): Expr {
    let a = unary();
    while (isOp('*') || isOp('//') || isOp('%') || isOp('/')) {
      const t = next();
      a = { k: 'bin', op: t.text, a, b: unary(), line: t.line };
    }
    return a;
  }
  function unary(): Expr {
    if (isOp('-')) {
      const line = next().line;
      return { k: 'neg', a: unary(), line };
    }
    if (isOp('+')) {
      next();
      return unary();
    }
    return postfix();
  }
  function postfix(): Expr {
    let e = atom();
    for (;;) {
      if (isOp('(')) {
        const line = next().line;
        const args: Expr[] = [];
        while (!isOp(')')) {
          if (peek().kind === 'nl' || peek().kind === 'eof') throw new PyError('Something is missing: a ) to close the bracket.', line);
          args.push(expr());
          if (isOp('=')) throw new PyError('Bumbly Python does not use name= inside ( ) yet.', peek().line);
          if (!isOp(')')) {
            if (!isOp(',')) {
              const t = peek();
              if (t.kind === 'name' || t.kind === 'str' || t.kind === 'num')
                throw new PyError(`Words in text need quotes, and things inside ( ) are split with commas.`, t.line);
              throw new PyError(`Python expected , or ) but found ${what(t)}.`, t.line);
            }
            next();
          }
        }
        next();
        e = { k: 'call', fn: e, args, line };
      } else if (isOp('[')) {
        const line = next().line;
        const at = expr();
        expectOp(']', 'Something is missing: a ] to close the bracket.');
        e = { k: 'index', obj: e, at, line };
      } else if (isOp('.')) {
        const line = next().line;
        const name = expectName('After a dot comes a name, like bee.forward()');
        e = { k: 'attr', obj: e, name, line };
      } else return e;
    }
  }
  function atom(): Expr {
    const t = peek();
    const line = t.line;
    if (t.kind === 'num') {
      next();
      return { k: 'num', v: Number(t.text), line };
    }
    if (t.kind === 'str') {
      next();
      return { k: 'str', v: t.text, line };
    }
    if (t.kind === 'name') {
      if (t.text === 'True' || t.text === 'False' || t.text === 'None') {
        next();
        return { k: 'const', v: t.text === 'None' ? null : t.text === 'True', line };
      }
      if (KEYWORDS.has(t.text)) throw new PyError(`"${t.text}" cannot go here.`, line);
      next();
      return { k: 'name', id: t.text, line };
    }
    if (isOp('(')) {
      next();
      const e = expr();
      expectOp(')', 'Something is missing: a ) to close the bracket.');
      return e;
    }
    if (t.kind === 'fstr') {
      next();
      return { k: 'fstr', parts: fstringParts(t.text, line), line };
    }
    if (isOp('{')) {
      next();
      const keys: Expr[] = [];
      const values: Expr[] = [];
      while (!isOp('}')) {
        keys.push(expr());
        expectOp(':', 'In a dictionary, put a : between each key and its value, like {"cat": 3}.');
        values.push(expr());
        if (!isOp('}')) expectOp(',', 'Pairs in a dictionary are split with commas.');
      }
      next();
      return { k: 'dict', keys, values, line };
    }
    if (isOp('[')) {
      next();
      const items: Expr[] = [];
      while (!isOp(']')) {
        items.push(expr());
        if (!isOp(']')) expectOp(',', 'Things in a list are split with commas.');
      }
      next();
      return { k: 'list', items, line };
    }
    if (t.kind === 'nl' || t.kind === 'eof') throw new PyError('This line stops too soon. Something is missing at the end.', line);
    throw new PyError(`Python did not expect ${what(t)} here.`, line);
  }

  const program: Stmt[] = [];
  while (peek().kind !== 'eof') {
    if (peek().kind === 'dedent') {
      next();
      continue;
    }
    program.push(statement());
  }
  return program;
}

/** f"Hi {name}, you are {age + 1}" -> ["Hi ", name, ", you are ", age + 1]. {{ and }} are plain braces. */
function fstringParts(text: string, line: number): (string | Expr)[] {
  const parts: (string | Expr)[] = [];
  let buf = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '{' && text[i + 1] === '{') {
      buf += '{';
      i++;
    } else if (ch === '}' && text[i + 1] === '}') {
      buf += '}';
      i++;
    } else if (ch === '{') {
      const end = text.indexOf('}', i + 1);
      if (end < 0) throw new PyError('In an f-string, every { needs a } to close it.', line);
      const inner = text.slice(i + 1, end).trim();
      if (!inner) throw new PyError('Put a name or a sum inside the { } of an f-string.', line);
      const prog = parse(inner);
      if (prog.length !== 1 || prog[0].k !== 'expr') throw new PyError('Inside the { } of an f-string, put a name or a sum, like {name} or {age + 1}.', line);
      if (buf) parts.push(buf);
      buf = '';
      parts.push({ ...prog[0].e, line });
      i = end;
    } else if (ch === '}') {
      throw new PyError('In an f-string, a } needs a { before it.', line);
    } else buf += ch;
  }
  if (buf) parts.push(buf);
  return parts;
}
