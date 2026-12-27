import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

type Key = 'webGenAbort' | 'webGenMode' | 'webSkill' | 'webMulti';

export interface WebSkill { ids?: string[]; id?: string; brief?: string; repoUrl?: string; repoCtx?: { url?: string; fetchedAt?: number; files?: Record<string, unknown> }; }
export interface WebMulti { models?: unknown[]; count?: number; synth?: string; }

function defaultFor(k: Key) {
  if (k === 'webGenAbort') return false;
  if (k === 'webGenMode') return 'standard';
  if (k === 'webSkill') return { ids: ['frontend-design'], brief: '', repoUrl: '' };
  return { models: [] };
}

function norm(k: Key, v: unknown): unknown {
  if (k === 'webGenAbort') return v === true;
  if (k === 'webGenMode') return typeof v === 'string' && v ? v : 'standard';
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
webGenAbort: readInitial('webGenAbort'),
webGenMode: readInitial('webGenMode'),
webSkill: readInitial('webSkill'),
webMulti: readInitial('webMulti'),
};
const listeners: Record<Key, Set<() => void>> = {
webGenAbort: new Set(),
webGenMode: new Set(),
webSkill: new Set(),
webMulti: new Set(),
};

function mirror(k: Key): void {
  try {
    const s = mirrorS();
    const v = values[k];
    if (s) s[k] = v && typeof v === 'object' ? { ...v } : v;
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

export function getWebGenAbort(): boolean {
  return get('webGenAbort') as boolean;
}
export function setWebGenAbortSlice(v: boolean): boolean {
  return set('webGenAbort', v) as boolean;
}
export function syncWebGenAbortFromS(): boolean {
  return sync('webGenAbort') as boolean;
}
export function subscribeWebGenAbort(fn: () => void): () => void {
  return subscribe('webGenAbort', fn);
}
export function useWebGenAbort(): boolean {
  return useSyncExternalStore(
subscribeWebGenAbort,
    () => getWebGenAbort(),
    () => getWebGenAbort(),
  );
}

export function getWebGenMode(): string {
  return get('webGenMode') as string;
}
export function setWebGenModeSlice(v: string): string {
  return set('webGenMode', v) as string;
}
export function syncWebGenModeFromS(): string {
  return sync('webGenMode') as string;
}
export function subscribeWebGenMode(fn: () => void): () => void {
  return subscribe('webGenMode', fn);
}
export function useWebGenMode(): string {
  return useSyncExternalStore(
subscribeWebGenMode,
    () => getWebGenMode(),
    () => getWebGenMode(),
  );
}

export function getWebSkill(): WebSkill {
  return get('webSkill') as WebSkill;
}
export function setWebSkillSlice(v: WebSkill) {
  return set('webSkill', v);
}
export function syncWebSkillFromS(): WebSkill {
  return sync('webSkill') as WebSkill;
}
export function subscribeWebSkill(fn: () => void): () => void {
  return subscribe('webSkill', fn);
}

const snapCache = {} as Record<string, { v: unknown; s: unknown }>;
function snapFor(key: 'webSkill' | 'webMulti', cur: unknown) {
  const c = snapCache[key];
  if (!c || c.v !== cur) {
    const cp = Array.isArray(cur) ? cur.slice() : cur && typeof cur === 'object' ? { ...cur } : cur;
snapCache[key] = { v: cur, s: cp };
    return cp;
  }
  return c.s;
}
export function getWebSkillSnapshot(): WebSkill {
  return snapFor('webSkill', values.webSkill) as WebSkill;
}
export function getWebMultiSnapshot(): WebMulti {
  return snapFor('webMulti', values.webMulti) as WebMulti;
}
export function useWebSkill(): WebSkill {
  return useSyncExternalStore(
subscribeWebSkill,
getWebSkillSnapshot,
getWebSkillSnapshot,
  );
}

export function getWebMulti(): WebMulti {
  return get('webMulti') as WebMulti;
}
export function setWebMultiSlice(v: WebMulti) {
  return set('webMulti', v);
}
export function syncWebMultiFromS(): WebMulti {
  return sync('webMulti') as WebMulti;
}
export function subscribeWebMulti(fn: () => void): () => void {
  return subscribe('webMulti', fn);
}
export function useWebMulti(): WebMulti {
  return useSyncExternalStore(
subscribeWebMulti,
getWebMultiSnapshot,
getWebMultiSnapshot,
  );
}

export function __resetWebsGenForTests(seed?: Partial<Record<Key, unknown>>): void {
  (Object.keys(values) as Key[]).forEach((k) => {
values[k] = seed && seed[k] !== undefined ? norm(k, seed[k]) : defaultFor(k);
listeners[k].clear();
  });
mirror('webGenAbort');
mirror('webGenMode');
mirror('webSkill');
mirror('webMulti');
}
