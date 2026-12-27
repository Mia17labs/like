import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface WeightsState {
resenas: number;
cercania: number;
ficha: number;
social: number;
demanda: number;
}

const DEFAULTS: WeightsState = { resenas: 25, cercania: 20, ficha: 20, social: 20, demanda: 15 };

function num(v: unknown, fb: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fb;
}

function norm(d: unknown): WeightsState {
  const s = ((d && typeof d === 'object') ? d : {}) as Partial<WeightsState>;
  return {
resenas: num(s.resenas, 25),
cercania: num(s.cercania, 20),
ficha: num(s.ficha, 20),
social: num(s.social, 20),
demanda: num(s.demanda, 15),
  };
}

function readInitial(): WeightsState {
  try {
    const s = mirrorS();
    if (s && s.w && typeof s.w === 'object') return norm(s.w);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS };
}

let value: WeightsState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.w = { ...value };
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

function same(a: WeightsState, b: WeightsState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getW(): WeightsState {
  return { ...value };
}

export function setWSlice(patch: Partial<WeightsState>): WeightsState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) { mirror(); return getW(); }
value = v;
mirror();
notify();
  return getW();
}

export function syncWFromS(): WeightsState {
  try {
    const s = mirrorS();
    if (s && s.w && typeof s.w === 'object') {
      const cur = norm(s.w);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getW();
    }
    if (s && !s.w) {
mirror();
      return getW();
    }
  } catch {
    /* noop */
  }
  return getW();
}

export function subscribeW(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: WeightsState | undefined = undefined;

export function getWSnapshot(): WeightsState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getW();
  }
  return snapRef as WeightsState;
}

export function useW(): WeightsState {
  return useSyncExternalStore(subscribeW, getWSnapshot, getWSnapshot);
}

export function __resetWForTests(seed?: Partial<WeightsState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
