import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface AutoState {
on?: boolean;
running?: boolean;

timer?: number | NodeJS.Timeout | null;
interval?: number;
perCycle?: number;
threshold?: number;
cycles?: number;
captured?: number;
protos?: number;
sent?: number;
ci?: number;
assignIdx?: number;
channel?: string;
log?: Array<{ msg?: string; kind?: string; ts?: string }>;
  [k: string]: unknown;
}

function norm(a: unknown): AutoState {
  if (!a || typeof a !== 'object' || Array.isArray(a)) return {};
  return { ...a };
}

function readInitial(): AutoState {
  try {
    const s = mirrorS();
    if (s && s.auto && typeof s.auto === 'object') return norm(s.auto);
  } catch {
    /* noop */
  }
  return {};
}

let value: AutoState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.auto = { ...value };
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

function same(a: AutoState, b: AutoState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getAuto(): AutoState {
  return { ...value };
}

export function setAutoSlice(patch: AutoState): AutoState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) {
mirror();
    return getAuto();
  }
value = v;
mirror();
notify();
  return getAuto();
}

export function syncAutoFromS(): AutoState {
  try {
    const s = mirrorS();
    if (s && s.auto && typeof s.auto === 'object') {
      const cur = norm(s.auto);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getAuto();
    }
    if (s && !s.auto) {
mirror();
      return getAuto();
    }
  } catch {
    /* noop */
  }
  return getAuto();
}

export function subscribeAuto(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: AutoState | undefined = undefined;

export function getAutoSnapshot(): AutoState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getAuto();
  }
  return snapRef as AutoState;
}

export function useAuto(): AutoState {
  return useSyncExternalStore(subscribeAuto, getAutoSnapshot, getAutoSnapshot);
}

export function __resetAutoForTests(seed?: AutoState): void {
value = norm(seed === undefined ? {} : seed);
listeners.clear();
mirror();
}
