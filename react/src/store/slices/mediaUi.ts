import { useSyncExternalStore } from 'react';

export interface MediaUiState {
status: string;
busy: boolean;
modelLabel: string;
}

const EMPTY: MediaUiState = { status: '', busy: false, modelLabel: '' };
let state: MediaUiState = { ...EMPTY };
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

export function getMediaUi(): MediaUiState {
  return state;
}

export function setMediaUiSlice(patch: Partial<MediaUiState>): MediaUiState {
  const next: MediaUiState = {
status: typeof patch.status === 'string' ? patch.status : state.status,
busy: typeof patch.busy === 'boolean' ? patch.busy : state.busy,
modelLabel: typeof patch.modelLabel === 'string' ? patch.modelLabel : state.modelLabel,
  };
  if (next.status === state.status && next.busy === state.busy && next.modelLabel === state.modelLabel) return state;
state = next;
notify();
  return state;
}

export function subscribeMediaUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useMediaUi(): MediaUiState {
  return useSyncExternalStore(subscribeMediaUi, getMediaUi, getMediaUi);
}

export function __resetMediaUiForTests(seed?: Partial<MediaUiState>): void {
state = {
status: seed && typeof seed.status === 'string' ? seed.status : '',
busy: seed && typeof seed.busy === 'boolean' ? seed.busy : false,
modelLabel: seed && typeof seed.modelLabel === 'string' ? seed.modelLabel : '',
  };
listeners.clear();
}
