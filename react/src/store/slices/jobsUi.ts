import { useSyncExternalStore } from 'react';

export interface JobsUiState {
open: boolean;
label: string;
count: number;
}

const EMPTY: JobsUiState = { open: false, label: '0 tareas', count: 0 };
let state: JobsUiState = { ...EMPTY };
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

export function getJobsUi(): JobsUiState {
  return state;
}

export function setJobsUiSlice(patch: Partial<JobsUiState>): JobsUiState {
  const next: JobsUiState = {
open: typeof patch.open === 'boolean' ? patch.open : state.open,
label: typeof patch.label === 'string' ? patch.label : state.label,
count: typeof patch.count === 'number' ? patch.count : state.count,
  };
  if (next.open === state.open && next.label === state.label && next.count === state.count) return state;
state = next;
notify();
  return state;
}

export function subscribeJobsUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useJobsUi(): JobsUiState {
  return useSyncExternalStore(subscribeJobsUi, getJobsUi, getJobsUi);
}

export function __resetJobsUiForTests(seed?: Partial<JobsUiState>): void {
state = {
open: seed && typeof seed.open === 'boolean' ? seed.open : false,
label: seed && typeof seed.label === 'string' ? seed.label : '0 tareas',
count: seed && typeof seed.count === 'number' ? seed.count : 0,
  };
listeners.clear();
}
