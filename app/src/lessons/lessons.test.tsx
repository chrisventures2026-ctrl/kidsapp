import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Level } from '../engines/robotEngine';
import { classify, GREEN_APPLE, TOMATO } from '../engines/classifier';
import RobotBoard, { STEP_MS } from './RobotBoard';
import RobotBuild from './RobotBuild';
import TapChoice from './TapChoice';
import { runMessage, runStrip, stripToProgram, programToStrip } from './robot';

afterEach(cleanup);

const level: Level = { width: 4, height: 3, walls: [{ x: 2, y: 0 }], start: { x: 0, y: 0, dir: 'E' }, goal: { x: 3, y: 2 } };

describe('robot strip', () => {
  it('reports the wall bump at the right step with calm copy', () => {
    const r = runStrip(level, [{ dir: 'RIGHT', times: 1 }, { dir: 'RIGHT', times: 1 }], '3-4');
    expect(r.result.failure?.reason).toBe('HIT_WALL');
    expect(r.failStep).toBe(2);
    expect(r.bumped).toEqual({ x: 2, y: 0 });
    expect(runMessage(r).text).toBe('Oops! Pip bumped the wall at step 2. Which arrow should change?');
  });
  it('expands Repeat wrappers so ages 3–6 programs still validate', () => {
    const strip = [{ dir: 'DOWN', times: 2 }, { dir: 'RIGHT', times: 3 }] as const;
    const r = runStrip(level, [...strip], '3-4');
    expect(r.result.success).toBe(true);
    expect(r.stepItem).toEqual([0, 0, 1, 1, 1]);
    expect(programToStrip(stripToProgram([...strip]))).toEqual(strip);
  });
});

describe('RobotBoard', () => {
  it('steps Pip along the trace every STEP_MS and calls onFinished', () => {
    vi.useFakeTimers();
    const trace = runStrip(level, [{ dir: 'DOWN', times: 2 }], '3-4').result.trace;
    const done = vi.fn();
    render(<RobotBoard level={level} trace={trace} runId={1} reducedMotion={false} onFinished={done} />);
    const pip = screen.getByTestId('pip-token');
    expect(pip.dataset.y).toBe('0');
    act(() => void vi.advanceTimersByTime(STEP_MS));
    expect(pip.dataset.y).toBe('1');
    act(() => void vi.advanceTimersByTime(STEP_MS));
    expect(pip.dataset.y).toBe('2');
    expect(done).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
  it('jumps to the end instantly with reducedMotion', () => {
    const trace = runStrip(level, [{ dir: 'DOWN', times: 2 }], '3-4').result.trace;
    const done = vi.fn();
    render(<RobotBoard level={level} trace={trace} runId={1} reducedMotion onFinished={done} />);
    expect(screen.getByTestId('pip-token').dataset.y).toBe('2');
    expect(done).toHaveBeenCalledTimes(1);
  });
});

describe('RobotBuild', () => {
  it('bumps calmly, counts attempts, shows the hint after 2 misses, then completes', () => {
    const speak = vi.fn();
    const onComplete = vi.fn();
    render(
      <RobotBuild
        activity={{ type: 'robotBuild', level, palette: ['RIGHT', 'DOWN'], maxBlocks: 6, hint: 'Go down first!' }}
        host="pip"
        speak={speak}
        onComplete={onComplete}
        reducedMotion
      />,
    );
    const add = (w: string) => fireEvent.click(screen.getByLabelText(`Add ${w}`));
    const go = () => fireEvent.click(screen.getByLabelText('Go'));
    add('right');
    add('right');
    go();
    expect(speak).toHaveBeenCalledWith('Oops! Pip bumped the wall at step 2. Which arrow should change?');
    expect(screen.queryByText(/wrong/i)).toBeNull();
    go();
    expect(screen.getAllByText('Go down first!').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByLabelText('Undo'));
    fireEvent.click(screen.getByLabelText('Undo'));
    add('down');
    add('down');
    add('right');
    add('right');
    add('right');
    go();
    fireEvent.click(screen.getByLabelText('Done'));
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 1, attempts: 3, correct: true });
  });
});

describe('TapChoice', () => {
  it('says "Let\'s look again." on a miss and reports the first try', () => {
    const speak = vi.fn();
    const onComplete = vi.fn();
    render(
      <TapChoice
        activity={{
          type: 'tapChoice',
          prompt: 'Which one is red?',
          choices: [
            { id: 'a', picture: 'red-apple', label: 'apple' },
            { id: 'b', picture: 'leaf', label: 'leaf' },
          ],
          correct: ['a'],
          explain: 'The apple is red.',
        }}
        host="pip"
        speak={speak}
        onComplete={onComplete}
        reducedMotion
      />,
    );
    expect(speak).toHaveBeenCalledWith('Which one is red?');
    fireEvent.click(screen.getByRole('button', { name: 'leaf' }));
    expect(speak).toHaveBeenCalledWith("Let's look again.");
    fireEvent.click(screen.getByRole('button', { name: 'apple' }));
    fireEvent.click(screen.getByLabelText('Done'));
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 2, answer: 'b', correct: false });
  });
});

describe('Teach Pip numbers', () => {
  it('matches the design table (tomato fools Pip, green apple needs green data)', () => {
    expect(classify(true, TOMATO).label).toBe('Apple');
    expect(classify(false, GREEN_APPLE).label).toBe('Uncertain');
    expect(classify(true, GREEN_APPLE).label).toBe('Apple');
  });
});

import WeatherCount from './WeatherCount';
import SillinessDial from './SillinessDial';

describe('WeatherCount', () => {
  it('tallies each day, accepts any tied answer, and reports the first try', () => {
    const speak = vi.fn();
    const onComplete = vi.fn();
    render(
      <WeatherCount
        activity={{ type: 'weatherCount', prompt: 'Count the weather!', days: ['SUNNY', 'RAINY', 'SUNNY', 'RAINY'], explain: 'Counting helps us see.' }}
        host="duck"
        speak={speak}
        onComplete={onComplete}
        reducedMotion
      />,
    );
    const col = (w: string) => screen.getByRole('button', { name: new RegExp(`^${w}, \\d+$`) });
    fireEvent.click(col('rainy')); // day 1 is sunny
    expect(speak).toHaveBeenCalledWith("Let's look again.");
    fireEvent.click(col('sunny'));
    fireEvent.click(col('rainy'));
    fireEvent.click(col('sunny'));
    fireEvent.click(col('rainy'));
    fireEvent.click(col('rainy')); // tie: rainy is one of the most common
    expect(speak).toHaveBeenCalledWith(expect.stringContaining('tied'));
    fireEvent.click(screen.getByLabelText('Done'));
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 6, answer: 'RAINY', correct: true });
  });
});

describe('SillinessDial', () => {
  it('samples a next picture and finishes after trying two stops', () => {
    const onComplete = vi.fn();
    render(
      <SillinessDial
        activity={{
          type: 'sillinessDial',
          prompt: 'Turn the dial!',
          sentenceStart: 'The cat sat on the',
          candidates: [
            { word: 'mat', picture: 'rug', logit: 3 },
            { word: 'moon', picture: 'moon', logit: 0.5 },
          ],
          explain: 'Silly picks surprising words.',
        }}
        host="logic"
        speak={() => {}}
        onComplete={onComplete}
        reducedMotion
      />,
    );
    const next = () => fireEvent.click(screen.getByLabelText('Next'));
    next();
    expect(screen.getByTestId('next-slot').dataset.word).toBe('mat'); // τ=0.1 is near-certain
    fireEvent.click(screen.getByRole('radio', { name: 'super silly' }));
    next();
    next();
    fireEvent.click(screen.getByLabelText('Done'));
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 3 });
  });
});
