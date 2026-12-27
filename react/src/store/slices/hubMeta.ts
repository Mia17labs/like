import { useSyncExternalStore } from 'react';

export interface HubMetaState {
show: boolean;
on: boolean;
name: string;
avatar: string;
pickerOpen: boolean;
}

const EMPTY: HubMetaState = { show: false, on: false, name: '', avatar: '', pickerOpen: false };
let state: HubMetaState = { ...EMPTY };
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

export function getHubMeta(): HubMetaState {
  return state;
}

export function setHubMetaSlice(patch: Partial<HubMetaState>): HubMetaState {
  const next: HubMetaState = {
show: typeof patch.show === 'boolean' ? patch.show : state.show,
on: typeof patch.on === 'boolean' ? patch.on : state.on,
name: typeof patch.name === 'string' ? patch.name : state.name,
avatar: typeof patch.avatar === 'string' ? patch.avatar : state.avatar,
pickerOpen: typeof patch.pickerOpen === 'boolean' ? patch.pickerOpen : state.pickerOpen,
  };
  if (
next.show === state.show && next.on === state.on && next.name === state.name &&
next.avatar === state.avatar && next.pickerOpen === state.pickerOpen
  ) return state;
state = next;
notify();
  return state;
}

export function subscribeHubMeta(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useHubMeta(): HubMetaState {
  return useSyncExternalStore(subscribeHubMeta, getHubMeta, getHubMeta);
}

export function __resetHubMetaForTests(seed?: Partial<HubMetaState>): void {
state = {
show: seed && typeof seed.show === 'boolean' ? seed.show : false,
on: seed && typeof seed.on === 'boolean' ? seed.on : false,
name: seed && typeof seed.name === 'string' ? seed.name : '',
avatar: seed && typeof seed.avatar === 'string' ? seed.avatar : '',
pickerOpen: seed && typeof seed.pickerOpen === 'boolean' ? seed.pickerOpen : false,
  };
listeners.clear();
}
