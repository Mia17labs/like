import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string {
  try {
    const s = mirrorS();
    return (s && typeof s.market === 'string' && s.market) || 'ALL';
  } catch {
    return 'ALL';
  }
}

let value: string = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.market = value;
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

export function getMarket(): string {
  return value;
}

export function setMarketSlice(m: unknown): string {
  const next = typeof m === 'string' && m ? m : value;
  if (next === value) { mirror(); return value; } 
value = next;
mirror();
notify();
  return value;
}

export function syncMarketFromS(): string {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.market === 'string' && s.market) || 'ALL';
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function subscribeMarket(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useMarket(): string {
  return useSyncExternalStore(subscribeMarket, getMarket, getMarket);
}

export function __resetMarketForTests(seed?: string): void {
value = typeof seed === 'string' && seed ? seed : 'ALL';
listeners.clear();
mirror();
}
