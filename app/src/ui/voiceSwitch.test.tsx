/** The child picks Pip's voice on the path screen: Warm by default, Lively on tap. Not in the Parent area. */
import 'fake-indexeddb/auto';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppStore } from '../data/store';
import PathMap from '../screens/PathMap';
import ParentArea from '../screens/ParentArea';
import { getVoiceChoice } from './speech';

afterEach(cleanup);
beforeEach(() => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }));
  window.matchMedia = globalThis.matchMedia;
  Element.prototype.scrollIntoView = () => {};
  window.speechSynthesis = undefined as unknown as SpeechSynthesis;
});

const s = () => useAppStore.getState();
async function child() {
  await act(async () => {
    await s().deleteAllData();
    const p = await s().createProfile('fox', 'blue');
    await s().setAgeRange(p.id, '5-6');
    await s().switchProfile(p.id);
  });
}

describe("Pip's voice switch", () => {
  it('is on the path screen with Warm picked by default', async () => {
    await child();
    render(<PathMap />);
    const group = screen.getByRole('group', { name: "Pip's voice" });
    expect(within(group).getByRole('button', { name: 'Warm' }).getAttribute('aria-pressed')).toBe('true');
    expect(within(group).getByRole('button', { name: 'Lively' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('a tap on Lively switches the voice and saves it for this child', async () => {
    await child();
    render(<PathMap />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Lively' }));
    });
    expect(getVoiceChoice()).toBe('bella');
    await vi.waitFor(() => expect(s().profiles[0]!.settings.voice).toBe('bella'));
    expect(await screen.findByRole('button', { name: 'Lively', pressed: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Lively' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('is no longer in the Parent area', async () => {
    await child();
    render(<ParentArea />);
    expect(screen.queryByRole('group', { name: 'Voice' })).toBeNull();
    expect(screen.queryByText('Pip (lively)')).toBeNull();
  });
});
