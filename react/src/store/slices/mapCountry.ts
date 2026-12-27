import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string {
  try {
    const s = mirrorS();
    return (s && typeof s.mapCountry === 'string' && s.mapCountry) || 'ALL';
  } catch {
    return 'ALL';
  }
}

let value: string = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.mapCountry = value;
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

export function getMapCountry(): string {
  return value;
}

export function setMapCountrySlice(c: unknown): string {
  const next = typeof c === 'string' && c ? c : value;
  if (next === value) { mirror(); return value; }
value = next;
mirror();
notify();
  return value;
}

export function subscribeMapCountry(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useMapCountry(): string {
  return useSyncExternalStore(subscribeMapCountry, getMapCountry, getMapCountry);
}

export function __resetMapCountryForTests(seed?: string): void {
value = typeof seed === 'string' && seed ? seed : 'ALL';
listeners.clear();
mirror();
}
