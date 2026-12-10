// Bumbly's own small HTML reader. It knows a fixed list of tags, runs no scripts and loads
// nothing from the internet: it turns code into a page (a tree) that the preview draws.
// It is strict on purpose, so a child learns that every tag needs closing and must match:
// a real browser would guess; Bumbly says what is wrong, in one sentence.

export type TagName = 'p' | 'h1' | 'h2' | 'h3' | 'b' | 'i' | 'br' | 'ul' | 'ol' | 'li' | 'img' | 'a';

interface TagRule {
  /** Inline tags sit inside a line of words; the others make their own block */
  inline: boolean;
  /** No close tag: <br>, <img> */
  empty?: boolean;
  /** The attributes it may have, and the ones it must have */
  attrs?: string[];
  needs?: { attr: string; why: string };
  /** What may go inside: words and inline tags, or only some tags */
  holds: 'inline' | 'any' | 'li' | 'nothing';
}

export const TAGS: Record<TagName, TagRule> = {
  p: { inline: false, holds: 'inline' },
  h1: { inline: false, holds: 'inline' },
  h2: { inline: false, holds: 'inline' },
  h3: { inline: false, holds: 'inline' },
  b: { inline: true, holds: 'inline' },
  i: { inline: true, holds: 'inline' },
  a: { inline: true, holds: 'inline', attrs: ['href'], needs: { attr: 'href', why: 'where the link goes' } },
  br: { inline: true, empty: true, holds: 'nothing' },
  img: { inline: true, empty: true, holds: 'nothing', attrs: ['src', 'alt'], needs: { attr: 'src', why: 'which picture to show' } },
  ul: { inline: false, holds: 'li' },
  ol: { inline: false, holds: 'li' },
  li: { inline: false, holds: 'any' },
};

const isTag = (t: string): t is TagName => Object.prototype.hasOwnProperty.call(TAGS, t);

export type HNode = { t: 'text'; text: string } | { t: 'el'; tag: TagName; attrs: Record<string, string>; kids: HNode[] };
/** A page: what the preview draws. */
export type Page = HNode[];

export interface ReadError {
  message: string;
  /** 1-based */
  line: number;
}

export interface ReadResult {
  page: Page;
  error: ReadError | null;
}

/** The built-in pictures: no picture is ever loaded from the internet. */
export const PICTURES: Record<string, string> = {
  'bee.png': '🐝',
  'cat.png': '🐱',
  'dog.png': '🐶',
  'fish.png': '🐟',
  'frog.png': '🐸',
  'sun.png': '☀️',
  'tree.png': '🌳',
  'cake.png': '🎂',
  'star.png': '⭐',
  'flower.png': '🌼',
};

const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"' };
const decode = (s: string) => s.replace(/&(lt|gt|amp|quot);/g, (_, e: string) => ENTITIES[e]);

class Oops extends Error {
  constructor(
    message: string,
    public line: number,
  ) {
    super(message);
  }
}

const TAG_RE = /^<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[a-zA-Z][a-zA-Z-]*(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>/;
const ATTR_RE = /([a-zA-Z][a-zA-Z-]*)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g;

/** Reads HTML code into a page. On a mistake, the page holds what was read so far. */
export function readHtml(code: string): ReadResult {
  const root: HNode & { t: 'el' } = { t: 'el', tag: 'p', attrs: {}, kids: [] };
  const stack: { node: HNode & { t: 'el' }; line: number; rule: TagRule | null }[] = [{ node: root, line: 1, rule: null }];
  let line = 1;
  try {
    let i = 0;
    while (i < code.length) {
      const top = stack[stack.length - 1];
      if (code[i] === '<') {
        const m = TAG_RE.exec(code.slice(i));
        if (!m) {
          const word = /^<\/?\s*([a-zA-Z0-9]*)/.exec(code.slice(i))?.[1];
          throw new Oops(word ? `The <${word.toLowerCase()} tag is missing its > at the end.` : 'There is a < with no tag name after it.', line);
        }
        const [whole, slash, rawName, rawAttrs] = m;
        const name = rawName.toLowerCase();
        if (!isTag(name)) throw new Oops(`Bumbly does not know the <${name}> tag.`, line);
        const rule = TAGS[name];
        if (slash) {
          if (rule.empty) throw new Oops(`<${name}> has no close tag. Take out the </${name}>.`, line);
          if (top.rule === null) throw new Oops(`</${name}> has no <${name}> to close.`, line);
          const topTag = (top.node as { tag: TagName }).tag;
          if (topTag !== name) {
            if (stack.some((s) => s.rule && (s.node as { tag: TagName }).tag === name)) throw new Oops(`<${topTag}> must be closed before </${name}>.`, line);
            throw new Oops(`The <${topTag}> is closed with </${name}>. They must match.`, line);
          }
          stack.pop();
        } else {
          const attrs = readAttrs(name, rule, rawAttrs, line);
          placeCheck(name, top, line);
          const el: HNode & { t: 'el' } = { t: 'el', tag: name, attrs, kids: [] };
          top.node.kids.push(el);
          if (!rule.empty) stack.push({ node: el, line, rule });
        }
        line += countLines(whole);
        i += whole.length;
      } else {
        const next = code.indexOf('<', i);
        const raw = code.slice(i, next === -1 ? code.length : next);
        if (raw.includes('>')) throw new Oops('There is a > with no < before it.', line + countLines(raw.slice(0, raw.indexOf('>'))));
        if (raw.trim()) {
          if (top.rule && (top.rule.holds === 'li' || top.rule.holds === 'nothing')) {
            const tag = (top.node as { tag: TagName }).tag;
            throw new Oops(`Words cannot go right inside <${tag}>. Put them in an <li>.`, line);
          }
        }
        top.node.kids.push({ t: 'text', text: decode(raw) });
        line += countLines(raw);
        i += raw.length;
      }
    }
    if (stack.length > 1) {
      const open = stack[stack.length - 1];
      throw new Oops(`The <${(open.node as { tag: TagName }).tag}> is never closed.`, open.line);
    }
    return { page: tidy(root.kids, true), error: null };
  } catch (e) {
    if (e instanceof Oops) return { page: tidy(root.kids, true), error: { message: e.message, line: e.line } };
    throw e;
  }
}

const countLines = (s: string) => s.split('\n').length - 1;

function readAttrs(name: TagName, rule: TagRule, raw: string, line: number): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const m of raw.matchAll(ATTR_RE)) {
    const key = m[1].toLowerCase();
    const value = m[2];
    if (!rule.attrs?.includes(key)) throw new Oops(`The <${name}> tag does not use ${key}.`, line);
    if (value === undefined) throw new Oops(`${key} needs = and a value in quotes.`, line);
    if (value[0] !== '"' && value[0] !== "'") throw new Oops(`Put quotes around ${value}.`, line);
    attrs[key] = value.slice(1, -1);
  }
  if (rule.needs && !attrs[rule.needs.attr]) throw new Oops(`The <${name}> needs ${rule.needs.attr}: ${rule.needs.why}.`, line);
  return attrs;
}

/** May this tag go here? */
function placeCheck(name: TagName, top: { node: HNode & { t: 'el' }; rule: TagRule | null }, line: number) {
  const rule = TAGS[name];
  const holds = top.rule?.holds ?? 'any';
  const where = top.rule ? `<${(top.node as { tag: TagName }).tag}>` : '';
  if (name === 'li' && top.rule && (top.node as { tag: TagName }).tag === 'li') throw new Oops('Close the <li> before the next <li>.', line);
  if (name === 'li' && holds !== 'li') throw new Oops('<li> goes inside a <ul> or an <ol>.', line);
  if (holds === 'li' && name !== 'li') throw new Oops(`Only <li> goes right inside ${where}.`, line);
  if (holds === 'inline' && !rule.inline && where === `<${name}>`) throw new Oops(`A <${name}> cannot go inside another <${name}>. Did you mean </${name}>?`, line);
  if (holds === 'inline' && !rule.inline) throw new Oops(`A <${name}> cannot go inside ${where}.`, line);
}

const BLOCK_EDGE = (n: HNode | undefined) => !n || (n.t === 'el' && (!TAGS[n.tag].inline || n.tag === 'br'));

/** Spaces work like on a real page: runs of spaces and new lines become one space, and none at the edge of a block. */
function tidy(kids: HNode[], block: boolean): Page {
  const out: HNode[] = [];
  for (const k of kids) {
    if (k.t === 'text') {
      const text = k.text.replace(/\s+/g, ' ');
      if (text) out.push({ t: 'text', text });
    } else {
      out.push({ ...k, kids: tidy(k.kids, !TAGS[k.tag].inline) });
    }
  }
  // Trim spaces next to blocks and <br>, and at the edges of a block.
  for (let i = 0; i < out.length; i++) {
    const n = out[i];
    if (n.t !== 'text') continue;
    let text = n.text;
    if ((i === 0 && block) || (i > 0 && BLOCK_EDGE(out[i - 1]))) text = text.replace(/^ /, '');
    if ((i === out.length - 1 && block) || (i < out.length - 1 && BLOCK_EDGE(out[i + 1]))) text = text.replace(/ $/, '');
    out[i] = { t: 'text', text };
  }
  return out.filter((n) => n.t !== 'text' || n.text !== '');
}

/** A page as one string: two pages look the same when their looks are equal. */
export function look(page: Page): string {
  return page.map(lookOf).join('');
}

function lookOf(n: HNode): string {
  if (n.t === 'text') return JSON.stringify(n.text);
  const attrs = Object.keys(n.attrs)
    .sort()
    .map((k) => `${k}=${JSON.stringify(n.attrs[k])}`)
    .join(' ');
  return `[${n.tag}${attrs ? ' ' + attrs : ''}${n.kids.length ? ':' + n.kids.map(lookOf).join('') : ''}]`;
}

// ---------- reading a page ----------

/** Every element on the page, in order. */
export function elements(page: Page): (HNode & { t: 'el' })[] {
  return page.flatMap((n) => (n.t === 'el' ? [n, ...elements(n.kids)] : []));
}

/** The words of a node, as the page shows them (a <br> is a space here). */
export function textOf(nodes: HNode[]): string {
  return nodes
    .map((n) => (n.t === 'text' ? n.text : n.tag === 'br' ? ' ' : n.tag === 'img' ? (n.attrs.alt ?? '') : TAGS[n.tag].inline ? textOf(n.kids) : ` ${textOf(n.kids)} `))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/** How many lines of words the page shows: each block is a line, and <br> starts a new one. */
export function lineCount(page: Page): number {
  let n = 0;
  const walk = (nodes: HNode[]) => {
    let open = false;
    for (const k of nodes) {
      if (k.t === 'text' || TAGS[k.tag].inline) {
        if (k.t === 'el' && k.tag === 'br') {
          if (!open) n++;
          open = false;
        } else if (!open) {
          n++;
          open = true;
        }
      } else {
        open = false;
        if (k.tag === 'ul' || k.tag === 'ol') walk(k.kids);
        else walkBlock(k.kids);
      }
    }
  };
  const walkBlock = (nodes: HNode[]) => {
    const before = n;
    walk(nodes);
    if (n === before) n++; // an empty block still takes a line
  };
  walk(page);
  return n;
}

/** The words shown in bold (or slanted), each run of words as one piece. */
export function wordsIn(page: Page, tag: TagName): string[] {
  return elements(page)
    .filter((e) => e.tag === tag)
    .map((e) => textOf(e.kids));
}

/** The picture a src shows, or null when Bumbly has no such picture. */
export const pictureFor = (src: string): string | null => PICTURES[src] ?? null;
