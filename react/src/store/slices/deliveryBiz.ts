import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string | null {
  try {
    const s = mirrorS();
    return (s && typeof s.deliveryBiz === 'string' && s.deliveryBiz) || null;
  } catch {
    return null;
  }
}

let value: string | null = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.deliveryBiz = value;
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

export function getDeliveryBiz(): string | null {
  return value;
}

export function setDeliveryBizSlice(id: unknown): string | null {
  const next = typeof id === 'string' && id ? id : null;
  if (next === value) { mirror(); return value; }
value = next;
mirror();
notify();
  return value;
}

export function subscribeDeliveryBiz(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function syncDeliveryBizFromS(): string | null {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.deliveryBiz === 'string' && s.deliveryBiz) || null;
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function useDeliveryBiz(): string | null {
  return useSyncExternalStore(subscribeDeliveryBiz, getDeliveryBiz, getDeliveryBiz);
}

export function __resetDeliveryBizForTests(seed?: string | null): void {
value = typeof seed === 'string' && seed ? seed : null;
listeners.clear();
mirror();
}
