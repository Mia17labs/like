import { useSyncExternalStore } from 'react';

export type GatePhase = 'idle' | 'session' | 'data' | 'ready';

export interface GateUiState {
loginHidden: boolean;
hubHidden: boolean;
user: string;
pass: string;
restoring: boolean;
phase: GatePhase;
}

const EMPTY: GateUiState = { loginHidden: false, hubHidden: true, user: '', pass: '', restoring: false, phase: 'idle' };
let state: GateUiState = { ...EMPTY };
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

export function getGateUi(): GateUiState {
  return state;
}

export function setGateUiSlice(patch: Partial<GateUiState>): GateUiState {
  const next: GateUiState = {
loginHidden: typeof patch.loginHidden === 'boolean' ? patch.loginHidden : state.loginHidden,
hubHidden: typeof patch.hubHidden === 'boolean' ? patch.hubHidden : state.hubHidden,
user: typeof patch.user === 'string' ? patch.user : state.user,
pass: typeof patch.pass === 'string' ? patch.pass : state.pass,
restoring: typeof patch.restoring === 'boolean' ? patch.restoring : state.restoring,
phase: patch.phase === 'session' || patch.phase === 'data' || patch.phase === 'ready' ? patch.phase : (patch.phase === 'idle' ? 'idle' : state.phase),
  };
  if (
next.loginHidden === state.loginHidden && next.hubHidden === state.hubHidden &&
next.user === state.user && next.pass === state.pass &&
next.restoring === state.restoring && next.phase === state.phase
  ) return state;
state = next;
notify();
  return state;
}

export function subscribeGateUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useGateUi(): GateUiState {
  return useSyncExternalStore(subscribeGateUi, getGateUi, getGateUi);
}

export function __resetGateUiForTests(seed?: Partial<GateUiState>): void {
state = {
loginHidden: seed && typeof seed.loginHidden === 'boolean' ? seed.loginHidden : false,
hubHidden: seed && typeof seed.hubHidden === 'boolean' ? seed.hubHidden : true,
user: seed && typeof seed.user === 'string' ? seed.user : '',
pass: seed && typeof seed.pass === 'string' ? seed.pass : '',
restoring: seed && typeof seed.restoring === 'boolean' ? seed.restoring : false,
phase: seed && (seed.phase === 'session' || seed.phase === 'data' || seed.phase === 'ready') ? seed.phase : 'idle',
  };
listeners.clear();
}
