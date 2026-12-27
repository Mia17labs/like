import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

const FAV_CAP = 24;

function clean(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const out: string[] = [];
  for (const v of list) {
    const s = String(v || '').trim().slice(0, 160);
    if (s && out.indexOf(s) < 0) out.push(s);
    if (out.length >= FAV_CAP) break;
  }
  return out;
}

function readInitial(): string[] {
  try {
    const s = mirrorS();
    const prefs = (s && (s as Record<string, unknown>).prefs) as { modelFavs?: unknown } | null | undefined;
    return clean(prefs && prefs.modelFavs);
  } catch {
    return [];
  }
}

let value: string[] = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS() as (Record<string, unknown> & { prefs?: Record<string, unknown> }) | null;
    if (!s) return;
    if (!s.prefs || typeof s.prefs !== 'object') s.prefs = {};
    (s.prefs as Record<string, unknown>).modelFavs = value.slice();
  } catch {
    /* noop */
  }
}

function notify(): void {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* noop */
    }
  });
}

function same(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export function getModelFavs(): string[] {
  return value.slice();
}

export function isModelFav(id?: unknown): boolean {
  const s = String(id || '').trim();
  return !!s && value.indexOf(s) >= 0;
}

export function setModelFavsSlice(list: unknown): string[] {
  const next = clean(list);
  if (same(next, value)) {
    mirror();
    return getModelFavs();
  }
  value = next;
  mirror();
  notify();
  return getModelFavs();
}

export function toggleModelFav(id?: unknown): { favs: string[]; on: boolean } {
  const s = String(id || '').trim().slice(0, 160);
  if (!s) return { favs: getModelFavs(), on: false };
  const has = value.indexOf(s) >= 0;
  const next = has ? value.filter((x) => x !== s) : value.concat([s]).slice(0, FAV_CAP);
  value = next;
  mirror();
  notify();
  return { favs: getModelFavs(), on: !has };
}

export function subscribeModelFavs(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useModelFavs(): string[] {
  return useSyncExternalStore(subscribeModelFavs, getModelFavs, getModelFavs);
}

export function __resetModelFavsForTests(seed?: unknown): void {
  value = clean(seed);
  listeners.clear();
  mirror();
}
