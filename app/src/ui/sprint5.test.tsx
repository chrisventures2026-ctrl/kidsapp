import 'fake-indexeddb/auto';
import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Character } from './Characters';
import { useAppStore } from '../data/store';
import { useReducedMotion } from './hooks';
import Graduation from '../screens/Graduation';

afterEach(cleanup);

let deviceReduced = false;
const listeners = new Set<() => void>();
beforeEach(() => {
  deviceReduced = false;
  listeners.clear();
  vi.stubGlobal('matchMedia', (q: string) => ({
    get matches() {
      return q.includes('reduce') && deviceReduced;
    },
    media: q,
    addEventListener: (_: string, f: () => void) => listeners.add(f),
    removeEventListener: (_: string, f: () => void) => listeners.delete(f),
  }));
  window.matchMedia = globalThis.matchMedia;
});

async function freshProfile() {
  await act(async () => {
    await useAppStore.getState().deleteAllData();
    const p = await useAppStore.getState().createProfile('fox', 'blue');
    await useAppStore.getState().switchProfile(p.id);
  });
  return useAppStore.getState().profiles[0]!;
}

describe('Pip looks (CURRICULUM §7)', () => {
  it('Sprouts Pip has no backpack; Builders Pip has a backpack and tools; Labs adds a tool belt', () => {
    const { container, rerender } = render(<Character id="pip" />);
    expect(container.querySelector('[data-look-part="backpack"]')).toBeNull();
    rerender(<Character id="pip" look="builders" />);
    expect(container.querySelector('[data-look-part="backpack"]')).not.toBeNull();
    expect(container.querySelector('[data-look-part="tools"]')).not.toBeNull();
    expect(container.querySelector('[data-look-part="toolbelt"]')).toBeNull();
    rerender(<Character id="pip" look="labs" />);
    expect(container.querySelector('[data-look-part="toolbelt"]')).not.toBeNull();
  });
});

describe('reduced motion follows the device at runtime', () => {
  it('a profile created while the device asks for reduced motion does not freeze it on', async () => {
    deviceReduced = true;
    const p = await freshProfile();
    expect(p.settings.reducedMotion).toBe(false);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true); // device says reduce
    act(() => {
      deviceReduced = false;
      listeners.forEach((f) => f());
    });
    expect(result.current).toBe(false); // device changed → follows it
    await act(async () => {
      await useAppStore.getState().updateSettings(p.id, { reducedMotion: true });
    });
    expect(result.current).toBe(true); // the grown-up toggle still turns it on
  });
});

describe('graduation moment', () => {
  it('says the design copy, shows the Builders look, and is a still picture with reduced motion', async () => {
    deviceReduced = true;
    await freshProfile();
    const { container } = render(<Graduation divisionId="sprouts" />);
    expect(screen.getAllByText(/You're a Builder now! Pip got a new backpack\./).length).toBeGreaterThan(0);
    expect(container.querySelector('[data-look-part="backpack"]')).not.toBeNull();
    expect(container.querySelector('[data-still="true"]')).not.toBeNull();
    expect(container.querySelector('.pip-fade-in, .pip-float, .pip-glow')).toBeNull();
    expect(container.textContent).not.toMatch(/XP|level up/i);
  });
  it('fades in gently (no flashing) when motion is allowed', async () => {
    await freshProfile();
    const { container } = render(<Graduation divisionId="sprouts" />);
    expect(container.querySelector('.pip-fade-in')).not.toBeNull();
    expect(container.querySelector('.pip-glow')).toBeNull();
  });
});
