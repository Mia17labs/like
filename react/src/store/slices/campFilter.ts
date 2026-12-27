import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string {
  try {
    const s = mirrorS();
    return (s && typeof s.campFilter === 'string' && s.campFilter) || 'all';
  } catch {
    return 'all';
  }
}

let value: string = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.campFilter = value;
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

export function getCampFilter(): string {
  return value;
}

export function setCampFilterSlice(f: unknown): string {
  const next = typeof f === 'string' && f ? f : value;
  if (next === value) { mirror(); return value; } 
value = next;
mirror();
notify();
  return value;
}

export function syncCampFilterFromS(): string {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.campFilter === 'string' && s.campFilter) || 'all';
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function subscribeCampFilter(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useCampFilter(): string {
  return useSyncExternalStore(subscribeCampFilter, getCampFilter, getCampFilter);
}

export function __resetCampFilterForTests(seed?: string): void {
value = typeof seed === 'string' && seed ? seed : 'all';
listeners.clear();
mirror();
}
