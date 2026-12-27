import { useRef, useSyncExternalStore } from 'react';
import type { AuthInfo, StateHint, Store, StoreAdapter } from './types';
import { createLocalAdapter } from './localAdapter';

let current: StoreAdapter = createLocalAdapter();

export const store: Store = {
kind: 'local',
adapter(): StoreAdapter {
    return current;
  },
useAdapter(next: StoreAdapter): void {
current = next;
  },
getState: () => current.getState(),
get: (path: string, fallback?: unknown) => current.get(path, fallback),
patch: (p) => current.patch(p),
update: (path: string, value: unknown) => current.update(path, value),
subscribe: (fn) => current.subscribe(fn),
persist: () => current.persist(),
persistDebounced: () => current.persistDebounced(),
persistKeys: () => current.persistKeys(),
load: () => current.load(),
auth(): AuthInfo {
    const a = current.get('auth', null) as AuthInfo | null;
    return { loggedIn: !!(a && a.loggedIn), userId: (a && a.userId) || null };
  },
};

export function useStorePath<T = unknown>(path: string, fallback?: T): T {
  const cache = useRef<{ has: boolean; v: unknown }>({ has: false, v: undefined });
  const read = (): T => {
    const v = current.get(path, fallback) as T;
    if (!cache.current.has || !Object.is(cache.current.v, v)) cache.current = { has: true, v };
    return cache.current.v as T;
  };
useSyncExternalStore(
    (cb) =>
current.subscribe(() => {
        const v = current.get(path, fallback) as T;
        if (!cache.current.has || !Object.is(cache.current.v, v)) {
cache.current = { has: true, v };
cb();
        }
      }),
read,
read,
  );
  return read();
}

export type { AuthInfo, StateHint, Store, StoreAdapter };
