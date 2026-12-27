import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

type Key = 'pipeFilter' | 'mapSelected' | 'hubCache' | 'mistralQuota' | 'geminiQuota';

export type QuotaMap = Record<string, string>;
export type HubCacheEntry = [string, number, number] | { cc?: string; lat?: number; lon?: number };

function defaultFor(k: Key) {
  if (k === 'pipeFilter') return 'all';
  if (k === 'mapSelected') return null;
  return {};
}

function norm(k: Key, v: unknown): unknown {
  if (k === 'pipeFilter') {
    const s = String(v === undefined || v === null ? '' : v);
    if (s.length === 4 + 36 && s.startsWith('svr:') && /^[0-9a-f-]{36}$/.test(s.slice(4))) return s;
    if (s === 'mine' || s === 'foundMe' || s === 'noOwner' || s === 'all') return s;
    return 'all';
  }
  if (k === 'mapSelected') return typeof v === 'string' && v ? v : null;
  if (v && typeof v === 'object' && !Array.isArray(v)) return { ...v };
  return defaultFor(k);
}

function readInitial(k: Key) {
  try {
    const s = mirrorS();
    if (s && s[k] !== undefined && s[k] !== null) return norm(k, s[k]);
  } catch {
    /* noop */
  }
  return defaultFor(k);
}

const values: Record<Key, unknown> = {
pipeFilter: readInitial('pipeFilter'),
mapSelected: readInitial('mapSelected'),
hubCache: readInitial('hubCache'),
mistralQuota: readInitial('mistralQuota'),
geminiQuota: readInitial('geminiQuota'),
};
const listeners: Record<Key, Set<() => void>> = {
pipeFilter: new Set(),
mapSelected: new Set(),
hubCache: new Set(),
mistralQuota: new Set(),
geminiQuota: new Set(),
};

function mirror(k: Key): void {
  try {
    const s = mirrorS();
    if (!s) return;
    const v = values[k];
s[k] = v && typeof v === 'object' ? { ...v } : v;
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
  return v && typeof v === 'object' ? { ...v } : v;
}

function set(k: Key, next: unknown): unknown {

  const base = values[k];
  const merged = next && typeof next === 'object' && !Array.isArray(next) && base && typeof base === 'object' && !Array.isArray(base)
? { ...base, ...next }
: next;
  const v = norm(k, merged);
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
    if (s && s[k] !== undefined && s[k] !== null) {
      const cur = norm(k, s[k]);
      if (!same(cur, values[k])) {
values[k] = cur;
notify(k);
      }
      return get(k);
    }
    if (s && (s[k] === undefined || s[k] === null)) {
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
    const cur = (values)[k];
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

export function getPipeFilter(): string {
  return get('pipeFilter') as string;
}
export function setPipeFilterSlice(v: string): string {
  return set('pipeFilter', v) as string;
}
export function syncPipeFilterFromS(): string {
  return sync('pipeFilter') as string;
}
export function usePipeFilter(): string {
  return useKey('pipeFilter') as string;
}

export function getMapSelected(): string | null {
  return get('mapSelected') as string | null;
}
export function setMapSelectedSlice(v: string | null): string | null {
  return set('mapSelected', v) as string | null;
}
export function syncMapSelectedFromS(): string | null {
  return sync('mapSelected') as string | null;
}
export function useMapSelected(): string | null {
  return useKey('mapSelected') as string | null;
}

export function getHubCache(): Record<string, HubCacheEntry> {
  return get('hubCache') as Record<string, HubCacheEntry>;
}
export function setHubCacheSlice(v: Record<string, HubCacheEntry>) {
  return set('hubCache', v);
}
export function syncHubCacheFromS(): Record<string, HubCacheEntry> {
  return sync('hubCache') as Record<string, HubCacheEntry>;
}
export function useHubCache(): Record<string, HubCacheEntry> {
  return useKey('hubCache') as Record<string, HubCacheEntry>;
}

export function getMistralQuota(): QuotaMap {
  return get('mistralQuota') as QuotaMap;
}
export function setMistralQuotaSlice(v: QuotaMap) {
  return set('mistralQuota', v);
}
export function syncMistralQuotaFromS(): QuotaMap {
  return sync('mistralQuota') as QuotaMap;
}
export function useMistralQuota(): QuotaMap {
  return useKey('mistralQuota') as QuotaMap;
}

export function getGeminiQuota(): QuotaMap {
  return get('geminiQuota') as QuotaMap;
}
export function setGeminiQuotaSlice(v: QuotaMap) {
  return set('geminiQuota', v);
}
export function syncGeminiQuotaFromS(): QuotaMap {
  return sync('geminiQuota') as QuotaMap;
}
export function useGeminiQuota(): QuotaMap {
  return useKey('geminiQuota') as QuotaMap;
}

export function __resetSysstateForTests(seed?: Partial<Record<Key, unknown>>): void {
  (Object.keys(values) as Key[]).forEach((k) => {
values[k] =
seed && seed[k] !== undefined && seed[k] !== null
? norm(k, seed[k])
: defaultFor(k);
listeners[k].clear();
  });
mirror('pipeFilter');
mirror('mapSelected');
mirror('hubCache');
mirror('mistralQuota');
mirror('geminiQuota');
}
