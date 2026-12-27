import { useSyncExternalStore } from 'react';

export interface ServRunUiState {
done: number;
total: number;
}

const DEFAULTS: ServRunUiState = { done: 0, total: 0 };

let value: ServRunUiState = { ...DEFAULTS };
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

function snapshot(): ServRunUiState {
  return value;
}

export function getServRunUi(): ServRunUiState {
  return { ...value };
}

export function setServRunUiSlice(patch: Partial<ServRunUiState>): void {
  const v = { ...value, ...(patch || {}) };
  if (v.done !== value.done || v.total !== value.total) {
value = v;
notify();
  }
}

export function useServRunUi(): ServRunUiState {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function __resetServRunUiForTests(seed?: Partial<ServRunUiState>): void {
value = { ...DEFAULTS, ...(seed || {}) };
notify();
}
