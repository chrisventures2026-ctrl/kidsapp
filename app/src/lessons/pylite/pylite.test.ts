import { describe, expect, it } from 'vitest';
import { run, type Level, type Program } from '../../engines/robotEngine';
import { blocksFromPython, checkSyntax, contentCheckRunner, pythonFromBlocks, runChecks, runPython } from './index';
import { tokenize } from './tokenizer';

const out = (src: string) => {
  const r = runPython(src);
  if (r.error) throw new Error(r.error.text);
  return r.output;
};
const err = (src: string, opts = {}) => runPython(src, opts).error?.text;

describe('tokenizer', () => {
  it('emits INDENT and DEDENT around a block', () => {
    const kinds = tokenize('if x:\n    y = 1\nz = 2\n').map((t) => t.kind);
    expect(kinds).toEqual(['NAME', 'NAME', 'OP', 'NEWLINE', 'INDENT', 'NAME', 'OP', 'NUMBER', 'NEWLINE', 'DEDENT', 'NAME', 'OP', 'NUMBER', 'NEWLINE', 'EOF']);
  });
  it('skips blank lines and comments, joins lines inside brackets', () => {
    const toks = tokenize('# hi\n\nnums = [1,\n  2]  # two\n');
    expect(toks.filter((t) => t.kind === 'NEWLINE')).toHaveLength(1);
    expect(toks.find((t) => t.kind === 'INDENT')).toBeUndefined();
  });
  it('reports badly lined-up indents', () => {
    expect(err('if True:\n    x = 1\n  y = 2')).toMatch(/^Line 3: The spaces at the start of this line don't line up/);
  });
  it('explains curly quotes from the iPad keyboard', () => {
    expect(err('print(“hi”)')).toMatch(/^Line 1: This line has curly quotes/);
  });
  it('reports an unclosed string', () => {
    expect(err('x = 1\nprint("hi)')).toBe('Line 2: This string is missing its closing quote (").');
  });
});

describe('values and operators', () => {
  it('prints ints, floats, bools and None like Python', () => {
    expect(out('print(1, 2.0, 0.1 + 0.2, True, None, -0.5, 1e20, 0.00001)')).toEqual(['1 2.0 0.30000000000000004 True None -0.5 1e+20 1e-05']);
  });
  it('does Python division, floor division, modulo and powers', () => {
    expect(out('print(7 / 2, 7 // 2, -7 // 2, -7 % 3, 7 % -3, 2 ** 10, 2 ** -1, 10 / 5)')).toEqual(['3.5 3 -4 2 -2 1024 0.5 2.0']);
  });
  it('follows precedence (-2 ** 2, mixed ops)', () => {
    expect(out('print(-2 ** 2, 2 + 3 * 4, (2 + 3) * 4, 2 ** 3 ** 2)')).toEqual(['-4 14 20 512']);
  });
  it('compares, chains comparisons and short-circuits and/or', () => {
    expect(out('x = 5\nprint(1 < x < 10, x == 5.0, "a" < "b", 0 or "y", 3 and 4, not x, [1, 2] == [1, 2])')).toEqual(['True True True y 4 False True']);
  });
  it('supports in, not in and is None', () => {
    expect(out('print(2 in [1, 2], "ell" in "hello", "z" not in "abc", 3 in range(5), None is None, 1 is not None)')).toEqual(['True True True True True True']);
  });
  it('repeats strings and lists with *', () => {
    expect(out('print("ab" * 3, [0] * 3, 2 * "x")')).toEqual(['ababab [0, 0, 0] xx']);
  });
  it('uses repr inside containers', () => {
    expect(out(`print(["a", 1, 2.5, None, (1,), {"k": "v"}], "it's")`)).toEqual([`['a', 1, 2.5, None, (1,), {'k': 'v'}] it's`]);
  });
});

describe('strings and f-strings', () => {
  it('formats {name} and {expr}', () => {
    expect(out('name = "Pip"\nscore = 7\nprint(f"{name} has {score * 2} points")')).toEqual(['Pip has 14 points']);
  });
  it('supports format specs and {{ }}', () => {
    expect(out('x = 3.14159\nprint(f"{x:.2f} {42:5d}|{\'hi\':>4}|{0.25:.0%} {{ok}} {1234567:,}")')).toEqual(['3.14    42|  hi|25% {ok} 1,234,567']);
  });
  it('has common string methods', () => {
    expect(out('s = "  Hello World  "\nprint(s.strip().lower(), s.split(), "-".join(["a", "b"]), "abc".upper(), "a,b".split(","), "hi".replace("h", "H"))')).toEqual([
      "hello world ['Hello', 'World'] a-b ABC ['a', 'b'] Hi",
    ]);
  });
  it('indexes and slices strings', () => {
    expect(out('w = "python"\nprint(w[0], w[-1], w[1:4], w[::-1], len(w))')).toEqual(['p n yth nohtyp 6']);
  });
});

describe('lists, dicts and builtins', () => {
  it('indexes, slices and mutates lists', () => {
    expect(out('a = [3, 1, 2]\na.append(5)\na[0] = 9\nprint(a, a[-1], a[1:3], a[::2], len(a))\nprint(a.pop(), a)')).toEqual([
      '[9, 1, 2, 5] 5 [1, 2] [9, 2] 4',
      '5 [9, 1, 2]',
    ]);
  });
  it('has sum, min, max, sorted, range, abs, round, str, int, float', () => {
    expect(out('n = [4, 2, 8]\nprint(sum(n), min(n), max(n), sorted(n), sorted(n, reverse=True), list(range(2, 10, 3)))')).toEqual(['14 2 8 [2, 4, 8] [8, 4, 2] [2, 5, 8]']);
    expect(out('print(abs(-3), round(2.5), round(3.5), round(2.675, 2), str(5) + "!", int("42") + 1, float("1.5"), int(3.9), max(3, 7, 1))')).toEqual([
      '3 2 4 2.67 5! 43 1.5 3 7',
    ]);
  });
  it('gets and sets dict keys, loops over items', () => {
    expect(out('ages = {"cat": 3}\nages["dog"] = 5\nages["cat"] += 1\nfor k, v in ages.items():\n    print(k, v)\nprint(ages.get("fox", 0), list(ages.keys()), len(ages), "dog" in ages)')).toEqual([
      'cat 4',
      'dog 5',
      "0 ['cat', 'dog'] 2 True",
    ]);
  });
  it('supports list comprehensions, enumerate and zip', () => {
    expect(out('print([x * x for x in range(6) if x % 2 == 0])\nfor i, c in enumerate("ab"):\n    print(i, c)\nprint(list(zip([1, 2], "xy")))')).toEqual([
      '[0, 4, 16]',
      '0 a',
      '1 b',
      "[(1, 'x'), (2, 'y')]",
    ]);
  });
  it('prints with sep and end', () => {
    expect(out('print("a", "b", sep="-", end="")\nprint("!")\nprint()')).toEqual(['a-b!', '']);
  });
  it('swaps with tuple unpacking', () => {
    expect(runPython('a = 1\nb = 2\na, b = b, a').vars).toEqual({ a: '2', b: '1' });
  });
});

describe('control flow', () => {
  it('runs if / elif / else', () => {
    const src = (t: number) => `t = ${t}\nif t > 25:\n    print("hot")\nelif t > 15:\n    print("warm")\nelse:\n    print("cold")`;
    expect([out(src(30)), out(src(20)), out(src(5))]).toEqual([['hot'], ['warm'], ['cold']]);
  });
  it('runs while with break and for with continue', () => {
    expect(out('n = 0\nwhile True:\n    n += 1\n    if n == 3:\n        break\nprint(n)\nfor i in range(5):\n    if i % 2:\n        continue\n    print(i)')).toEqual(['3', '0', '2', '4']);
  });
  it('allows a one-line body after the colon', () => {
    expect(out('if True: print("yes")\nfor i in range(2): print(i)')).toEqual(['yes', '0', '1']);
  });
  it('a ternary picks a value', () => {
    expect(out('x = 4\nprint("even" if x % 2 == 0 else "odd")')).toEqual(['even']);
  });
});

describe('functions', () => {
  it('defines functions with defaults, keywords and return', () => {
    expect(out('def greet(name, times=1):\n    return (name + " ") * times\nprint(greet("hi"), greet("yo", times=2), greet("a", 3))')).toEqual(['hi  yo yo  a a a ']);
  });
  it('supports recursion', () => {
    expect(out('def fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\nprint(fib(10))')).toEqual(['55']);
  });
  it('keeps locals local and supports global', () => {
    const r = runPython('count = 0\ndef bump():\n    global count\n    count += 1\ndef local():\n    count = 99\n    return count\nbump()\nbump()\nx = local()');
    expect(r.error).toBeUndefined();
    expect(r.vars).toEqual({ count: '2', x: '99' });
  });
  it('explains using a global without the global line', () => {
    expect(err('count = 0\ndef bump():\n    count += 1\nbump()')).toMatch(/^Line 3: 'count' is used in this function before it gets a value/);
  });
  it('explains a missing argument', () => {
    expect(err('def double(x):\n    return x * 2\ndouble()')).toBe("Line 3: double() needs a value for 'x'.");
  });
  it('functions returning nothing give None', () => {
    expect(out('def f():\n    pass\nprint(f())')).toEqual(['None']);
  });
});

describe('friendly errors', () => {
  it("missing ':' on an if line", () => {
    expect(err('x = 3\ny = 4\nif x > y\n    print(x)')).toBe("Line 3: Python expected ':' at the end of the if line.");
  });
  it("missing ':' on def, for and while lines", () => {
    expect(err('def f()\n    pass')).toBe("Line 1: Python expected ':' at the end of the def line.");
    expect(err('for i in range(3)\n    pass')).toBe("Line 1: Python expected ':' at the end of the for line.");
    expect(err('while x\n    pass')).toBe("Line 1: Python expected ':' at the end of the while line.");
  });
  it('= instead of == in a condition', () => {
    expect(err('x = 1\nif x = 1:\n    pass')).toBe('Line 2: Use == to compare two things. A single = gives a value to a name.');
  });
  it('a block that is not indented', () => {
    expect(err('for i in range(3):\nprint(i)')).toBe('Line 2: The line after the for line needs to be indented (moved right by 4 spaces).');
  });
  it('an unexpected indent', () => {
    expect(err('x = 1\n    y = 2')).toMatch(/^Line 2: This line is indented/);
  });
  it('unknown names suggest a spelling', () => {
    expect(err('score = 5\nprint(scor)')).toBe("Line 2: Python doesn't know the name 'scor'. Did you mean 'score'?");
    expect(err('Print("hi")')).toMatch(/Did you mean 'print'\? Python cares about capital letters\./);
    expect(err('x = true')).toMatch(/Did you mean 'True'\?/);
  });
  it('adding a string and a number', () => {
    expect(err('age = 11\nprint("I am " + age)')).toMatch(/^Line 2: Python can't add a string and a number\. Use str\(\.\.\.\)/);
  });
  it('index out of range, empty list, missing key', () => {
    expect(err('a = [1, 2, 3]\nprint(a[3])')).toBe('Line 2: The list has 3 items, so [3] is outside it. Indexes go from 0 to 2.');
    expect(err('a = []\na[0]')).toBe('Line 2: The list is empty, so there is no item [0].');
    expect(err('d = {}\nd["x"]')).toMatch(/^Line 2: The dictionary has no key 'x'/);
  });
  it('divide by zero', () => {
    expect(err('print(1 / 0)')).toBe("Line 1: Python can't divide by zero.");
  });
  it('unsupported features say "not in Pip\'s Python yet"', () => {
    expect(err('import os')).toBe("Line 1: 'import' is not in Pip's Python yet.");
    expect(err('class A:\n    pass')).toBe("Line 1: 'class' is not in Pip's Python yet.");
    expect(err('try:\n    pass')).toBe("Line 1: 'try' is not in Pip's Python yet.");
  });
  it('input() is turned off', () => {
    expect(err('x = input("?")')).toMatch(/^Line 1: input\(\) is turned off/);
  });
  it('print without brackets', () => {
    expect(err('print "hi"')).toMatch(/^Line 1: Python expected '\(' after print/);
  });
  it('unclosed bracket points at the line that opened it', () => {
    expect(err('total = sum([1, 2\nprint(total)')).toBe("Line 1: A '[' was opened here but never closed. Add a ']'.");
  });
  it('capitalised keywords', () => {
    expect(err('If True:\n    pass')).toBe("Line 1: Python words are lowercase. Try 'if' instead of 'If'.");
  });
  it('wrong method names get a tip', () => {
    expect(err('a = []\na.push(1)')).toBe("Line 2: A list doesn't have '.push'. Did you mean .append(...)?");
  });
  it('break outside a loop', () => {
    expect(err('break')).toBe("Line 1: 'break' can only be used inside a loop.");
  });
  it('checkSyntax only parses', () => {
    expect(checkSyntax('print(1)')).toBeNull();
    expect(checkSyntax('if x\n  pass')?.line).toBe(1);
  });
});

describe('limits', () => {
  it('stops an endless loop calmly at the step limit', () => {
    const r = runPython('n = 0\nwhile True:\n    n += 1');
    expect(r.error?.message).toBe('Pip stopped your program after 10,000 steps. Is there a loop that never ends?');
    expect(r.stepCount).toBe(10_001);
  });
  it('honours a custom maxSteps', () => {
    expect(runPython('for i in range(100):\n    pass', { maxSteps: 50 }).error?.message).toMatch(/after 50 steps/);
  });
  it('stops huge comprehensions and sums too', () => {
    expect(runPython('x = sum(range(10 ** 9))').error?.message).toMatch(/Pip stopped your program/);
  });
  it('stops runaway recursion', () => {
    expect(err('def f(n):\n    return f(n + 1)\nf(0)')).toBe("Line 2: The function 'f' called itself too many times (more than 100), so Pip stopped it. Does it have a stopping case?");
  });
  it('keeps the output it printed before an error', () => {
    const r = runPython('print("one")\nprint(1 / 0)');
    expect(r.output).toEqual(['one']);
    expect(r.error?.line).toBe(2);
  });
});

describe('steps (step-through mode)', () => {
  it('records each statement with the variables before it runs', () => {
    const r = runPython('x = 1\nfor i in range(2):\n    x = x * 3\nprint(x)');
    expect(r.steps.map((s) => s.line)).toEqual([1, 2, 3, 2, 3, 4]);
    expect(r.steps[0]!.vars).toEqual({});
    expect(r.steps[5]!.out).toBe(0);
    expect(r.steps[2]!.vars).toEqual({ x: '1', i: '0' });
    expect(r.steps[5]!.vars).toEqual({ x: '9', i: '1' });
  });
  it('shows function locals while inside a call', () => {
    const r = runPython('def add(a, b):\n    total = a + b\n    return total\ns = add(2, 3)');
    const inside = r.steps.find((s) => s.line === 3)!;
    expect(inside.vars).toMatchObject({ a: '2', b: '3', total: '5' });
  });
});

const corridor: Level = { width: 4, height: 2, walls: [{ x: 1, y: 1 }], start: { x: 0, y: 0, dir: 'E' }, goal: { x: 3, y: 0 } };

describe('robot API', () => {
  it('records moves as a Program the engine replays to the goal', () => {
    const r = runPython('while not at_goal():\n    step()', { robot: corridor });
    expect(r.error).toBeUndefined();
    expect(r.robotProgram).toEqual([{ type: 'STEP_FORWARD' }, { type: 'STEP_FORWARD' }, { type: 'STEP_FORWARD' }]);
    expect(r.robot).toEqual({ x: 3, y: 0, dir: 'E', atGoal: true });
    expect(run(corridor, r.robotProgram!, '7-8').success).toBe(true);
  });
  it('senses walls and turns', () => {
    const r = runPython('turn_right()\nprint(wall_ahead())\nturn_left()\nprint(wall_ahead())', { robot: corridor });
    expect(r.output).toEqual(['False', 'False']);
    const r2 = runPython('step()\nturn_right()\nprint(wall_ahead())', { robot: corridor });
    expect(r2.output).toEqual(['True']);
    expect(r2.robotLines).toEqual([1, 2]);
  });
  it('bumping a wall is a calm error and the engine sees the same bump', () => {
    const r = runPython('step()\nturn_right()\nstep()', { robot: corridor });
    expect(r.error?.text).toBe('Line 3: Pip bumped into a wall. Check the turns before this step.');
    expect(run(corridor, r.robotProgram!, '7-8').failure?.reason).toBe('HIT_WALL');
  });
  it('stepping off the board', () => {
    expect(err('turn_left()\nstep()', { robot: corridor })).toBe('Line 2: Pip tried to step off the edge of the board.');
  });
  it('an endless robot loop stops at the engine move limit', () => {
    expect(err('while True:\n    turn_left()', { robot: corridor })).toMatch(/Pip has made 200 moves/);
  });
  it('robot names are unknown without a board', () => {
    expect(err('step()')).toBe("Line 1: step() only works in lessons with Pip's board.");
  });
});

describe('blocks ↔ Python', () => {
  const programs: Program[] = [
    [{ type: 'STEP_FORWARD' }, { type: 'TURN_LEFT' }, { type: 'TURN_RIGHT' }],
    [{ type: 'LOOP', times: 3, body: [{ type: 'STEP_FORWARD' }, { type: 'LOOP', times: 2, body: [{ type: 'TURN_LEFT' }] }] }],
    [{ type: 'IF_OBSTACLE', then: [{ type: 'TURN_RIGHT' }], else: [{ type: 'STEP_FORWARD' }] }],
    [{ type: 'LOOP', times: 4, body: [{ type: 'IF_OBSTACLE', then: [{ type: 'TURN_LEFT' }], else: [] }, { type: 'STEP_FORWARD' }] }],
    [{ type: 'LOOP', times: 2, body: [] }],
    [],
  ];
  it('round-trips every block program through Python', () => {
    for (const p of programs) expect(blocksFromPython(pythonFromBlocks(p)).program).toEqual(p);
  });
  it('writes readable Python', () => {
    expect(pythonFromBlocks(programs[1]!)).toBe('for i in range(3):\n    step()\n    for j in range(2):\n        turn_left()');
    expect(pythonFromBlocks(programs[2]!)).toBe('if wall_ahead():\n    turn_right()\nelse:\n    step()');
  });
  it('reads "if not wall_ahead()" as a swapped IF block', () => {
    expect(blocksFromPython('if not wall_ahead():\n    step()').program).toEqual([{ type: 'IF_OBSTACLE', then: [], else: [{ type: 'STEP_FORWARD' }] }]);
  });
  it('explains lines the blocks cannot show', () => {
    expect(blocksFromPython('step()\nx = 1').error?.text).toMatch(/^Line 2: The blocks can't show this line yet/);
    expect(blocksFromPython('for i in range(9):\n    step()').error?.text).toBe('Line 1: A repeat block can repeat 1 to 5 times.');
    expect(blocksFromPython('while True:\n    step()').program).toBeNull();
  });
  it('Python from blocks runs to the same place as the engine', () => {
    const p: Program = [{ type: 'LOOP', times: 3, body: [{ type: 'STEP_FORWARD' }] }];
    const py = runPython(pythonFromBlocks(p), { robot: corridor });
    const eng = run(corridor, p, '7-8');
    expect(py.robot).toMatchObject({ x: eng.final.x, y: eng.final.y, atGoal: true });
  });
});

describe('codeLab checks', () => {
  const code = 'def double(x):\n    return x * 2\nscore = 10\nname = "Pip"\nprint("hi")\nprint("there")';
  it('compares output, call results and variables (str or repr)', () => {
    const r = runChecks(code, [
      { expectOutput: 'hi\nthere\n' },
      { call: 'double(4)', expectOutput: '8' },
      { expectVar: { name: 'score', value: '10' } },
      { expectVar: { name: 'name', value: 'Pip' } },
      { expectVar: { name: 'name', value: "'Pip'" } },
      { call: 'double(2)', expectOutput: '5' },
    ]);
    expect(r.results.map((x) => x.pass)).toEqual([true, true, true, true, true, false]);
    expect(r.results[1]!.label).toBe('double(4) gives 8');
    expect(r.allPass).toBe(false);
  });
  it('a call that prints is compared on what it printed', () => {
    expect(runChecks('def hello():\n    print("hello")', [{ call: 'hello()', expectOutput: 'hello' }]).allPass).toBe(true);
  });
  it('robot lessons always check the goal; reach_goal is the same check', () => {
    const ok = runChecks('for i in range(3):\n    step()', [], corridor);
    expect(ok.results).toEqual([{ label: 'Pip reaches the star', pass: true }]);
    expect(ok.robotRun?.success).toBe(true);
    const short = runChecks('step()', [{ call: 'reach_goal' }], corridor);
    expect(short.results).toEqual([{ label: 'Pip reaches the star', pass: false }]);
  });
  it('every check fails when the program has an error', () => {
    expect(contentCheckRunner('print(1 / 0)', [{ expectOutput: '1' }, { call: 'len([])' }])).toEqual([false, false]);
  });
});
