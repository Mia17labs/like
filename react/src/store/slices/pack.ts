import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export type Pack = string[];

function norm(p: unknown): Pack {
  if (!Array.isArray(p)) return [];
  return p.slice();
}

function readInitial(): Pack {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.pack)) return norm(s.pack);
  } catch {
    /* noop */
  }
  return [];
}

let value: Pack = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.pack = value.slice();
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

function same(a: Pack, b: Pack): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getPack(): Pack {
  return value.slice();
}

export function setPackSlice(next: Pack): Pack {
  const v = norm(next);
  if (same(v, value)) {
mirror();
    return getPack();
  }
value = v;
mirror();
notify();
  return getPack();
}

export function syncPackFromS(): Pack {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.pack)) {
      const cur = norm(s.pack);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getPack();
    }
    if (s && !s.pack) {
mirror();
      return getPack();
    }
  } catch {
    /* noop */
  }
  return getPack();
}

export function subscribePack(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: Pack | undefined = undefined;

export function getPackSnapshot(): Pack {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getPack();
  }
  return snapRef as Pack;
}

export function usePack(): Pack {
  return useSyncExternalStore(subscribePack, getPackSnapshot, getPackSnapshot);
}

export function __resetPackForTests(seed?: Pack): void {
value = norm(seed === undefined ? [] : seed);
listeners.clear();
mirror();
}
