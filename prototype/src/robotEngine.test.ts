import { describe, expect, it } from 'vitest';
import { codePreviewFor, run, toPseudocode, validateProgram, type Level, type Program } from './robotEngine.js';

// 4x3 grid, Pip at (0,2) facing east, goal at (3,0), wall at (1,1)
//   . . . G
//   . # . .
//   P . . .
const LEVEL: Level = {
  width: 4,
  height: 3,
  walls: [{ x: 1, y: 1 }],
  start: { x: 0, y: 2, dir: 'E' },
  goal: { x: 3, y: 0 },
};

describe('absolute-arrow engine (ages 3–6)', () => {
  it('reaches the goal with arrows', () => {
    const p: Program = [
      { type: 'MOVE', dir: 'RIGHT' },
      { type: 'MOVE', dir: 'RIGHT' },
      { type: 'MOVE', dir: 'UP' },
      { type: 'MOVE', dir: 'UP' },
      { type: 'MOVE', dir: 'RIGHT' },
    ];
    const r = run(LEVEL, p, '3-4');
    expect(r.success).toBe(true);
    expect(r.failure).toBeNull();
    expect(r.trace).toHaveLength(5);
    expect(r.final).toMatchObject({ x: 3, y: 0 });
  });

  it('reports the first failing block when hitting a wall (FR-106)', () => {
    const p: Program = [
      { type: 'MOVE', dir: 'RIGHT' },
      { type: 'MOVE', dir: 'UP' }, // (1,1) is a wall
      { type: 'MOVE', dir: 'UP' },
    ];
    const r = run(LEVEL, p, '5-6');
    expect(r.success).toBe(false);
    expect(r.failure).toEqual({ reason: 'HIT_WALL', path: [1], index: 1 });
    expect(r.final).toMatchObject({ x: 1, y: 2 }); // Pip did not move into the wall
  });

  it('reports leaving the grid', () => {
    const r = run(LEVEL, [{ type: 'MOVE', dir: 'DOWN' }], '3-4');
    expect(r.failure).toEqual({ reason: 'OUT_OF_BOUNDS', path: [0], index: 0 });
  });

  it('program that ends short of the goal has no faulty block', () => {
    const r = run(LEVEL, [{ type: 'MOVE', dir: 'RIGHT' }], '3-4');
    expect(r.failure).toEqual({ reason: 'MISSED_GOAL', path: null, index: null });
  });

  it('rejects relative blocks for ages 3–6', () => {
    const r = run(LEVEL, [{ type: 'MOVE', dir: 'RIGHT' }, { type: 'TURN_LEFT' }], '5-6');
    expect(r.failure).toEqual({ reason: 'INVALID_BLOCK', path: [1], index: 1 });
    expect(r.trace).toHaveLength(0);
  });
});

describe('relative engine with LOOP and IF (ages 7–8)', () => {
  it('turns from the robot point of view and loops', () => {
    const p: Program = [
      { type: 'LOOP', times: 3, body: [{ type: 'STEP_FORWARD' }] }, // (3,2)
      { type: 'TURN_LEFT' }, // facing N
      { type: 'LOOP', times: 2, body: [{ type: 'STEP_FORWARD' }] }, // (3,0)
    ];
    const r = run(LEVEL, p, '7-8');
    expect(r.success).toBe(true);
    expect(r.final).toEqual({ x: 3, y: 0, dir: 'N' });
    expect(r.trace.map((s) => s.path)).toEqual([[0, 0], [0, 0], [0, 0], [1], [2, 0], [2, 0]]);
  });

  it('failure inside a loop body points at the nested block and its top-level parent', () => {
    const p: Program = [
      { type: 'TURN_LEFT' },
      { type: 'LOOP', times: 3, body: [{ type: 'STEP_FORWARD' }] }, // (0,1), (0,0), then out of bounds
    ];
    const r = run(LEVEL, p, '7-8');
    expect(r.failure).toEqual({ reason: 'OUT_OF_BOUNDS', path: [1, 0], index: 1 });
  });

  it('IF obstacle sensor branches around a wall', () => {
    // Wall-follower: walk east until blocked, then turn left; repeat.
    const p: Program = [
      // 6 iterations = LOOP 2 × LOOP 3 (loop count is capped at 5 per the SPEC).
      {
        type: 'LOOP',
        times: 2,
        body: [{ type: 'LOOP', times: 3, body: [{ type: 'IF_OBSTACLE', then: [{ type: 'TURN_LEFT' }], else: [{ type: 'STEP_FORWARD' }] }] }],
      },
    ];
    const r = run(LEVEL, p, '7-8');
    expect(r.success).toBe(true);
    const ifs = r.trace.filter((s) => s.block === 'IF_OBSTACLE').map((s) => s.sensed);
    expect(ifs).toEqual([false, false, false, true, false, false]);
  });

  it('STOP ends the program early', () => {
    const r = run(LEVEL, [{ type: 'STOP' }, { type: 'STEP_FORWARD' }], '7-8');
    expect(r.failure?.reason).toBe('MISSED_GOAL');
    expect(r.trace).toHaveLength(1);
  });

  it('caps runaway nested loops', () => {
    const spin: Program = [
      { type: 'LOOP', times: 5, body: [{ type: 'LOOP', times: 5, body: [{ type: 'LOOP', times: 5, body: [{ type: 'LOOP', times: 5, body: [{ type: 'TURN_LEFT' }] }] }] }] }, // 625 steps > 200 cap
    ];
    const r = run(LEVEL, spin, '7-8');
    expect(r.failure?.reason).toBe('STEP_LIMIT');
    expect(r.failure?.index).toBe(0);
  });

  it('validates loop counts', () => {
    expect(validateProgram([{ type: 'LOOP', times: 0, body: [] }], '7-8')).toEqual([0]);
    expect(validateProgram([{ type: 'LOOP', times: 11, body: [] }], '7-8')).toEqual([0]);
    expect(
      validateProgram([{ type: 'IF_OBSTACLE', then: [], else: [{ type: 'MOVE', dir: 'UP' }] }], '7-8'),
    ).toEqual([0, 1, 0]);
  });

  it('does not mutate the level', () => {
    const copy = structuredClone(LEVEL);
    run(LEVEL, [{ type: 'STEP_FORWARD' }], '7-8');
    expect(LEVEL).toEqual(copy);
  });
});

describe('code preview (A3)', () => {
  const p: Program = [
    { type: 'LOOP', times: 3, body: [{ type: 'STEP_FORWARD' }] },
    { type: 'IF_OBSTACLE', then: [{ type: 'TURN_LEFT' }], else: [{ type: 'STEP_FORWARD' }] },
    { type: 'IF_OBSTACLE', then: [], else: [] },
  ];

  it('emits Python-style pseudocode', () => {
    expect(toPseudocode(p)).toBe(
      [
        'for _ in range(3):',
        '    step_forward()',
        'if obstacle_ahead():',
        '    turn_left()',
        'else:',
        '    step_forward()',
        'if obstacle_ahead():',
        '    pass',
      ].join('\n'),
    );
  });

  it('emits a JS variant that is syntactically valid', () => {
    const js = toPseudocode(p, 'js');
    expect(js).toBe(
      [
        'for (let i = 0; i < 3; i++) {',
        '  stepForward();',
        '}',
        'if (obstacleAhead()) {',
        '  turnLeft();',
        '} else {',
        '  stepForward();',
        '}',
        'if (obstacleAhead()) {',
        '}',
      ].join('\n'),
    );
    // Parse check (not executed).
    expect(() => new Function('stepForward', 'turnLeft', 'obstacleAhead', js)).not.toThrow();
  });

  it('nested JS loops get distinct counters', () => {
    const js = toPseudocode([{ type: 'LOOP', times: 2, body: [{ type: 'LOOP', times: 2, body: [{ type: 'TURN_RIGHT' }] }] }], 'js');
    expect(js).toContain('let i');
    expect(js).toContain('let j');
  });

  it('is hidden below age 7', () => {
    expect(codePreviewFor('3-4', p)).toBeNull();
    expect(codePreviewFor('5-6', p)).toBeNull();
    expect(codePreviewFor('7-8', p)).toContain('for _ in range(3):');
  });
});
