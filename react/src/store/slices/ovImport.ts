import { useSyncExternalStore } from 'react';

export interface OvImportState {
busy: boolean;
query: string;
}

let state: OvImportState = { busy: false, query: '' };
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

export function getOvImport(): OvImportState {
  return state;
}

export function setOvImportSlice(patch: Partial<OvImportState>): OvImportState {
  const next: OvImportState = {
busy: typeof patch.busy === 'boolean' ? patch.busy : state.busy,
query: typeof patch.query === 'string' ? patch.query : state.query,
  };
  if (next.busy === state.busy && next.query === state.query) return state;
state = next;
notify();
  return state;
}

export function subscribeOvImport(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useOvImport(): OvImportState {
  return useSyncExternalStore(subscribeOvImport, getOvImport, getOvImport);
}

export function __resetOvImportForTests(seed?: Partial<OvImportState>): void {
state = {
busy: seed && typeof seed.busy === 'boolean' ? seed.busy : false,
query: seed && typeof seed.query === 'string' ? seed.query : '',
  };
listeners.clear();
}
