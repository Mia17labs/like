import { describe, expect, it, vi, beforeEach } from 'vitest';
import type { StoreAdapter } from '../types';

function memAdapter(seed: Record<string, any> = {}): StoreAdapter {
  const listeners = new Set<(s: any, h?: any) => void>();
  const st: Record<string, any> = seed;
  const notify = (h?: any) => listeners.forEach((fn) => fn(st, h));
  return {
kind: 'local',
getState: () => st,
get: (path: string, fb?: any) => {
      if (!path) return st;
      let cur: any = st;
      for (const p of path.split('.')) {
        if (cur == null) return fb;
cur = cur[p];
      }
      return cur === undefined ? fb : cur;
    },
patch: (p) => {
Object.assign(st, p);
notify(p);
      return st;
    },
update: (path: string, v: any) => {
      const parts = path.split('.');
      let cur: any = st;
      for (let i = 0; i < parts.length - 1; i++) {
        if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
cur = cur[parts[i]];
      }
cur[parts[parts.length - 1]] = v;
notify({ path, value: v });
      return st;
    },
subscribe: (fn) => {
listeners.add(fn);
      return () => {
listeners.delete(fn);
      };
    },
persist: vi.fn(),
persistDebounced: vi.fn(),
persistKeys: vi.fn(),
load: vi.fn(),
  };
}

describe('store interface (mem adapter)', () => {
  let a: StoreAdapter;
beforeEach(() => {
a = memAdapter({ view: 'connect', biz: [] });
  });
it('getState/get con fallback', () => {
expect(a.getState().view).toBe('connect');
expect(a.get('biz')).toEqual([]);
expect(a.get('no.existe', 'fb')).toBe('fb');
expect(a.get('')).toBe(a.getState());
  });
it('patch fusiona + notifica', () => {
    const seen: any[] = [];
    const un = a.subscribe((s, h) => seen.push([s.view, h]));
a.patch({ view: 'radar' });
expect(a.get('view')).toBe('radar');
expect(seen.length).toBe(1);
un();
a.patch({ view: 'panel' });
expect(seen.length).toBe(1);
  });
it('update por ruta crea intermedios', () => {
a.update('radar.zone', 'C1');
expect(a.get('radar.zone')).toBe('C1');
  });
});

describe('localAdapter S-direct (sin legacy)', () => {
beforeEach(async () => {

    const { seedS } = await import('../testSeed');
seedS({ view: 'connect' });
  });
it('getState/get con S real', async () => {
    const { createLocalAdapter } = await import('../localAdapter');
    const la = createLocalAdapter();
expect(la.kind).toBe('local');
expect(la.getState().view).toBe('connect');
expect(la.get('view')).toBe('connect');
expect(la.get('x.y', 7)).toBe(7);
  });
it('patch/update mutan S y notifican', async () => {
    const { createLocalAdapter } = await import('../localAdapter');
    const la = createLocalAdapter();
    const seen: unknown[] = [];
    const un = la.subscribe((s) => seen.push((s as { view?: unknown }).view));
la.patch({ view: 'radar' });
expect(la.get('view')).toBe('radar');
expect(seen).toEqual(['radar']);
un();
la.update('a.b', 1);
expect(la.get('a.b')).toBe(1);
  });
it('persist/load delegan en los shims globales', async () => {
    const g = globalThis as any;
    const calls: string[] = [];
g.persist = () => calls.push('persist');
g.persistKeys = () => calls.push('persistKeys');
    const { createLocalAdapter } = await import('../localAdapter');
    const la = createLocalAdapter();
la.persist();
la.persistKeys();
expect(calls).toEqual(['persist', 'persistKeys']);
    delete g.persist;
    delete g.persistKeys;
  });
});
