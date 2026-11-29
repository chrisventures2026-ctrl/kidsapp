/**
 * Grid board for Sprouts robot lessons: walls, goal star, Pip, and a step-by-step replay of an engine trace
 * (~450 ms per step, instant when reducedMotion). Also exports the arrow block chips used by the strips.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Arrow, Cell, Level, TraceStep } from '../engines/robotEngine';
import { PipFigure } from './kit';
import { ARROW_GLYPH, ARROW_WORD } from './robot';
import { play } from '../ui/sound';
import { Sparkles } from '../ui/Sparkles';
import { useDivisionAttr } from '../ui/motion';

/** Sound for one replayed step: a rising note per move (children hear how long the program is), a click per turn. */
function stepSound(trace: readonly TraceStep[], i: number, start: TraceStep['state']) {
  const prev = i > 0 ? trace[i - 1]!.state : start;
  const cur = trace[i]!.state;
  if (cur.x !== prev.x || cur.y !== prev.y) play('step', i);
  else if (cur.dir !== prev.dir) play('turn');
}

export const STEP_MS = 450;

export interface RobotBoardProps {
  level: Level;
  /** The trace to replay. Changing `runId` restarts the replay. */
  trace?: readonly TraceStep[] | null;
  runId?: number;
  reducedMotion: boolean;
  /** Called when the replay reaches its last step (immediately when reducedMotion). */
  onFinished?(): void;
  /** Called on every replayed step with the 0-based trace index. */
  onStep?(i: number): void;
  /** Cells the child may tap (robotWatch predictions). */
  tappable?: readonly Cell[];
  onTapCell?(c: Cell): void;
  /** Calm marks: 'pick' = chosen (blue), 'look' = soft amber, 'right' = green. */
  marks?: readonly { cell: Cell; tone: 'pick' | 'look' | 'right' }[];
  /** Cell Pip bumped (wall or edge): drawn with a soft amber ring, never red. */
  bumped?: Cell | null;
  /** Don't draw the star (robotWatch: the goal sits where Pip stops, so it would give the answer away). */
  hideGoal?: boolean;
  /** Max board width in px. */
  maxSize?: number;
  /** Builders: draw which way Pip faces (relative turns). Default false (Sprouts unchanged). */
  facing?: boolean;
  /** Builders: walls drawn as solid maze hedges on a workshop board. Default 'sprouts'. */
  look?: 'sprouts' | 'maze';
  /** Route overlays (e.g. Pip's helper path in teal, the child's path in blue). */
  routes?: readonly { cells: readonly Cell[]; tone: 'helper' | 'mine' }[];
}

const key = (c: Cell) => `${c.x},${c.y}`;

export default function RobotBoard(props: RobotBoardProps) {
  const { level, trace, runId = 0, reducedMotion, maxSize = 520 } = props;
  const [shown, setShown] = useState(0);
  const finished = useRef(props.onFinished);
  const stepCb = useRef(props.onStep);
  finished.current = props.onFinished;
  stepCb.current = props.onStep;

  useEffect(() => {
    if (!trace || trace.length === 0) {
      setShown(0);
      if (trace) finished.current?.();
      return;
    }
    if (reducedMotion) {
      setShown(trace.length);
      stepCb.current?.(trace.length - 1);
      finished.current?.();
      return;
    }
    setShown(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setShown(i);
      stepSound(trace, i - 1, level.start);
      stepCb.current?.(i - 1);
      if (i >= trace.length) {
        window.clearInterval(id);
        finished.current?.();
      }
    }, STEP_MS);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, trace, reducedMotion]);

  const cell = Math.floor(Math.min(112, (maxSize - (level.width - 1) * 6) / level.width));
  const gap = 6;
  const walls = new Set(level.walls.map(key));
  const visible = trace ? trace.slice(0, shown) : [];
  const trail = new Set(visible.map((t) => key(t.state)));
  const pos = visible.length ? visible[visible.length - 1]!.state : level.start;
  const tappable = new Map((props.tappable ?? []).map((c) => [key(c), c]));
  const marks = new Map((props.marks ?? []).map((m) => [key(m.cell), m.tone]));
  const done = trace ? shown >= trace.length : true;
  const bumpedKey = props.bumped && done ? key(props.bumped) : null;
  const atGoal = !!trace && trace.length > 0 && done && !props.hideGoal && pos.x === level.goal.x && pos.y === level.goal.y;
  const division = useDivisionAttr();
  // End of a replay: a soft "boing" for a bump, a little tune at the star.
  useEffect(() => {
    if (!done || !trace || trace.length === 0) return;
    if (bumpedKey) play('bump');
    else if (atGoal) play('goal');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, runId, bumpedKey, atGoal]);
  const maze = props.look === 'maze';
  const routeTone = new Map<string, 'helper' | 'mine' | 'both'>();
  for (const r of props.routes ?? []) for (const c of r.cells) {
    const prev = routeTone.get(key(c));
    routeTone.set(key(c), prev && prev !== r.tone ? 'both' : r.tone);
  }

  const cells: ReactNode[] = [];
  for (let y = 0; y < level.height; y++) {
    for (let x = 0; x < level.width; x++) {
      const k = `${x},${y}`;
      const isWall = walls.has(k);
      const isGoal = !props.hideGoal && level.goal.x === x && level.goal.y === y;
      const isStart = level.start.x === x && level.start.y === y;
      const mark = marks.get(k);
      const tap = tappable.get(k);
      let cls = 'bg-[#F7F4EC] border-2 border-dashed border-[#D6D0C1]';
      if (maze) cls = 'bg-[#FBF9F3] border-2 border-solid border-[#E2DCCB]';
      if (isWall) cls = maze ? 'bg-[#5B6B4E] border-[2.5px] border-solid border-ink' : 'bg-[#D9D4C7] border-[2.5px] border-solid border-ink';
      else if (isGoal) cls = 'bg-amber-wash border-2 border-solid border-amber-t';
      else if (isStart) cls = 'bg-green-wash border-2 border-solid border-green-t';
      if (tap) cls += ' border-solid border-amber-t';
      if (mark === 'pick') cls += ' outline outline-4 -outline-offset-2 outline-blue';
      if (mark === 'look') cls += ' outline outline-4 -outline-offset-2 outline-amber bg-amber-wash';
      if (mark === 'right') cls += ' outline outline-4 -outline-offset-2 outline-green';
      if (bumpedKey === k) cls += ' outline outline-4 -outline-offset-2 outline-amber';
      const inner = (
        <>
          {isWall && (maze ? <Hedge /> : <WallBricks />)}
          {routeTone.has(k) && !isWall && (
            <span
              data-route={routeTone.get(k)}
              aria-hidden="true"
              className={`absolute inset-[22%] rounded-xl border-[2.5px] border-dashed ${
                routeTone.get(k) === 'helper' ? 'border-teal bg-teal-wash' : routeTone.get(k) === 'mine' ? 'border-blue bg-blue-wash' : 'border-purple bg-purple-wash'
              }`}
            />
          )}
          {isGoal && (
            <span className={atGoal && !reducedMotion ? 'pip-star-win inline-flex' : 'inline-flex'}>
              <Star size={cell * 0.62} />
            </span>
          )}
          {isGoal && atGoal && <Sparkles division={division} reducedMotion={reducedMotion} count={division === 'labs' ? 5 : 8} seed={runId + 3} />}
          {isStart && !isGoal && (
            <span className="absolute left-1.5 top-1 text-[15px] text-green-t" aria-hidden="true">
              ●
            </span>
          )}
          {trail.has(k) && !isGoal && <span className="h-4 w-4 rounded-full border-2 border-ink bg-blue opacity-55" aria-hidden="true" />}
          {tap && !mark && (
            <span className="font-display text-[34px] font-semibold text-amber-t" aria-hidden="true">
              ?
            </span>
          )}
        </>
      );
      const style = { width: cell, height: cell };
      const label = isWall ? 'wall' : isGoal ? 'star' : isStart ? 'start' : 'empty square';
      cells.push(
        tap ? (
          <button
            key={k}
            type="button"
            data-cell={k}
            aria-label={`Pip ends here? ${label}`}
            onClick={() => props.onTapCell?.(tap)}
            style={style}
            className={`relative flex items-center justify-center rounded-2xl ${cls}`}
          >
            {inner}
          </button>
        ) : (
          <div key={k} data-cell={k} aria-label={label} style={style} className={`relative flex items-center justify-center rounded-2xl ${cls}`}>
            {inner}
          </div>
        ),
      );
    }
  }

  const tx = pos.x * (cell + gap);
  const ty = pos.y * (cell + gap);
  return (
    <div
      className="relative"
      role="group"
      aria-label="Pip's board"
      data-testid="robot-board"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${level.width}, ${cell}px)`,
        gridTemplateRows: `repeat(${level.height}, ${cell}px)`,
        gap,
        width: level.width * cell + (level.width - 1) * gap,
      }}
    >
      {cells}
      <div
        data-testid="pip-token"
        data-x={pos.x}
        data-y={pos.y}
        data-dir={pos.dir}
        className="pointer-events-none absolute left-0 top-0 z-10 flex items-center justify-center"
        style={{
          width: cell,
          height: cell,
          transform: `translate(${tx}px, ${ty}px)`,
          transition: reducedMotion ? 'none' : `transform ${STEP_MS - 70}ms ease-in-out`,
        }}
      >
        <span key={`${runId}:${shown}`} className={`inline-flex ${reducedMotion ? '' : bumpedKey ? 'pip-bonk' : shown > 0 ? 'pip-step-hop' : ''}`}>
          <PipFigure size={cell * 0.8} mood={bumpedKey ? 'oops' : 'happy'} />
        </span>
        {props.facing && <FacingArrow dir={pos.dir} size={cell} reducedMotion={reducedMotion} />}
      </div>
    </div>
  );
}

const DIR_DEG = { N: 0, E: 90, S: 180, W: 270 } as const;
const DIR_WORD = { N: 'up', E: 'right', S: 'down', W: 'left' } as const;

/** Amber pointer on the side Pip faces (Builders relative turns). */
function FacingArrow({ dir, size, reducedMotion }: { dir: keyof typeof DIR_DEG; size: number; reducedMotion: boolean }) {
  return (
    <svg
      className="absolute inset-0"
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`Pip faces ${DIR_WORD[dir]}`}
      data-testid="pip-facing"
      style={{ transform: `rotate(${DIR_DEG[dir]}deg)`, transition: reducedMotion ? 'none' : `transform ${STEP_MS - 120}ms ease-in-out` }}
    >
      <path d="M50 1 L62 15 L38 15 Z" fill="var(--color-amber)" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

function Hedge() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M6 10 q4 -5 8 0 q4 -5 8 0 q4 -5 8 0 M6 22 q4 -5 8 0 q4 -5 8 0 q4 -5 8 0 M6 34 q4 -5 8 0 q4 -5 8 0 q4 -5 8 0" stroke="rgba(255,255,255,.35)" strokeWidth="2" fill="none" />
    </svg>
  );
}

function WallBricks() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 13 H40 M0 27 H40 M14 0 V13 M28 13 V27 M14 27 V40" stroke="rgba(24,24,27,.25)" strokeWidth="1.6" />
    </svg>
  );
}

export function Star({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="star">
      <path
        d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"
        fill="var(--color-amber)"
        stroke="var(--color-ink)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Blue move block with the ▶ shape glyph in the corner, the arrow in the middle. */
export function ArrowBlock({
  dir,
  times = 1,
  onClick,
  state = 'idle',
  step,
  label,
}: {
  dir: Arrow;
  times?: 1 | 2 | 3;
  onClick?: () => void;
  state?: 'idle' | 'active' | 'look' | 'hint' | 'selected';
  step?: number;
  label?: string;
}) {
  const ring =
    state === 'active'
      ? 'outline outline-4 outline-offset-[3px] outline-green'
      : state === 'look'
        ? 'outline outline-[5px] outline-offset-[3px] outline-amber'
        : state === 'hint'
          ? 'outline outline-[5px] outline-dashed outline-offset-[3px] outline-amber-t'
          : state === 'selected'
            ? 'outline outline-[5px] outline-offset-[3px] outline-blue-t'
            : '';
  const aria = label ?? `${times > 1 ? `repeat ${times} times, ` : ''}${ARROW_WORD[dir]}${step ? `, step ${step}` : ''}`;
  const body = (
    <span className={`relative inline-flex h-[76px] min-w-[76px] items-center justify-center rounded-[18px] border-[2.5px] border-ink bg-blue px-3 text-white shadow-[0_3px_0_var(--color-ink)] ${ring}`}>
      <span className="absolute left-1.5 top-1 text-[12px] opacity-85" aria-hidden="true">
        ▶
      </span>
      <span className="text-[38px] font-bold leading-none" aria-hidden="true">
        {ARROW_GLYPH[dir]}
      </span>
    </span>
  );
  const content =
    times > 1 ? (
      <span className="inline-flex items-center gap-2 rounded-[22px] border-[2.5px] border-ink bg-purple p-1.5 pr-3 text-white">
        {body}
        <span className="font-display text-[24px] font-semibold" aria-hidden="true">
          ↻×{times}
        </span>
      </span>
    ) : (
      body
    );
  return (
    <span className="relative inline-flex flex-col items-center">
      {onClick ? (
        <button type="button" onClick={onClick} aria-label={aria} className="rounded-[22px] active:translate-y-[3px]">
          {content}
        </button>
      ) : (
        <span role="img" aria-label={aria}>
          {content}
        </span>
      )}
      {step !== undefined && <span className="mt-1 font-body text-[15px] font-bold text-ink-soft">{step}</span>}
    </span>
  );
}

/** The strip that holds Pip's plan, with the green start block. */
export function PlanStrip({ children, empty }: { children: ReactNode; empty?: string }) {
  return (
    <div className="flex min-h-[118px] flex-wrap items-start gap-3 rounded-[20px] border-[2.5px] border-dashed border-[#CFC8B6] bg-[#FBF9F3] p-3">
      <span className="inline-flex h-[76px] items-center rounded-[18px] border-[2.5px] border-ink bg-green px-3 font-display text-[18px] font-semibold" aria-label="start">
        ● Start
      </span>
      {children}
      {empty && <span className="self-center font-body text-[18px] font-semibold text-ink-soft">{empty}</span>}
    </div>
  );
}
