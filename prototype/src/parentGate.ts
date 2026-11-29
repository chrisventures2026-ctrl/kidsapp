/**
 * Parental gate (FR-004/FR-602, corrected by B14).
 *  - Two-digit × one-digit problems (7–8-year-olds know their times tables).
 *  - The question is NEVER spoken; audio may only say "Ask a grown-up".
 *  - No long-press alternative.
 */
import { randInt, type Rng } from './rng.js';

export interface GateProblem {
  a: number; // 12..99, not a multiple of 10 or 11 (too easy)
  b: number; // 3..9
  /** Visual text only. Do not pass this to speech synthesis. */
  text: string;
}

/** The only thing the gate may say aloud (B14a). */
export const GATE_AUDIO_PROMPT = 'Ask a grown-up to help.';

export const GATE_MAX_ATTEMPTS = 3;

export function generateProblem(rng: Rng): GateProblem {
  let a: number;
  do {
    a = randInt(rng, 12, 99);
  } while (a % 10 === 0 || a % 11 === 0);
  const b = randInt(rng, 3, 9);
  return { a, b, text: `${a} × ${b} = ?` };
}

/** Accepts ASCII or full-width digits with surrounding whitespace; nothing else. */
export function verifyAnswer(problem: GateProblem, input: string): boolean {
  const normalised = input.trim().replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xff10 + 48));
  if (!/^\d{1,4}$/.test(normalised)) return false;
  return Number(normalised) === problem.a * problem.b;
}

/** Small state machine: a wrong answer swaps the problem; too many wrong answers locks out briefly. */
export class ParentGate {
  problem: GateProblem;
  private failures = 0;
  private lockedUntil = 0;

  constructor(
    private readonly rng: Rng,
    private readonly now: () => number = Date.now,
    private readonly lockoutMs = 30_000,
  ) {
    this.problem = generateProblem(rng);
  }

  get locked(): boolean {
    return this.now() < this.lockedUntil;
  }

  submit(input: string): 'OPEN' | 'WRONG' | 'LOCKED' {
    if (this.locked) return 'LOCKED';
    if (verifyAnswer(this.problem, input)) {
      this.failures = 0;
      return 'OPEN';
    }
    this.failures += 1;
    this.problem = generateProblem(this.rng);
    if (this.failures >= GATE_MAX_ATTEMPTS) {
      this.failures = 0;
      this.lockedUntil = this.now() + this.lockoutMs;
      return 'LOCKED';
    }
    return 'WRONG';
  }
}
