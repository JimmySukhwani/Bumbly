import assert from 'node:assert/strict';
import { test } from 'node:test';
import { outputText, runPython, type BeeWorld } from './run';

const out = (src: string) => {
  const r = runPython(src);
  assert.equal(r.error, null, `${src}\n→ ${r.error?.message}`);
  return r.output.join('\n');
};
const err = (src: string) => {
  const r = runPython(src);
  assert.ok(r.error, `expected an error for:\n${src}`);
  return r.error!.message;
};

test('print: text, numbers, several things, True/False/None, lists', () => {
  assert.equal(out('print("hi")'), 'hi');
  assert.equal(out("print('Hello, bee!')"), 'Hello, bee!');
  assert.equal(out('print(7)'), '7');
  assert.equal(out('print("I am", 7)'), 'I am 7');
  assert.equal(out('print(True, False, None)'), 'True False None');
  assert.equal(out('print(["a", 1, True])'), "['a', 1, True]");
  assert.equal(out('print()'), '');
  assert.equal(out('print ( "hi" )'), 'hi', 'spaces between tiles are fine');
  assert.equal(out('# a note\nprint("a")  # another\n\nprint("b")'), 'a\nb');
});

test('math: + - * // % and order of operations', () => {
  assert.equal(out('print(2 + 3)'), '5');
  assert.equal(out('print(9 - 4)'), '5');
  assert.equal(out('print(3 * 4)'), '12');
  assert.equal(out('print(7 // 2, 7 % 2)'), '3 1');
  assert.equal(out('print(2 + 3 * 4)'), '14');
  assert.equal(out('print((2 + 3) * 4)'), '20');
  assert.equal(out('print(-3 + 5)'), '2');
  assert.equal(out('print("2 + 3")'), '2 + 3', 'in quotes it is just text');
});

test('text: join, repeat, len, upper, lower, index, in', () => {
  assert.equal(out('print("bee" + "s")'), 'bees');
  assert.equal(out('print("ha" * 3)'), 'hahaha');
  assert.equal(out('print(3 * "ho")'), 'hohoho');
  assert.equal(out('print(len("honey"))'), '5');
  assert.equal(out('print("buzz".upper(), "HI".lower())'), 'BUZZ hi');
  assert.equal(out('word = "cat"\nprint(word[0], word[-1])'), 'c t');
  assert.equal(out('print("a" in "cat", "z" in "cat")'), 'True False');
  assert.equal(out('print("I am " + str(7))'), 'I am 7');
  assert.equal(out('print(int("4") + 1)'), '5');
});

test('variables: boxes, changing, +=', () => {
  assert.equal(out('name = "Ava"\nprint(name)'), 'Ava');
  assert.equal(out('x = 3\nx = x + 2\nprint(x)'), '5');
  assert.equal(out('score = 0\nscore += 10\nscore -= 3\nprint(score)'), '7');
  assert.equal(out('a = 2\nb = a\na = 9\nprint(b)'), '2');
});

test('loops: for range, for over text and lists, while, break', () => {
  assert.equal(out('for i in range(3):\n    print("hop")'), 'hop\nhop\nhop');
  assert.equal(out('for i in range(3):\n    print(i)'), '0\n1\n2');
  assert.equal(out('for i in range(1, 4):\n    print(i)'), '1\n2\n3');
  assert.equal(out('for n in range(10, 0, -3):\n    print(n)'), '10\n7\n4\n1');
  assert.equal(out('for ch in "abc":\n    print(ch)'), 'a\nb\nc');
  assert.equal(out('n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("blast off")'), '3\n2\n1\nblast off');
  assert.equal(out('for i in range(9):\n    if i == 2:\n        break\n    print(i)'), '0\n1');
  assert.equal(out('total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)'), '10');
});

test('if / elif / else and comparisons', () => {
  assert.equal(out('if 5 > 3:\n    print("yes")'), 'yes');
  assert.equal(out('if 2 > 3:\n    print("yes")\nelse:\n    print("no")'), 'no');
  assert.equal(out('age = 7\nif age < 5:\n    print("a")\nelif age < 10:\n    print("b")\nelse:\n    print("c")'), 'b');
  assert.equal(out('print(3 == 3, 3 != 3, 2 <= 2, 1 < 2 < 3)'), 'True False True True');
  assert.equal(out('print(True and False, True or False, not True)'), 'False True False');
  assert.equal(out('print("cat" == "cat")'), 'True');
});

test('lists: index, append, pop, len, loop, sum/max/min', () => {
  const src = 'fruits = ["apple", "pear"]\nfruits.append("plum")\nprint(fruits[0], len(fruits))\nfor f in fruits:\n    print(f)\nprint(fruits)';
  assert.equal(out(src), "apple 3\napple\npear\nplum\n['apple', 'pear', 'plum']");
  assert.equal(out('n = [3, 9, 4]\nprint(sum(n), max(n), min(n))'), '16 9 3');
  assert.equal(out('n = [1, 2]\nn[0] = 5\nprint(n.pop(), n)'), '2 [5]');
  assert.equal(out('print(2 in [1, 2])'), 'True');
});

test('def: commands, inputs and return', () => {
  assert.equal(out('def hop():\n    print("hop!")\nhop()\nhop()'), 'hop!\nhop!');
  assert.equal(out('def hi(name):\n    print("Hi " + name)\nhi("Ava")'), 'Hi Ava');
  assert.equal(out('def double(n):\n    return n * 2\nprint(double(4))'), '8');
  assert.equal(out('def f():\n    x = 1\nx = 5\nf()\nprint(x)'), '5', 'names inside a def stay inside');
  assert.equal(out('def nothing():\n    pass\nprint(nothing())'), 'None');
});

test('kid-friendly errors', () => {
  assert.match(err('print(hi)'), /does not know "hi".*quotes/);
  assert.match(err('print hi'), /quotes/);
  assert.match(err('Print("hi")'), /small p/);
  assert.match(err('print("hi"'), /missing.*\)/);
  assert.match(err('print("hi)'), /needs a " at the end/);
  assert.match(err('print("I am " + 7)'), /str\(\)/);
  assert.match(err('for i in range(3):\nprint(i)'), /move in/);
  assert.match(err('for i in range(3)\n    print(i)'), /: at the end/);
  assert.match(err('x = 3\nif x = 3:\n    print(x)'), /==/);
  assert.match(err('while True:\n    pass'), /forever/);
  assert.match(err('print(5 // 0)'), /0/);
  assert.match(err('print([1][3])'), /no spot/);
  assert.match(err('  print("x")'), /moved in|line up/);
  const r = runPython('print("a")\nprint(b)');
  assert.deepEqual(r.output, ['a'], 'lines before the mistake still print');
  assert.equal(r.error?.line, 2);
  assert.equal(outputText(r).split('\n')[1].startsWith('Oops:'), true);
});

test('the bee moves, turns, bumps and finds the flower', () => {
  const world: BeeWorld = { size: 5, start: { x: 0, y: 4, dir: 0 }, flower: { x: 2, y: 2 }, rocks: [{ x: 1, y: 4 }] };
  const r = runPython('bee.forward()\nbee.forward()\nbee.right()\nbee.forward(2)', world);
  assert.equal(r.error, null);
  assert.equal(r.onFlower, true);
  assert.deepEqual(r.bee.map((b) => b.did), ['start', 'move', 'move', 'turn', 'move', 'move']);
  const bump = runPython('bee.right()\nbee.forward()', world);
  assert.equal(bump.bee[2].did, 'bump', 'a rock stops the bee');
  assert.equal(bump.onFlower, false);
  const edge = runPython('bee.left()\nbee.forward()', world);
  assert.equal(edge.bee[2].did, 'bump', 'the edge stops the bee');
  const loop = runPython('for i in range(2):\n    bee.forward()\nbee.right()\nbee.forward(2)', world);
  assert.equal(loop.onFlower, true);
  assert.match(runPython('bee.fly()', world).error!.message, /forward\(\), left\(\) and right\(\)/);
  assert.match(runPython('bee.forward()').error!.message, /bee/);
});

test('f-strings: names and sums inside { }', () => {
  assert.equal(out('name = "Ava"\nage = 9\nprint(f"Hi {name}, next year you will be {age + 1}!")'), 'Hi Ava, next year you will be 10!');
  assert.equal(out("print(f'{3 * 4} cookies')"), '12 cookies');
  assert.equal(out('print(f"{{braces}}")'), '{braces}');
  assert.equal(out('for i in range(2):\n    print(f"Lap {i}")'), 'Lap 0\nLap 1');
  assert.match(err('print(f"Hi {name}")'), /does not know "name"/);
  assert.match(err('print(f"Hi {")'), /needs a \}/);
});

test('while loops: counting games', () => {
  assert.equal(out('n = 1\nwhile n < 20:\n    n = n * 2\nprint(n)'), '32');
  assert.equal(out('lives = 3\nwhile lives > 0:\n    print("lives:", lives)\n    lives -= 1\nprint("game over")'), 'lives: 3\nlives: 2\nlives: 1\ngame over');
});

test('dictionaries: make, look up, change, add, loop, len, in, keys, values, get', () => {
  const src = 'pets = {"cat": 2, "dog": 1}\npets["fish"] = 5\npets["cat"] += 1\nprint(pets["cat"], len(pets))\nfor p in pets:\n    print(p, pets[p])\nprint("dog" in pets, "cow" in pets)\nprint(pets)\nprint(pets.keys(), sum(pets.values()), pets.get("cow", 0))';
  assert.equal(out(src), "3 3\ncat 3\ndog 1\nfish 5\nTrue False\n{'cat': 3, 'dog': 1, 'fish': 5}\n['cat', 'dog', 'fish'] 9 0");
  assert.match(err('d = {"a": 1}\nprint(d["b"])'), /no key 'b'/);
  assert.match(err('d = {"a" 1}'), /:/);
  assert.equal(out('d = {}\nprint(len(d), d)'), '0 {}');
});
