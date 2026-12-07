// Bumbly Python, part 3: runs the tree. A small, friendly part of real Python:
// numbers, text, True/False, lists, None; if/elif/else, for, while, def/return;
// print, len, range, str, int, abs, max, min, sum; .upper() .lower() .append() .pop();
// and the bee, who moves on a grid.

import { PyError } from './lexer';
import { parse, type Expr, type Stmt } from './parser';

export { PyError };

export interface PyFunc {
  t: 'func';
  name: string;
  params: string[];
  body: Stmt[];
}
export interface Builtin {
  t: 'builtin';
  name: string;
  call: (args: Value[], line: number) => Value;
}
export interface PyList {
  t: 'list';
  items: Value[];
}
export interface PyDict {
  t: 'dict';
  /** Keys in the order they were added, and their values */
  keys: Value[];
  vals: Value[];
}
export type Value = number | string | boolean | null | PyList | PyDict | PyFunc | Builtin | { t: 'bee' };

// ---------- The bee ----------

/** 0 up, 1 right, 2 down, 3 left. y grows downward. */
export type Dir = 0 | 1 | 2 | 3;
export interface BeeState {
  x: number;
  y: number;
  dir: Dir;
  /** What happened on this step */
  did?: 'start' | 'move' | 'turn' | 'bump';
}
export interface BeeWorld {
  size: number;
  start: BeeState;
  flower: { x: number; y: number };
  /** Squares the bee cannot fly into */
  rocks?: { x: number; y: number }[];
}

export const DX = [0, 1, 0, -1];
export const DY = [-1, 0, 1, 0];

// ---------- Results ----------

export interface RunResult {
  /** Printed lines */
  output: string[];
  error: PyError | null;
  /** The bee's path, starting where it began (when a world was given) */
  bee: BeeState[];
  /** The bee ended on the flower */
  onFlower: boolean;
}

const MAX_STEPS = 5000;
const MAX_LINES = 200;
const MAX_BEE = 60;

class Return {
  constructor(public v: Value) {}
}
class Break {}
class Continue {}

// ---------- Showing values ----------

export function typeName(v: Value): string {
  if (v === null) return 'None';
  if (typeof v === 'number') return 'number';
  if (typeof v === 'string') return 'text';
  if (typeof v === 'boolean') return 'True/False';
  if (v.t === 'list') return 'list';
  if (v.t === 'dict') return 'dictionary';
  if (v.t === 'bee') return 'bee';
  return 'command';
}

/** What print shows. */
export function str(v: Value): string {
  if (typeof v === 'string') return v;
  return repr(v);
}

/** How a value looks inside a list: text gets quotes. */
export function repr(v: Value): string {
  if (v === null) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return v.includes("'") && !v.includes('"') ? `"${v}"` : `'${v.replace(/'/g, "\\'")}'`;
  if (v.t === 'list') return `[${v.items.map(repr).join(', ')}]`;
  if (v.t === 'dict') return `{${v.keys.map((k, i) => `${repr(k)}: ${repr(v.vals[i])}`).join(', ')}}`;
  if (v.t === 'bee') return '<bee>';
  return `<command ${v.name}>`;
}

export function truthy(v: Value): boolean {
  if (v === null || v === false || v === 0 || v === '') return false;
  if (typeof v === 'object' && v.t === 'list') return v.items.length > 0;
  if (typeof v === 'object' && v.t === 'dict') return v.keys.length > 0;
  return true;
}

function equal(a: Value, b: Value): boolean {
  if (typeof a === 'object' && a && a.t === 'list' && typeof b === 'object' && b && b.t === 'list')
    return a.items.length === b.items.length && a.items.every((x, i) => equal(x, b.items[i]));
  if (typeof a === 'object' && a && a.t === 'dict' && typeof b === 'object' && b && b.t === 'dict')
    return a.keys.length === b.keys.length && a.keys.every((k, i) => {
      const j = b.keys.findIndex((x) => equal(x, k));
      return j >= 0 && equal(a.vals[i], b.vals[j]);
    });
  if (typeof a === 'boolean' && typeof b === 'number') return Number(a) === b;
  if (typeof b === 'boolean' && typeof a === 'number') return Number(b) === a;
  return a === b;
}

const isNum = (v: Value): v is number => typeof v === 'number';
const isList = (v: Value): v is PyList => typeof v === 'object' && v !== null && v.t === 'list';
const isDict = (v: Value): v is PyDict => typeof v === 'object' && v !== null && v.t === 'dict';
const keyAt = (d: PyDict, k: Value) => d.keys.findIndex((x) => equal(x, k));

// ---------- Running ----------

export function runPython(src: string, world?: BeeWorld): RunResult {
  const output: string[] = [];
  const bee: BeeState[] = world ? [{ ...world.start, did: 'start' }] : [];
  const globals = new Map<string, Value>();
  let steps = 0;

  const fail = (message: string, line: number): never => {
    throw new PyError(message, line);
  };

  const tick = (line: number) => {
    if (++steps > MAX_STEPS) fail('This program keeps going forever! Check the loop.', line);
  };

  // ----- built-in commands -----
  const builtin = (name: string, call: Builtin['call']): Builtin => ({ t: 'builtin', name, call });
  const want = (name: string, args: Value[], n: number, line: number, max = n) => {
    if (args.length < n || args.length > max) {
      const say = n === max ? `${n}` : `${n} to ${max}`;
      fail(`${name}() needs ${say} thing${max === 1 ? '' : 's'} inside the ( ).`, line);
    }
  };
  const BUILTINS = new Map<string, Builtin>([
    [
      'print',
      builtin('print', (args, line) => {
        if (output.length >= MAX_LINES) fail('That is a lot of printing! Check the loop.', line);
        output.push(args.map(str).join(' '));
        return null;
      }),
    ],
    [
      'len',
      builtin('len', (args, line) => {
        want('len', args, 1, line);
        const v = args[0];
        if (typeof v === 'string') return v.length;
        if (isList(v)) return v.items.length;
        if (isDict(v)) return v.keys.length;
        return fail(`len() works on text and lists, not on a ${typeName(v)}.`, line);
      }),
    ],
    [
      'range',
      builtin('range', (args, line) => {
        want('range', args, 1, line, 3);
        if (!args.every(isNum)) fail('range() needs whole numbers.', line);
        const [a, b, s] = args.length === 1 ? [0, args[0] as number, 1] : [args[0] as number, args[1] as number, (args[2] as number) ?? 1];
        if (s === 0) fail('range() cannot count by 0.', line);
        const items: Value[] = [];
        for (let i = a; s > 0 ? i < b : i > b; i += s) {
          items.push(i);
          if (items.length > 1000) fail('That range is too big for Bumbly.', line);
        }
        return { t: 'list', items };
      }),
    ],
    [
      'str',
      builtin('str', (args, line) => {
        want('str', args, 1, line);
        return str(args[0]);
      }),
    ],
    [
      'int',
      builtin('int', (args, line) => {
        want('int', args, 1, line);
        const v = args[0];
        if (isNum(v)) return Math.trunc(v);
        if (typeof v === 'boolean') return Number(v);
        if (typeof v === 'string' && /^\s*-?\d+\s*$/.test(v)) return Number(v);
        return fail(`int() cannot turn ${repr(v)} into a number.`, line);
      }),
    ],
    [
      'abs',
      builtin('abs', (args, line) => {
        want('abs', args, 1, line);
        if (!isNum(args[0])) fail('abs() needs a number.', line);
        return Math.abs(args[0] as number);
      }),
    ],
    ...(['max', 'min'] as const).map(
      (name) =>
        [
          name,
          builtin(name, (args, line) => {
            const list = args.length === 1 && isList(args[0]) ? args[0].items : args;
            if (list.length === 0) fail(`${name}() needs something inside.`, line);
            if (!list.every(isNum)) fail(`${name}() needs numbers.`, line);
            return (name === 'max' ? Math.max : Math.min)(...(list as number[]));
          }),
        ] as [string, Builtin],
    ),
    [
      'sum',
      builtin('sum', (args, line) => {
        want('sum', args, 1, line);
        const v = args[0];
        if (!isList(v) || !v.items.every(isNum)) return fail('sum() needs a list of numbers.', line);
        return (v.items as number[]).reduce((a, b) => a + b, 0);
      }),
    ],
  ]);

  // ----- the bee -----
  const beeObj: Value = { t: 'bee' };
  const beeNow = () => bee[bee.length - 1];
  const beeStep = (line: number, s: BeeState) => {
    if (bee.length > MAX_BEE) fail('The bee is tired! That is too many steps.', line);
    bee.push(s);
  };
  const beeMethod = (name: string, line: number): Builtin => {
    if (!world) return fail('There is no bee in this lesson.', line);
    const go = (n: number) => {
      for (let i = 0; i < n; i++) {
        const b = beeNow();
        const x = b.x + DX[b.dir];
        const y = b.y + DY[b.dir];
        const blocked = x < 0 || y < 0 || x >= world.size || y >= world.size || world.rocks?.some((r) => r.x === x && r.y === y);
        beeStep(line, blocked ? { ...b, did: 'bump' } : { x, y, dir: b.dir, did: 'move' });
      }
      return null;
    };
    const turn = (by: 1 | 3) => () => {
      const b = beeNow();
      beeStep(line, { ...b, dir: ((b.dir + by) % 4) as Dir, did: 'turn' });
      return null;
    };
    switch (name) {
      case 'forward':
        return builtin('forward', (args, l) => {
          want('bee.forward', args, 0, l, 1);
          const n = args.length ? args[0] : 1;
          if (!isNum(n) || n < 0 || n > 10) fail('bee.forward() can take a small number, like bee.forward(2).', l);
          return go(n as number);
        });
      case 'left':
        return builtin('left', (args, l) => (want('bee.left', args, 0, l), turn(3)()));
      case 'right':
        return builtin('right', (args, l) => (want('bee.right', args, 0, l), turn(1)()));
      default:
        return fail(`The bee knows forward(), left() and right(), not ${name}().`, line);
    }
  };

  // ----- names -----
  type Scope = Map<string, Value>;
  const lookup = (id: string, scope: Scope | null, line: number): Value => {
    if (scope?.has(id)) return scope.get(id)!;
    if (globals.has(id)) return globals.get(id)!;
    if (id === 'bee' && world) return beeObj;
    const b = BUILTINS.get(id);
    if (b) return b;
    if (id === 'Print' || id === 'PRINT') return fail('Python is picky about capitals: write print with a small p.', line);
    return fail(`Python does not know "${id}" yet. If it is a word to show, put quotes around it: "${id}"`, line);
  };

  // ----- expressions -----
  const evaluate = (e: Expr, scope: Scope | null): Value => {
    switch (e.k) {
      case 'num':
      case 'str':
      case 'const':
        return e.v;
      case 'name':
        return lookup(e.id, scope, e.line);
      case 'list':
        return { t: 'list', items: e.items.map((x) => evaluate(x, scope)) };
      case 'dict': {
        const d: PyDict = { t: 'dict', keys: [], vals: [] };
        e.keys.forEach((kx, i) => {
          const k = evaluate(kx, scope);
          if (typeof k === 'object' && k !== null) fail('A dictionary key must be text, a number or True/False.', e.line);
          const v = evaluate(e.values[i], scope);
          const at = keyAt(d, k);
          if (at >= 0) d.vals[at] = v;
          else d.keys.push(k), d.vals.push(v);
        });
        return d;
      }
      case 'fstr':
        return e.parts.map((p) => (typeof p === 'string' ? p : str(evaluate(p, scope)))).join('');
      case 'neg': {
        const v = evaluate(e.a, scope);
        if (!isNum(v)) return fail('Only numbers can have a minus in front.', e.line);
        return -v;
      }
      case 'not':
        return !truthy(evaluate(e.a, scope));
      case 'bool': {
        const a = evaluate(e.a, scope);
        if (e.op === 'and') return truthy(a) ? evaluate(e.b, scope) : a;
        return truthy(a) ? a : evaluate(e.b, scope);
      }
      case 'bin':
        return binary(e.op, evaluate(e.a, scope), evaluate(e.b, scope), e.line);
      case 'cmp': {
        let a = evaluate(e.items[0], scope);
        for (let i = 0; i < e.ops.length; i++) {
          const b = evaluate(e.items[i + 1], scope);
          if (!compare(e.ops[i], a, b, e.line)) return false;
          a = b;
        }
        return true;
      }
      case 'index': {
        const obj = evaluate(e.obj, scope);
        const at = evaluate(e.at, scope);
        if (isDict(obj)) {
          const i = keyAt(obj, at);
          if (i < 0) return fail(`The dictionary has no key ${repr(at)}.`, e.line);
          return obj.vals[i];
        }
        if (!isNum(at)) return fail('The number inside [ ] must be a whole number.', e.line);
        if (typeof obj === 'string') {
          const i = at < 0 ? obj.length + at : at;
          if (i < 0 || i >= obj.length) fail(`"${obj}" has no letter number ${at}. It has ${obj.length} letters, counted from 0.`, e.line);
          return obj[i];
        }
        if (isList(obj)) {
          const i = at < 0 ? obj.items.length + at : at;
          if (i < 0 || i >= obj.items.length) fail(`The list has no spot number ${at}. Spots are counted from 0.`, e.line);
          return obj.items[i];
        }
        return fail(`You can use [ ] on text and lists, not on a ${typeName(obj)}.`, e.line);
      }
      case 'attr': {
        const obj = evaluate(e.obj, scope);
        return method(obj, e.name, e.line);
      }
      case 'call': {
        const fn = evaluate(e.fn, scope);
        const args = e.args.map((a) => evaluate(a, scope));
        return call(fn, args, e.line);
      }
    }
  };

  const method = (obj: Value, name: string, line: number): Builtin => {
    if (typeof obj === 'object' && obj !== null && obj.t === 'bee') return beeMethod(name, line);
    if (isDict(obj)) {
      if (name === 'keys') return builtin('keys', (a, l) => (want('keys', a, 0, l), { t: 'list', items: [...obj.keys] }));
      if (name === 'values') return builtin('values', (a, l) => (want('values', a, 0, l), { t: 'list', items: [...obj.vals] }));
      if (name === 'get')
        return builtin('get', (a, l) => {
          want('get', a, 1, l, 2);
          const i = keyAt(obj, a[0]);
          return i >= 0 ? obj.vals[i] : (a[1] ?? null);
        });
      return fail(`Dictionaries know .keys(), .values() and .get(), not .${name}().`, line);
    }
    if (typeof obj === 'string') {
      const s = obj;
      if (name === 'upper') return builtin('upper', (a, l) => (want('upper', a, 0, l), s.toUpperCase()));
      if (name === 'lower') return builtin('lower', (a, l) => (want('lower', a, 0, l), s.toLowerCase()));
      return fail(`Text knows .upper() and .lower(), not .${name}().`, line);
    }
    if (isList(obj)) {
      if (name === 'append')
        return builtin('append', (a, l) => {
          want('append', a, 1, l);
          obj.items.push(a[0]);
          return null;
        });
      if (name === 'pop')
        return builtin('pop', (a, l) => {
          want('pop', a, 0, l);
          if (obj.items.length === 0) fail('The list is empty, so there is nothing to pop.', l);
          return obj.items.pop()!;
        });
      return fail(`Lists know .append() and .pop(), not .${name}().`, line);
    }
    return fail(`A ${typeName(obj)} has no .${name}`, line);
  };

  const call = (fn: Value, args: Value[], line: number): Value => {
    if (typeof fn !== 'object' || fn === null || (fn.t !== 'func' && fn.t !== 'builtin'))
      return fail(`${repr(fn)} is not a command, so it cannot have ( ) after it.`, line);
    if (fn.t === 'builtin') return fn.call(args, line);
    if (args.length !== fn.params.length) {
      const n = fn.params.length;
      fail(`${fn.name}() needs ${n === 0 ? 'nothing' : n === 1 ? '1 thing' : `${n} things`} inside the ( ).`, line);
    }
    const scope: Scope = new Map(fn.params.map((p, i) => [p, args[i]]));
    try {
      execBlock(fn.body, scope);
    } catch (x) {
      if (x instanceof Return) return x.v;
      throw x;
    }
    return null;
  };

  const binary = (op: string, a: Value, b: Value, line: number): Value => {
    if (op === '+') {
      if (isNum(a) && isNum(b)) return a + b;
      if (typeof a === 'string' && typeof b === 'string') return a + b;
      if (isList(a) && isList(b)) return { t: 'list', items: [...a.items, ...b.items] };
      if ((typeof a === 'string' && isNum(b)) || (isNum(a) && typeof b === 'string'))
        return fail('You cannot add text and a number. Turn the number into text with str().', line);
      return fail(`You cannot add a ${typeName(a)} and a ${typeName(b)}.`, line);
    }
    if (op === '*') {
      if (isNum(a) && isNum(b)) return a * b;
      const [s, n] = isNum(a) ? [b, a] : [a, b];
      if (isNum(n) && (typeof s === 'string' || isList(s))) {
        if (n * (typeof s === 'string' ? s.length : s.items.length) > 2000) fail('That is too big!', line);
        if (typeof s === 'string') return s.repeat(Math.max(0, n));
        return { t: 'list', items: Array.from({ length: Math.max(0, n) }, () => s.items).flat() };
      }
      return fail(`You cannot times a ${typeName(a)} by a ${typeName(b)}.`, line);
    }
    if (!isNum(a) || !isNum(b)) return fail(`${op} works on numbers, not on a ${typeName(isNum(a) ? b : a)}.`, line);
    if (op === '-') return a - b;
    if (op === '/') return fail('In Bumbly Python, divide with // (two slashes).', line);
    if (b === 0) return fail('You cannot split into 0 groups! Dividing by 0 does not work.', line);
    if (op === '//') return Math.floor(a / b);
    if (op === '%') return ((a % b) + b) % b;
    return fail(`Python does not know ${op}`, line);
  };

  const compare = (op: string, a: Value, b: Value, line: number): boolean => {
    if (op === '==') return equal(a, b);
    if (op === '!=') return !equal(a, b);
    if (op === 'in' || op === 'not in') {
      let has: boolean;
      if (typeof b === 'string' && typeof a === 'string') has = b.includes(a);
      else if (isList(b)) has = b.items.some((x) => equal(x, a));
      else if (isDict(b)) has = keyAt(b, a) >= 0;
      else return fail('"in" looks inside text, a list or a dictionary.', line);
      return op === 'in' ? has : !has;
    }
    const ok = (isNum(a) && isNum(b)) || (typeof a === 'string' && typeof b === 'string');
    if (!ok) return fail(`You cannot compare a ${typeName(a)} and a ${typeName(b)} with ${op}.`, line);
    const x = a as number | string;
    const y = b as number | string;
    return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
  };

  // ----- statements -----
  const assign = (target: Expr, v: Value, scope: Scope | null, line: number) => {
    if (target.k === 'name') {
      if (BUILTINS.has(target.id)) fail(`"${target.id}" is one of Python's own commands. Pick another name.`, line);
      if (target.id === 'bee' && world) fail('"bee" is the bee! Pick another name.', line);
      (scope ?? globals).set(target.id, v);
      return;
    }
    if (target.k === 'index') {
      const obj = evaluate(target.obj, scope);
      const at = evaluate(target.at, scope);
      if (isDict(obj)) {
        if (typeof at === 'object' && at !== null) return fail('A dictionary key must be text, a number or True/False.', line);
        const i = keyAt(obj, at);
        if (i >= 0) obj.vals[i] = v;
        else obj.keys.push(at), obj.vals.push(v);
        return;
      }
      if (!isList(obj)) return fail('Only a list or a dictionary can change one of its spots.', line);
      if (!isNum(at) || at >= obj.items.length || at < -obj.items.length) return fail(`The list has no spot number ${repr(at)}.`, line);
      obj.items[at < 0 ? obj.items.length + at : at] = v;
    }
  };

  const exec = (s: Stmt, scope: Scope | null) => {
    tick(s.line);
    switch (s.k) {
      case 'expr':
        evaluate(s.e, scope);
        return;
      case 'assign':
        assign(s.target, evaluate(s.e, scope), scope, s.line);
        return;
      case 'aug': {
        const old = evaluate(s.target, scope);
        assign(s.target, binary(s.op, old, evaluate(s.e, scope), s.line), scope, s.line);
        return;
      }
      case 'if': {
        for (const b of s.branches) {
          if (truthy(evaluate(b.test, scope))) return execBlock(b.body, scope);
        }
        if (s.orelse) execBlock(s.orelse, scope);
        return;
      }
      case 'for': {
        const it = evaluate(s.iter, scope);
        const items = typeof it === 'string' ? [...it] : isList(it) ? [...it.items] : isDict(it) ? [...it.keys] : fail(`A for loop goes over a list, a range, text or a dictionary, not a ${typeName(it)}.`, s.line);
        for (const v of items) {
          assign({ k: 'name', id: s.name, line: s.line }, v, scope, s.line);
          try {
            execBlock(s.body, scope);
          } catch (x) {
            if (x instanceof Break) break;
            if (x instanceof Continue) continue;
            throw x;
          }
        }
        return;
      }
      case 'while': {
        while (truthy(evaluate(s.test, scope))) {
          tick(s.line);
          try {
            execBlock(s.body, scope);
          } catch (x) {
            if (x instanceof Break) break;
            if (x instanceof Continue) continue;
            throw x;
          }
        }
        return;
      }
      case 'def':
        (scope ?? globals).set(s.name, { t: 'func', name: s.name, params: s.params, body: s.body });
        return;
      case 'return':
        if (!scope) fail('"return" only works inside a def.', s.line);
        throw new Return(s.e ? evaluate(s.e, scope) : null);
      case 'break':
        throw new Break();
      case 'continue':
        throw new Continue();
      case 'pass':
        return;
    }
  };

  const execBlock = (body: Stmt[], scope: Scope | null) => {
    for (const s of body) exec(s, scope);
  };

  let error: PyError | null = null;
  try {
    const program = parse(src);
    try {
      execBlock(program, null);
    } catch (x) {
      if (x instanceof Break || x instanceof Continue) throw new PyError('"break" and "continue" only work inside a loop.', 1);
      throw x;
    }
  } catch (x) {
    if (x instanceof PyError) error = x;
    else if (x instanceof RangeError) error = new PyError('This program calls itself too many times!', 1);
    else throw x;
  }
  const end = bee[bee.length - 1];
  return { output, error, bee, onFlower: !!world && !error && end.x === world.flower.x && end.y === world.flower.y };
}

/** Output as one string, the way the screen shows it. Errors show as "Oops: …". */
export function outputText(r: RunResult): string {
  return [...r.output, ...(r.error ? [`Oops: ${r.error.message}`] : [])].join('\n');
}
