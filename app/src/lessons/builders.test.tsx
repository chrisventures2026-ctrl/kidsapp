import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Activity } from '../contracts';
import { classify, RED_BALL } from '../engines/classifier';
import { run, toPseudocode, type Level, type Program } from '../engines/robotEngine';
import BlockCode from './BlockCode';
import ChartLab, { defaultMeanMedian } from './ChartLab';
import FactCheck, { checkPicks } from './FactCheck';
import { accuracyPercent, confusionMatrix, isUnbalanced, knnClassify, mean, meanIsPulled, median } from './knn';
import {
  bfsPath,
  blockRunMessage,
  countBlocks,
  getAt,
  insertBlock,
  newBlock,
  pathToProgram,
  pythonLineMap,
  removeAt,
  runCounts,
  setLoopTimes,
} from './maze';
import PromptLab, { answerKey } from './PromptLab';
import SillinessDial from './SillinessDial';
import Spinner from './Spinner';
import TeachPip from './TeachPip';
import TrainModel, { BALANCE_NUDGE } from './TrainModel';
import TrendLine, { cupChoices } from './TrendLine';

afterEach(cleanup);

type Of<T extends Activity['type']> = Extract<Activity, { type: T }>;
const base = { host: 'pip' as const, reducedMotion: true, division: 'builders' as const };
const click = (label: string | RegExp) => fireEvent.click(screen.getByLabelText(label));

// 5×3 maze, wall in the top row: Pip must go around.
const maze: Level = { width: 5, height: 3, walls: [{ x: 2, y: 0 }], start: { x: 0, y: 0, dir: 'E' }, goal: { x: 4, y: 0 } };
const line: Level = { width: 4, height: 1, walls: [], start: { x: 0, y: 0, dir: 'E' }, goal: { x: 3, y: 0 } };

describe('maze helpers', () => {
  it('BFS finds a shortest path around the wall and its program reaches the goal', () => {
    const p = bfsPath(maze)!;
    expect(p[0]).toEqual({ x: 0, y: 0 });
    expect(p[p.length - 1]).toEqual({ x: 4, y: 0 });
    expect(p.length - 1).toBe(6);
    const prog = pathToProgram(p, 'E');
    const r = run(maze, prog, '7-8');
    expect(r.success).toBe(true);
    expect(runCounts(maze, r).steps).toBe(6);
  });
  it('BFS returns null when the goal is walled off', () => {
    const shut: Level = { ...line, width: 3, walls: [{ x: 1, y: 0 }], goal: { x: 2, y: 0 } };
    expect(bfsPath(shut)).toBeNull();
  });
  it('pathToProgram turns around with two right turns', () => {
    expect(pathToProgram([{ x: 1, y: 0 }, { x: 0, y: 0 }], 'E')).toEqual([{ type: 'TURN_RIGHT' }, { type: 'TURN_RIGHT' }, { type: 'STEP_FORWARD' }]);
  });
  it('edits the program tree: insert into Repeat and IF bodies, remove, loop times 2–5', () => {
    let { program, path } = insertBlock([], null, newBlock('LOOP'));
    ({ program } = insertBlock(program, { path, branch: 'body' }, newBlock('STEP_FORWARD')));
    const ins = insertBlock(program, null, newBlock('IF_OBSTACLE'));
    program = ins.program;
    ({ program } = insertBlock(program, { path: ins.path, branch: 'then' }, newBlock('TURN_LEFT')));
    ({ program } = insertBlock(program, { path: ins.path, branch: 'else' }, newBlock('STEP_FORWARD')));
    expect(countBlocks(program)).toBe(5);
    expect(getAt(program, [1, 0, 0])).toEqual({ type: 'TURN_LEFT' });
    expect(getAt(program, [1, 1, 0])).toEqual({ type: 'STEP_FORWARD' });
    program = setLoopTimes(program, [0], 9);
    expect((program[0] as { times: number }).times).toBe(5);
    program = setLoopTimes(program, [0], 1);
    expect((program[0] as { times: number }).times).toBe(2);
    program = removeAt(program, [1, 0, 0]);
    expect(countBlocks(program)).toBe(4);
  });
  it('python line map matches toPseudocode lines', () => {
    const prog: Program = [
      { type: 'LOOP', times: 2, body: [{ type: 'STEP_FORWARD' }] },
      { type: 'IF_OBSTACLE', then: [{ type: 'TURN_LEFT' }], else: [{ type: 'STEP_FORWARD' }] },
    ];
    const lines = toPseudocode(prog, 'python').split('\n');
    const m = pythonLineMap(prog);
    expect(lines[m.get('0')!]).toBe('for _ in range(2):');
    expect(lines[m.get('0.0')!]).toBe('    step_forward()');
    expect(lines[m.get('1')!]).toBe('if obstacle_ahead():');
    expect(lines[m.get('1.0.0')!]).toBe('    turn_left()');
    expect(lines[m.get('1.1.0')!]).toBe('    step_forward()');
  });
  it('calm run copy names the step and never says wrong', () => {
    const r = run(maze, [{ type: 'STEP_FORWARD' }, { type: 'STEP_FORWARD' }], '7-8');
    const msg = blockRunMessage(r);
    expect(msg.text).toBe('Oops! Pip bumped a wall at step 2. Which block should change?');
    expect(msg.text).not.toMatch(/wrong/i);
  });
});

describe('knn + chart maths', () => {
  const train = [
    { classId: 'cat', features: [0, 0] },
    { classId: 'cat', features: [1, 0] },
    { classId: 'cat', features: [0, 1] },
    { classId: 'dog', features: [10, 10] },
    { classId: 'dog', features: [9, 10] },
  ];
  it('classifies by the 3 nearest with a confidence %', () => {
    expect(knnClassify(train, [0.5, 0.5])).toMatchObject({ classId: 'cat', confidence: 100 });
    const g = knnClassify(train, [8, 8])!;
    expect(g.classId).toBe('dog');
    expect(g.confidence).toBe(67);
    expect(knnClassify([], [1])).toBeNull();
  });
  it('breaks vote ties by the closest example', () => {
    const two = [
      { classId: 'a', features: [0] },
      { classId: 'b', features: [3] },
    ];
    expect(knnClassify(two, [2], 2)!.classId).toBe('b');
  });
  it('confusion matrix, accuracy and balance', () => {
    const pairs = [
      { actual: 'cat', predicted: 'cat' },
      { actual: 'cat', predicted: 'dog' },
      { actual: 'dog', predicted: 'dog' },
      { actual: 'dog', predicted: 'dog' },
    ];
    expect(confusionMatrix(['cat', 'dog'], pairs)).toEqual([
      [1, 1],
      [0, 2],
    ]);
    expect(accuracyPercent(pairs)).toBe(75);
    expect(accuracyPercent([])).toBeNull();
    expect(isUnbalanced([6, 2])).toBe(true);
    expect(isUnbalanced([3, 2])).toBe(false);
    expect(isUnbalanced([4, 4, 4])).toBe(false);
  });
  it('mean and median', () => {
    expect(mean([2, 4, 9])).toBe(5);
    expect(median([9, 2, 4])).toBe(4);
    expect(median([1, 2, 3, 10])).toBe(2.5);
    expect(mean([])).toBeNull();
    expect(median([])).toBeNull();
    expect(meanIsPulled([3, 4, 4, 5, 40])).toBe(true);
    expect(meanIsPulled([3, 4, 5])).toBe(false);
    expect(defaultMeanMedian([3, 4, 4, 5, 40]).correct).toEqual(['median']);
  });
  it('cup choices are three distinct numbers including the answer', () => {
    for (const n of [0, 1, 5, 40]) {
      const c = cupChoices(n);
      expect(new Set(c).size).toBe(3);
      expect(c).toContain(n);
    }
  });
});

describe('BlockCode', () => {
  const act = (over: Partial<Of<'blockCode'>>): Of<'blockCode'> => ({
    type: 'blockCode',
    mode: 'build',
    prompt: 'Help Pip reach the star.',
    level: maze,
    palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP', 'IF_OBSTACLE'],
    maxBlocks: 12,
    hint: 'Go around the wall.',
    ...over,
  });

  it('build: bumps calmly, hint after 2 misses, then succeeds and completes', () => {
    const speak = vi.fn();
    const onComplete = vi.fn();
    render(<BlockCode {...base} activity={act({})} speak={speak} onComplete={onComplete} />);
    click('Add Step forward');
    click('Add Step forward');
    click('Go');
    expect(speak).toHaveBeenCalledWith('Oops! Pip bumped a wall at step 2. Which block should change?');
    click('Go');
    expect(screen.getAllByText(/Go around the wall\./).length).toBeGreaterThan(0);
    click('Clear');
    for (const b of ['Step forward', 'Turn right', 'Step forward', 'Turn left', 'Step forward', 'Step forward', 'Step forward', 'Turn left', 'Step forward']) click(`Add ${b}`);
    click('Go');
    expect(speak).toHaveBeenCalledWith('Pip reached the star! Your code works.');
    expect(screen.getByTestId('pip-token').dataset.x).toBe('4');
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 1, attempts: 3, answer: undefined, correct: false });
    expect(document.body.textContent).not.toMatch(/wrong/i);
  });

  it('build: tapping Repeat puts blocks inside it; times change; code view shows Python', () => {
    const onComplete = vi.fn();
    render(<BlockCode {...base} activity={act({ level: line, codeView: true })} speak={() => {}} onComplete={onComplete} />);
    click('Add Repeat');
    click('Add Step forward'); // goes inside the Repeat
    click('More times');
    expect(screen.getByTestId('code-view').textContent).toBe('for _ in range(3):    step_forward()');
    click('Go');
    expect(screen.getByTestId('pip-token').dataset.x).toBe('3');
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 1, answer: undefined, correct: true });
  });

  it('fix: remove the bug block, then Go succeeds', () => {
    const onComplete = vi.fn();
    const program: Program = [{ type: 'STEP_FORWARD' }, { type: 'TURN_LEFT' }, { type: 'STEP_FORWARD' }, { type: 'STEP_FORWARD' }];
    render(<BlockCode {...base} activity={act({ mode: 'fix', level: line, program, bugPaths: [1] })} speak={() => {}} onComplete={onComplete} />);
    click('Go');
    expect(screen.getAllByText(/Pip reached the edge at step 3/).length).toBeGreaterThan(0);
    click('Turn left, block 2');
    click('Remove block');
    click('Go');
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 2, answer: undefined, correct: false });
  });

  it('fix: tap a block, then a palette block replaces it', () => {
    const program: Program = [{ type: 'TURN_LEFT' }, { type: 'STEP_FORWARD' }, { type: 'STEP_FORWARD' }, { type: 'STEP_FORWARD' }];
    render(<BlockCode {...base} activity={act({ mode: 'fix', level: line, program, codeView: true })} speak={() => {}} onComplete={() => {}} />);
    click('Turn left, block 1');
    click('Add Step forward');
    expect(screen.getByTestId('code-view').textContent).toBe('step_forward()'.repeat(4));
  });

  it('watch: predict the end cell', () => {
    const onComplete = vi.fn();
    const { container } = render(
      <BlockCode
        {...base}
        activity={act({ mode: 'watch', level: line, program: [{ type: 'STEP_FORWARD' }, { type: 'STEP_FORWARD' }], choices: [{ x: 1, y: 0 }, { x: 2, y: 0 }] })}
        speak={() => {}}
        onComplete={onComplete}
      />,
    );
    fireEvent.click(container.querySelector('[data-cell="1,0"]')!);
    expect(screen.getAllByText(/Pip stopped somewhere else/).length).toBeGreaterThan(0);
    fireEvent.click(container.querySelector('[data-cell="2,0"]')!);
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 2, answer: '1,0', correct: false });
  });

  it("compareHelper: shows the helper's steps and asks which path is shorter", () => {
    const onComplete = vi.fn();
    render(<BlockCode {...base} activity={act({ compareHelper: true })} speak={() => {}} onComplete={onComplete} />);
    // A longer route through the bottom row: 8 steps.
    for (const b of ['Turn right', 'Step forward', 'Step forward', 'Turn left', 'Step forward', 'Step forward', 'Step forward', 'Step forward', 'Turn left', 'Step forward', 'Step forward']) click(`Add ${b}`);
    click('Go');
    click("Meet Pip's helper");
    expect(screen.getByTestId('helper-compare').textContent).toContain("Pip's helper took 6 steps. You took 8.");
    expect(document.querySelectorAll('[data-route="helper"], [data-route="both"]').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByTestId('q-mine'));
    fireEvent.click(screen.getByTestId('q-helper'));
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 1, answer: 'mine', correct: true });
  });
});

describe('Builders activities', () => {
  it('Spinner: guess, spin to the end, tallies add up', () => {
    const onComplete = vi.fn();
    render(<Spinner {...base} activity={{ type: 'spinner', prompt: 'Spin!', counts: { SUNNY: 6, RAINY: 3, CLOUDY: 1 }, spins: 20, explain: 'More spins, closer to the wheel.' }} speak={() => {}} onComplete={onComplete} />);
    fireEvent.click(screen.getByTestId('guess-SUNNY'));
    click('Spin');
    click('Spin 10 times');
    click('Spin 10 times');
    expect(screen.getByTestId('spin-count').textContent).toBe('20 / 20 spins');
    const sum = ['SUNNY', 'RAINY', 'CLOUDY'].reduce((n, w) => n + Number(screen.getByTestId(`tally-${w}`).dataset.count), 0);
    expect(sum).toBe(20);
    click('Done');
    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({ answer: 'SUNNY', correct: true, attempts: 20 }));
  });

  it('TrendLine: place the points, line appears, answer the prediction', () => {
    const onComplete = vi.fn();
    const points = [
      { tempF: 60, cups: 10 },
      { tempF: 70, cups: 20 },
      { tempF: 80, cups: 30 },
    ];
    render(<TrendLine {...base} activity={{ type: 'trendLine', prompt: 'Lemonade!', points, predictAtF: 90, unit: 'F', explain: 'Hotter days sell more.' }} speak={() => {}} onComplete={onComplete} />);
    expect(screen.queryByTestId('trend-line')).toBeNull();
    points.forEach((_, i) => fireEvent.click(screen.getByTestId(`point-${i}`)));
    expect(screen.getByTestId('trend-line')).toBeTruthy();
    fireEvent.click(screen.getByTestId('cups-40'));
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 1, answer: '40', correct: true });
    click('Celsius');
    expect(screen.getByText(/About how many cups at 32°C/)).toBeTruthy();
  });

  const pool = [
    { id: 'c1', picture: 'cat', label: 'cat', classId: 'cat', features: [0, 0] },
    { id: 'c2', picture: 'cat', label: 'cat', classId: 'cat', features: [1, 0] },
    { id: 'c3', picture: 'cat', label: 'cat', classId: 'cat', features: [0, 1] },
    { id: 'c4', picture: 'cat', label: 'cat', classId: 'cat', features: [1, 1] },
    { id: 'd1', picture: 'dog', label: 'dog', classId: 'dog', features: [10, 10] },
    { id: 'd2', picture: 'dog', label: 'dog', classId: 'dog', features: [9, 10] },
    { id: 'd3', picture: 'dog', label: 'dog', classId: 'dog', features: [10, 9] },
  ];
  const tm = (over: Partial<Of<'trainModel'>> = {}): Of<'trainModel'> => ({
    type: 'trainModel',
    prompt: 'Teach cats and dogs.',
    classes: [
      { id: 'cat', picture: 'cat', label: 'Cat' },
      { id: 'dog', picture: 'dog', label: 'Dog' },
    ],
    pool,
    tests: [
      { id: 't1', picture: 'cat', label: 'cat', classId: 'cat', features: [0.5, 0.5] },
      { id: 't2', picture: 'dog', label: 'dog', classId: 'dog', features: [9, 9] },
    ],
    minPerClass: 1,
    explain: 'The model found a pattern.',
    ...over,
  });
  const put = (id: string, cls: string) => {
    fireEvent.click(screen.getByTestId(`pool-${id}`));
    fireEvent.click(screen.getByTestId(`put-${cls}`));
  };

  it('TrainModel: sort, train, test with confidence, matrix + accuracy, saves the model', () => {
    const onComplete = vi.fn();
    const saveWork = vi.fn();
    render(<TrainModel {...base} activity={tm({ showMatrix: true })} speak={() => {}} onComplete={onComplete} saveWork={saveWork} />);
    put('c1', 'dog'); // calm look-again
    expect(screen.getAllByText(/Let's look again/).length).toBeGreaterThan(0);
    put('c1', 'cat');
    put('c2', 'cat');
    put('d1', 'dog');
    put('d2', 'dog');
    click('Train');
    expect(screen.getByTestId('test-t1').dataset.guess).toBe('cat');
    expect(screen.getByTestId('test-t2').dataset.guess).toBe('dog');
    expect(screen.getByTestId('score').textContent).toBe('2 of 2 right · accuracy 100%');
    expect(within(screen.getByTestId('confusion-matrix')).getAllByText('1').length).toBe(2);
    click('Done');
    expect(saveWork).toHaveBeenCalledWith(expect.objectContaining({ kind: 'model', data: expect.objectContaining({ accuracy: 100, examples: { cat: 2, dog: 2 } }) }));
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 1, correct: true });
  });

  it('TrainModel balanceGoal: nudges until the baskets are balanced', () => {
    const onComplete = vi.fn();
    render(<TrainModel {...base} activity={tm({ balanceGoal: true })} speak={() => {}} onComplete={onComplete} />);
    ['c1', 'c2', 'c3', 'c4'].forEach((c) => put(c, 'cat'));
    put('d1', 'dog');
    expect(screen.getAllByText(BALANCE_NUDGE).length).toBeGreaterThan(0);
    click('Train');
    expect(screen.queryByLabelText('Done')).toBeNull();
    click('Add more examples');
    put('d2', 'dog');
    put('d3', 'dog');
    expect(screen.getByTestId('count-dog').textContent).toBe('3');
    click('Train');
    click('Done');
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('ChartLab meanMedian: work out both, then answer', () => {
    const onComplete = vi.fn();
    const data = [3, 4, 4, 5, 40].map((v, i) => ({ label: `Kid ${i + 1}`, value: v }));
    render(<ChartLab {...base} activity={{ type: 'chartLab', mode: 'meanMedian', prompt: 'Pocket money', title: 'Coins', data, explain: 'One big number pulls the mean.' }} speak={() => {}} onComplete={onComplete} />);
    fireEvent.click(screen.getByTestId('find-mean'));
    fireEvent.click(screen.getByTestId('find-median'));
    expect(screen.getByTestId('mean-work').textContent).toContain('= 11.2');
    expect(screen.getByTestId('median-work').textContent).toContain('= 4');
    fireEvent.click(screen.getByTestId('q-median'));
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 1, answer: 'median', correct: true });
  });

  it('ChartLab spotTrick cutAxis: axis starts at axisFrom, fair chart after the answer', () => {
    render(
      <ChartLab
        {...base}
        activity={{
          type: 'chartLab',
          mode: 'spotTrick',
          prompt: 'Spot the trick',
          title: 'Votes',
          data: [
            { label: 'A', value: 95 },
            { label: 'B', value: 98 },
          ],
          trick: 'cutAxis',
          axisFrom: 90,
          question: 'What is the trick?',
          choices: [
            { id: 'cut', picture: 'chart', label: 'Axis cut off' },
            { id: 'none', picture: 'check', label: 'No trick' },
          ],
          correct: ['cut'],
          explain: 'Start at zero to compare fairly.',
        }}
        speak={() => {}}
        onComplete={() => {}}
      />,
    );
    expect(screen.getByTestId('bars').dataset.axisFrom).toBe('90');
    fireEvent.click(screen.getByTestId('q-cut'));
    expect(screen.getByTestId('bars').dataset.axisFrom).toBe('0');
  });

  it('ChartLab build: tap picture units to match the tally', () => {
    const onComplete = vi.fn();
    render(<ChartLab {...base} activity={{ type: 'chartLab', mode: 'build', prompt: 'Build it', title: 'Pets', data: [{ label: 'Cats', value: 2, picture: 'cat' }, { label: 'Dogs', value: 1, picture: 'dog' }], explain: 'Your chart shows the tally.' }} speak={() => {}} onComplete={onComplete} />);
    click('Add one Cats');
    click('Add one Cats');
    click('Add one Cats'); // over the tally: calm note, not added
    expect(screen.getByTestId('add-0').dataset.count).toBe('2');
    click('Add one Dogs');
    click('Done');
    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({ attempts: 4 }));
  });

  it('PromptLab compare: see two, pick the clearer good one', () => {
    const onComplete = vi.fn();
    render(
      <PromptLab
        {...base}
        activity={{
          type: 'promptLab',
          mode: 'compare',
          prompt: 'Which prompt is clearer?',
          task: 'Get a dog poem',
          options: [
            { id: 'a', text: 'Poem', answer: 'Roses are red.', good: false },
            { id: 'b', text: 'Write a 4-line poem about a happy dog', answer: 'A dog ran fast...', good: true },
          ],
          explain: 'Say what you want.',
        }}
        speak={() => {}}
        onComplete={onComplete}
      />,
    );
    expect(screen.getByText(/No live AI/)).toBeTruthy();
    fireEvent.click(screen.getByTestId('opt-a'));
    expect((screen.getByLabelText('This one is clearer') as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByTestId('opt-b'));
    fireEvent.click(screen.getByTestId('opt-a'));
    click('This one is clearer');
    expect(screen.getAllByText(/Let's look again/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByTestId('opt-b'));
    click('This one is clearer');
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 2, answer: 'a', correct: false });
  });

  it('PromptLab build: answer key from slot cards', () => {
    const slots = [
      { id: 'what', label: 'What', cards: [{ id: 'poem', text: 'a poem' }, { id: 'list', text: 'a list' }] },
      { id: 'about', label: 'About', cards: [{ id: 'dog', text: 'about dogs' }] },
    ];
    expect(answerKey(slots, { what: 'poem' })).toBeNull();
    expect(answerKey(slots, { what: 'poem', about: 'dog' })).toBe('poem|dog');
    const onComplete = vi.fn();
    render(
      <PromptLab
        {...base}
        activity={{ type: 'promptLab', mode: 'build', prompt: 'Build a prompt', task: 'Dogs', options: [], slots, answers: { 'list|dog': { text: 'Dogs.', good: false }, 'poem|dog': { text: 'A dog poem.', good: true } }, explain: 'Clear cards, clear answer.' }}
        speak={() => {}}
        onComplete={onComplete}
      />,
    );
    fireEvent.click(screen.getByTestId('card-what-list'));
    fireEvent.click(screen.getByTestId('card-about-dog'));
    click('Ask Pip');
    expect(screen.getByTestId('answer').textContent).toBe('Dogs.');
    fireEvent.click(screen.getByTestId('card-what-poem'));
    click('Ask Pip');
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 2, answer: 'list|dog', correct: false });
  });

  it('FactCheck: tap the made-up sentences, check against the fact card', () => {
    const answer = [
      { text: 'Owls hunt at night.', madeUp: false },
      { text: 'Owls can talk.', madeUp: true },
      { text: 'Owls have wings.', madeUp: false },
    ];
    expect(checkPicks(answer, [1])).toEqual({ total: 1, found: 1, extra: 0, all: true });
    expect(checkPicks(answer, [0, 1]).all).toBe(false);
    const onComplete = vi.fn();
    render(<FactCheck {...base} activity={{ type: 'factCheck', prompt: 'Check it', question: 'What can owls do?', answer, factCard: ['Owls hunt at night.', 'Owls have wings.'], explain: 'Check answers with facts.' }} speak={() => {}} onComplete={onComplete} />);
    fireEvent.click(screen.getByTestId('sentence-0'));
    click('Check');
    expect(screen.getAllByText(/Look at the fact card again/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByTestId('sentence-0'));
    fireEvent.click(screen.getByTestId('sentence-1'));
    click('Check');
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 2, correct: false });
  });

  it('FactCheck: a source heading line ending in ":" gets no ✓', () => {
    const answer = [{ text: 'Owls hunt at night.', madeUp: false }, { text: 'Owls can talk.', madeUp: true }];
    render(<FactCheck {...base} activity={{ type: 'factCheck', prompt: 'Check it', question: 'Owls?', answer, factCard: ['Museum page “Owls”:', 'Owls hunt at night.'], explain: 'Check.' }} speak={() => {}} onComplete={vi.fn()} />);
    const heading = screen.getByText('Museum page “Owls”:');
    expect(heading.tagName).toBe('LI');
    expect(heading.textContent).not.toContain('✓');
    expect(screen.getByText('Owls hunt at night.', { selector: 'li' }).textContent).toContain('✓');
  });

  it('TeachPip edge: fair training, then red ball, tomato, penguin with %', () => {
    const onComplete = vi.fn();
    render(<TeachPip {...base} activity={{ type: 'teachPip', prompt: 'Teach Pip', mode: 'edge', explain: 'Tricky things fool Pip.', showPercent: true }} speak={() => {}} onComplete={onComplete} />);
    for (const apple of [true, false, true, false, true, false]) click(apple ? 'Put it in Apple' : 'Put it in Not apple');
    expect(screen.getByTestId('confidence-percent').textContent).toBe(`${classify(true, RED_BALL).confidencePercent}% apple`);
    click('Next thing');
    expect(screen.getAllByText(/Sure is not the same as right/).length).toBeGreaterThan(0);
    click('Next thing');
    click('Done');
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 6, correct: true });
  });

  it('SillinessDial named and value labels', () => {
    const cands = [
      { word: 'cat', picture: 'cat', logit: 2 },
      { word: 'hat', picture: 'hat', logit: 0 },
    ];
    const a: Of<'sillinessDial'> = { type: 'sillinessDial', prompt: 'Turn it', sentenceStart: 'The', candidates: cands, explain: 'x', dialLabels: 'named' };
    const { unmount } = render(<SillinessDial {...base} activity={a} speak={() => {}} onComplete={() => {}} />);
    for (const n of ['Careful', 'Steady', 'Mixed', 'Playful', 'Wild']) expect(screen.getByRole('radio', { name: n })).toBeTruthy();
    unmount();
    render(<SillinessDial {...base} activity={{ ...a, dialLabels: 'value' }} speak={() => {}} onComplete={() => {}} />);
    fireEvent.click(screen.getByRole('radio', { name: 'temperature 1.5' }));
    expect(screen.getByTestId('tau').textContent).toBe('Temperature τ = 1.5');
  });
});
