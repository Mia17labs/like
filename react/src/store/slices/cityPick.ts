import { useSyncExternalStore } from 'react';

export interface CityPickState {
ov: string;
gp: string;
}

let state: CityPickState = { ov: '', gp: '' };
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

export function getCityPick(): CityPickState {
  return state;
}

export function setCityPickSlice(patch: Partial<CityPickState>): CityPickState {
  const next: CityPickState = {
ov: typeof patch.ov === 'string' ? patch.ov : state.ov,
gp: typeof patch.gp === 'string' ? patch.gp : state.gp,
  };
  if (next.ov === state.ov && next.gp === state.gp) return state;
state = next;
notify();
  return state;
}

export function subscribeCityPick(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useCityPick(): CityPickState {
  return useSyncExternalStore(subscribeCityPick, getCityPick, getCityPick);
}

export function __resetCityPickForTests(seed?: Partial<CityPickState>): void {
state = {
ov: seed && typeof seed.ov === 'string' ? seed.ov : '',
gp: seed && typeof seed.gp === 'string' ? seed.gp : '',
  };
listeners.clear();
}
