/**
 * Small helpers for the motion system (ui.css "Motion system"). Components that do not get `reducedMotion` /
 * `division` props (feedback panels, notes) read them here.
 */
import { useEffect, useState } from 'react';
import type { DivisionId } from '../contracts';
import { useReducedMotion } from './hooks';

/** True when the device or the profile asks for reduced motion. */
export function useMotionOff(): boolean {
  return useReducedMotion();
}

/** The division whose look is on screen now (`<html data-division>`, set by App.tsx). Default Sprouts. */
export function useDivisionAttr(): DivisionId {
  if (typeof document === 'undefined') return 'sprouts';
  const d = document.documentElement.dataset.division;
  return d === 'builders' || d === 'labs' ? d : 'sprouts';
}

/** True after `ms` without a tap anywhere; the next tap resets it. `Infinity` = never. */
export function useIdle(ms: number): boolean {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (!Number.isFinite(ms)) return;
    let t = window.setTimeout(() => setIdle(true), ms);
    const reset = () => {
      setIdle(false);
      window.clearTimeout(t);
      t = window.setTimeout(() => setIdle(true), ms);
    };
    document.addEventListener('pointerdown', reset, { passive: true });
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('pointerdown', reset);
    };
  }, [ms]);
  return idle;
}
