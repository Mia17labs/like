import { useSyncExternalStore } from 'react';

export interface PropUiState {
trBusy: boolean;
trStatus: string;
genBusy: boolean;

aiSubject: string;
}

const DEFAULTS: PropUiState = { trBusy: false, trStatus: '', genBusy: false, aiSubject: '' };

let value: PropUiState = { ...DEFAULTS };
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

function subscribe(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

function snapshot(): PropUiState {
  return value;
}

export function getPropUi(): PropUiState {
  return { ...value };
}

export function setPropUiSlice(patch: Partial<PropUiState>): void {
  const v = { ...value, ...(patch || {}) };
  if (v.trBusy !== value.trBusy || v.trStatus !== value.trStatus || v.genBusy !== value.genBusy || v.aiSubject !== value.aiSubject) {
value = v;
notify();
  }
}

export function resetPropUiSlice(): void {
value = { ...DEFAULTS };
notify();
}

export function usePropUi(): PropUiState {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function __resetPropUiForTests(seed?: Partial<PropUiState>): void {
value = { ...DEFAULTS, ...(seed || {}) };
notify();
}
