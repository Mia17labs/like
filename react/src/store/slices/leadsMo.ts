import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): number {
  try {
    const s = mirrorS();
    const v = s && typeof s.leadsMo === 'number' ? s.leadsMo : NaN;
    return Number.isFinite(v) ? v : 120;
  } catch {
    return 120;
  }
}

let value: number = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.leadsMo = value;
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

export function getLeadsMo(): number {
  return value;
}

export function setLeadsMoSlice(n: unknown): number {
  const next = typeof n === 'number' && Number.isFinite(n) ? n : value;
  if (next === value) { mirror(); return value; }
value = next;
mirror();
notify();
  return value;
}

export function syncLeadsMoFromS(): number {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.leadsMo === 'number' && Number.isFinite(s.leadsMo)) ? s.leadsMo : 120;
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function subscribeLeadsMo(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useLeadsMo(): number {
  return useSyncExternalStore(subscribeLeadsMo, getLeadsMo, getLeadsMo);
}

export function __resetLeadsMoForTests(seed?: number): void {
value = typeof seed === 'number' && Number.isFinite(seed) ? seed : 120;
listeners.clear();
mirror();
}
