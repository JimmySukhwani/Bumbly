// The Python path: 9 levels, each a few short lessons and a trophy review.
// Every lesson starts with a "new idea" card or two, then about 8 quick exercises
// made fresh each time (so "Practice again" is never the same).

import { randInt, shuffle, type Rng } from '../math/random';
import {
  BEE_STEP,
  beePuzzle,
  build,
  fill,
  loopSteps,
  match,
  pickOne,
  pickSome,
  retry,
  teach,
  whatPrints,
  whichCode,
  type Exercise,
  type Maker,
} from './exercises';

export interface Lesson {
  id: string;
  title: string;
  /** New idea cards, shown first */
  teach: Maker[];
  /** Practice exercises, mixed */
  makers: Maker[];
}

export interface Unit {
  id: string;
  emoji: string;
  title: string;
  /** One line about the level, read aloud on the map */
  about: string;
  color: string;
  lessons: Lesson[];
}

/** How many practice exercises a lesson (or a review) has. */
export const LESSON_LENGTH = 8;
export const REVIEW_LENGTH = 10;
export const LESSON_XP = 10;
export const REVIEW_XP = 20;

// ---------- word lists ----------

const NAMES = ['Ava', 'Leo', 'Mia', 'Sam', 'Zoe', 'Max', 'Ivy', 'Ben'];
const WORDS = ['bee', 'sun', 'cat', 'dog', 'frog', 'cake', 'hat', 'fish', 'moon', 'star', 'honey', 'tree'];
const FRUITS = ['apple', 'pear', 'plum', 'kiwi', 'lime', 'fig', 'grape', 'peach'];
const SOUNDS = ['ha', 'ho', 'buzz', 'la', 'yay', 'moo', 'beep', 'zip'];
const q = (s: string) => `"${s}"`;

// ---------- Level 1: Bee Moves ----------

const { forward: F, left: L, right: R } = BEE_STEP;

/** Wrong ways to the flower: one step too few or too many, or the other turn. */
function beeWrong(steps: string[]): string[] {
  const out: string[][] = [];
  const fIdx = steps.map((s, i) => (s === F ? i : -1)).filter((i) => i >= 0);
  out.push(steps.filter((_, i) => i !== fIdx[fIdx.length - 1]));
  out.push([...steps, F]);
  out.push(steps.map((s) => (s === L ? R : s === R ? L : s)));
  out.push(steps.filter((_, i) => i !== fIdx[0]));
  out.push([F, ...steps]);
  return out.filter((s) => s.length > 0).map((s) => s.join('\n'));
}

const beeBuild = (legs: number, maxLeg: number, rocks = 0, extra = 1): Maker => (rng) => {
  const { world, steps } = beePuzzle(rng, legs, maxLeg, rocks);
  const spare = legs === 1 ? [pickOne(rng, [L, R])] : [F];
  return build(rng, steps.join('\n'), spare.slice(0, extra), { lines: true, world });
};

const beePick = (legs: number, maxLeg: number, rocks = 0): Maker => (rng) =>
  retry(rng, () => {
    const { world, steps } = beePuzzle(rng, legs, maxLeg, rocks);
    return whichCode(rng, '', steps.join('\n'), beeWrong(steps), undefined, world);
  });

const beeFill = (legs: number, maxLeg: number, rocks = 0): Maker => (rng) =>
  retry(rng, () => {
    const { world, steps } = beePuzzle(rng, legs, maxLeg, rocks);
    const at = randInt(rng, 0, steps.length - 1);
    const code = steps.map((s, i) => (i === at ? '___' : s)).join('\n');
    return fill(rng, code, steps[at], [F, L, R], { world });
  });

const beeMoves: Unit = {
  id: 'bee',
  emoji: '🐝',
  title: 'Bee Moves',
  about: 'Tell the bee how to fly to the flower.',
  color: '#F2A516',
  lessons: [
    {
      id: 'bee-1',
      title: 'Forward!',
      teach: [
        (rng) => {
          const { world, steps } = beePuzzle(rng, 1, 3);
          return teach('bee.forward()', 'bee dot forward makes the bee fly one square the way it is looking. Tap Run!', steps.join('\n'), world);
        },
      ],
      makers: [beeBuild(1, 3), beePick(1, 3), beeFill(1, 3), beeBuild(1, 4)],
    },
    {
      id: 'bee-2',
      title: 'Turn',
      teach: [
        (rng) => {
          const { world, steps } = retry(rng, () => {
            const p = beePuzzle(rng, 2, 2);
            return p.steps.includes(R) ? p : null;
          });
          return teach('bee.right()', 'bee dot right turns the bee to its right. It does not move. Then forward flies the new way.', steps.join('\n'), world);
        },
        (rng) => {
          const { world, steps } = retry(rng, () => {
            const p = beePuzzle(rng, 2, 2);
            return p.steps.includes(L) ? p : null;
          });
          return teach('bee.left()', 'bee dot left turns the bee to its left.', steps.join('\n'), world);
        },
      ],
      makers: [beeBuild(2, 2), beePick(2, 2), beeFill(2, 2), beeBuild(2, 3)],
    },
    {
      id: 'bee-3',
      title: 'Around the rocks',
      teach: [
        (rng) => {
          const { world, steps } = beePuzzle(rng, 2, 3, 3);
          return teach('Rocks!', 'The bee cannot fly into a rock. Find a way around.', steps.join('\n'), world);
        },
      ],
      makers: [beeBuild(2, 3, 3), beePick(3, 2, 2), beeFill(3, 2, 3), beeBuild(3, 2, 2)],
    },
  ],
};

// ---------- Level 2: Say hello ----------

const printWord: Maker = (rng) => {
  const w = pickOne(rng, WORDS);
  return whatPrints(rng, `print(${q(w)})`, [q(w), `print(${w})`, pickOne(rng, WORDS.filter((x) => x !== w)), `(${w})`]);
};

const sayHello: Unit = {
  id: 'print',
  emoji: '👋',
  title: 'Say hello',
  about: 'Make Python talk with print.',
  color: '#2B9BD6',
  lessons: [
    {
      id: 'print-1',
      title: 'print',
      teach: [(rng) => teach('print', 'print shows words on the screen. The words go inside quotes.', `print(${q(pickOne(rng, ['hi', 'hello']))})`)],
      makers: [
        printWord,
        (rng) => build(rng, `print(${q(pickOne(rng, WORDS))})`, [pickOne(rng, ['Print', '[', ']'])]),
        (rng) => {
          const w = pickOne(rng, WORDS);
          return retry(rng, () => whichCode(rng, w, `print(${q(w)})`, [`print(${w})`, `Print(${q(w)})`, `print ${q(w)}`, `print(${q(w)}`]));
        },
        printWord,
      ],
    },
    {
      id: 'print-2',
      title: 'Quotes',
      teach: [(rng) => teach('Quotes "like this"', 'Words need a quote at the start and the end. Python does not show the quotes.', `print(${q(pickOne(rng, NAMES))})`)],
      makers: [
        (rng) => retry(rng, () => {
          const w = pickOne(rng, WORDS);
          return fill(rng, 'print(___)', q(w), [w, `"${w}`, `${w}"`]);
        }),
        (rng) => retry(rng, () => {
          const w = pickOne(rng, NAMES);
          return fill(rng, `print(___${w}")`, '"', ["'", '(', ' ']);
        }),
        printWord,
        (rng) => build(rng, `print(${q(`hi ${pickOne(rng, NAMES)}`)})`, ['print']),
      ],
    },
    {
      id: 'print-3',
      title: 'Lines and numbers',
      teach: [
        () => teach('Numbers', 'Numbers do not need quotes.', 'print(7)'),
        (rng) => teach('Two lines', 'Each print shows a new line.', `print(${q(pickOne(rng, ['hi', 'hello']))})\nprint(${q(pickOne(rng, NAMES))})`),
      ],
      makers: [
        (rng) => {
          const [a, b] = pickSome(rng, WORDS, 2);
          return whatPrints(rng, `print(${q(a)})\nprint(${q(b)})`, [`${b}\n${a}`, `${a} ${b}`, `${a}`]);
        },
        (rng) => {
          const n = randInt(rng, 2, 99);
          return whatPrints(rng, `print(${n})`, [q(String(n)), `print ${n}`, String(n + 1)]);
        },
        (rng) => retry(rng, () => match(pickSome(rng, WORDS, 3).map((w) => `print(${q(w)})`))),
        (rng) => {
          const n = randInt(rng, 3, 9);
          return whatPrints(rng, `print("I am", ${n})`, [`I am`, `"I am" ${n}`, `I am, ${n}`]);
        },
        (rng) => build(rng, `print(${randInt(rng, 10, 99)})`, ['"']),
      ],
    },
  ],
};

// ---------- Level 3: Number magic ----------

const plus: Maker = (rng) => {
  const a = randInt(rng, 1, 9);
  const b = randInt(rng, 1, 9);
  return whatPrints(rng, `print(${a} + ${b})`, [String(a + b + 1), String(a + b - 1), `${a}${b}`, `${a} + ${b}`]);
};
const minusOrTimes: Maker = (rng) => {
  if (rng() < 0.5) {
    const a = randInt(rng, 5, 15);
    const b = randInt(rng, 1, a - 1);
    return whatPrints(rng, `print(${a} - ${b})`, [String(a + b), String(a - b + 1), `${a} - ${b}`]);
  }
  const a = randInt(rng, 2, 5);
  const b = randInt(rng, 2, 5);
  return whatPrints(rng, `print(${a} * ${b})`, [String(a + b), String(a * b + a), `${a} * ${b}`, `${a}${b}`]);
};

const numberMagic: Unit = {
  id: 'math',
  emoji: '➕',
  title: 'Number magic',
  about: 'Python is a super fast calculator.',
  color: '#2457D6',
  lessons: [
    {
      id: 'math-1',
      title: 'Plus',
      teach: [() => teach('+ adds', 'Python can do math. 2 plus 3 makes 5.', 'print(2 + 3)')],
      makers: [plus, (rng) => build(rng, `print(${randInt(rng, 1, 9)} + ${randInt(rng, 1, 9)})`, ['"']), plus, (rng) => retry(rng, () => {
        const a = randInt(rng, 1, 9);
        const b = randInt(rng, 1, 9);
        return fill(rng, `print(${a} + ___)`, String(b), [String(b + 1), String(b + 2), String(Math.max(0, b - 1))]);
      })],
    },
    {
      id: 'math-2',
      title: 'Minus and times',
      teach: [
        () => teach('- takes away', 'The minus sign takes away.', 'print(9 - 4)'),
        () => teach('* is times', 'The star means times. 3 times 4 is 12.', 'print(3 * 4)'),
      ],
      makers: [minusOrTimes, minusOrTimes, (rng) => retry(rng, () => {
        const a = randInt(rng, 2, 6);
        const b = randInt(rng, 2, 6);
        return fill(rng, `print(${a} ___ ${b})`, pickOne(rng, ['+', '-', '*']), ['+', '-', '*', '//']);
      }), (rng) => build(rng, `print(${randInt(rng, 2, 5)} * ${randInt(rng, 2, 5)})`, ['+'])],
    },
    {
      id: 'math-3',
      title: 'Math or words?',
      teach: [() => teach('Quotes make words', 'In quotes, 2 + 3 is just words. Without quotes, Python does the math.', 'print("2 + 3")\nprint(2 + 3)')],
      makers: [
        (rng) => {
          const a = randInt(rng, 1, 9);
          const b = randInt(rng, 1, 9);
          return whatPrints(rng, `print("${a} + ${b}")`, [String(a + b), `"${a} + ${b}"`, `${a}${b}`]);
        },
        (rng) => retry(rng, () => {
          const a = randInt(rng, 1, 5);
          const b = randInt(rng, 1, 5);
          return match([`print(${a} + ${b})`, `print("${a} + ${b}")`, `print(${a} * ${b})`]);
        }),
        plus,
        minusOrTimes,
      ],
    },
  ],
};

// ---------- Level 4: Word play ----------

const wordPlay: Unit = {
  id: 'text',
  emoji: '🔤',
  title: 'Word play',
  about: 'Glue words together and repeat them.',
  color: '#7A3DD1',
  lessons: [
    {
      id: 'text-1',
      title: 'Glue words',
      teach: [() => teach('+ glues words', 'Plus glues words together, with no space.', 'print("bee" + "s")')],
      makers: [
        (rng) => {
          const [a, b] = pickSome(rng, ['sun', 'fish', 'star', 'cup', 'cake', 'rain'], 2);
          return whatPrints(rng, `print(${q(a)} + ${q(b)})`, [`${a} ${b}`, `${a} + ${b}`, `${b}${a}`]);
        },
        (rng) => {
          const n = pickOne(rng, NAMES);
          return whatPrints(rng, `print("Hi " + ${q(n)})`, [`Hi${n}`, `"Hi " + ${q(n)}`, `Hi + ${n}`]);
        },
        (rng) => build(rng, `print(${q(pickOne(rng, ['sun', 'rain', 'snow']))} + "y")`, ['*']),
        (rng) => retry(rng, () => fill(rng, `print("bee" ___ "s")`, '+', ['-', '*', ','])),
      ],
    },
    {
      id: 'text-2',
      title: 'Repeat words',
      teach: [() => teach('* repeats words', 'Words times a number repeats them.', 'print("ha" * 3)')],
      makers: [
        (rng) => {
          const s = pickOne(rng, SOUNDS);
          const n = randInt(rng, 2, 4);
          return whatPrints(rng, `print(${q(s)} * ${n})`, [s.repeat(n + 1), s.repeat(n - 1) || `${s}${n}`, `${s} * ${n}`, `${s}${n}`]);
        },
        (rng) => build(rng, `print(${q(pickOne(rng, SOUNDS))} * ${randInt(rng, 2, 4)})`, ['+']),
        (rng) => retry(rng, () => {
          const n = randInt(rng, 2, 5);
          return fill(rng, `print("buzz" * ___)`, String(n), [String(n + 1), String(n - 1), q(String(n))], { goal: 'buzz'.repeat(n) });
        }),
        (rng) => retry(rng, () => match([`print("ha" * 2)`, `print("ha" + "!")`, `print("ha" * ${randInt(rng, 3, 4)})`])),
      ],
    },
    {
      id: 'text-3',
      title: 'Count and shout',
      teach: [
        () => teach('len counts letters', 'len tells how many letters are in a word.', 'print(len("frog"))'),
        () => teach('.upper() shouts', 'dot upper makes all the letters big.', 'print("buzz".upper())'),
      ],
      makers: [
        (rng) => {
          const w = pickOne(rng, WORDS);
          return whatPrints(rng, `print(len(${q(w)}))`, [String(w.length + 1), String(w.length - 1), w, `len(${w})`]);
        },
        (rng) => {
          const w = pickOne(rng, WORDS);
          return whatPrints(rng, `print(${q(w)}.upper())`, [w, w[0].toUpperCase() + w.slice(1), `${w}.upper()`]);
        },
        (rng) => build(rng, `print(len(${q(pickOne(rng, WORDS))}))`, ['upper']),
        (rng) => retry(rng, () => match([`print(len("hi"))`, `print("hi".upper())`, `print("hi" * 2)`])),
      ],
    },
  ],
};

// ---------- Level 5: Boxes (variables) ----------

const boxes: Unit = {
  id: 'vars',
  emoji: '📦',
  title: 'Boxes',
  about: 'Keep things in named boxes called variables.',
  color: '#C46A1B',
  lessons: [
    {
      id: 'vars-1',
      title: 'Make a box',
      teach: [(rng) => teach('name = "Ava"', 'The equals sign puts something in a box with a name. print shows what is inside.', `name = ${q(pickOne(rng, NAMES))}\nprint(name)`)],
      makers: [
        (rng) => {
          const n = pickOne(rng, NAMES);
          return whatPrints(rng, `name = ${q(n)}\nprint(name)`, ['name', `name ${n}`, `"${n}"`]);
        },
        (rng) => {
          const n = randInt(rng, 3, 12);
          return whatPrints(rng, `age = ${n}\nprint(age + 1)`, [String(n), `age + 1`, `${n}1`]);
        },
        (rng) => build(rng, `pet = ${q(pickOne(rng, ['cat', 'dog', 'frog', 'fish']))}\nprint(pet)`, ['print(name)'], { lines: true }),
        (rng) => retry(rng, () => {
          const f = pickOne(rng, FRUITS);
          return fill(rng, `snack = ${q(f)}\nprint(___)`, 'snack', [q('snack'), 'Snack', f]);
        }),
      ],
    },
    {
      id: 'vars-2',
      title: 'Change a box',
      teach: [() => teach('A new value', 'Put something new in a box and the old thing is gone.', 'x = 3\nx = 5\nprint(x)')],
      makers: [
        (rng) => {
          const [a, b] = [randInt(rng, 1, 9), randInt(rng, 10, 20)];
          return whatPrints(rng, `x = ${a}\nx = ${b}\nprint(x)`, [String(a), `${a}\n${b}`, String(a + b)]);
        },
        (rng) => {
          const a = randInt(rng, 2, 9);
          const b = randInt(rng, 1, 5);
          return whatPrints(rng, `x = ${a}\nx = x + ${b}\nprint(x)`, [String(a), String(b), `x + ${b}`]);
        },
        (rng) => {
          const [a, b] = pickSome(rng, NAMES, 2);
          return whatPrints(rng, `hero = ${q(a)}\nhero = ${q(b)}\nprint(hero)`, [a, `${a}\n${b}`, 'hero']);
        },
        (rng) => build(rng, `x = ${randInt(rng, 1, 5)}\nx = x * 2\nprint(x)`, ['x = 0'], { lines: true }),
      ],
    },
    {
      id: 'vars-3',
      title: 'Keep score',
      teach: [() => teach('+= adds to a box', 'score plus equals 5 adds 5 to the score.', 'score = 0\nscore += 5\nscore += 5\nprint(score)')],
      makers: [
        (rng) => {
          const a = randInt(rng, 1, 5);
          const b = randInt(rng, 1, 5);
          return whatPrints(rng, `score = 0\nscore += ${a}\nscore += ${b}\nprint(score)`, [String(b), String(a), `0`, String(a + b + 1)]);
        },
        (rng) => {
          const a = randInt(rng, 6, 10);
          const b = randInt(rng, 1, 5);
          return whatPrints(rng, `lives = ${a}\nlives -= ${b}\nprint(lives)`, [String(a), String(a + b), String(b)]);
        },
        (rng) => retry(rng, () => {
          const n = randInt(rng, 2, 4);
          return fill(rng, `coins = 1\ncoins ___ ${n}\nprint(coins)`, '+=', ['-=', '*=', '='], { goal: String(1 + n) });
        }),
        (rng) => {
          const n = pickOne(rng, NAMES);
          return whatPrints(rng, `name = ${q(n)}\nprint("Hi " + name)`, [`Hi name`, `Hi${n}`, n]);
        },
      ],
    },
  ],
};

// ---------- Level 6: Repeat (loops) ----------

const beeLoop = (kind: 'build' | 'pick'): Maker => (rng) =>
  retry(rng, () => {
    const { world, steps } = beePuzzle(rng, randInt(rng, 1, 2), 4);
    const code = loopSteps(steps);
    if (!code.includes('for')) return null;
    if (kind === 'build') return build(rng, code, ['    bee.left()'], { lines: true, world, say: 'Put the lines in order. The loop repeats the moved-in line.' });
    const wrong = [code.replace(/range\((\d)\)/, (_, n) => `range(${Number(n) - 1})`), code.replace(/range\((\d)\)/, (_, n) => `range(${Number(n) + 1})`), code.replace('    bee.forward()', '    bee.right()')];
    return whichCode(rng, '', code, wrong, undefined, world);
  });

const repeat: Unit = {
  id: 'loops',
  emoji: '🔁',
  title: 'Repeat',
  about: 'Loops do things again and again.',
  color: '#0E7C86',
  lessons: [
    {
      id: 'loops-1',
      title: 'Do it 3 times',
      teach: [() => teach('for i in range(3):', 'A for loop repeats the lines moved in under it. range 3 means 3 times.', 'for i in range(3):\n    print("hop")')],
      makers: [
        (rng) => {
          const n = randInt(rng, 2, 4);
          const s = pickOne(rng, SOUNDS);
          return whatPrints(rng, `for i in range(${n}):\n    print(${q(s)})`, [Array(n + 1).fill(s).join('\n'), Array(n - 1).fill(s).join('\n'), s, s.repeat(n)]);
        },
        (rng) => build(rng, `for i in range(${randInt(rng, 2, 4)}):\n    print(${q(pickOne(rng, SOUNDS))})`, ['print("bye")'], { lines: true }),
        (rng) => retry(rng, () => {
          const n = randInt(rng, 2, 5);
          return fill(rng, `for i in range(___):\n    print("buzz")`, String(n), [String(n + 1), String(n - 1), q(String(n))], { goal: Array(n).fill('buzz').join('\n') });
        }),
        (rng) => whatPrints(rng, `for i in range(2):\n    print("hi")\nprint("bye")`, ['hi\nbye\nhi\nbye', 'hi\nhi', 'hi\nbye'], 'What does this print?', 'Only the moved-in line repeats. What prints?'),
      ],
    },
    {
      id: 'loops-2',
      title: 'Count with i',
      teach: [() => teach('i counts', 'i is a box that counts each time around. It starts at 0!', 'for i in range(3):\n    print(i)')],
      makers: [
        (rng) => {
          const n = randInt(rng, 2, 4);
          const nums = (from: number, to: number) => Array.from({ length: to - from }, (_, k) => String(from + k)).join('\n');
          return whatPrints(rng, `for i in range(${n}):\n    print(i)`, [nums(1, n + 1), nums(0, n + 1), String(n)]);
        },
        (rng) => {
          const a = randInt(rng, 1, 3);
          const b = a + randInt(rng, 2, 3);
          const nums = (from: number, to: number) => Array.from({ length: to - from }, (_, k) => String(from + k)).join('\n');
          return whatPrints(rng, `for i in range(${a}, ${b}):\n    print(i)`, [nums(a, b + 1), nums(a + 1, b + 1), nums(0, b)]);
        },
        (rng) => {
          const n = randInt(rng, 3, 5);
          return whatPrints(rng, `total = 0\nfor i in range(${n}):\n    total += 1\nprint(total)`, [String(n - 1), String(n + 1), '1', '0']);
        },
        (rng) => build(rng, `for i in range(${randInt(rng, 2, 4)}):\n    print(i)`, ['print(i)'], { lines: true }),
      ],
    },
    {
      id: 'loops-3',
      title: 'Bee loops',
      teach: [
        (rng) => {
          const { world, steps } = retry(rng, () => {
            const p = beePuzzle(rng, 1, 4);
            return p.steps.length >= 3 ? p : null;
          });
          return teach('Loop the bee', 'Instead of forward, forward, forward, use a loop!', loopSteps(steps), world);
        },
      ],
      makers: [beeLoop('build'), beeLoop('pick'), beeLoop('build'), beeLoop('pick')],
    },
  ],
};

// ---------- Level 7: Yes or no ----------

const yesNo: Unit = {
  id: 'if',
  emoji: '🤔',
  title: 'Yes or no',
  about: 'Python checks if something is True or False.',
  color: '#11643A',
  lessons: [
    {
      id: 'if-1',
      title: 'True or False',
      teach: [() => teach('> < ==', 'Python checks: is 5 bigger than 3? True! Two equals signs check if things are the same.', 'print(5 > 3)\nprint(2 == 7)')],
      makers: [
        (rng) => {
          const [a, b] = [randInt(rng, 1, 20), randInt(rng, 1, 20)];
          const op = pickOne(rng, ['>', '<', '==']);
          return whatPrints(rng, `print(${a} ${op} ${b})`, ['True', 'False', `${a} ${op} ${b}`]);
        },
        (rng) => {
          const [a, b] = pickSome(rng, WORDS, 2);
          const same = rng() < 0.5;
          return whatPrints(rng, `print(${q(a)} == ${q(same ? a : b)})`, ['True', 'False', a]);
        },
        (rng) => retry(rng, () => match([`print(3 > 1)`, `print(1 > 3)`, `print(3 + 1)`])),
        (rng) => retry(rng, () => {
          const a = randInt(rng, 5, 9);
          const b = randInt(rng, 1, 4);
          return fill(rng, `print(${a} ___ ${b})`, '>', ['<', '==', '<='], { goal: 'True' });
        }),
      ],
    },
    {
      id: 'if-2',
      title: 'if and else',
      teach: [() => teach('if … else', 'if the check is True, Python does the first part. If not, it does the else part.', 'apples = 7\nif apples > 5:\n    print("lots!")\nelse:\n    print("a few")')],
      makers: [
        (rng) => {
          const n = randInt(rng, 1, 10);
          return whatPrints(rng, `x = ${n}\nif x > 5:\n    print("big")\nelse:\n    print("small")`, ['big', 'small', 'big\nsmall', 'x']);
        },
        (rng) => {
          const w = pickOne(rng, ['rain', 'sun']);
          return whatPrints(rng, `sky = ${q(w)}\nif sky == "rain":\n    print("umbrella")\nelse:\n    print("sunglasses")`, ['umbrella', 'sunglasses', 'umbrella\nsunglasses', 'sky']);
        },
        (rng) => build(rng, `age = ${randInt(rng, 6, 9)}\nif age > 5:\n    print("big kid")`, ['else:'], { lines: true }),
        (rng) => retry(rng, () => {
          const n = randInt(rng, 6, 9);
          return fill(rng, `x = ${n}\nif x ___ 5:\n    print("yes")\nelse:\n    print("no")`, '>', ['<', '==', '<='], { goal: 'yes' });
        }),
      ],
    },
    {
      id: 'if-3',
      title: 'Secret word',
      teach: [() => teach('== checks words', 'Two equals signs check if words are the same.', 'word = "honey"\nif word == "honey":\n    print("Come in, bee!")')],
      makers: [
        (rng) => {
          const [a, b] = pickSome(rng, WORDS, 2);
          const w = rng() < 0.5 ? a : b;
          return whatPrints(rng, `word = ${q(w)}\nif word == ${q(a)}:\n    print("open")\nelse:\n    print("locked")`, ['open', 'locked', 'open\nlocked', 'word']);
        },
        (rng) => {
          const n = randInt(rng, 1, 15);
          return whatPrints(rng, `n = ${n}\nif n < 5:\n    print("small")\nelif n < 10:\n    print("medium")\nelse:\n    print("large")`, ['small', 'medium', 'large', 'n']);
        },
        (rng) => retry(rng, () => {
          const w = pickOne(rng, WORDS);
          return fill(rng, `pet = ${q(w)}\nif pet ___ ${q(w)}:\n    print("match")`, '==', ['=', '!=', '<'], { goal: 'match' });
        }),
        (rng) => {
          const n = randInt(rng, 1, 9);
          return whatPrints(rng, `for i in range(${Math.min(n, 4)}):\n    if i == 2:\n        print("two!")\n    else:\n        print(i)`, ['0\n1\n2', '1\n2\ntwo!', 'two!']);
        },
      ],
    },
  ],
};

// ---------- Level 8: Lists ----------

const listOf = (items: string[]) => `[${items.map(q).join(', ')}]`;

const lists: Unit = {
  id: 'lists',
  emoji: '🍎',
  title: 'Lists',
  about: 'A list keeps many things in one box.',
  color: '#C92F6E',
  lessons: [
    {
      id: 'lists-1',
      title: 'Make a list',
      teach: [() => teach('[ ] makes a list', 'Square brackets make a list. Spot 0 is the first one!', 'fruits = ["apple", "pear", "plum"]\nprint(fruits[0])')],
      makers: [
        (rng) => {
          const f = pickSome(rng, FRUITS, 3);
          const i = randInt(rng, 0, 2);
          return whatPrints(rng, `fruits = ${listOf(f)}\nprint(fruits[${i}])`, [...f.filter((_, k) => k !== i), `fruits[${i}]`]);
        },
        (rng) => {
          const f = pickSome(rng, FRUITS, randInt(rng, 2, 4));
          return whatPrints(rng, `basket = ${listOf(f)}\nprint(len(basket))`, [String(f.length + 1), String(f.length - 1), f[0]]);
        },
        (rng) => retry(rng, () => {
          const f = pickSome(rng, FRUITS, 3);
          return fill(rng, `fruits = ${listOf(f)}\nprint(fruits[___])`, '1', ['0', '2', '3'], { goal: f[1] });
        }),
        (rng) => build(rng, `pets = ${listOf(pickSome(rng, ['cat', 'dog', 'fish'], 2))}\nprint(pets[0])`, ['print(pets)'], { lines: true }),
      ],
    },
    {
      id: 'lists-2',
      title: 'Loop a list',
      teach: [() => teach('for fruit in fruits:', 'A for loop can visit every thing in a list.', 'fruits = ["apple", "pear"]\nfor fruit in fruits:\n    print("I like " + fruit)')],
      makers: [
        (rng) => {
          const f = pickSome(rng, FRUITS, 3);
          return whatPrints(rng, `for f in ${listOf(f)}:\n    print(f)`, [[...f].reverse().join('\n'), f[0], f.join(' ')]);
        },
        (rng) => {
          const n = pickSome(rng, [1, 2, 3, 4, 5, 6], 3).map(String);
          const total = n.reduce((a, b) => a + Number(b), 0);
          return whatPrints(rng, `total = 0\nfor n in [${n.join(', ')}]:\n    total += n\nprint(total)`, [String(total + 1), n.join(''), String(n.length)]);
        },
        (rng) => build(rng, `for pet in ${listOf(pickSome(rng, ['cat', 'dog', 'fish'], 2))}:\n    print(pet)`, ['print("pet")'], { lines: true }),
        (rng) => {
          const w = pickSome(rng, WORDS, 2);
          return whatPrints(rng, `for w in ${listOf(w)}:\n    print(w.upper())`, [w.join('\n'), w.map((x) => x.toUpperCase()).join(' '), w[0].toUpperCase()]);
        },
      ],
    },
    {
      id: 'lists-3',
      title: 'Add to a list',
      teach: [() => teach('.append() adds', 'dot append puts a new thing at the end of the list.', 'bag = ["ball"]\nbag.append("kite")\nprint(bag)')],
      makers: [
        (rng) => {
          const [a, b] = pickSome(rng, FRUITS, 2);
          return whatPrints(rng, `bag = [${q(a)}]\nbag.append(${q(b)})\nprint(len(bag))`, ['1', '3', b]);
        },
        (rng) => {
          const [a, b] = pickSome(rng, FRUITS, 2);
          return whatPrints(rng, `bag = [${q(a)}]\nbag.append(${q(b)})\nprint(bag)`, [`['${b}', '${a}']`, `['${a}']`, `${a} ${b}`]);
        },
        (rng) => retry(rng, () => {
          const [a, b] = pickSome(rng, FRUITS, 2);
          return fill(rng, `bag = [${q(a)}]\nbag.___(${q(b)})\nprint(bag[1])`, 'append', ['upper', 'pop', 'print'], { goal: b });
        }),
        (rng) => {
          const n = randInt(rng, 2, 4);
          return whatPrints(rng, `nums = []\nfor i in range(${n}):\n    nums.append(i)\nprint(nums)`, [`[${Array.from({ length: n }, (_, k) => k + 1).join(', ')}]`, `[${n}]`, `[]`]);
        },
      ],
    },
  ],
};

// ---------- Level 9: My own commands ----------

const commands: Unit = {
  id: 'def',
  emoji: '🛠️',
  title: 'My own commands',
  about: 'Make new commands with def.',
  color: '#5B4BC4',
  lessons: [
    {
      id: 'def-1',
      title: 'def',
      teach: [() => teach('def makes a command', 'def teaches Python a new command. Then you can use it again and again.', 'def cheer():\n    print("Go bee!")\ncheer()\ncheer()')],
      makers: [
        (rng) => {
          const s = pickOne(rng, SOUNDS);
          const n = randInt(rng, 1, 3);
          return whatPrints(rng, `def hop():\n    print(${q(s)})\n${'hop()\n'.repeat(n).trim()}`, [Array(n + 1).fill(s).join('\n'), 'hop', n === 1 ? `${s}\n${s}` : s]);
        },
        (rng) => {
          const s = pickOne(rng, SOUNDS);
          return whatPrints(rng, `def hop():\n    print(${q(s)})\nprint("bye")`, [`${s}\nbye`, 'hop\nbye', `bye\n${s}`], 'What does this print?', 'Careful! Is hop ever used?');
        },
        (rng) => build(rng, `def sing():\n    print(${q(pickOne(rng, SOUNDS))})\nsing()`, ['sing'], { lines: true }),
        (rng) => retry(rng, () => fill(rng, `___ wave():\n    print("hi!")\nwave()`, 'def', ['for', 'if', 'print'])),
      ],
    },
    {
      id: 'def-2',
      title: 'Commands with inputs',
      teach: [() => teach('def hi(name):', 'A command can take an input inside the ( ).', 'def hi(name):\n    print("Hi " + name)\nhi("Ava")\nhi("Leo")')],
      makers: [
        (rng) => {
          const n = pickOne(rng, NAMES);
          return whatPrints(rng, `def hi(name):\n    print("Hi " + name)\nhi(${q(n)})`, ['Hi name', `Hi${n}`, n]);
        },
        (rng) => {
          const k = randInt(rng, 2, 4);
          const s = pickOne(rng, SOUNDS);
          return whatPrints(rng, `def say(word):\n    print(word * ${k})\nsay(${q(s)})`, [s, `word`.repeat(k), s.repeat(k + 1)]);
        },
        (rng) => retry(rng, () => {
          const n = pickOne(rng, NAMES);
          return fill(rng, `def hi(name):\n    print("Hi " + name)\nhi(___)`, q(n), [n, '"name"', 'name'], { goal: `Hi ${n}` });
        }),
        (rng) => build(rng, `def twice(word):\n    print(word + word)\ntwice(${q(pickOne(rng, SOUNDS))})`, ['twice'], { lines: true }),
      ],
    },
    {
      id: 'def-3',
      title: 'Give back',
      teach: [() => teach('return', 'return gives an answer back.', 'def double(n):\n    return n * 2\nprint(double(4))')],
      makers: [
        (rng) => {
          const n = randInt(rng, 2, 9);
          return whatPrints(rng, `def double(n):\n    return n * 2\nprint(double(${n}))`, [String(n), String(n + 2), `double(${n})`]);
        },
        (rng) => {
          const a = randInt(rng, 1, 9);
          const b = randInt(rng, 1, 9);
          return whatPrints(rng, `def add(a, b):\n    return a + b\nprint(add(${a}, ${b}))`, [`${a}${b}`, String(a + b + 1), 'a + b']);
        },
        (rng) => retry(rng, () => {
          const n = randInt(rng, 2, 5);
          return fill(rng, `def triple(n):\n    ___ n * 3\nprint(triple(${n}))`, 'return', ['print', 'def', 'if'], { goal: String(n * 3) });
        }),
        (rng) => {
          const n = randInt(rng, 2, 5);
          return whatPrints(rng, `def plus1(n):\n    return n + 1\nx = plus1(${n})\nprint(plus1(x))`, [String(n + 1), String(n), 'x']);
        },
      ],
    },
  ],
};

// ---------- Level 10: Keep going (while loops) ----------

const keepGoing: Unit = {
  id: 'while',
  emoji: '⏳',
  title: 'Keep going',
  about: 'A while loop repeats as long as something is True.',
  color: '#0F766E',
  lessons: [
    {
      id: 'while-1',
      title: 'while',
      teach: [() => teach('while n > 0:', 'A while loop keeps going while the check is True. Here n gets smaller each time, so the loop stops.', 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("Go!")')],
      makers: [
        (rng) => {
          const n = randInt(rng, 2, 4);
          const down = Array.from({ length: n }, (_, i) => String(n - i));
          return whatPrints(rng, `n = ${n}\nwhile n > 0:\n    print(n)\n    n -= 1`, [[...down, '0'].join('\n'), down.slice(1).join('\n') || '0', [...down].reverse().join('\n')]);
        },
        (rng) => {
          const start = randInt(rng, 1, 3);
          const limit = randInt(rng, 10, 40);
          let n = start;
          while (n < limit) n *= 2;
          return whatPrints(rng, `n = ${start}\nwhile n < ${limit}:\n    n = n * 2\nprint(n)`, [String(n / 2), String(limit), String(n * 2)]);
        },
        (rng) => retry(rng, () => {
          const n = randInt(rng, 3, 5);
          const lines = Array.from({ length: n }, (_, i) => String(i + 1)).join('\n');
          return fill(rng, `n = 1\nwhile n ___ ${n}:\n    print(n)\n    n += 1`, '<=', ['<', '>', '=='], { goal: lines });
        }),
        (rng) => build(rng, `n = ${randInt(rng, 2, 4)}\nwhile n > 0:\n    print(n)\n    n -= 1`, ['    n += 1'], { lines: true }),
      ],
    },
    {
      id: 'while-2',
      title: 'Counting games',
      teach: [() => teach('Count until…', 'A while loop is great when you do not know how many times to repeat: keep adding until you reach a goal.', 'total = 0\nsteps = 0\nwhile total < 10:\n    total += 3\n    steps += 1\nprint(steps)')],
      makers: [
        (rng) => {
          const add = randInt(rng, 2, 5);
          const goal = randInt(rng, 10, 25);
          let total = 0;
          let steps = 0;
          while (total < goal) (total += add), steps++;
          return whatPrints(rng, `total = 0\nsteps = 0\nwhile total < ${goal}:\n    total += ${add}\n    steps += 1\nprint(steps)`, [String(steps - 1), String(steps + 1), String(total)]);
        },
        (rng) => {
          const add = randInt(rng, 2, 6);
          const goal = randInt(rng, 12, 30);
          let total = 0;
          while (total < goal) total += add;
          return whatPrints(rng, `total = 0\nwhile total < ${goal}:\n    total += ${add}\nprint(total)`, [String(total - add), String(goal), String(total + add)]);
        },
        (rng) => {
          const lives = randInt(rng, 2, 4);
          const out = [...Array.from({ length: lives }, (_, i) => `lives ${lives - i}`), 'game over'];
          return whatPrints(rng, `lives = ${lives}\nwhile lives > 0:\n    print("lives", lives)\n    lives -= 1\nprint("game over")`, [out.slice(0, -1).join('\n'), [...out.slice(1)].join('\n'), ['game over', ...out.slice(0, -1)].join('\n')]);
        },
        (rng) => retry(rng, () => {
          const n = randInt(rng, 3, 6);
          return fill(rng, `count = 0\nwhile count < ${n}:\n    print("hop")\n    count ___ 1`, '+=', ['-=', '*=', '='], { goal: Array(n).fill('hop').join('\n') });
        }),
      ],
    },
    {
      id: 'while-3',
      title: 'Stop or forever?',
      teach: [() => teach('Make it stop', 'If nothing changes inside the loop, the check stays True and the loop never stops. Always change something!', 'x = 1\nwhile x < 100:\n    x = x * 10\nprint(x)')],
      makers: [
        (rng) => {
          const k = randInt(rng, 2, 3);
          return whatPrints(rng, `x = 1\nwhile x < 100:\n    x = x * ${k * 5}\nprint(x)`, [String(k * 5), '100', String((k * 5) ** 3)]);
        },
        (rng) => {
          const n = randInt(rng, 2, 5);
          return retry(rng, () => whichCode(rng, Array.from({ length: n }, (_, i) => String(i)).join('\n'), `i = 0\nwhile i < ${n}:\n    print(i)\n    i += 1`, [`i = 0\nwhile i < ${n}:\n    i += 1\n    print(i)`, `i = 1\nwhile i < ${n}:\n    print(i)\n    i += 1`, `i = 0\nwhile i <= ${n}:\n    print(i)\n    i += 1`], 'Which code prints the numbers from 0?'));
        },
        (rng) => {
          const a = randInt(rng, 20, 40);
          const b = randInt(rng, 3, 7);
          let n = a;
          let c = 0;
          while (n > 0) (n -= b), c++;
          return whatPrints(rng, `cookies = ${a}\nkids = 0\nwhile cookies > 0:\n    cookies -= ${b}\n    kids += 1\nprint(kids)`, [String(c - 1), String(c + 1), String(Math.floor(a / b) === c ? c + 2 : Math.floor(a / b))]);
        },
        (rng) => build(rng, `n = 1\nwhile n < ${randInt(rng, 20, 60)}:\n    n = n * 2\nprint(n)`, ['    n = n - 2'], { lines: true }),
      ],
    },
  ],
};

// ---------- Level 11: Talking text (f-strings) ----------

const talking: Unit = {
  id: 'fstr',
  emoji: '💬',
  title: 'Talking text',
  about: 'f-strings put names and numbers inside text.',
  color: '#B45309',
  lessons: [
    {
      id: 'fstr-1',
      title: 'f"Hi {name}"',
      teach: [() => teach('f-strings', 'Put an f before the quotes. Then anything inside { } is filled in with its value.', 'name = "Ava"\nprint(f"Hi {name}!")')],
      makers: [
        (rng) => {
          const n = pickOne(rng, NAMES);
          return whatPrints(rng, `name = ${q(n)}\nprint(f"Hi {name}!")`, ['Hi {name}!', 'Hi name!', `Hi ${n}`]);
        },
        (rng) => {
          const p = pickOne(rng, ['cat', 'dog', 'fish', 'frog']);
          const n = randInt(rng, 2, 9);
          return whatPrints(rng, `pet = ${q(p)}\ncount = ${n}\nprint(f"I have {count} {pet}s")`, [`I have count pets`, `I have {count} {pet}s`, `I have ${n} pets`].map((x) => x.replace('pets', `${p}s`)).concat(`I have ${n + 1} ${p}s`));
        },
        (rng) => retry(rng, () => {
          const n = pickOne(rng, NAMES);
          return fill(rng, `name = ${q(n)}\nprint(f"Go, {___}!")`, 'name', [q('name'), 'Name', n], { goal: `Go, ${n}!` });
        }),
        (rng) => {
          const n = pickOne(rng, NAMES);
          return build(rng, `name = ${q(n)}\nprint(f"Hello {name}")`, ['print("Hello {name}")'], { lines: true });
        },
      ],
    },
    {
      id: 'fstr-2',
      title: 'Sums inside',
      teach: [() => teach('{a + b}', 'You can put a sum inside the { }. Python works it out first.', 'a = 4\nb = 3\nprint(f"{a} + {b} = {a + b}")')],
      makers: [
        (rng) => {
          const [a, b] = [randInt(rng, 2, 9), randInt(rng, 2, 9)];
          return whatPrints(rng, `a = ${a}\nb = ${b}\nprint(f"{a} + {b} = {a + b}")`, [`a + b = a + b`, `${a} + ${b} = ${a}${b}`, `${a} + ${b} = {a + b}`]);
        },
        (rng) => {
          const age = randInt(rng, 6, 11);
          return whatPrints(rng, `age = ${age}\nprint(f"Next year I will be {age + 1}")`, [`Next year I will be ${age}`, `Next year I will be age + 1`, `Next year I will be ${age}1`]);
        },
        (rng) => retry(rng, () => {
          const n = randInt(rng, 2, 9);
          return fill(rng, `n = ${n}\nprint(f"Double is {n ___ 2}")`, '*', ['+', '-', '//'], { goal: `Double is ${n * 2}` });
        }),
        (rng) => retry(rng, () => match([`print(f"{2 + 3}")`, `print(f"{2 * 3}")`, `print(f"2 + 3")`])),
      ],
    },
    {
      id: 'fstr-3',
      title: 'Loops that talk',
      teach: [() => teach('Loops and f-strings', 'Use an f-string inside a loop to make a table.', 'for i in range(1, 4):\n    print(f"{i} x 2 = {i * 2}")')],
      makers: [
        (rng) => {
          const k = randInt(rng, 2, 5);
          const lines = (m: number) => Array.from({ length: 3 }, (_, i) => `${i + 1} x ${k} = ${(i + 1) * m}`).join('\n');
          return whatPrints(rng, `for i in range(1, 4):\n    print(f"{i} x ${k} = {i * ${k}}")`, [lines(k + 1), lines(1), Array.from({ length: 3 }, (_, i) => `${i} x ${k} = ${i * k}`).join('\n')]);
        },
        (rng) => {
          const f = pickSome(rng, FRUITS, 2);
          return whatPrints(rng, `for fruit in ${listOf(f)}:\n    print(f"I like {fruit}")`, [`I like fruit\nI like fruit`, f.map((x) => `I like {${x}}`).join('\n'), `I like ${f[0]}`]);
        },
        (rng) => build(rng, `for i in range(${randInt(rng, 2, 4)}):\n    print(f"Step {i}")`, ['print(f"Step {i}")'], { lines: true }),
        (rng) => {
          const n = randInt(rng, 2, 4);
          return whatPrints(rng, `n = ${n}\nwhile n > 0:\n    print(f"{n} left")\n    n -= 1`, [Array.from({ length: n }, (_, i) => `${i + 1} left`).join('\n'), `n left`, Array.from({ length: n + 1 }, (_, i) => `${n - i} left`).join('\n')]);
        },
      ],
    },
  ],
};

// ---------- Level 12: Dictionaries ----------

const PETS = ['cat', 'dog', 'fish', 'bird', 'frog', 'hamster'];
const dictOf = (keys: string[], vals: number[]) => `{${keys.map((k, i) => `${q(k)}: ${vals[i]}`).join(', ')}}`;

const dictionaries: Unit = {
  id: 'dict',
  emoji: '📒',
  title: 'Dictionaries',
  about: 'A dictionary keeps pairs: a key and its value.',
  color: '#7C3AED',
  lessons: [
    {
      id: 'dict-1',
      title: 'Look it up',
      teach: [() => teach('{"cat": 3}', 'A dictionary holds key: value pairs in { }. Look up a value with its key in [ ].', 'pets = {"cat": 3, "dog": 1}\nprint(pets["cat"])')],
      makers: [
        (rng) => {
          const keys = pickSome(rng, PETS, 3);
          const vals = keys.map(() => randInt(rng, 1, 9));
          const i = randInt(rng, 0, 2);
          return whatPrints(rng, `pets = ${dictOf(keys, vals)}\nprint(pets[${q(keys[i])}])`, [keys[i], ...vals.filter((_, j) => j !== i).map(String), `pets[${keys[i]}]`]);
        },
        (rng) => {
          const keys = pickSome(rng, PETS, randInt(rng, 2, 4));
          const vals = keys.map(() => randInt(rng, 1, 9));
          return whatPrints(rng, `pets = ${dictOf(keys, vals)}\nprint(len(pets))`, [String(keys.length + 1), String(vals.reduce((a, b) => a + b, 0)), String(keys.length * 2)]);
        },
        (rng) => retry(rng, () => {
          const keys = pickSome(rng, PETS, 3);
          const vals = keys.map((_, i) => i + randInt(rng, 2, 4) * 3);
          return fill(rng, `pets = ${dictOf(keys, vals)}\nprint(pets[___])`, q(keys[1]), [q(keys[0]), q(keys[2]), keys[1]], { goal: String(vals[1]) });
        }),
        (rng) => {
          const k = pickOne(rng, PETS);
          return build(rng, `zoo = {${q(k)}: ${randInt(rng, 2, 9)}}\nprint(zoo[${q(k)}])`, ['print(zoo)'], { lines: true });
        },
      ],
    },
    {
      id: 'dict-2',
      title: 'Change and add',
      teach: [() => teach('pets["fish"] = 5', 'Put a value in with a key. A new key adds a pair; a key that is there gets a new value.', 'pets = {"cat": 3}\npets["fish"] = 5\npets["cat"] += 1\nprint(pets)')],
      makers: [
        (rng) => {
          const [a, b] = pickSome(rng, PETS, 2);
          const [x, y] = [randInt(rng, 1, 5), randInt(rng, 1, 5)];
          return whatPrints(rng, `pets = {${q(a)}: ${x}}\npets[${q(b)}] = ${y}\nprint(len(pets))`, ['1', '3', String(x + y)]);
        },
        (rng) => {
          const a = pickOne(rng, PETS);
          const [x, y] = [randInt(rng, 1, 5), randInt(rng, 1, 5)];
          return whatPrints(rng, `pets = {${q(a)}: ${x}}\npets[${q(a)}] += ${y}\nprint(pets[${q(a)}])`, [String(x), String(y), `${x}${y}`]);
        },
        (rng) => {
          const [a, b] = pickSome(rng, PETS, 2);
          const [x, y] = [randInt(rng, 1, 5), randInt(rng, 1, 5)];
          return whatPrints(rng, `pets = {${q(a)}: ${x}}\npets[${q(b)}] = ${y}\nprint(pets)`, [`{'${a}': ${x}}`, `{'${b}': ${y}, '${a}': ${x}}`, `{'${a}': ${y}}`]);
        },
        (rng) => {
          const [a, b] = pickSome(rng, PETS, 2);
          return whatPrints(rng, `pets = {${q(a)}: 2}\nprint(${q(b)} in pets, ${q(a)} in pets)`, ['True False', 'True True', 'False False']);
        },
      ],
    },
    {
      id: 'dict-3',
      title: 'Pet shop',
      teach: [() => teach('for key in dict', 'A for loop over a dictionary visits every key. Use the key to get its value.', 'stock = {"cat": 2, "dog": 4}\nfor pet in stock:\n    print(pet, stock[pet])')],
      makers: [
        (rng) => {
          const keys = pickSome(rng, PETS, 2);
          const vals = keys.map(() => randInt(rng, 1, 9));
          return whatPrints(rng, `stock = ${dictOf(keys, vals)}\nfor pet in stock:\n    print(pet, stock[pet])`, [keys.join('\n'), vals.join('\n'), `${keys[1]} ${vals[1]}\n${keys[0]} ${vals[0]}`]);
        },
        (rng) => {
          const keys = pickSome(rng, PETS, 3);
          const vals = keys.map(() => randInt(rng, 1, 9));
          const total = vals.reduce((a, b) => a + b, 0);
          return whatPrints(rng, `stock = ${dictOf(keys, vals)}\ntotal = 0\nfor pet in stock:\n    total += stock[pet]\nprint(total)`, [String(keys.length), String(total + 1), String(Math.max(...vals))]);
        },
        (rng) => {
          const keys = pickSome(rng, PETS, 2);
          const vals = keys.map(() => randInt(rng, 1, 9));
          return whatPrints(rng, `prices = ${dictOf(keys, vals)}\nfor pet in prices:\n    print(f"A {pet} costs {prices[pet]} dollars")`, [keys.map((k, i) => `A ${k} costs ${vals[1 - i]} dollars`).join('\n'), keys.map(() => `A {pet} costs {prices[pet]} dollars`).join('\n'), `A ${keys[0]} costs ${vals[0]} dollars`]);
        },
        (rng) => build(rng, `stock = {${q(pickOne(rng, PETS))}: ${randInt(rng, 1, 9)}}\nfor pet in stock:\n    print(pet)`, ['print(stock[0])'], { lines: true }),
      ],
    },
  ],
};

export const COURSE: Unit[] = [beeMoves, sayHello, numberMagic, wordPlay, boxes, repeat, yesNo, lists, commands, keepGoing, talking, dictionaries];

// ---------- the path ----------

export interface PathNode {
  /** "print-2", or "print-review" for the trophy */
  id: string;
  unit: Unit;
  unitIndex: number;
  lesson: Lesson | null;
  /** Position inside the level (0-based) */
  index: number;
  review: boolean;
}

/** Every button on the map, in order. */
export const PATH: PathNode[] = COURSE.flatMap((unit, unitIndex) => [
  ...unit.lessons.map((lesson, index) => ({ id: lesson.id, unit, unitIndex, lesson, index, review: false })),
  { id: `${unit.id}-review`, unit, unitIndex, lesson: null, index: unit.lessons.length, review: true },
]);

export const nodeById = (id: string) => PATH.find((n) => n.id === id);

/** The exercises for one button: new idea cards, then mixed practice. */
export function buildLesson(nodeId: string, rng: Rng, opts: { withTeach?: boolean } = {}): Exercise[] {
  const node = nodeById(nodeId);
  if (!node) return [];
  if (node.review) {
    const pool = node.unit.lessons.flatMap((l) => l.makers);
    return shuffle(rng, Array.from({ length: REVIEW_LENGTH }, (_, i) => pool[i % pool.length])).map((m) => m(rng));
  }
  const lesson = node.lesson!;
  const teachCards = opts.withTeach === false ? [] : lesson.teach.map((m) => m(rng));
  const order = Array.from({ length: LESSON_LENGTH }, (_, i) => lesson.makers[i % lesson.makers.length]);
  // Shuffle in pairs so the first exercises are still the gentle ones.
  const practice = [...shuffle(rng, order.slice(0, 4)), ...shuffle(rng, order.slice(4))].map((m) => m(rng));
  return [...teachCards, ...practice];
}
