// The Web pages path (PLAN.md section 7c): levels 1 to 6, each 3 short lessons and a trophy review.
// Every lesson starts with a "new idea" card, then about 8 quick exercises made fresh each time.
// Every right answer comes from reading the code with Bumbly's page reader.

import { buildFrom, makePath, pathInfo, type Lesson as PathLesson, type PathNode as CoursePathNode, type Unit as PathUnit } from '../coding/path';
import { randInt, shuffle, type Rng } from '../math/random';
import {
  ask,
  build,
  fill,
  match,
  pageOf,
  pickOne,
  pickSome,
  retry,
  teach,
  teachMistake,
  whatMistake,
  whatShows,
  whichCode,
  whichMistake,
  type Exercise,
  type Maker,
} from './exercises';
import { PICTURES, elements, lineCount, pictureFor, textOf, wordsIn } from './reader';

export type Lesson = PathLesson<Exercise>;
export type Unit = PathUnit<Exercise>;
export type PathNode = CoursePathNode<Exercise>;

// ---------- word lists ----------

const SENTENCES = ['I like cats.', 'Bees make honey.', 'The sun is hot.', 'Frogs can jump.', 'I can read.', 'We love pizza.', 'Fish can swim.', 'My dog is fun.', 'It is snowing!', 'Hello, world!'];
const TITLES = ['My Pets', 'Bee Facts', 'Fun Games', 'My Day', 'Space', 'Our Class', 'Snack Time', 'Frogs'];
/** A sentence with one word to make bold or slanted: before, the word, after. */
const SPLITS: [string, string, string][] = [
  ['I', 'love', 'bees.'],
  ['Cats', 'can', 'jump.'],
  ['The', 'sun', 'is hot.'],
  ['We', 'won', 'the game!'],
  ['Frogs', 'are', 'green.'],
  ['My', 'dog', 'is fun.'],
  ['Pizza', 'is', 'yummy.'],
  ['Fish', 'swim', 'fast.'],
];
const POEMS: string[][] = [
  ['Roses are red,', 'violets are blue.'],
  ['The sun is up,', 'the sky is blue.'],
  ['Bees buzz,', 'frogs hop,', 'fish swim.'],
  ['One, two,', 'buckle my shoe.'],
  ['Snow is cold,', 'cocoa is hot,', 'I like it a lot.'],
  ['Hop, hop,', 'went the frog.'],
];
const GROUPS: string[][] = [
  ['apples', 'pears', 'plums', 'grapes', 'kiwis'],
  ['cats', 'dogs', 'fish', 'frogs', 'bees'],
  ['red', 'blue', 'green', 'yellow', 'pink'],
  ['tag', 'chess', 'soccer', 'hopscotch', 'jump rope'],
  ['milk', 'eggs', 'bread', 'cheese', 'honey'],
];
/** Steps that only make sense in one order. */
const STEPS: string[][] = [
  ['Dig a hole', 'Drop in the seed', 'Cover it with dirt', 'Give it water'],
  ['Get two slices of bread', 'Spread the peanut butter', 'Add the jam', 'Put the slices together'],
  ['Put toothpaste on the brush', 'Brush your teeth', 'Spit', 'Rinse the brush'],
  ['Put on your socks', 'Put on your shoes', 'Tie the laces', 'Go outside'],
];
const PICS = Object.keys(PICTURES).map((src) => ({ src, alt: `A ${src.replace('.png', '')}` }));
/** Pictures Bumbly does not have: the page shows the alt words instead. */
const MISSING = [
  { src: 'unicorn.png', alt: 'A unicorn' },
  { src: 'robot.png', alt: 'A robot' },
  { src: 'dragon.png', alt: 'A dragon' },
  { src: 'rocket.png', alt: 'A rocket' },
  { src: 'castle.png', alt: 'A castle' },
];
const SITES = [
  { href: 'cats.example', words: 'See cats' },
  { href: 'bees.example', words: 'Bee facts' },
  { href: 'games.example', words: 'Play games' },
  { href: 'space.example', words: 'Visit space' },
  { href: 'frogs.example', words: 'Frog fun' },
  { href: 'books.example', words: 'Read books' },
];

const P = (s: string) => `<p>${s}</p>`;
const lines = (...l: string[]) => l.join('\n');
const list = (tag: 'ul' | 'ol', items: string[]) => lines(`<${tag}>`, ...items.map((i) => `  <li>${i}</li>`), `</${tag}>`);
const img = (src: string, alt: string) => `<img src="${src}" alt="${alt}">`;
const link = (href: string, words: string) => `<a href="${href}">${words}</a>`;
const boldIn = ([a, w, c]: [string, string, string], tag = 'b') => `${a} <${tag}>${w}</${tag}> ${c}`;

/** A number question: the right number and near misses. */
const count = (rng: Rng, prompt: string, code: string, n: number, why?: string) =>
  retry(() => ask(rng, prompt, code, String(n), [n - 1, n + 1, n + 2, n - 2].filter((x) => x > 0).map(String), { why }));

const maker = (f: (rng: Rng) => Exercise | null): Maker => (rng) => retry(() => f(rng));

// ---------- Level 1: Tags ----------

const showP = maker((rng) => {
  const s = pickOne(rng, SENTENCES);
  const other = pickOne(rng, SENTENCES.filter((x) => x !== s));
  return whatShows(rng, P(s), [P(`&lt;p&gt;${s}&lt;/p&gt;`), P(`p ${s} p`), P(other), P(`${s} ${s}`)]);
});

const fillClose = maker((rng) => fill(rng, `<p>${pickOne(rng, SENTENCES)}___`, '</p>', ['<p>', '<\\p>', 'p>', '/p'], { say: 'Which tile closes the paragraph?' }));
const fillOpen = maker((rng) => fill(rng, `___${pickOne(rng, SENTENCES)}</p>`, '<p>', ['</p>', 'p>', '<p', '(p)'], { say: 'Which tile opens the paragraph?' }));

const buildP = (rng: Rng) => build(rng, P(pickOne(rng, SENTENCES)), [pickOne(rng, ['<p>', '</p>', '/p'])]);

const matchP = maker((rng) => match(pickSome(rng, SENTENCES, 3).map(P)));

const howManyLines = (rng: Rng) => {
  const n = randInt(rng, 2, 4);
  const code = lines(...pickSome(rng, SENTENCES, n).map(P));
  return count(rng, 'How many lines of words will the page show?', code, lineCount(pageOf(code)), 'Each <p> is its own line on the page.');
};

const orderLines = (rng: Rng) => build(rng, lines(...pickSome(rng, SENTENCES, 3).map(P)), [], { lines: true, prompt: 'Put the lines in order to make this page', say: 'Put the lines of code in order to make this page.' });

const showTwo = maker((rng) => {
  const [a, b] = pickSome(rng, SENTENCES, 2);
  return whatShows(rng, lines(P(a), P(b)), [lines(P(b), P(a)), P(`${a} ${b}`), P(a), P(b)]);
});

const codeTwo = maker((rng) => {
  const [a, b] = pickSome(rng, SENTENCES, 2);
  return whichCode(rng, lines(P(a), P(b)), [P(`${a} ${b}`), lines(P(b), P(a)), lines(`<p>${a}<p>`, P(b)), lines(P(a), `<p>${b}`)]);
});

/** Small codes with one mistake each, for "which one?" and "what is wrong?". */
const tagMistakes = (s: string) => [`<p>${s}`, `${s}</p>`, `<p>${s}<p>`, `<p ${s}</p>`, `<p>${s}</b>`, `<q>${s}</q>`];

const spotP = maker((rng) => {
  const [s, ...rest] = pickSome(rng, SENTENCES, 4);
  return whichMistake(rng, pickOne(rng, tagMistakes(s)), rest.map(P));
});

const whatWrongP = maker((rng) => {
  const s = pickOne(rng, SENTENCES);
  const [bad, ...others] = shuffle(rng, tagMistakes(s));
  return whatMistake(rng, bad, others);
});

const tags: Unit = {
  id: 'tags',
  emoji: '🏷️',
  title: 'Tags',
  about: 'Tags tell the page what each part is.',
  color: '#C2410C',
  lessons: [
    {
      id: 'tags-1',
      title: 'Open and close',
      teach: [
        (rng) =>
          teach(
            'Tags',
            'Web pages are made with HTML. A tag is a word in pointy brackets. The p tag opens a paragraph, and the p tag with a slash closes it. The words go in between. Tap Run to see the page.',
            P(pickOne(rng, SENTENCES)),
          ),
      ],
      makers: [showP, fillClose, buildP, matchP, fillOpen],
    },
    {
      id: 'tags-2',
      title: 'One line each',
      teach: [() => teach('A line for each', 'Each p tag makes its own line on the page. Two p tags make two lines.', lines(P('I like cats.'), P('I like dogs.')))],
      makers: [howManyLines, showTwo, orderLines, codeTwo, buildP],
    },
    {
      id: 'tags-3',
      title: 'Fix the mistake',
      teach: [
        () =>
          teachMistake(
            'Oops!',
            'Every tag that opens must close. Here the p tag never closes. Tap Run: Bumbly’s page reader tells you what is wrong, so you can fix it.',
            '<p>I like frogs.',
          ),
      ],
      makers: [spotP, whatWrongP, fillClose, spotP, fillOpen, whatWrongP],
    },
  ],
};

// ---------- Level 2: Big titles ----------

const H = (n: 1 | 2 | 3, s: string) => `<h${n}>${s}</h${n}>`;

const showTitle = maker((rng) => {
  const t = pickOne(rng, TITLES);
  const s = pickOne(rng, SENTENCES);
  return whatShows(rng, lines(H(1, t), P(s)), [lines(P(t), P(s)), lines(H(1, s), P(t)), lines(H(1, t), H(1, s)), lines(P(s), H(1, t))]);
});

const fillH1 = maker((rng) => fill(rng, `<___>${pickOne(rng, TITLES)}</h1>`, 'h1', ['h2', 'p', 'h3', '/h1'], { say: 'Which tile makes this title?' }));

const codeTitle = maker((rng) => {
  const t = pickOne(rng, TITLES);
  return whichCode(rng, H(1, t), [P(t), `<h1>${t}</p>`, `<h1>${t}<h1>`, H(2, t)]);
});

const buildTitle = (rng: Rng) => build(rng, H(1, pickOne(rng, TITLES)) + P(pickOne(rng, SENTENCES)), ['</p>']);

const biggest = maker((rng) => ask(rng, 'Which tag makes the biggest title?', H(1, pickOne(rng, TITLES)), '<h1>', ['<h2>', '<h3>', '<p>'], { why: 'The number says how big: 1 is the biggest, then 2, then 3.' }));

const whichBigger = maker((rng) => {
  const [a, b] = pickSome(rng, TITLES, 2);
  const [na, nb] = shuffle(rng, [1, 2, 3] as (1 | 2 | 3)[]).slice(0, 2);
  const code = lines(H(na, a), H(nb, b));
  const heads = elements(pageOf(code)).map((e) => ({ n: Number(e.tag.slice(1)), text: textOf(e.kids) }));
  const big = heads.reduce((x, y) => (y.n < x.n ? y : x));
  return ask(rng, 'Which words will be bigger on the page?', code, big.text, [...heads.filter((h) => h !== big).map((h) => h.text), 'Both the same size', pickOne(rng, SENTENCES)], {
    why: 'The smaller the number, the bigger the title.',
  });
});

const matchHeads = maker((rng) => {
  const t = pickOne(rng, TITLES);
  return match([H(1, t), H(2, t), H(3, t)], 'Tap the code, then the page it makes. Look at how big the words are.');
});

const fillClose2 = maker((rng) => fill(rng, `<h2>${pickOne(rng, TITLES)}</___>`, 'h2', ['h1', 'h3', 'p', 'h'], { say: 'Which tile closes this title?' }));

const pageLines = (rng: Rng) => {
  const [t, sub] = pickSome(rng, TITLES, 2);
  const [a, b] = pickSome(rng, SENTENCES, 2);
  return shuffle(rng, [lines(H(1, t), P(a), H(2, sub), P(b)), lines(H(1, t), H(2, sub), P(a)), lines(H(1, t), P(a), H(3, sub))])[0];
};

const buildPage = (rng: Rng) => build(rng, pageLines(rng), [P(pickOne(rng, SENTENCES))].slice(0, randInt(rng, 0, 1)), { lines: true, prompt: 'Put the lines in order to make this page', say: 'Put the lines of code in order to make this page.' });

const titleMistakes = (t: string) => [`<h1>${t}</h2>`, `<h1>${t}`, `<h4>${t}</h4>`, `<h2>${t}<h2>`, `<h1>${t}</p>`];

const spotTitle = maker((rng) => {
  const [t, ...rest] = pickSome(rng, TITLES, 4);
  return whichMistake(rng, pickOne(rng, titleMistakes(t)), rest.map((r, i) => H(([1, 2, 3] as const)[i], r)));
});

const whatWrongTitle = maker((rng) => {
  const [bad, ...others] = shuffle(rng, titleMistakes(pickOne(rng, TITLES)));
  return whatMistake(rng, bad, others);
});

const howManyTitles = (rng: Rng) => {
  const code = pageLines(rng);
  const n = elements(pageOf(code)).filter((e) => e.tag[0] === 'h').length;
  return count(rng, 'How many titles are on this page?', code, n, 'A title is an h1, h2 or h3 tag.');
};

const titles: Unit = {
  id: 'titles',
  emoji: '🔠',
  title: 'Big titles',
  about: 'Make titles with h1, h2 and h3.',
  color: '#B45309',
  lessons: [
    {
      id: 'titles-1',
      title: 'The biggest title',
      teach: [() => teach('A big title', 'The h1 tag makes the biggest title on the page. Most pages have one h1, at the top. Its close tag is h1 with a slash.', lines(H(1, 'My Pets'), P('I have a cat.')))],
      makers: [showTitle, fillH1, codeTitle, buildTitle, showTitle],
    },
    {
      id: 'titles-2',
      title: 'Smaller titles',
      teach: [() => teach('Smaller titles', 'h2 makes a smaller title, and h3 is smaller still. The number says how big: 1 is the biggest.', lines(H(1, 'Bee Facts'), H(2, 'Where bees live'), H(3, 'In a hive')))],
      makers: [biggest, whichBigger, matchHeads, fillClose2, whichBigger],
    },
    {
      id: 'titles-3',
      title: 'A page with titles',
      teach: [() => teach('A whole page', 'A page has a big title at the top, smaller titles for each part, and paragraphs under them. Like a book with chapters.', lines(H(1, 'Frogs'), P('Frogs can jump.'), H(2, 'What they eat'), P('Frogs eat bugs.')))],
      makers: [buildPage, spotTitle, howManyTitles, whatWrongTitle, buildPage],
    },
  ],
};

// ---------- Level 3: Bold and slanted ----------

const whichBold = maker((rng) => {
  const sp = pickOne(rng, SPLITS);
  const code = P(boldIn(sp));
  const right = wordsIn(pageOf(code), 'b')[0];
  const words = `${sp[0]} ${sp[2]}`.replace(/[.!]/g, '').split(' ');
  return ask(rng, 'Which word will be bold?', code, right, [...words, 'All of them', 'None of them']);
});

const fillBold = maker((rng) => {
  const [a, w, c] = pickOne(rng, SPLITS);
  return fill(rng, `<p>${a} ___${w}</b> ${c}</p>`, '<b>', ['</b>', '<p>', 'b', '<i>'], { say: 'Which tile makes the word bold?' });
});

const buildBold = (rng: Rng) => build(rng, P(boldIn(pickOne(rng, SPLITS))), ['</p>']);

const showBold = maker((rng) => {
  const sp = pickOne(rng, SPLITS);
  const [a, w, c] = sp;
  return whatShows(rng, P(boldIn(sp)), [P(`<b>${a}</b> ${w} ${c}`), P(`${a} ${w} <b>${c}</b>`), P(`<b>${a} ${w} ${c}</b>`), P(`${a} ${w} ${c}`)]);
});

const whichSlanted = maker((rng) => {
  const sp = pickOne(rng, SPLITS);
  const code = P(boldIn(sp, 'i'));
  const right = wordsIn(pageOf(code), 'i')[0];
  const words = `${sp[0]} ${sp[2]}`.replace(/[.!]/g, '').split(' ');
  return ask(rng, 'Which word will be slanted?', code, right, [...words, 'All of them', 'None of them']);
});

const showBoth = maker((rng) => {
  const [a, w, c] = pickOne(rng, SPLITS);
  return whatShows(rng, P(`${a} <b><i>${w}</i></b> ${c}`), [P(`${a} <b>${w}</b> ${c}`), P(`${a} <i>${w}</i> ${c}`), P(`${a} ${w} ${c}`), P(`<b><i>${a}</i></b> ${w} ${c}`)], {
    say: 'What will the page show? Look for bold and slanted.',
  });
});

const crossed = maker((rng) => {
  const ws = pickSome(rng, ['wow', 'yay', 'hooray', 'yes', 'super'], 4);
  const bad = pickOne(rng, [`<p><b><i>${ws[0]}</b></i></p>`, `<p><i><b>${ws[0]}</i></b></p>`]);
  return whichMistake(rng, bad, [`<p><b><i>${ws[1]}</i></b></p>`, `<p><i><b>${ws[2]}</b></i></p>`, `<p><b>${ws[3]}</b> <i>${ws[1]}</i></p>`], 'The last tag opened must close first, like nesting cups.');
});

const matchBI = maker((rng) => {
  const sp = pickOne(rng, SPLITS);
  return match([P(boldIn(sp)), P(boldIn(sp, 'i')), P(sp.join(' '))], 'Tap the code, then its page. Look for bold and slanted words.');
});

const poemCode = (poem: string[]) => P(poem.join('<br>'));

const howManyBr = (rng: Rng) => {
  const code = poemCode(pickOne(rng, POEMS));
  return count(rng, 'How many lines will this poem show?', code, lineCount(pageOf(code)), 'Each <br> starts a new line.');
};

const fillBr = maker((rng) => {
  const [a, b] = pickOne(rng, POEMS);
  return fill(rng, `<p>${a}___${b}</p>`, '<br>', ['</br>', '<b>', '<p>', 'br'], { say: 'Which tile starts a new line?' });
});

const codeBr = maker((rng) => {
  const [a, b] = pickOne(rng, POEMS);
  return whichCode(rng, P(`${a}<br>${b}`), [P(`${a} ${b}`), P(`${a}</br>${b}`), P(`${a}<b>${b}</b>`), `<p>${a}<br>${b}</br></p>`]);
});

const buildPoem = (rng: Rng) => {
  const poem = pickOne(rng, POEMS);
  return build(rng, poemCode(poem), ['</br>'], { say: 'Put the tiles in order to make this poem.' });
};

const bold: Unit = {
  id: 'bold',
  emoji: '✨',
  title: 'Bold and slanted',
  about: 'Make words bold, slanted, or start a new line.',
  color: '#A21CAF',
  lessons: [
    {
      id: 'bold-1',
      title: 'Bold',
      teach: [() => teach('Bold words', 'The b tag makes words bold: thick and dark. It goes inside a line of words. Close it with b and a slash, like every tag.', P('I <b>love</b> bees.'))],
      makers: [whichBold, fillBold, showBold, buildBold, whichBold],
    },
    {
      id: 'bold-2',
      title: 'Slanted',
      teach: [() => teach('Slanted words', 'The i tag makes words slanted. You can put one tag inside another: close the inside one first.', P('Frogs are <i>green</i> and <b><i>fast</i></b>.'))],
      makers: [whichSlanted, showBoth, crossed, matchBI, whichSlanted],
    },
    {
      id: 'bold-3',
      title: 'A new line',
      teach: [() => teach('A new line', 'The br tag starts a new line inside a paragraph. It has no close tag, because nothing goes inside it.', poemCode(POEMS[0]))],
      makers: [howManyBr, fillBr, codeBr, buildPoem, howManyBr],
    },
  ],
};

// ---------- Level 4: Lists ----------

const howManyDots = (rng: Rng) => {
  const code = list('ul', pickSome(rng, pickOne(rng, GROUPS), randInt(rng, 2, 5)));
  return count(rng, 'How many dots will this list have?', code, elements(pageOf(code)).filter((e) => e.tag === 'li').length, 'Each <li> is one thing in the list, with its own dot.');
};

const buildList = (rng: Rng) => {
  const items = pickSome(rng, pickOne(rng, GROUPS), 3);
  return build(rng, list('ul', items), [`  <p>${items[0]}</p>`], { lines: true, prompt: 'Put the lines in order to make this list', say: 'Put the lines of code in order to make this list.' });
};

const showList = maker((rng) => {
  const items = pickSome(rng, pickOne(rng, GROUPS), 3);
  return whatShows(rng, list('ul', items), [list('ol', items), list('ul', items.slice(0, 2)), lines(...items.map(P)), list('ul', [...items].reverse())]);
});

const fillLi = maker((rng) => {
  const [a, b] = pickSome(rng, pickOne(rng, GROUPS), 2);
  return fill(rng, lines('<ul>', `  <li>${a}</li>`, `  ___${b}</li>`, '</ul>'), '<li>', ['<ul>', '</li>', '<p>', 'li'], { say: 'Which tile starts the next thing in the list?' });
});

const whatNumber = maker((rng) => {
  const items = pickSome(rng, pickOne(rng, GROUPS), randInt(rng, 3, 5));
  const code = list('ol', items);
  const lis = elements(pageOf(code)).filter((e) => e.tag === 'li');
  const k = randInt(rng, 0, lis.length - 1);
  const word = textOf(lis[k].kids);
  return ask(rng, `What number will be next to ${word}?`, code, String(k + 1), ['1', '2', '3', '4', '5', 'A dot'], { why: 'An ol counts its things: 1, 2, 3, in order.' });
});

const fillOl = maker((rng) => fill(rng, list('ol', pickSome(rng, pickOne(rng, GROUPS), 3)).replace('<ol>', '<___>'), 'ol', ['ul', 'li', 'p', 'h1'], { say: 'Which tile makes this list?' }));

const orderSteps = (rng: Rng) =>
  build(rng, list('ol', pickOne(rng, STEPS)), [], { lines: true, prompt: 'Put the steps in order', say: 'Put the lines in order to make these steps. The first step goes first.' });

const matchLists = maker((rng) => {
  const items = pickSome(rng, pickOne(rng, GROUPS), 2);
  return match([list('ul', items), list('ol', items), lines(...items.map(P))], 'Tap the code, then its page. Look for dots and numbers.');
});

const listMistakes = (items: string[]) => [
  `<li>${items[0]}</li>`,
  lines('<ul>', `  ${items[0]}`, '</ul>'),
  lines('<ul>', `  <li>${items[0]}`, `  <li>${items[1]}</li>`, '</ul>'),
  lines('<ul>', `  <li>${items[0]}</li>`, '</ol>'),
  lines('<ol>', `  <li>${items[0]}</li>`),
  lines('<ul>', `  <p>${items[0]}</p>`, '</ul>'),
];

const spotList = maker((rng) => {
  const items = pickSome(rng, pickOne(rng, GROUPS), 4);
  return whichMistake(rng, pickOne(rng, listMistakes(items)), [list('ul', items.slice(0, 2)), list('ol', items.slice(1, 3)), list('ul', items.slice(2, 4)), list('ol', [items[3]])]);
});

const whatWrongList = maker((rng) => {
  const [bad, ...others] = shuffle(rng, listMistakes(pickSome(rng, pickOne(rng, GROUPS), 2)));
  return whatMistake(rng, bad, others);
});

const codeList = maker((rng) => {
  const items = pickSome(rng, pickOne(rng, GROUPS), 2);
  const tag = pickOne(rng, ['ul', 'ol'] as const);
  const other = tag === 'ul' ? 'ol' : 'ul';
  return whichCode(rng, list(tag, items), [list(other, items), ...listMistakes(items).slice(0, 3), lines(...items.map(P))]);
});

const lists: Unit = {
  id: 'lists',
  emoji: '📋',
  title: 'Lists',
  about: 'Lists with dots and lists with numbers.',
  color: '#0F766E',
  lessons: [
    {
      id: 'lists-1',
      title: 'Dots',
      teach: [() => teach('A list with dots', 'The ul tag makes a list with dots. Each thing in the list goes in its own li tag. li means list item.', list('ul', ['apples', 'pears', 'plums']))],
      makers: [howManyDots, showList, buildList, fillLi, howManyDots],
    },
    {
      id: 'lists-2',
      title: 'Numbers',
      teach: [() => teach('A list with numbers', 'The ol tag makes a list with numbers. The page counts for you: 1, 2, 3. Good for steps that go in order.', list('ol', STEPS[0]))],
      makers: [whatNumber, fillOl, orderSteps, matchLists, whatNumber],
    },
    {
      id: 'lists-3',
      title: 'List mistakes',
      teach: [() => teachMistake('Where does li go?', 'An li tag must go inside a ul or an ol, never on its own. Tap Run to see what the page reader says.', lines('<li>milk</li>', '<li>eggs</li>'))],
      makers: [spotList, whatWrongList, codeList, spotList, whatWrongList],
    },
  ],
};

// ---------- Level 5: Pictures ----------

const whichPicture = maker((rng) => {
  const [a, ...rest] = pickSome(rng, PICS, 4);
  return whatShows(rng, img(a.src, a.alt), rest.map((r) => img(r.src, r.alt)));
});

const fillSrc = maker((rng) => {
  const [a, ...rest] = pickSome(rng, PICS, 4);
  return fill(rng, `<img src="___" alt="${a.alt}">`, a.src, rest.map((r) => r.src), { say: 'Which picture name makes this page?' });
});

const buildImg = (rng: Rng) => {
  const a = pickOne(rng, PICS);
  return build(rng, img(a.src, a.alt), ['</img>'], { join: ' ', tiles: ['<img', `src="${a.src}"`, `alt="${a.alt}"`, '>'], say: 'Put the tiles in order to show this picture.' });
};

const picInText = maker((rng) => {
  const [a, b] = pickSome(rng, PICS, 2);
  const code = P(`I see ${img(a.src, a.alt)} and ${img(b.src, b.alt)}`);
  return whatShows(rng, code, [P(`I see ${img(b.src, b.alt)} and ${img(a.src, a.alt)}`), P(`I see ${img(a.src, a.alt)}`), P('I see and'), P(`I see ${img(a.src, a.alt)} and ${img(a.src, a.alt)}`)]);
});

const brokenShows = maker((rng) => {
  const m = pickOne(rng, MISSING);
  const code = img(m.src, m.alt);
  const shown = pictureFor(m.src) === null ? m.alt : m.src;
  return ask(rng, `Bumbly has no picture called ${m.src}. What will the page show?`, code, shown, [m.src, 'Nothing at all', 'A cat', 'img'], {
    why: 'When a picture cannot load, the page shows the alt words instead.',
  });
});

const bestAlt = maker((rng) => {
  const [a, b] = pickSome(rng, PICS, 2);
  return ask(rng, 'Which alt words are best for this picture?', img(a.src, 'picture'), `alt="${a.alt}"`, ['alt="picture"', 'alt="img"', `alt="${b.alt}"`, 'alt=""'], {
    showPage: true,
    why: 'Good alt words say what is in the picture. They are read out loud to people who cannot see it.',
  });
});

const matchPics = maker((rng) => match(pickSome(rng, PICS, 3).map((p) => img(p.src, p.alt))));

const noClose = maker((rng) => {
  const right = pickOne(rng, ['<img>', '<br>']);
  return ask(rng, 'Which tag has no close tag?', img('cat.png', 'A cat'), right, ['<p>', '<b>', '<h1>', '<li>', '<i>'], { why: 'img and br have nothing inside them, so they never close.' });
});

const imgMistakes = (a: { src: string; alt: string }) => [`${img(a.src, a.alt)}</img>`, `<img src=${a.src} alt="${a.alt}">`, `<img alt="${a.alt}">`, `<img src="${a.src}" alt="${a.alt}"`, `<img href="${a.src}" alt="${a.alt}">`];

const spotImg = maker((rng) => {
  const [a, ...rest] = pickSome(rng, PICS, 4);
  return whichMistake(rng, pickOne(rng, imgMistakes(a)), rest.map((r) => img(r.src, r.alt)));
});

const whatWrongImg = maker((rng) => {
  const [bad, ...others] = shuffle(rng, imgMistakes(pickOne(rng, PICS)));
  return whatMistake(rng, bad, others);
});

const pics: Unit = {
  id: 'pics',
  emoji: '🖼️',
  title: 'Pictures',
  about: 'Show pictures with the img tag.',
  color: '#1D4ED8',
  lessons: [
    {
      id: 'pics-1',
      title: 'A picture',
      teach: [
        () =>
          teach(
            'Pictures',
            'The img tag shows a picture. src says which picture to show. Bumbly has its own pictures: bee, cat, dog, fish, frog, sun, tree, cake, star and flower, each with .png at the end.',
            img('cat.png', 'A cat'),
          ),
      ],
      makers: [whichPicture, fillSrc, buildImg, picInText, whichPicture],
    },
    {
      id: 'pics-2',
      title: 'Words for a picture',
      teach: [
        () =>
          teach(
            'alt words',
            'alt says in words what the picture shows. If the picture cannot load, the page shows the alt words instead. They are also read out loud to people who cannot see.',
            img('unicorn.png', 'A unicorn'),
          ),
      ],
      makers: [brokenShows, bestAlt, matchPics, brokenShows, fillSrc],
    },
    {
      id: 'pics-3',
      title: 'No close tag',
      teach: [() => teachMistake('img never closes', 'img has nothing inside it, so it has no close tag. Same for br. Tap Run to see what happens with one.', `${img('dog.png', 'A dog')}</img>`)],
      makers: [noClose, spotImg, whatWrongImg, buildImg, spotImg],
    },
  ],
};

// ---------- Level 6: Links ----------

const whereGo = maker((rng) => {
  const [s, ...rest] = pickSome(rng, SITES, 3);
  return ask(rng, 'Where does this link go?', link(s.href, s.words), s.href, [s.words, ...rest.map((r) => r.href), 'a']);
});

const whatTap = maker((rng) => {
  const [s, o] = pickSome(rng, SITES, 2);
  return ask(rng, 'Which words do you tap on the page?', link(s.href, s.words), s.words, [s.href, 'href', o.words, 'a']);
});

const fillHref = maker((rng) => {
  const s = pickOne(rng, SITES);
  return fill(rng, `<a ___="${s.href}">${s.words}</a>`, 'href', ['src', 'alt', 'link', 'go'], { say: 'Which word says where the link goes?' });
});

const buildLink = (rng: Rng) => {
  const s = pickOne(rng, SITES);
  return build(rng, P(link(s.href, s.words)), ['</p>'], { say: 'Put the tiles in order to make this link.' });
};

const menu = (sites: typeof SITES) => list('ul', sites.map((s) => link(s.href, s.words)));

const howManyLinks = (rng: Rng) => {
  const code = menu(pickSome(rng, SITES, randInt(rng, 2, 4)));
  return count(rng, 'How many links are on this page?', code, elements(pageOf(code)).filter((e) => e.tag === 'a').length);
};

const whichGoes = maker((rng) => {
  const sites = pickSome(rng, SITES, 3);
  const code = menu(sites);
  const target = pickOne(rng, sites);
  const a = elements(pageOf(code)).find((e) => e.tag === 'a' && e.attrs.href === target.href)!;
  return ask(rng, `Which link goes to ${target.href}?`, code, textOf(a.kids), [...sites.map((s) => s.words), 'None of them'], { showPage: true });
});

const codeLink = maker((rng) => {
  const [s, o] = pickSome(rng, SITES, 2);
  return whichCode(rng, P(link(s.href, s.words)), [P(link(o.href, s.words)), P(`<a href="${s.href}">${s.words}`), P(link(s.href, o.words)), P(s.words)]);
});

const matchLinks = maker((rng) => match(pickSome(rng, SITES, 3).map((s) => P(link(s.href, s.words)))));

/** Each is inside a <p>, like the codes with no mistake, so the shape gives nothing away. */
const linkMistakes = (s: (typeof SITES)[number]) => [
  P(`<a>${s.words}</a>`),
  P(`<a href=${s.href}>${s.words}</a>`),
  `<p><a href="${s.href}">${s.words}</p>`,
  P(`<a src="${s.href}">${s.words}</a>`),
  P(`<a href="${s.href}">${s.words}</b>`),
];

const spotLink = maker((rng) => {
  const [s, ...rest] = pickSome(rng, SITES, 4);
  return whichMistake(rng, pickOne(rng, linkMistakes(s)), rest.map((r) => P(link(r.href, r.words))));
});

const whatWrongLink = maker((rng) => {
  const [bad, ...others] = shuffle(rng, linkMistakes(pickOne(rng, SITES)));
  return whatMistake(rng, bad, others);
});

const picLink = maker((rng) => {
  const s = pickOne(rng, SITES);
  const pic = pickOne(rng, PICS);
  const code = P(link(s.href, img(pic.src, pic.alt)));
  return ask(rng, `What do you tap to go to ${s.href}?`, code, `The ${pic.src.replace('.png', '')} picture`, [s.href, 'The words href', 'Nothing: it is not a link', `The words ${s.words}`], {
    showPage: true,
    why: 'Anything inside the a tag is the link, even a picture.',
  });
});

const buildMenu = (rng: Rng) =>
  build(rng, menu(pickSome(rng, SITES, 2)), ['</a>'], { lines: true, prompt: 'Put the lines in order to make this menu', say: 'Put the lines of code in order to make this menu of links.' });

const links: Unit = {
  id: 'links',
  emoji: '🔗',
  title: 'Links',
  about: 'Links take you to another page.',
  color: '#4338CA',
  lessons: [
    {
      id: 'links-1',
      title: 'A link',
      teach: [
        () =>
          teach(
            'Links',
            'The a tag makes a link. href says where it goes, and the words inside are what you tap. In Bumbly, links do not leave: tap one and the page tells you where it would go.',
            P(link('cats.example', 'See cats')),
          ),
      ],
      makers: [whereGo, whatTap, fillHref, buildLink, whereGo],
    },
    {
      id: 'links-2',
      title: 'A menu',
      teach: [() => teach('A menu of links', 'Put links in a list and you have a menu, like the one at the top of most web sites.', menu(SITES.slice(0, 3)))],
      makers: [howManyLinks, whichGoes, codeLink, matchLinks, buildMenu],
    },
    {
      id: 'links-3',
      title: 'Picture links',
      teach: [() => teach('A picture link', 'Anything inside the a tag is the link, even a picture. Tap the frog to see where it goes.', P(link('frogs.example', img('frog.png', 'Frog fun'))))],
      makers: [picLink, spotLink, whatWrongLink, picLink, buildMenu],
    },
  ],
};

export const COURSE: Unit[] = [tags, titles, bold, lists, pics, links];

// ---------- the path ----------

export const PATH: PathNode[] = makePath(COURSE);
export const nodeById = (id: string) => PATH.find((n) => n.id === id);
export const buildLesson = (nodeId: string, rng: Rng, opts: { withTeach?: boolean } = {}): Exercise[] => buildFrom(PATH, nodeId, rng, opts);

export const HTML_KEY = 'bumbly:html:v1';
export const HTML_PATH = pathInfo(HTML_KEY, PATH);
