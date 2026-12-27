import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string {
  try {
    const s = mirrorS();
    return (s && typeof s.hubMode === 'string' && s.hubMode) || 'marketing';
  } catch {
    return 'marketing';
  }
}

let value: string = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.hubMode = value;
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

export function getHubMode(): string {
  return value;
}

export function setHubModeSlice(h: unknown): string {
  const next = typeof h === 'string' && h ? h : value;
  if (next === value) { mirror(); return value; } 
value = next;
mirror();
notify();
  return value;
}

export function syncHubModeFromS(): string {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.hubMode === 'string' && s.hubMode) || 'marketing';
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function subscribeHubMode(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useHubMode(): string {
  return useSyncExternalStore(subscribeHubMode, getHubMode, getHubMode);
}

export function __resetHubModeForTests(seed?: string): void {
value = typeof seed === 'string' && seed ? seed : 'marketing';
listeners.clear();
mirror();
}
