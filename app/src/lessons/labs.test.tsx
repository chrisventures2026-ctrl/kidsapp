import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Activity } from '../contracts';
import type { Level } from '../engines/robotEngine';
import CodeLab from './CodeLab';
import Rubric from './Rubric';
import TokenLab, { tokenize, wordPieces } from './TokenLab';
import WriteUp from './WriteUp';

afterEach(cleanup);

const base = { host: 'pip' as const, speak: vi.fn(), reducedMotion: true, division: 'labs' as const };
type CL = Extract<Activity, { type: 'codeLab' }>;
const codeLab = (a: Partial<CL>): CL => ({ type: 'codeLab', mode: 'edit', prompt: 'Make it print 10.', starter: '', checks: [], hint: 'Change the number.', explain: 'Well done.', ...a });
const editor = () => screen.getByLabelText(/Python code editor/) as HTMLTextAreaElement;
const run = () => fireEvent.click(screen.getByRole('button', { name: 'Run' }));
const checkStates = () => [...document.querySelectorAll('[data-check]')].map((el) => (el as HTMLElement).dataset.pass);

describe('CodeLab edit', () => {
  it('runs code, turns checks green, saves to the Lab Log, then completes', () => {
    const onComplete = vi.fn();
    const saveWork = vi.fn();
    render(<CodeLab {...base} onComplete={onComplete} saveWork={saveWork} activity={codeLab({ starter: 'x = 5\nprint(x)', checks: [{ expectOutput: '10' }, { expectVar: { name: 'x', value: '10' } }] })} />);
    expect(checkStates()).toEqual(['unknown', 'unknown']);
    run();
    expect(checkStates()).toEqual(['false', 'false']);
    expect(screen.getByTestId('output').textContent).toContain('5');
    fireEvent.change(editor(), { target: { value: 'x = 10\nprint(x)' } });
    run();
    expect(checkStates()).toEqual(['true', 'true']);
    expect(saveWork).toHaveBeenCalledWith(expect.objectContaining({ kind: 'code', data: expect.objectContaining({ code: 'x = 10\nprint(x)' }) }));
    fireEvent.click(screen.getByRole('button', { name: /Done/ }));
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 2 });
  });
  it('shows a calm amber note with the line for a syntax problem (no red)', () => {
    render(<CodeLab {...base} onComplete={vi.fn()} activity={codeLab({ starter: 'x = 3\nif x > 2\n    print(x)' })} />);
    run();
    const note = screen.getAllByRole('status').find((n) => n.textContent?.includes("Python expected ':'"))!;
    expect(note.dataset.tone).toBe('oops');
    expect(note.textContent).toContain('Line 2');
    expect(document.querySelector('[data-gutter="2"]')!.textContent).toBe('◆');
    expect(document.body.innerHTML).not.toMatch(/coral|red-/);
  });
  it('shows the hint after two runs that miss, and hides the hint button with noHints', () => {
    const { unmount } = render(<CodeLab {...base} onComplete={vi.fn()} activity={codeLab({ starter: 'print(1)', checks: [{ expectOutput: '2' }] })} />);
    run();
    expect(screen.queryByText('Change the number.')).toBeNull();
    run();
    expect(screen.getByText('Change the number.')).toBeTruthy();
    unmount();
    render(<CodeLab {...base} onComplete={vi.fn()} activity={codeLab({ mode: 'debug', noHints: true, starter: 'print(1)', checks: [{ expectOutput: '2' }] })} />);
    expect(screen.queryByRole('button', { name: /Hint/ })).toBeNull();
    run();
    run();
    expect(screen.queryByText('Change the number.')).toBeNull();
  });
  it('a stuck loop stops calmly', () => {
    render(<CodeLab {...base} onComplete={vi.fn()} activity={codeLab({ starter: 'while True:\n    pass', checks: [{ expectOutput: 'x' }] })} />);
    run();
    expect(screen.getByText(/Pip stopped your program after 10,000 steps/)).toBeTruthy();
  });
});

const corridor: Level = { width: 4, height: 1, walls: [], start: { x: 0, y: 0, dir: 'E' }, goal: { x: 3, y: 0 } };

describe('CodeLab robot', () => {
  it('blocks and Python stay in sync, and the board shows Pip reaching the star', () => {
    const saveWork = vi.fn();
    render(<CodeLab {...base} onComplete={vi.fn()} saveWork={saveWork} activity={codeLab({ prompt: 'Get Pip to the star.', starter: 'step()', robot: corridor })} />);
    const strip = screen.getByTestId('blocks-strip');
    expect(within(strip).getAllByRole('listitem')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Repeat the last block' }));
    expect(editor().value).toBe('for i in range(2):\n    step()');
    fireEvent.click(screen.getByRole('button', { name: 'Repeat the last block' }));
    expect(editor().value).toBe('for i in range(3):\n    step()');
    run();
    expect(checkStates()).toEqual(['true']);
    expect(screen.getByTestId('pip-token').dataset.x).toBe('3');
    expect(saveWork).toHaveBeenCalledTimes(1);
  });
  it('typing Python the blocks cannot show keeps the Python and explains calmly', () => {
    render(<CodeLab {...base} onComplete={vi.fn()} activity={codeLab({ starter: 'step()', robot: corridor })} />);
    fireEvent.change(editor(), { target: { value: 'while not at_goal():\n    step()' } });
    expect(screen.getByText(/The blocks can't show this line yet/)).toBeTruthy();
    run();
    expect(checkStates()).toEqual(['true']);
  });
});

describe('CodeLab read and step', () => {
  it('read: answer the question, then Done', () => {
    const onComplete = vi.fn();
    render(
      <CodeLab
        {...base}
        onComplete={onComplete}
        activity={codeLab({
          mode: 'read',
          starter: 'for i in range(3):\n    print(i)',
          question: 'How many lines does it print?',
          choices: [
            { id: 'two', picture: '', label: '2' },
            { id: 'three', picture: '', label: '3' },
          ],
          correct: ['three'],
        })}
      />,
    );
    expect(screen.getByTestId('code-view').textContent).toContain('range(3)');
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: /Run it to check/ }));
    expect(screen.getByTestId('output').textContent).toContain('0\n1\n2');
    fireEvent.click(screen.getByRole('button', { name: /Done/ }));
    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({ answer: 'two', correct: false }));
  });
  it('step: highlights each line and shows the variables', () => {
    const onComplete = vi.fn();
    render(<CodeLab {...base} onComplete={onComplete} activity={codeLab({ mode: 'step', starter: 'x = 2\nx = x * 5\nprint(x)' })} />);
    const step = () => fireEvent.click(screen.getByRole('button', { name: 'Step' }));
    const active = () => (document.querySelector('[data-active]') as HTMLElement | null)?.dataset.line;
    step();
    expect(active()).toBe('1');
    step();
    expect(active()).toBe('2');
    expect(document.querySelector('[data-var="x"]')!.textContent).toBe('x2');
    step();
    step();
    expect(screen.getByTestId('step-status').textContent).toBe('The program has finished.');
    expect(document.querySelector('[data-var="x"]')!.textContent).toBe('x10');
    expect(screen.getByTestId('output').textContent).toContain('10');
    fireEvent.click(screen.getByRole('button', { name: /Done/ }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe('CodeEditor keyboard', () => {
  it('Tab inserts 4 spaces; Enter after a colon indents the next line; Ctrl+Enter runs', () => {
    render(<CodeLab {...base} onComplete={vi.fn()} activity={codeLab({ starter: 'if True:' })} />);
    const ta = editor();
    ta.setSelectionRange(8, 8);
    fireEvent.keyDown(ta, { key: 'Enter' });
    expect(ta.value).toBe('if True:\n    ');
    ta.setSelectionRange(0, 0);
    fireEvent.keyDown(ta, { key: 'Tab' });
    expect(ta.value.startsWith('    if True:')).toBe(true);
    fireEvent.keyDown(ta, { key: 'Enter', ctrlKey: true });
    expect(screen.getByTestId('output')).toBeTruthy();
  });
});

describe('TokenLab', () => {
  it('keeps common words whole and splits long words into pieces', () => {
    expect(wordPieces('playing')).toEqual(['play', 'ing']);
    expect(wordPieces('the')).toEqual(['the']);
    expect(wordPieces('unhappy')).toEqual(['un', 'happy']);
    expect(wordPieces('photosynthesis')).toEqual(['phot', 'osyn', 'thes', 'is']);
    expect(tokenize("I don't like rainy days!").map((t) => t.text)).toEqual(['I', 'don', "'t", 'like', 'rainy', 'day', 's', '!']);
    expect(tokenize('2024').map((t) => t.text)).toEqual(['202', '4']);
  });
  it('is deterministic', () => {
    expect(tokenize('The robots were jumping.')).toEqual(tokenize('The robots were jumping.'));
  });
  it('shows chips and counts, updates when the child types, completes after the question', () => {
    const onComplete = vi.fn();
    render(
      <TokenLab
        {...base}
        onComplete={onComplete}
        activity={{
          type: 'tokenLab',
          prompt: 'See how a chatbot splits words.',
          samples: ['The cat is playing.'],
          question: 'Which word was split?',
          choices: [
            { id: 'cat', picture: '', label: 'cat' },
            { id: 'playing', picture: '', label: 'playing' },
          ],
          correct: ['playing'],
          explain: 'Long words become pieces.',
        }}
      />,
    );
    expect(screen.getByTestId('token-counts').textContent).toBe('6 tokens · 4 words · 19 characters');
    expect([...screen.getByTestId('token-strip').querySelectorAll('[data-token]')].map((e) => e.textContent)).toEqual(['The', 'cat', 'is', 'play', 'ing', '.']);
    fireEvent.change(screen.getByLabelText('Type your own sentence'), { target: { value: 'Hello world' } });
    expect(screen.getByTestId('token-counts').textContent).toContain('2 tokens');
    expect(screen.getByTestId('privacy-note')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'playing' }));
    fireEvent.click(screen.getByRole('button', { name: /Done/ }));
    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({ answer: 'playing', correct: true }));
  });
});

describe('Rubric', () => {
  it('completes only when every answer is judged, with a summary table', () => {
    const onComplete = vi.fn();
    render(
      <Rubric
        {...base}
        onComplete={onComplete}
        activity={{
          type: 'rubric',
          prompt: 'Judge two chatbot answers.',
          item: 'Explain why the sky is blue.',
          answers: [
            { id: 'a', text: 'Sunlight scatters off air.' },
            { id: 'b', text: 'Because it is.' },
          ],
          checklist: ['Answers the question', 'Gives a reason'],
          explain: 'Checklists make judging fair.',
        }}
      />,
    );
    const a = screen.getByLabelText('Answer A');
    fireEvent.click(within(a).getByLabelText('Answers the question'));
    fireEvent.click(within(a).getByLabelText('Gives a reason'));
    fireEvent.click(screen.getByRole('button', { name: 'Done judging answer A' }));
    expect(screen.queryByRole('button', { name: /^Done$/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Done judging answer B' }));
    expect(document.querySelector('[data-total="a"]')!.textContent).toBe('2 / 2');
    expect(document.querySelector('[data-total="b"]')!.textContent).toBe('0 / 2');
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 1, answer: 'a:2,b:0' });
  });
});

describe('WriteUp', () => {
  const act: Extract<Activity, { type: 'writeUp' }> = {
    type: 'writeUp',
    prompt: 'Write a model card.',
    fields: [
      { id: 'what', label: 'What does the model do?', placeholder: 'It sorts…', minChars: 30 },
      { id: 'limits', label: 'When might it be wrong?', placeholder: 'It might…' },
    ],
    checklist: ['I said what data it learned from'],
    explain: 'Model cards help people use models fairly.',
  };
  it('nudges gently when short, then saves to the Lab Log and completes', () => {
    const onComplete = vi.fn();
    const saveWork = vi.fn();
    render(<WriteUp {...base} onComplete={onComplete} saveWork={saveWork} activity={act} />);
    expect(screen.getByTestId('privacy-note').textContent).toContain("Don't write names or private details.");
    const save = () => fireEvent.click(screen.getByRole('button', { name: /Save to Lab Log/ }));
    expect((screen.getByRole('button', { name: /Save to Lab Log/ }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('What does the model do?'), { target: { value: 'Sorts fruit.' } });
    fireEvent.change(screen.getByLabelText('When might it be wrong?'), { target: { value: 'Dark photos.' } });
    fireEvent.click(screen.getByLabelText('I said what data it learned from'));
    save();
    expect(saveWork).not.toHaveBeenCalled();
    expect(screen.getByText(/is quite short/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Save it as it is' }));
    expect(saveWork).toHaveBeenCalledWith({
      kind: 'writeUp',
      title: 'Write a model card.',
      data: {
        fields: [
          { id: 'what', label: 'What does the model do?', text: 'Sorts fruit.' },
          { id: 'limits', label: 'When might it be wrong?', text: 'Dark photos.' },
        ],
        checklist: [{ item: 'I said what data it learned from', checked: true }],
      },
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
  it('will not save email addresses or phone numbers', () => {
    const saveWork = vi.fn();
    render(<WriteUp {...base} onComplete={vi.fn()} saveWork={saveWork} activity={act} />);
    fireEvent.change(screen.getByLabelText('What does the model do?'), { target: { value: 'Email me at kid@example.com about this model please' } });
    fireEvent.change(screen.getByLabelText('When might it be wrong?'), { target: { value: 'When it is dark.' } });
    expect(screen.getByText(/looks like an email address or phone number/)).toBeTruthy();
    expect((screen.getByRole('button', { name: /Save to Lab Log/ }) as HTMLButtonElement).disabled).toBe(true);
  });
});
