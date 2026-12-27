import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string | null {
  try {
    const s = mirrorS();
    return (s && typeof s.propBiz === 'string' && s.propBiz) || null;
  } catch {
    return null;
  }
}

let value: string | null = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.propBiz = value;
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

export function getPropBiz(): string | null {
  return value;
}

export function setPropBizSlice(id: unknown): string | null {
  const next = typeof id === 'string' && id ? id : null;
  if (next === value) { mirror(); return value; }
value = next;
mirror();
notify();
  return value;
}

export function syncPropBizFromS(): string | null {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.propBiz === 'string' && s.propBiz) || null;
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function subscribePropBiz(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function usePropBiz(): string | null {
  return useSyncExternalStore(subscribePropBiz, getPropBiz, getPropBiz);
}

export function __resetPropBizForTests(seed?: string | null): void {
value = typeof seed === 'string' && seed ? seed : null;
listeners.clear();
mirror();
}
