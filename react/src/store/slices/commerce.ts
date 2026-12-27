import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

type Key = 'webbook' | 'shop' | 'svcFilter' | 'customCities';

export interface SvcFilter { cat: string; type: string; q: string; }
export interface CustomCity { name: string; cc?: string; lat?: number; lon?: number; source?: string; }

function defaultFor(k: Key) {
  if (k === 'svcFilter') return { cat: 'all', type: 'all', q: '' };
  if (k === 'customCities') return [];
  return {};
}

function norm(k: Key, v: unknown): unknown {
  if (k === 'customCities') return Array.isArray(v) ? v.slice() : [];
  if (v && typeof v === 'object' && !Array.isArray(v)) return { ...v };
  return defaultFor(k);
}

function readInitial(k: Key) {
  try {
    const s = mirrorS();
    if (s && s[k] !== undefined) return norm(k, s[k]);
  } catch {
    /* noop */
  }
  return defaultFor(k);
}

const values: Record<Key, unknown> = {
webbook: readInitial('webbook'),
shop: readInitial('shop'),
svcFilter: readInitial('svcFilter'),
customCities: readInitial('customCities'),
};
const listeners: Record<Key, Set<() => void>> = {
webbook: new Set(),
shop: new Set(),
svcFilter: new Set(),
customCities: new Set(),
};

function mirror(k: Key): void {
  try {
    const s = mirrorS();
    if (!s) return;
    const v = values[k];
s[k] = Array.isArray(v) ? v.slice() : v && typeof v === 'object' ? { ...v } : v;
  } catch {
    /* noop */
  }
}

function notify(k: Key): void {
listeners[k].forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function get(k: Key): unknown {
  const v = values[k];
  if (Array.isArray(v)) return v.slice();
  return v && typeof v === 'object' ? { ...v } : v;
}

function set(k: Key, next: unknown): unknown {
  const cur = values[k];
  const bothObj =
cur && next && typeof cur === 'object' && typeof next === 'object' && !Array.isArray(cur) && !Array.isArray(next);

  const v = k === 'shop' || k === 'webbook' ? norm(k, bothObj ? { ...(cur), ...(next) } : next) : norm(k, next);
  if (same(v, values[k])) {
mirror(k);
    return get(k);
  }
values[k] = v;
mirror(k);
notify(k);
  return get(k);
}

function sync(k: Key): unknown {
  try {
    const s = mirrorS();
    if (s && s[k] !== undefined) {
      const cur = norm(k, s[k]);
      if (!same(cur, values[k])) {
values[k] = cur;
notify(k);
      }
      return get(k);
    }
    if (s && s[k] === undefined) {
mirror(k);
      return get(k);
    }
  } catch {
    /* noop */
  }
  return get(k);
}

function subscribe(k: Key, fn: () => void): () => void {
listeners[k].add(fn);
  return () => {
listeners[k].delete(fn);
  };
}

const snapCache = {} as Record<Key, { v: unknown; s: unknown }>;
function useKey(k: Key): unknown {
  const sub = (fn: () => void) => subscribe(k, fn);
  const snap = () => {
    const cur = values[k];
    const c = snapCache[k];
    if (!c || c.v !== cur) {
      const cp = Array.isArray(cur) ? cur.slice() : cur && typeof cur === 'object' ? { ...cur } : cur;
snapCache[k] = { v: cur, s: cp };
      return cp;
    }
    return c.s;
  };
  return useSyncExternalStore(sub, snap, snap);
}

export function getWebbook(): Record<string, unknown> {
  return get('webbook') as Record<string, unknown>;
}
export function setWebbookSlice(v: Record<string, unknown>) {
  return set('webbook', v);
}
export function syncWebbookFromS(): Record<string, unknown> {
  return sync('webbook') as Record<string, unknown>;
}
export function useWebbook(): Record<string, unknown> {
  return useKey('webbook') as Record<string, unknown>;
}

export function getShop(): Record<string, unknown> {
  return get('shop') as Record<string, unknown>;
}
export function setShopSlice(v: Record<string, unknown>) {
  return set('shop', v);
}
export function syncShopFromS(): Record<string, unknown> {
  return sync('shop') as Record<string, unknown>;
}
export function useShop(): Record<string, unknown> {
  return useKey('shop') as Record<string, unknown>;
}

export function getSvcFilter(): Partial<SvcFilter> {
  return get('svcFilter') as Partial<SvcFilter>;
}
export function setSvcFilterSlice(v: Partial<SvcFilter>) {
  return set('svcFilter', v);
}
export function syncSvcFilterFromS(): Partial<SvcFilter> {
  return sync('svcFilter') as Partial<SvcFilter>;
}
export function useSvcFilter(): Partial<SvcFilter> {
  return useKey('svcFilter') as Partial<SvcFilter>;
}

export function getCustomCities(): CustomCity[] {
  return get('customCities') as CustomCity[];
}
export function setCustomCitiesSlice(v: CustomCity[]) {
  return set('customCities', v);
}
export function syncCustomCitiesFromS(): CustomCity[] {
  return sync('customCities') as CustomCity[];
}
export function useCustomCities(): CustomCity[] {
  return useKey('customCities') as CustomCity[];
}

export function __resetCommerceForTests(seed?: Partial<Record<Key, unknown>>): void {
  (Object.keys(values) as Key[]).forEach((k) => {
values[k] = seed && seed[k] !== undefined ? norm(k, seed[k]) : defaultFor(k);
listeners[k].clear();
  });
mirror('webbook');
mirror('shop');
mirror('svcFilter');
mirror('customCities');
}
