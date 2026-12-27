import { useSyncExternalStore } from 'react';

export interface BugUiState {
open: boolean;
}

const EMPTY: BugUiState = { open: false };
let state: BugUiState = { ...EMPTY };
const listeners = new Set<() => void>();

function notify(): void {
listeners.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

export function getBugUi(): BugUiState {
  return state;
}

export function setBugUiSlice(patch: Partial<BugUiState>): BugUiState {
  const next: BugUiState = {
open: typeof patch.open === 'boolean' ? patch.open : state.open,
  };
  if (next.open === state.open) return state;
state = next;
notify();
  return state;
}

export function subscribeBugUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useBugUi(): BugUiState {
  return useSyncExternalStore(subscribeBugUi, getBugUi, getBugUi);
}

export function __resetBugUiForTests(seed?: Partial<BugUiState>): void {
state = {
open: seed && typeof seed.open === 'boolean' ? seed.open : false,
  };
listeners.clear();
}
