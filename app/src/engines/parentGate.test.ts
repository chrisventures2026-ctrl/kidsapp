import { describe, expect, it } from 'vitest';
import { GATE_AUDIO_PROMPT, generateProblem, ParentGate, verifyAnswer } from './parentGate.js';
import { seededRng } from './rng.js';

describe('parental gate', () => {
  it('generates two-digit × one-digit problems', () => {
    const rng = seededRng(2026);
    for (let i = 0; i < 2000; i++) {
      const p = generateProblem(rng);
      expect(p.a).toBeGreaterThanOrEqual(12);
      expect(p.a).toBeLessThanOrEqual(99);
      expect(p.a % 10).not.toBe(0);
      expect(p.a % 11).not.toBe(0);
      expect(p.b).toBeGreaterThanOrEqual(3);
      expect(p.b).toBeLessThanOrEqual(9);
      expect(p.text).toBe(`${p.a} × ${p.b} = ?`);
    }
  });

  it('is deterministic for a given seed and varied across draws', () => {
    const a = Array.from({ length: 5 }, ((r) => () => generateProblem(r).text)(seededRng(9)));
    const b = Array.from({ length: 5 }, ((r) => () => generateProblem(r).text)(seededRng(9)));
    expect(a).toEqual(b);
    expect(new Set(a).size).toBeGreaterThan(1);
  });

  it('verifies answers strictly', () => {
    const p = { a: 14, b: 6, text: '14 × 6 = ?' };
    expect(verifyAnswer(p, '84')).toBe(true);
    expect(verifyAnswer(p, ' 84 ')).toBe(true);
    expect(verifyAnswer(p, '８４')).toBe(true); // full-width digits from some IMEs
    expect(verifyAnswer(p, '83')).toBe(false);
    expect(verifyAnswer(p, '84.0')).toBe(false);
    expect(verifyAnswer(p, '0x54')).toBe(false);
    expect(verifyAnswer(p, '')).toBe(false);
    expect(verifyAnswer(p, '8 4')).toBe(false);
  });

  it('never speaks the question', () => {
    expect(GATE_AUDIO_PROMPT).not.toMatch(/\d|×|times/);
  });

  it('wrong answers swap the problem and lock out after 3 tries', () => {
    let t = 0;
    const gate = new ParentGate(seededRng(5), () => t, 30_000);
    const first = gate.problem;
    expect(gate.submit('1')).toBe('WRONG');
    expect(gate.problem).not.toBe(first);
    expect(gate.submit('1')).toBe('WRONG');
    expect(gate.submit('1')).toBe('LOCKED');
    const p = gate.problem;
    expect(gate.submit(String(p.a * p.b))).toBe('LOCKED');
    t = 30_001;
    expect(gate.submit(String(p.a * p.b))).toBe('OPEN');
  });
});
