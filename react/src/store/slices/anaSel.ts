import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string | null {
  try {
    const s = mirrorS();
    return (s && typeof s.anaSel === 'string' && s.anaSel) || null;
  } catch {
    return null;
  }
}

let value: string | null = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.anaSel = value;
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

export function getAnaSel(): string | null {
  return value;
}

export function setAnaSelSlice(id: unknown): string | null {
  const next = typeof id === 'string' && id ? id : null;
  if (next === value) { mirror(); return value; }
value = next;
mirror();
notify();
  return value;
}

export function syncAnaSelFromS(): string | null {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.anaSel === 'string' && s.anaSel) || null;
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function subscribeAnaSel(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useAnaSel(): string | null {
  return useSyncExternalStore(subscribeAnaSel, getAnaSel, getAnaSel);
}

export function __resetAnaSelForTests(seed?: string | null): void {
value = typeof seed === 'string' && seed ? seed : null;
listeners.clear();
mirror();
}
