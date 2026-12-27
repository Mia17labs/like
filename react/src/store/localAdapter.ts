import type { AppStateShape, Listener, StateHint, StoreAdapter, Unsubscribe } from './types';

import { S } from '../core/state';

interface LocalGlobals {
  [k: string]: unknown;
}

function g(): LocalGlobals {
  return globalThis as unknown as LocalGlobals;
}

const _listeners = new Set<Listener>();
function notify(hint?: StateHint): void {
_listeners.forEach((fn) => {
    try {
fn(S, hint);
    } catch {
      /* */
    }
  });
}

function call(name: string): void {
  const fn = g()[name];
  if (typeof fn === 'function') fn();
}

export function createLocalAdapter(): StoreAdapter {
  return {
kind: 'local',
getState(): AppStateShape {
      return S;
    },
get(path: string, fallback?) {
      const st = S;
      if (!path) return st;
      let cur: unknown = st;
      for (const p of String(path).split('.')) {
        if (cur == null || typeof cur !== 'object') return fallback;
cur = (cur as Record<string, unknown>)[p];
      }
      return cur === undefined ? fallback : cur;
    },
patch(partial: Partial<AppStateShape>): AppStateShape {
      if (partial) for (const k of Object.keys(partial)) (S as unknown as Record<string, unknown>)[k] = (partial as unknown as Record<string, unknown>)[k];
notify(partial);
      return S;
    },
update(path: string, value): AppStateShape {
      const st = S as unknown as Record<string, unknown>;
      const parts = String(path).split('.');
      let cur: Record<string, unknown> = st;
      for (let i = 0; i < parts.length - 1; i++) {
        if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
cur = cur[parts[i]] as Record<string, unknown>;
      }
cur[parts[parts.length - 1]] = value;
notify({ path, value });
      return S;
    },
subscribe(fn: Listener): Unsubscribe {
_listeners.add(fn);
      return () => {
_listeners.delete(fn);
      };
    },
persist(): void {
call('persist');
    },
persistDebounced(): void {
call('persistDebounced');
    },
persistKeys(): void {
call('persistKeys');
    },
load(): void {
call('load');
    },
  };
}
