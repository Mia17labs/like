import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string {
  try {
    const s = mirrorS();
    return (s && typeof s.workMode === 'string' && s.workMode) || 'full';
  } catch {
    return 'full';
  }
}

let value: string = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.workMode = value;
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

export function getWorkMode(): string {
  return value;
}

export function setWorkModeSlice(m: unknown): string {
  const next = typeof m === 'string' && m ? m : value;
  if (next === value) { mirror(); return value; } 
value = next;
mirror();
notify();
  return value;
}

export function syncWorkModeFromS(): string {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.workMode === 'string' && s.workMode) || 'full';
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function subscribeWorkMode(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useWorkMode(): string {
  return useSyncExternalStore(subscribeWorkMode, getWorkMode, getWorkMode);
}

export function __resetWorkModeForTests(seed?: string): void {
value = typeof seed === 'string' && seed ? seed : 'full';
listeners.clear();
mirror();
}
