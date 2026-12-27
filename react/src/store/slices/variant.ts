import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string {
  try {
    const s = mirrorS();
    return (s && typeof s.variant === 'string' && s.variant) || 'A';
  } catch {
    return 'A';
  }
}

let value: string = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.variant = value;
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

export function getVariant(): string {
  return value;
}

export function setVariantSlice(v: unknown): string {
  const next = typeof v === 'string' && v ? v : value;
  if (next === value) { mirror(); return value; }
value = next;
mirror();
notify();
  return value;
}

export function subscribeVariant(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useVariant(): string {
  return useSyncExternalStore(subscribeVariant, getVariant, getVariant);
}

export function __resetVariantForTests(seed?: string): void {
value = typeof seed === 'string' && seed ? seed : 'A';
listeners.clear();
mirror();
}
