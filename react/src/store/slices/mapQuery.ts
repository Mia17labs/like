import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string {
  try {
    const s = mirrorS();
    return (s && typeof s.mapQuery === 'string' && s.mapQuery) || '';
  } catch {
    return '';
  }
}

let value: string = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.mapQuery = value;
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

export function getMapQuery(): string {
  return value;
}

export function setMapQuerySlice(q: unknown): string {
  const next = typeof q === 'string' ? q : value;
  if (next === value) { mirror(); return value; }
value = next;
mirror();
notify();
  return value;
}

export function syncMapQueryFromS(): string {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.mapQuery === 'string' && s.mapQuery) || '';
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function subscribeMapQuery(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useMapQuery(): string {
  return useSyncExternalStore(subscribeMapQuery, getMapQuery, getMapQuery);
}

export function __resetMapQueryForTests(seed?: string): void {
value = typeof seed === 'string' ? seed : '';
listeners.clear();
mirror();
}
