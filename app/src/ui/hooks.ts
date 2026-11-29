import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AppState, DivisionId, PracticePocket, Profile, StreakState } from '../contracts';
import { useAppStore } from '../data/store';
import { graduation, practicePockets } from '../data/pathEngine';
import { profileDivision } from '../data/division';
import { allWeeksOpen } from '../devFlags';
import { computeLabsStreak, streakEnabled } from '../data/streak';
import { content } from '../content';
import type { PipLook } from './Characters';
import { speak } from './speech';

/** The profile that is playing now, or null. */
export function useActiveProfile(): Profile | null {
  const profiles = useAppStore((s: AppState) => s.profiles);
  const id = useAppStore((s: AppState) => s.activeProfileId);
  return profiles.find((p) => p.id === id) ?? null;
}

export function usePrefersReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const get = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches;
  const [v, setV] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia(query);
    const on = () => setV(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return v;
}

/** True when the profile asks for reduced motion OR the device does. */
export function useReducedMotion(): boolean {
  const p = useActiveProfile();
  const sys = usePrefersReducedMotion();
  return sys || !!p?.settings.reducedMotion;
}

/** Speak once when a screen opens, if the profile has voice on (default for Sprouts). */
export function useAutoSpeak(text: string | null | undefined, deps: unknown[] = []): void {
  const p = useActiveProfile();
  const auto = p ? p.settings.autoVoice : false;
  useEffect(() => {
    if (auto && text) {
      const t = window.setTimeout(() => speak(text), 350);
      return () => window.clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, text, ...deps]);
}

export interface WindDown {
  /** Session time is up: go to the Rest screen at the next calm moment. */
  timeUp: boolean;
  /** Two minutes left: Pip may say "Almost time to rest." No countdown numbers shown. */
  almost: boolean;
}

/** Wind-down timer (settings.timerMinutes since sessionStartedAt). Re-checks every 10 s. */
export function useWindDown(): WindDown {
  const p = useActiveProfile();
  const started = useAppStore((s: AppState) => s.sessionStartedAt);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 10_000);
    return () => window.clearInterval(t);
  }, []);
  // ?unlock=all (demos and testing): the session timer never sends the child to rest.
  const minutes = allWeeksOpen() ? 0 : p?.settings.timerMinutes ?? 0;
  if (!minutes || !started) return { timeUp: false, almost: false };
  const left = started + minutes * 60_000 - now;
  return { timeUp: left <= 0, almost: left > 0 && left <= 120_000 };
}

export function useSpeak(): (text: string) => void {
  return useCallback((text: string) => speak(text), []);
}

/** Practice pockets for the active child (CURRICULUM §5), including done ones (screens hide those from the child). */
export function usePracticePockets(): PracticePocket[] {
  const results = useAppStore((s: AppState) => s.results);
  const answers = useAppStore((s: AppState) => s.checkpointAnswers);
  return useMemo(() => practicePockets(results, answers, content.allWeeks, content.checkpoints), [results, answers]);
}

/** The division the active child is in now (start stop + graduations + a grown-up's move). */
export function useDivision(): DivisionId {
  const p = useActiveProfile();
  const results = useAppStore((s: AppState) => s.results);
  return useMemo(() => (p ? profileDivision(p, results, content.allWeeks) : 'sprouts'), [p, results]);
}

/** Pip grows up with the child (CURRICULUM §7): his look follows the child's division. */
export function usePipLook(): PipLook {
  return useDivision();
}

/** Labs weekly streak for the active child, or null (off, or not in Labs). Recomputed when results change. */
export function useLabsStreak(): StreakState | null {
  const p = useActiveProfile();
  const results = useAppStore((s: AppState) => s.results);
  const division = useDivision();
  return useMemo(() => {
    if (!p || division !== 'labs' || !streakEnabled(p)) return null;
    return computeLabsStreak(results, content.allWeeks, Date.now(), p.settings.labsExtraFreezes ?? 0);
  }, [p, results, division]);
}

/** Graduated from a division (any time): used for "the view from the Workshop" and certificate lists. */
export function useGraduated(divisionId: DivisionId): boolean {
  const p = useActiveProfile();
  const results = useAppStore((s: AppState) => s.results);
  return useMemo(() => (p ? graduation(divisionId, p, results, content.allWeeks).done : false), [p, results, divisionId]);
}
