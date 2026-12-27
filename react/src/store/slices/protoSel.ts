import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string | null {
  try {
    const s = mirrorS();
    return (s && typeof s.protoSel === 'string' && s.protoSel) || null;
  } catch {
    return null;
  }
}

let value: string | null = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.protoSel = value;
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

export function getProtoSel(): string | null {
  return value;
}

export function setProtoSelSlice(id: unknown): string | null {
  const next = typeof id === 'string' && id ? id : null;
  if (next === value) { mirror(); return value; }
value = next;
mirror();
notify();
  return value;
}

export function syncProtoSelFromS(): string | null {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.protoSel === 'string' && s.protoSel) || null;
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function subscribeProtoSel(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useProtoSel(): string | null {
  return useSyncExternalStore(subscribeProtoSel, getProtoSel, getProtoSel);
}

export function __resetProtoSelForTests(seed?: string | null): void {
value = typeof seed === 'string' && seed ? seed : null;
listeners.clear();
mirror();
}
