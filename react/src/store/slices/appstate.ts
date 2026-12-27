import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

type Key = 'chain' | 'ana' | 'apps' | 'appsExport';

export interface ChainState { network: string; token: string; wallets: Record<string, string>; memo: string; amount: string; client: string; log: SealEntry[]; }

export interface SealEntry { hash?: string; at?: number; n?: number; client?: string; }
export interface AnaState { modelCount?: number; models?: string[]; unify?: boolean; }
export type AppsMap = Record<string, Record<string, unknown>>;
export interface AppsExport { title: string; plain: string; html: string; packId: string; at: number; source: string; }

function defaultFor(k: Key) {
  if (k === 'apps') {
    return { canva: {}, figma: {}, notion: {}, capcut: {}, meta: {}, googleDrive: {}, slack: {}, zapier: {} };
  }
  return null;
}

function norm(k: Key, v: unknown): unknown {
  if (v && typeof v === 'object' && !Array.isArray(v)) return { ...v };
  if (v === null && (k === 'chain' || k === 'appsExport')) return null;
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
chain: readInitial('chain'),
ana: readInitial('ana'),
apps: readInitial('apps'),
appsExport: readInitial('appsExport'),
};
const listeners: Record<Key, Set<() => void>> = {
chain: new Set(),
ana: new Set(),
apps: new Set(),
appsExport: new Set(),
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

export function getChain(): ChainState | null {
  return get('chain') as ChainState | null;
}
export function setChainSlice(v: Partial<ChainState>) {
  return set('chain', v);
}
export function syncChainFromS(): ChainState | null {
  return sync('chain') as ChainState | null;
}
export function useChain(): ChainState | null {
  return useKey('chain') as ChainState | null;
}

export function getAna(): AnaState | null {
  return get('ana') as AnaState | null;
}
export function setAnaSlice(v: AnaState) {
  return set('ana', v);
}
export function syncAnaFromS(): AnaState | null {
  return sync('ana') as AnaState | null;
}
export function useAna(): AnaState | null {
  return useKey('ana') as AnaState | null;
}

export function getApps(): AppsMap {
  return get('apps') as AppsMap;
}
export function setAppsSlice(v: AppsMap) {
  return set('apps', v);
}
export function syncAppsFromS(): AppsMap {
  return sync('apps') as AppsMap;
}
export function useApps(): AppsMap {
  return useKey('apps') as AppsMap;
}

export function getAppsExport(): AppsExport | null {
  return get('appsExport') as AppsExport | null;
}
export function setAppsExportSlice(v: Partial<AppsExport>) {
  return set('appsExport', v);
}
export function syncAppsExportFromS(): AppsExport | null {
  return sync('appsExport') as AppsExport | null;
}
export function useAppsExport(): AppsExport | null {
  return useKey('appsExport') as AppsExport | null;
}

export function __resetAppstateForTests(seed?: Partial<Record<Key, unknown>>): void {
  (Object.keys(values) as Key[]).forEach((k) => {
values[k] =
seed && seed[k] !== undefined && seed[k] !== null
? norm(k, seed[k])
: defaultFor(k);
listeners[k].clear();
  });
mirror('chain');
mirror('ana');
mirror('apps');
mirror('appsExport');
}
