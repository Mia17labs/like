import { useSyncExternalStore } from 'react';

export interface CityUiState {
openUid: string | null;
q: string;
}

const EMPTY: CityUiState = { openUid: null, q: '' };
let state: CityUiState = { ...EMPTY };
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

export function getCityUi(): CityUiState {
  return state;
}

export function setCityUiSlice(patch: Partial<CityUiState>): CityUiState {
  const next: CityUiState = {
openUid: patch.openUid === undefined ? state.openUid : patch.openUid,
q: typeof patch.q === 'string' ? patch.q : state.q,
  };
  if (next.openUid === state.openUid && next.q === state.q) return state;
state = next;
notify();
  return state;
}

export function subscribeCityUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useCityUi(): CityUiState {
  return useSyncExternalStore(subscribeCityUi, getCityUi, getCityUi);
}

export function __resetCityUiForTests(seed?: Partial<CityUiState>): void {
state = {
openUid: seed && seed.openUid !== undefined ? seed.openUid : null,
q: seed && typeof seed.q === 'string' ? seed.q : '',
  };
listeners.clear();
}
