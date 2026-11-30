import { useMemo, useState, type ReactNode } from 'react';
import type { Activity, ActivityProps, CharacterId } from '../contracts';
import { codePreviewFor, run, type Block, type BlockPath, type Cell, type Program, type RunResult } from '../engines/robotEngine';
import RobotBoard from './RobotBoard';
import { Chip, Question, sizesFor, Workshop, type Sizes } from './bkit';
import { DoneButton, Feedback, LOOK_AGAIN, Prompt, Screen, useCompleteOnce, useTries } from './kit';
import {
  blockRunMessage,
  bfsPath,
  bumpedCell,
  countBlocks,
  getAt,
  insertBlock,
  newBlock,
  pathKey,
  pathToProgram,
  programTurns,
  pythonLineMap,
  removeAt,
  replaceAt,
  runCounts,
  setLoopTimes,
  traceCells,
  type BuilderBlockType,
  type Target,
} from './maze';

type A = Extract<Activity, { type: 'blockCode' }>;

export const BLOCK_INFO: Record<BuilderBlockType, { glyph: string; word: string; say: string; tone: 'blue' | 'purple' | 'amber' }> = {
  STEP_FORWARD: { glyph: '▶', word: 'Step', say: 'Step forward', tone: 'blue' },
  TURN_LEFT: { glyph: '↰', word: 'Turn left', say: 'Turn left', tone: 'blue' },
  TURN_RIGHT: { glyph: '↱', word: 'Turn right', say: 'Turn right', tone: 'blue' },
  LOOP: { glyph: '↻', word: 'Repeat', say: 'Repeat', tone: 'purple' },
  IF_OBSTACLE: { glyph: '◆', word: 'IF wall', say: 'If there is a wall', tone: 'amber' },
};

const TONE_BG = { blue: 'bg-blue text-white', purple: 'bg-purple text-white', amber: 'bg-amber text-ink' } as const;
const WATCH_HINT = 'Follow the blocks one by one. Turns change where Pip faces, steps move Pip.';

/**
 * Builders block coding with relative blocks (engine age band '7-8').
 *  build: tap palette blocks into the program (tap a Repeat / IF to add inside it), then Go.
 *  fix:   Pip's program has bugs; tap a block to change (tap a palette block) or remove it, then Go.
 *  watch: read the program and predict where Pip stops (tap a highlighted square).
 * codeView shows the read-only Python beside the blocks; compareHelper adds Pip's BFS helper after success.
 */
export default function BlockCode({ activity, host, onComplete, speak, reducedMotion, division }: ActivityProps<A>) {
  const { mode, prompt, level, palette, maxBlocks, codeView, compareHelper, hint, bugPaths = [], choices = [] } = activity;
  const sizes = sizesFor(division ?? 'builders');
  const [program, setProgram] = useState<Program>(() => (mode === 'build' ? [] : structuredClone(activity.program ?? [])));
  const [target, setTarget] = useState<Target | null>(null);
  const [selected, setSelected] = useState<BlockPath | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [runId, setRunId] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<{ text: string; tone: 'yay' | 'oops' } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [first, setFirst] = useState<{ answer?: string; correct: boolean } | null>(null);
  const [helper, setHelper] = useState<'off' | 'shown' | 'answered'>('off');
  const [helperAnswer, setHelperAnswer] = useState<string | null>(null);
  // watch mode
  const [pick, setPick] = useState<Cell | null>(null);
  const tries = useTries();
  const complete = useCompleteOnce(onComplete);

  const watch = mode === 'watch';
  const success = watch ? outcome?.tone === 'yay' : !!result?.success && !playing && outcome?.tone === 'yay';
  const editable = !watch && !playing && !success;
  const watchRun = useMemo(() => (watch ? run(level, program, '7-8') : null), [watch, level, program]);

  const clearRun = () => {
    setResult(null);
    setOutcome(null);
    setActiveKey(null);
  };
  const edit = (next: Program) => {
    clearRun();
    setNote(null);
    setProgram(next);
  };

  // ── editing ──
  const tapPalette = (t: BuilderBlockType) => {
    if (!editable) return;
    const info = BLOCK_INFO[t];
    const sel = selected ? getAt(program, selected) : null;
    if (sel && selected && sel.type !== 'LOOP' && sel.type !== 'IF_OBSTACLE') {
      speak(`Changed to ${info.say}`);
      edit(replaceAt(program, selected, () => newBlock(t)));
      setSelected(null);
      return;
    }
    if (countBlocks(program) >= maxBlocks) {
      setNote("Pip's code is full. Remove a block first.");
      speak("Pip's code is full. Remove a block first.");
      return;
    }
    speak(info.say);
    const { program: next, path } = insertBlock(program, target, newBlock(t));
    edit(next);
    if (t === 'LOOP' || t === 'IF_OBSTACLE') {
      setTarget({ path, branch: t === 'LOOP' ? 'body' : 'then' });
      setSelected(path);
    } else setSelected(target ? target.path : null); // keep the open Repeat / IF selected
  };
  const tapBlock = (path: BlockPath, b: Block) => {
    if (!editable) return;
    if (b.type === 'LOOP' || b.type === 'IF_OBSTACLE') {
      const same = selected && pathKey(selected) === pathKey(path);
      setSelected(same ? null : path);
      setTarget(same ? null : { path, branch: b.type === 'LOOP' ? 'body' : 'then' });
      speak(b.type === 'LOOP' ? `Repeat ${b.times} ${b.times === 1 ? 'time' : 'times'}. Tap blocks to put them inside.` : 'If there is a wall. Tap blocks to put them inside.');
      return;
    }
    const same = selected && pathKey(selected) === pathKey(path);
    setSelected(same ? null : path);
    if (!same) speak(`${BLOCK_INFO[b.type as BuilderBlockType]?.say ?? ''}. Tap a new block to change it, or remove it.`);
  };
  const tapBranch = (path: BlockPath, branch: 'then' | 'else') => {
    if (!editable) return;
    setSelected(path);
    setTarget({ path, branch });
    speak(branch === 'then' ? 'If there is a wall, do this.' : 'If there is no wall, do this.');
  };
  const removeSelected = () => {
    if (!editable || !selected) return;
    speak('Removed');
    edit(removeAt(program, selected));
    setSelected(null);
    setTarget(null);
  };
  const changeTimes = (by: 1 | -1) => {
    if (!editable || !selected) return;
    const b = getAt(program, selected);
    if (b?.type !== 'LOOP') return;
    const t = Math.max(2, Math.min(5, b.times + by));
    speak(`Repeat ${t} ${t === 1 ? 'time' : 'times'}`);
    edit(setLoopTimes(program, selected, t));
  };
  const doneEditing = () => {
    setSelected(null);
    setTarget(null);
  };

  // ── running ──
  const go = () => {
    if (playing || program.length === 0 || success) return;
    const r = run(level, program, '7-8');
    tries.attempt();
    setSelected(null);
    setTarget(null);
    setNote(null);
    setOutcome(null);
    setResult(r);
    setRunId((n) => n + 1);
    setPlaying(true);
  };
  const finished = () => {
    setPlaying(false);
    setActiveKey(null);
    if (watch) {
      if (!pick || !watchRun) return;
      const ok = pick.x === watchRun.final.x && pick.y === watchRun.final.y;
      if (ok) setOutcome({ text: "Yes! You followed the code. That's where Pip stopped.", tone: 'yay' });
      else {
        tries.miss();
        setOutcome({ text: `${LOOK_AGAIN} Pip stopped somewhere else. Tap a square to try again.`, tone: 'oops' });
      }
      return;
    }
    if (!result) return;
    const msg = blockRunMessage(result);
    if (!first) setFirst({ correct: result.success });
    if (msg.tone === 'oops') tries.miss();
    setOutcome(msg);
  };
  const choose = (c: Cell) => {
    if (playing || success || !watchRun) return;
    setPick(c);
    setOutcome(null);
    tries.attempt();
    if (!first) setFirst({ answer: `${c.x},${c.y}`, correct: c.x === watchRun.final.x && c.y === watchRun.final.y });
    setResult(watchRun);
    setRunId((n) => n + 1);
    setPlaying(true);
  };

  // ── helper compare (B2 w22) ──
  const helperInfo = useMemo(() => {
    if (!compareHelper || !result?.success) return null;
    const path = bfsPath(level);
    if (!path) return null;
    const prog = pathToProgram(path, level.start.dir);
    const mine = runCounts(level, result);
    return { path, steps: path.length - 1, turns: programTurns(prog), mine, mineCells: traceCells(level, result.trace) };
  }, [compareHelper, result, level]);

  const finish = () =>
    complete({
      hintsUsed: tries.hintsUsed,
      attempts: Math.max(1, tries.attempts),
      answer: helperAnswer ?? first?.answer,
      correct: first?.correct ?? true,
    });

  // ── view ──
  const lineMap = useMemo(() => pythonLineMap(program), [program]);
  const code = codeView ? (codePreviewFor('7-8', program, 'python') ?? '') : '';
  const activeLine = activeKey ? lineMap.get(activeKey) : undefined;
  const failKey = outcome?.tone === 'oops' && result?.failure?.path ? pathKey(result.failure.path) : null;
  const hintKeys = new Set(mode === 'fix' && tries.showHint ? bugPaths.map((i) => String(i)) : []);
  const selBlock = selected ? getAt(program, selected) : null;
  const marks = watch
    ? [
        ...(pick && !success ? [{ cell: pick, tone: outcome ? ('look' as const) : ('pick' as const) }] : []),
        ...(success && watchRun ? [{ cell: watchRun.final, tone: 'right' as const }] : []),
      ]
    : [];
  const routes =
    helper !== 'off' && helperInfo
      ? [
          { cells: helperInfo.mineCells, tone: 'mine' as const },
          { cells: helperInfo.path, tone: 'helper' as const },
        ]
      : undefined;
  const ctx: Ctx = {
    sizes,
    editable,
    selectedKey: selected ? pathKey(selected) : null,
    target,
    activeKey,
    failKey,
    hintKeys,
    onBlock: tapBlock,
    onBranch: tapBranch,
  };
  const used = countBlocks(program);
  const hintText = watch ? WATCH_HINT : hint;

  return (
    <Screen>
      <Prompt text={prompt} speak={speak} host={host} />
      <div className="flex flex-wrap items-start gap-5">
        <Workshop label="Maze">
          <div className="pt-3">
            <RobotBoard
              level={level}
              trace={result?.trace ?? null}
              runId={runId}
              reducedMotion={reducedMotion}
              onStep={(i) => setActiveKey(result?.trace[i] ? pathKey(result.trace[i]!.path) : null)}
              onFinished={runId > 0 ? finished : undefined}
              bumped={outcome && !watch && result ? bumpedCell(result) : null}
              tappable={watch && !playing && !success ? choices : []}
              onTapCell={choose}
              marks={marks}
              hideGoal={watch}
              facing
              look="maze"
              routes={routes}
              maxSize={460}
            />
          </div>
        </Workshop>

        <div className="flex min-w-[320px] flex-1 flex-col gap-4">
          {!watch && (
            <div className="flex flex-wrap gap-2" role="toolbar" aria-label="Blocks">
              {palette.map((t) => (
                <PaletteBlock key={t} type={t} sizes={sizes} disabled={!editable} onClick={() => tapPalette(t)} />
              ))}
            </div>
          )}

          <div className={`flex gap-3 ${codeView ? 'flex-wrap' : ''}`}>
            <div className="min-w-[260px] flex-1">
              <div
                data-testid="program"
                className="flex min-h-[110px] flex-col gap-2 rounded-[20px] border-[2.5px] border-dashed border-[#CFC8B6] bg-[#FBF9F3] p-3"
                aria-label="Pip's code"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-[14px] border-[2.5px] border-ink bg-green px-3 font-display font-semibold" style={{ minHeight: sizes.target - 8, fontSize: sizes.body - 2 }}>
                    ● Start
                  </span>
                  {!watch && (
                    <button
                      type="button"
                      onClick={doneEditing}
                      disabled={!editable}
                      aria-label="Add blocks to the main code"
                      className={`ml-auto rounded-full border-2 px-3 font-body font-bold ${target === null ? 'border-blue bg-blue-wash text-blue-t' : 'border-[#CFC8B6] bg-sheet text-ink-soft'}`}
                      style={{ minHeight: sizes.target, fontSize: 16 }}
                    >
                      {target === null ? 'Adding here' : 'Add to main'} · {used}/{maxBlocks}
                    </button>
                  )}
                </div>
                <BlockList blocks={program} prefix={[]} ctx={ctx} />
                {program.length === 0 && <span className="font-body text-[18px] font-semibold text-ink-soft">Tap a block to start.</span>}
              </div>
            </div>
            {codeView && (
              <div className="min-w-[220px] flex-1">
                <div className="mb-1 font-body text-[16px] font-bold text-ink-soft">Python (read only)</div>
                <pre
                  data-testid="code-view"
                  aria-label="Python code"
                  className="m-0 min-h-[110px] overflow-x-auto rounded-[16px] border-[2.5px] border-ink bg-[#1F2430] p-3 font-mono text-[17px] leading-relaxed text-[#E8E6DF]"
                >
                  {code.split('\n').map((ln, i) => (
                    <div key={i} data-active={activeLine === i || undefined} className={activeLine === i ? 'rounded bg-amber text-ink' : ''}>
                      {ln || ' '}
                    </div>
                  ))}
                </pre>
              </div>
            )}
          </div>

          {/* selected-block toolbar */}
          {editable && selected && selBlock && (
            <div className="flex flex-wrap items-center gap-2 rounded-[18px] border-[2.5px] border-ink bg-blue-wash p-2" aria-label="Change this block">
              {selBlock.type === 'LOOP' && (
                <>
                  <Chip sizes={sizes} onClick={() => changeTimes(-1)} disabled={selBlock.times <= 2} label="Fewer times">
                    −
                  </Chip>
                  <span className="font-display font-semibold" style={{ fontSize: sizes.body }}>
                    ↻ {selBlock.times} times
                  </span>
                  <Chip sizes={sizes} onClick={() => changeTimes(1)} disabled={selBlock.times >= 5} label="More times">
                    +
                  </Chip>
                </>
              )}
              {selBlock.type !== 'LOOP' && selBlock.type !== 'IF_OBSTACLE' && (
                <span className="font-body font-bold" style={{ fontSize: sizes.body - 2 }}>
                  Tap a new block to change it.
                </span>
              )}
              <Chip sizes={sizes} onClick={removeSelected} label="Remove block">
                <span aria-hidden="true">✕</span> Remove
              </Chip>
              <Chip sizes={sizes} onClick={doneEditing} label="Done changing">
                ✓
              </Chip>
            </div>
          )}

          {!watch && (
            <div className="flex flex-wrap items-center gap-3">
              {success ? (
                compareHelper && helperInfo && helper === 'off' ? (
                  <Chip sizes={sizes} tone="teal" onClick={() => setHelper('shown')} label="Meet Pip's helper">
                    <span aria-hidden="true">🧭</span> Meet Pip's helper
                  </Chip>
                ) : (!compareHelper || !helperInfo || helper === 'answered') ? (
                  <DoneButton onClick={finish} />
                ) : null
              ) : (
                <>
                  <Chip sizes={sizes} tone="go" onClick={go} disabled={playing || program.length === 0} label="Go" className="px-6">
                    <span aria-hidden="true">●</span> Go
                  </Chip>
                  <Chip
                    sizes={sizes}
                    onClick={() => {
                      if (!editable) return;
                      edit(mode === 'fix' ? structuredClone(activity.program ?? []) : []);
                      doneEditing();
                    }}
                    disabled={!editable || (mode === 'build' && program.length === 0)}
                    label={mode === 'fix' ? 'Start over' : 'Clear'}
                  >
                    <span aria-hidden="true">⟲</span> {mode === 'fix' ? 'Start over' : 'Clear'}
                  </Chip>
                </>
              )}
            </div>
          )}

          {note && <Feedback text={note} tone="info" speak={speak} host={host} quiet />}
          {outcome && !(success && helper !== 'off') && (
            <Feedback
              key={`${runId}-${outcome.text}`}
              text={outcome.tone === 'oops' && tries.showHint ? `${outcome.text} ${hintText}` : outcome.text}
              tone={outcome.tone}
              speak={speak}
              host={host}
            />
          )}
          {tries.showHint && !success && <Feedback text={hintText} tone="hint" speak={speak} host={host} quiet />}
          {watch && success && <DoneButton onClick={finish} />}

          {helper !== 'off' && helperInfo && (
            <HelperCompare
              info={helperInfo}
              sizes={sizes}
              speak={speak}
              host={host}
              onAnswered={(a) => {
                setHelperAnswer(a);
                setHelper('answered');
              }}
            />
          )}
        </div>
      </div>
    </Screen>
  );
}

function HelperCompare({
  info,
  sizes,
  speak,
  host,
  onAnswered,
}: {
  info: { steps: number; turns: number; mine: { steps: number; turns: number } };
  sizes: Sizes;
  speak: (t: string) => void;
  host: CharacterId;
  onAnswered(answer: string): void;
}) {
  const said = `Pip's helper took ${info.steps} steps. You took ${info.mine.steps}.`;
  const correct = info.steps < info.mine.steps ? 'helper' : 'same';
  const explain =
    info.turns > info.mine.turns
      ? `The helper only counts steps. It made ${info.turns} turns, and you made ${info.mine.turns}. Shortest is not always easiest!`
      : correct === 'same'
        ? 'Same number of steps! You found a shortest path, just like the helper.'
        : 'The helper tries every path and keeps the one with the fewest steps. You can check it with your eyes.';
  return (
    <div className="flex flex-col gap-3 rounded-card border-[2.5px] border-ink bg-teal-wash p-4" data-testid="helper-compare">
      <Feedback text={said} tone="info" speak={speak} host={host} />
      <div className="flex flex-wrap gap-3 font-body font-bold" style={{ fontSize: sizes.body - 2 }}>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-5 w-5 rounded-md border-[2.5px] border-dashed border-blue bg-blue-wash" aria-hidden="true" /> Your path
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-5 w-5 rounded-md border-[2.5px] border-dashed border-teal bg-sheet" aria-hidden="true" /> Helper's path
        </span>
      </div>
      <Question
        question="Which path is shorter?"
        choices={[
          { id: 'mine', picture: 'pip', label: 'My path' },
          { id: 'helper', picture: 'map', label: "Helper's path" },
          { id: 'same', picture: 'check', label: 'Same' },
        ]}
        correct={[correct]}
        explain={explain}
        hint="Count the squares on each path."
        speak={speak}
        host={host}
        sizes={sizes}
        onRight={(r) => onAnswered(r.answer)}
      />
    </div>
  );
}

function PaletteBlock({ type, sizes, disabled, onClick }: { type: BuilderBlockType; sizes: Sizes; disabled?: boolean; onClick(): void }) {
  const info = BLOCK_INFO[type];
  return (
    <button
      type="button"
      aria-label={`Add ${info.say}`}
      data-block={type}
      disabled={disabled}
      onClick={onClick}
      style={{ minHeight: sizes.target + 8, fontSize: sizes.body }}
      className={`inline-flex items-center gap-2 rounded-[16px] border-[2.5px] border-ink px-3 font-display font-semibold shadow-[0_3px_0_var(--color-ink)] active:translate-y-[3px] active:shadow-none disabled:opacity-45 ${TONE_BG[info.tone]}`}
    >
      <span className="text-[1.4em] leading-none" aria-hidden="true">
        {info.glyph}
      </span>
      {info.word}
    </button>
  );
}

interface Ctx {
  sizes: Sizes;
  editable: boolean;
  selectedKey: string | null;
  target: Target | null;
  activeKey: string | null;
  failKey: string | null;
  hintKeys: Set<string>;
  onBlock(path: BlockPath, b: Block): void;
  onBranch(path: BlockPath, branch: 'then' | 'else'): void;
}

function ringFor(ctx: Ctx, key: string): string {
  if (ctx.activeKey === key) return 'outline outline-4 outline-offset-2 outline-green';
  if (ctx.failKey === key) return 'outline outline-[5px] outline-offset-2 outline-amber';
  if (ctx.selectedKey === key) return 'outline outline-[5px] outline-offset-2 outline-blue-t';
  if (ctx.hintKeys.has(key)) return 'outline outline-[5px] outline-dashed outline-offset-2 outline-amber-t';
  return '';
}

function BlockList({ blocks, prefix, ctx }: { blocks: readonly Block[]; prefix: BlockPath; ctx: Ctx }) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      {blocks.map((b, i) => {
        const path = [...prefix, i];
        return <BlockView key={pathKey(path)} block={b} path={path} ctx={ctx} />;
      })}
    </div>
  );
}

function BlockView({ block, path, ctx }: { block: Block; path: BlockPath; ctx: Ctx }) {
  const key = pathKey(path);
  const { sizes } = ctx;
  const ring = ringFor(ctx, key);
  const step = path.length === 1 ? path[0]! + 1 : undefined;
  if (block.type === 'LOOP' || block.type === 'IF_OBSTACLE') {
    const isLoop = block.type === 'LOOP';
    const tgt = ctx.target && pathKey(ctx.target.path) === key ? ctx.target.branch : null;
    return (
      <div
        data-block-path={key}
        className={`flex min-w-[200px] flex-col gap-1.5 rounded-[18px] border-[2.5px] border-ink p-1.5 ${isLoop ? 'bg-purple-wash' : 'bg-amber-wash'} ${ring}`}
      >
        <button
          type="button"
          onClick={() => ctx.onBlock(path, block)}
          aria-label={isLoop ? `Repeat ${block.times} times${step ? `, block ${step}` : ''}` : `If wall ahead${step ? `, block ${step}` : ''}`}
          style={{ minHeight: sizes.target, fontSize: sizes.body }}
          className={`inline-flex items-center gap-2 self-start rounded-[14px] border-[2.5px] border-ink px-3 font-display font-semibold ${isLoop ? 'bg-purple text-white' : 'bg-amber text-ink'}`}
        >
          <span aria-hidden="true">{isLoop ? '↻' : '◆'}</span>
          {isLoop ? `Repeat ${block.times}` : 'IF wall ahead'}
        </button>
        {isLoop ? (
          <Body active={tgt === 'body'} ctx={ctx} label="inside">
            <BlockList blocks={block.body} prefix={path} ctx={ctx} />
          </Body>
        ) : (
          <>
            <BranchLabel text="then" onClick={() => ctx.onBranch(path, 'then')} active={tgt === 'then'} ctx={ctx} />
            <Body active={tgt === 'then'} ctx={ctx} label="then">
              <BlockList blocks={block.then} prefix={[...path, 0]} ctx={ctx} />
            </Body>
            <BranchLabel text="else" onClick={() => ctx.onBranch(path, 'else')} active={tgt === 'else'} ctx={ctx} />
            <Body active={tgt === 'else'} ctx={ctx} label="else">
              <BlockList blocks={block.else} prefix={[...path, 1]} ctx={ctx} />
            </Body>
          </>
        )}
      </div>
    );
  }
  const info = BLOCK_INFO[block.type as BuilderBlockType];
  if (!info) return null;
  const inner = (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[14px] border-[2.5px] border-ink px-2.5 font-display font-semibold shadow-[0_3px_0_var(--color-ink)] ${TONE_BG[info.tone]} ${ring}`}
      style={{ minHeight: sizes.target, fontSize: sizes.body - 1 }}
    >
      <span className="text-[1.3em] leading-none" aria-hidden="true">
        {info.glyph}
      </span>
      {info.word}
    </span>
  );
  return ctx.editable ? (
    <button type="button" data-block-path={key} onClick={() => ctx.onBlock(path, block)} aria-label={`${info.say}${step ? `, block ${step}` : ''}`} className="rounded-[14px]">
      {inner}
    </button>
  ) : (
    <span role="img" data-block-path={key} aria-label={`${info.say}${step ? `, block ${step}` : ''}`}>
      {inner}
    </span>
  );
}

function BranchLabel({ text, onClick, active, ctx }: { text: string; onClick(): void; active: boolean; ctx: Ctx }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!ctx.editable}
      aria-label={text === 'then' ? 'Wall ahead: then do' : 'No wall: else do'}
      className={`self-start rounded-full border-2 px-3 font-body text-[16px] font-bold ${active ? 'border-blue bg-blue-wash text-blue-t' : 'border-amber-t bg-sheet text-amber-t'}`}
      style={{ minHeight: ctx.sizes.target }}
    >
      {text === 'then' ? 'wall → then' : 'no wall → else'}
    </button>
  );
}

function Body({ children, active, ctx, label }: { children: ReactNode; active: boolean; ctx: Ctx; label: string }) {
  return (
    <div
      aria-label={label}
      className={`ml-4 min-h-[52px] rounded-[14px] border-2 border-dashed p-1.5 ${active && ctx.editable ? 'border-blue bg-blue-wash' : 'border-[#CFC8B6] bg-sheet'}`}
    >
      {children}
    </div>
  );
}
