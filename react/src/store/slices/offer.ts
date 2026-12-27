import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface OfferState { title?: string; name?: string; pitch?: string; setup?: number; mrr?: number; includes?: string[]; cta?: string; }

function readInitial(): OfferState | null {
  try {
    const s = mirrorS();
    return (s && typeof s.offer !== 'undefined' && s.offer !== null) ? s.offer : null;
  } catch {
    return null;
  }
}

let value: OfferState | null = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.offer = value && typeof value === 'object' ? { ...value } : value;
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

function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getOffer(): OfferState | null {
  return value && typeof value === 'object' ? { ...value } : value;
}

export function setOfferSlice(next: OfferState) {
  const v = (next && typeof next === 'object') ? { ...next } : next;
  if (same(v, value)) { mirror(); return getOffer(); }
value = v;
mirror();
notify();
  return getOffer();
}

export function syncOfferFromS() {
  try {
    const s = mirrorS();
    if (s && typeof s.offer !== 'undefined') {
      const cur = (s.offer && typeof s.offer === 'object') ? { ...s.offer } : s.offer;
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getOffer();
    }
  } catch {
    /* noop */
  }
  return getOffer();
}

export function subscribeOffer(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: OfferState | null | undefined = undefined;

export function getOfferSnapshot() {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getOffer();
  }
  return snapRef;
}

export function useOffer() {
  return useSyncExternalStore(subscribeOffer, getOfferSnapshot, getOfferSnapshot);
}

export function __resetOfferForTests(seed?: unknown): void {
value = (seed && typeof seed === 'object') ? { ...seed } : (seed ?? null);
listeners.clear();
mirror();
}
