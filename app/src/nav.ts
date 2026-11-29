import { create } from 'zustand';
import type { Route } from './contracts';

/** Tiny in-memory router. No URLs: kids can't get lost via the address bar, and it works offline. */
interface NavState {
  route: Route;
  history: Route[];
  go(r: Route): void;
  back(): void;
  reset(r: Route): void;
}

export const useNav = create<NavState>((set, get) => ({
  route: { name: 'who' },
  history: [],
  go: (r) => set({ route: r, history: [...get().history, get().route] }),
  back: () => {
    const h = get().history;
    if (h.length === 0) return set({ route: { name: 'path' } });
    set({ route: h[h.length - 1]!, history: h.slice(0, -1) });
  },
  reset: (r) => set({ route: r, history: [] }),
}));
