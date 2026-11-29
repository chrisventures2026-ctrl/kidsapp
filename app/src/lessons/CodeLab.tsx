/**
 * Python lab (Labs; Builders read-only). Runs Pip's Python (./pylite) in a sandbox.
 *  read:  code view + a question.            edit:  editor + Run + checks (+ board and synced blocks when `robot`).
 *  debug: like edit; no hint button when `noHints`.   step: walk the program line by line with a variables table.
 * Problems are amber (◆), never red. Saves the code to the Lab Log on success.
 */
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { Activity, ActivityProps } from '../contracts';
import { run, type Block, type Cell, type Level, type Program, type RunResult } from '../engines/robotEngine';
import { CodeView, LabButton, LabFrame, LabNote, LabPrompt, LabQuestion, OutputPanel, card } from './LabKit';
import { useCompleteOnce } from './kit';
import { blocksFromPython, checkLabel, pythonFromBlocks, runChecks, runPython, type CheckRun, type PyRunResult } from './pylite';
import RobotBoard from './RobotBoard';

type A = Extract<Activity, { type: 'codeLab' }>;

const MODE_TITLE: Record<A['mode'], string> = { read: 'Read the code', edit: 'Change the code', debug: 'Find the bugs', step: 'Step through' };
const LINE_H = 28;

export default function CodeLab(props: ActivityProps<A>) {
  const { activity, host, speak } = props;
  return (
    <LabFrame label="Python lab">
      <LabPrompt text={activity.prompt} speak={speak} host={host} title={`Pip's Python · ${MODE_TITLE[activity.mode]}`} />
      {activity.mode === 'read' ? <ReadMode {...props} /> : activity.mode === 'step' ? <StepMode {...props} /> : <EditMode {...props} />}
    </LabFrame>
  );
}

// ───────────────────────── read ─────────────────────────

function ReadMode({ activity, onComplete, speak, reducedMotion }: ActivityProps<A>) {
  const complete = useCompleteOnce(onComplete);
  const [answer, setAnswer] = useState<{ answer: string; correct: boolean } | null>(activity.question && activity.choices?.length ? null : { answer: '', correct: true });
  const [misses, setMisses] = useState(0);
  const [ran, setRan] = useState<{ run: PyRunResult; robot?: RunResult; id: number } | null>(null);
  const doRun = () => {
    const r = runPython(activity.starter, { robot: activity.robot });
    setRan((p) => ({ run: r, robot: activity.robot && r.robotProgram ? run(activity.robot, r.robotProgram, '7-8') : undefined, id: (p?.id ?? 0) + 1 }));
  };
  const hasQ = !!(activity.question && activity.choices?.length);
  return (
    <>
      <div className={`grid gap-4 ${activity.robot ? 'md:grid-cols-[1fr_auto]' : ''}`}>
        <CodeView code={activity.starter} problemLine={ran?.run.error?.line} />
        {activity.robot && <Board level={activity.robot} robot={ran?.robot} runId={ran?.id ?? 0} reducedMotion={reducedMotion} />}
      </div>
      {hasQ && (
        <LabQuestion
          question={activity.question!}
          choices={activity.choices!}
          correct={activity.correct ?? []}
          hint={activity.hint}
          onMiss={() => setMisses((m) => m + 1)}
          onSolved={(f) => setAnswer(f)}
        />
      )}
      {answer && (
        <>
          {hasQ && <LabNote tone="yay" text={activity.explain} speak={speak} />}
          <div className="flex flex-wrap gap-3">
            <LabButton tone="primary" onClick={doRun}>
              <span aria-hidden="true">▶</span> {ran ? 'Run it again' : 'Run it to check'}
            </LabButton>
            {(hasQ || ran) && (
              <LabButton tone="go" onClick={() => complete({ hintsUsed: misses >= 2 ? 1 : 0, attempts: misses + 1, answer: answer.answer || undefined, correct: hasQ ? answer.correct : undefined })}>
                <span aria-hidden="true">●</span> Done
              </LabButton>
            )}
          </div>
          {ran && <RunReport run={ran.run} />}
          {!hasQ && ran && <LabNote tone="info" text={activity.explain} speak={speak} />}
        </>
      )}
    </>
  );
}

// ───────────────────────── edit / debug ─────────────────────────

function EditMode({ activity, onComplete, speak, reducedMotion, saveWork }: ActivityProps<A>) {
  const complete = useCompleteOnce(onComplete);
  const [code, setCode] = useState(activity.starter);
  const [result, setResult] = useState<(CheckRun & { id: number; code: string }) | null>(null);
  const [runs, setRuns] = useState(0);
  const [misses, setMisses] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  const [solved, setSolved] = useState(false);
  const saved = useRef(false);
  const showHintButton = !activity.noHints;
  const autoHint = showHintButton && misses >= 2;
  const hintShown = showHintButton && (hintOpen || autoHint);
  const labels = useMemo(() => {
    const l = activity.checks.map(checkLabel);
    if (activity.robot && !l.includes('Pip reaches the star')) l.push('Pip reaches the star');
    if (l.length === 0) l.push('It runs without a problem');
    return l;
  }, [activity.checks, activity.robot]);

  const doRun = () => {
    const r = runChecks(code, activity.checks, activity.robot);
    const ok = r.allPass;
    setRuns((n) => n + 1);
    setResult((p) => ({ ...r, id: (p?.id ?? 0) + 1, code }));
    if (ok) {
      setSolved(true);
      if (!saved.current) {
        saved.current = true;
        saveWork?.({ kind: 'code', title: activity.prompt.slice(0, 80), data: { code, output: r.run.output, mode: activity.mode } });
      }
    } else setMisses((m) => m + 1);
  };
  const reset = () => {
    setCode(activity.starter);
    setResult(null);
  };

  const passes = result ? (result.results.length ? result.results.map((x) => x.pass) : [!result.run.error]) : null;
  const err = result?.code === code ? result.run.error : undefined;

  return (
    <>
      <div className={`grid gap-4 ${activity.robot ? 'lg:grid-cols-[1fr_auto]' : ''}`}>
        <div className="flex min-w-0 flex-col gap-3">
          <CodeEditor value={code} onChange={setCode} problemLine={err?.line ?? null} onRun={doRun} />
          <div className="flex flex-wrap gap-3">
            <LabButton tone="go" onClick={doRun} label="Run">
              <span aria-hidden="true">▶</span> Run
            </LabButton>
            <LabButton onClick={reset} label="Start again">
              <span aria-hidden="true">↺</span> Start again
            </LabButton>
            {showHintButton && !solved && (
              <LabButton tone="amber" onClick={() => setHintOpen(true)} pressed={hintShown}>
                <span aria-hidden="true">◆</span> Hint
              </LabButton>
            )}
          </div>
        </div>
        {activity.robot && (
          <div className="flex flex-col gap-3">
            <Board level={activity.robot} robot={result?.robotRun} runId={result?.id ?? 0} reducedMotion={reducedMotion} />
          </div>
        )}
      </div>
      {activity.robot && <BlocksStrip code={code} onCode={setCode} />}
      <Checklist labels={labels} passes={passes} />
      {err && <LabNote tone="oops" title={`Line ${err.line}`} text={err.message} />}
      {result && !err && !result.allPass && (
        <LabNote tone="oops" text={activity.robot && result.robotRun && !result.robotRun.success ? 'Pip did not reach the star yet. Watch the board and change the code.' : 'Some checks are not green yet. Look at the output and try again.'} />
      )}
      {result && <OutputPanel lines={result.run.output} />}
      {hintShown && !solved && <LabNote tone="hint" text={activity.hint} speak={speak} />}
      {solved && (
        <>
          <LabNote tone="yay" text={activity.explain} speak={speak} title="All checks pass" />
          {saveWork && <p className="m-0 text-[16px] text-[var(--lab-soft)]">Saved to your Lab Log.</p>}
          <div>
            <LabButton tone="go" onClick={() => complete({ hintsUsed: hintShown ? 1 : 0, attempts: runs })}>
              <span aria-hidden="true">●</span> Done
            </LabButton>
          </div>
        </>
      )}
    </>
  );
}

function Checklist({ labels, passes }: { labels: string[]; passes: boolean[] | null }) {
  return (
    <div className={`p-4 ${card}`} role="group" aria-label="Checks">
      <p className="m-0 mb-2 text-[14px] font-bold uppercase tracking-wide text-[var(--lab-soft)]">Checks</p>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {labels.map((l, i) => {
          const p = passes?.[i];
          return (
            <li key={i} data-check={i} data-pass={p === undefined ? 'unknown' : String(p)} className={`flex items-center gap-3 rounded-[12px] px-3 py-2 text-[18px] ${p ? 'bg-[var(--lab-green-wash)]' : p === false ? 'bg-[var(--lab-amber-wash)]' : ''}`}>
              <span aria-hidden="true" className={`text-[20px] ${p ? 'text-[var(--lab-green-t)]' : p === false ? 'text-[var(--lab-amber-t)]' : 'text-[var(--lab-soft)]'}`}>
                {p ? '✓' : p === false ? '◆' : '○'}
              </span>
              <span style={{ fontFamily: /[()=]/.test(l) ? 'var(--lab-mono)' : undefined }}>{l}</span>
              <span className="sr-only">{p ? 'passes' : p === false ? 'not yet' : 'not run yet'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function RunReport({ run: r }: { run: PyRunResult }) {
  return (
    <>
      {r.error && <LabNote tone="oops" title={`Line ${r.error.line}`} text={r.error.message} />}
      <OutputPanel lines={r.output} />
    </>
  );
}

// ───────────────────────── step ─────────────────────────

function StepMode({ activity, onComplete, speak }: ActivityProps<A>) {
  const complete = useCompleteOnce(onComplete);
  const res = useMemo(() => runPython(activity.starter, { robot: activity.robot }), [activity.starter, activity.robot]);
  const engine = useMemo(() => (activity.robot && res.robotProgram ? run(activity.robot, res.robotProgram, '7-8') : null), [activity.robot, res]);
  const total = res.steps.length;
  const [idx, setIdx] = useState(-1); // -1 not started; total = finished
  const [answer, setAnswer] = useState<{ answer: string; correct: boolean } | null>(null);
  const [misses, setMisses] = useState(0);
  const finished = idx >= total;
  const cur = idx >= 0 && idx < total ? res.steps[idx]! : null;
  const vars = finished ? res.vars : (cur?.vars ?? {});
  const outCount = finished ? res.output.length : (cur?.out ?? 0);
  const moves = finished ? (res.robotProgram?.length ?? 0) : (cur?.moves ?? 0);
  const partialTrace = useMemo(() => (engine ? engine.trace.slice(0, moves) : null), [engine, moves]);
  const hasQ = !!(activity.question && activity.choices?.length);
  const prev = Object.keys(idx > 0 && idx - 1 < total ? res.steps[idx - 1]!.vars : {});

  return (
    <>
      <div className={`grid gap-4 ${activity.robot ? 'md:grid-cols-[1fr_auto]' : ''}`}>
        <CodeView code={activity.starter} activeLine={cur?.line ?? null} problemLine={finished ? res.error?.line : null} />
        {activity.robot && (
          <div className={`p-2 ${card}`}>
            <RobotBoard level={activity.robot} trace={partialTrace} runId={moves} reducedMotion facing maxSize={360} />
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <LabButton tone="primary" onClick={() => setIdx((i) => Math.min(total, i + 1))} disabled={finished} label="Step">
          <span aria-hidden="true">▶</span> Step
        </LabButton>
        <LabButton onClick={() => setIdx((i) => Math.max(-1, i - 1))} disabled={idx < 0} label="Back one step">
          <span aria-hidden="true">◀</span> Back
        </LabButton>
        <LabButton onClick={() => setIdx(-1)} disabled={idx < 0} label="Start again">
          <span aria-hidden="true">↺</span> Start again
        </LabButton>
        <span className="text-[17px] text-[var(--lab-soft)]" aria-live="polite" data-testid="step-status">
          {idx < 0 ? 'Press Step to run the first line.' : finished ? 'The program has finished.' : `Step ${idx + 1} of ${total}: line ${cur!.line} runs next.`}
        </span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <VarsTable vars={vars} fresh={idx > 0 ? Object.keys(vars).filter((k) => !prev.includes(k)) : []} caption={finished ? 'Variables at the end' : cur ? `Variables before line ${cur.line} runs` : 'Variables'} />
        <OutputPanel lines={res.output.slice(0, outCount)} />
      </div>
      {finished && res.error && <LabNote tone="oops" title={`Line ${res.error.line}`} text={res.error.message} />}
      {finished && hasQ && !answer && (
        <LabQuestion question={activity.question!} choices={activity.choices!} correct={activity.correct ?? []} hint={activity.hint} onMiss={() => setMisses((m) => m + 1)} onSolved={setAnswer} />
      )}
      {finished && (!hasQ || answer) && (
        <>
          <LabNote tone="yay" text={activity.explain} speak={speak} />
          <div>
            <LabButton tone="go" onClick={() => complete({ hintsUsed: misses >= 2 ? 1 : 0, attempts: misses + 1, answer: answer?.answer, correct: answer?.correct })}>
              <span aria-hidden="true">●</span> Done
            </LabButton>
          </div>
        </>
      )}
    </>
  );
}

function VarsTable({ vars, caption, fresh }: { vars: Record<string, string>; caption: string; fresh: string[] }) {
  const entries = Object.entries(vars);
  return (
    <div className={`p-3 ${card}`}>
      <table className="w-full border-collapse text-left" data-testid="vars-table">
        <caption className="pb-2 text-left text-[14px] font-bold uppercase tracking-wide text-[var(--lab-soft)]">{caption}</caption>
        <thead>
          <tr className="text-[16px] text-[var(--lab-soft)]">
            <th className="border-b-2 border-[var(--lab-line)] py-1 pr-3 font-semibold">Name</th>
            <th className="border-b-2 border-[var(--lab-line)] py-1 font-semibold">Value</th>
          </tr>
        </thead>
        <tbody style={{ fontFamily: 'var(--lab-mono)', fontSize: 16 }}>
          {entries.length === 0 ? (
            <tr>
              <td colSpan={2} className="py-2 font-body text-[16px] text-[var(--lab-soft)]">
                No variables yet.
              </td>
            </tr>
          ) : (
            entries.map(([k, v]) => (
              <tr key={k} data-var={k} className={fresh.includes(k) ? 'bg-[var(--lab-hl)]' : ''}>
                <td className="border-b border-[var(--lab-line)] py-1 pr-3">{k}</td>
                <td className="break-all border-b border-[var(--lab-line)] py-1">{v}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// ───────────────────────── robot board + blocks ─────────────────────────

const AHEAD: Record<string, Cell> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };

function Board({ level, robot, runId, reducedMotion }: { level: Level; robot?: RunResult; runId: number; reducedMotion: boolean }) {
  const [done, setDone] = useState(false);
  const bumped =
    robot && robot.failure && (robot.failure.reason === 'HIT_WALL' || robot.failure.reason === 'OUT_OF_BOUNDS')
      ? { x: robot.final.x + AHEAD[robot.final.dir]!.x, y: robot.final.y + AHEAD[robot.final.dir]!.y }
      : null;
  const onFinished = useCallback(() => setDone(true), []);
  useLayoutEffect(() => setDone(false), [runId]);
  return (
    <div className={`flex flex-col items-center gap-2 p-2 ${card}`}>
      <RobotBoard level={level} trace={robot?.trace ?? null} runId={runId} reducedMotion={reducedMotion} onFinished={onFinished} bumped={bumped} facing maxSize={380} />
      {robot && done && (
        <p className="m-0 text-[16px]" role="status">
          {robot.success ? '● Pip reached the star.' : bumped ? '◆ Pip bumped. Look at the line with the amber mark.' : '◆ Pip stopped before the star.'}
        </p>
      )}
    </div>
  );
}

const BLOCK_STYLE: Record<string, { bg: string; glyph: string; word: string }> = {
  STEP_FORWARD: { bg: 'bg-[var(--lab-blue)] text-white', glyph: '▶', word: 'step' },
  TURN_LEFT: { bg: 'bg-[var(--lab-blue)] text-white', glyph: '↰', word: 'turn left' },
  TURN_RIGHT: { bg: 'bg-[var(--lab-blue)] text-white', glyph: '↱', word: 'turn right' },
  STOP: { bg: 'bg-[var(--lab-surface)]', glyph: '■', word: 'stop' },
};

function BlockChips({ blocks }: { blocks: readonly Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.type === 'LOOP') {
          return (
            <span key={i} className="inline-flex flex-wrap items-center gap-1.5 rounded-[12px] border-2 border-[var(--lab-edge)] bg-[var(--lab-purple-wash)] p-1.5" role="listitem" aria-label={`repeat ${b.times} times`}>
              <span className="px-1 font-semibold text-[var(--lab-purple-t)]">↻ ×{b.times}</span>
              <BlockChips blocks={b.body} />
            </span>
          );
        }
        if (b.type === 'IF_OBSTACLE') {
          return (
            <span key={i} className="inline-flex flex-wrap items-center gap-1.5 rounded-[12px] border-2 border-[var(--lab-edge)] bg-[var(--lab-amber-wash)] p-1.5" role="listitem" aria-label="if wall ahead">
              <span className="px-1 font-semibold text-[var(--lab-amber-t)]">◆ wall?</span>
              <BlockChips blocks={b.then} />
              {b.else.length > 0 && <span className="px-1 font-semibold text-[var(--lab-amber-t)]">else</span>}
              <BlockChips blocks={b.else} />
            </span>
          );
        }
        const s = BLOCK_STYLE[b.type] ?? BLOCK_STYLE.STOP!;
        return (
          <span key={i} role="listitem" aria-label={s.word} className={`inline-flex h-10 items-center gap-1 rounded-[10px] border-2 border-[var(--lab-edge)] px-2 text-[16px] font-semibold ${s.bg}`}>
            <span aria-hidden="true">{s.glyph}</span> {s.word}
          </span>
        );
      })}
    </>
  );
}

/** Blocks view of the Python; tapping the palette edits blocks and rewrites the Python (both stay in sync). */
function BlocksStrip({ code, onCode }: { code: string; onCode(c: string): void }) {
  const parsed = useMemo(() => blocksFromPython(code), [code]);
  const prog = parsed.program;
  const set = (p: Program) => onCode(pythonFromBlocks(p));
  const add = (b: Block) => prog && set([...prog, b]);
  const repeatLast = () => {
    if (!prog || prog.length === 0) return;
    const last = prog[prog.length - 1]!;
    if (last.type === 'LOOP') set([...prog.slice(0, -1), { ...last, times: last.times >= 5 ? 2 : last.times + 1 }]);
    else set([...prog.slice(0, -1), { type: 'LOOP', times: 2, body: [last] }]);
  };
  return (
    <div className={`flex flex-col gap-2 p-3 ${card}`} data-testid="blocks-strip">
      <p className="m-0 text-[14px] font-bold uppercase tracking-wide text-[var(--lab-soft)]">Blocks (same program)</p>
      {prog ? (
        <div className="flex min-h-[48px] flex-wrap items-center gap-2" role="list" aria-label="Blocks">
          {prog.length === 0 ? <span className="text-[16px] text-[var(--lab-soft)]">No blocks yet.</span> : <BlockChips blocks={prog} />}
        </div>
      ) : (
        <LabNote tone="info" text={parsed.error ? `${parsed.error.text} The Python still runs.` : "The blocks can't show this code."} />
      )}
      <div className="flex flex-wrap gap-2" aria-label="Add blocks">
        <LabButton onClick={() => add({ type: 'STEP_FORWARD' })} disabled={!prog} label="Add step block">
          ▶ step
        </LabButton>
        <LabButton onClick={() => add({ type: 'TURN_LEFT' })} disabled={!prog} label="Add turn left block">
          ↰ turn left
        </LabButton>
        <LabButton onClick={() => add({ type: 'TURN_RIGHT' })} disabled={!prog} label="Add turn right block">
          ↱ turn right
        </LabButton>
        <LabButton onClick={repeatLast} disabled={!prog || prog.length === 0} label="Repeat the last block">
          ↻ repeat last
        </LabButton>
        <LabButton onClick={() => prog && set(prog.slice(0, -1))} disabled={!prog || prog.length === 0} label="Remove the last block">
          ⌫ remove last
        </LabButton>
      </div>
    </div>
  );
}

// ───────────────────────── editor ─────────────────────────

/**
 * Monospace editor with line numbers. Keyboard: Tab adds 4 spaces, Shift+Tab removes them, Enter keeps the indent
 * (and adds 4 after a ':'), Ctrl/⌘+Enter runs. Press Esc, then Tab, to move focus out of the editor.
 */
export function CodeEditor({ value, onChange, problemLine, onRun }: { value: string; onChange(v: string): void; problemLine: number | null; onRun?(): void }) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const escaped = useRef(false);
  const pendingSel = useRef<number | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const lines = value.split('\n');

  useLayoutEffect(() => {
    if (pendingSel.current !== null && ta.current) {
      ta.current.selectionStart = ta.current.selectionEnd = pendingSel.current;
      pendingSel.current = null;
    }
  }, [value]);

  const edit = (next: string, caret: number) => {
    pendingSel.current = caret;
    onChange(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const { selectionStart: s, selectionEnd: t } = el;
    if (e.key === 'Escape') {
      escaped.current = true;
      return;
    }
    if (e.key === 'Tab') {
      if (escaped.current) {
        escaped.current = false;
        return; // let focus move on
      }
      e.preventDefault();
      const lineStart = value.lastIndexOf('\n', s - 1) + 1;
      if (e.shiftKey) {
        const lead = /^ {1,4}/.exec(value.slice(lineStart))?.[0].length ?? 0;
        if (lead) edit(value.slice(0, lineStart) + value.slice(lineStart + lead), Math.max(lineStart, s - lead));
        return;
      }
      edit(value.slice(0, s) + '    ' + value.slice(t), s + 4);
      return;
    }
    escaped.current = false;
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      onRun?.();
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const lineStart = value.lastIndexOf('\n', s - 1) + 1;
      const cur = value.slice(lineStart, s);
      let indent = /^ */.exec(cur)![0];
      if (/:\s*(#.*)?$/.test(cur)) indent += '    ';
      const ins = '\n' + indent;
      edit(value.slice(0, s) + ins + value.slice(t), s + ins.length);
    }
  };

  return (
    <div className={`relative flex overflow-hidden ${card} bg-[var(--lab-code-bg)]`} data-testid="code-editor">
      <div ref={gutter} className="flex-none select-none overflow-hidden py-2 text-right text-[var(--lab-soft)]" aria-hidden="true" style={{ fontFamily: 'var(--lab-mono)', fontSize: 17, lineHeight: `${LINE_H}px`, width: 52 }}>
        {lines.map((_, i) => (
          <div key={i} className={`pr-3 ${i + 1 === problemLine ? 'bg-[var(--lab-amber-wash)] text-[var(--lab-amber-t)]' : ''}`} data-gutter={i + 1}>
            {i + 1 === problemLine ? '◆' : i + 1}
          </div>
        ))}
      </div>
      <div className="relative min-w-0 flex-1">
        {problemLine !== null && (
          <div className="pointer-events-none absolute left-0 right-0 bg-[var(--lab-amber-wash)]" style={{ top: 8 + (problemLine - 1) * LINE_H - scrollTop, height: LINE_H }} aria-hidden="true" />
        )}
        <textarea
          ref={ta}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onScroll={(e) => {
            const top = e.currentTarget.scrollTop;
            setScrollTop(top);
            if (gutter.current) gutter.current.scrollTop = top;
          }}
          aria-label="Python code editor. Tab adds 4 spaces. Press Escape, then Tab, to leave the editor. Control Enter runs the code."
          aria-invalid={problemLine !== null || undefined}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          wrap="off"
          rows={Math.max(6, Math.min(18, lines.length + 1))}
          className="relative block w-full resize-y bg-transparent px-3 py-2 text-[var(--lab-text)] outline-none"
          style={{ fontFamily: 'var(--lab-mono)', fontSize: 17, lineHeight: `${LINE_H}px`, tabSize: 4, whiteSpace: 'pre', overflowX: 'auto', minHeight: 6 * LINE_H + 16 }}
        />
      </div>
    </div>
  );
}
