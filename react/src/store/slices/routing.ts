import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export type RoutingMap = Record<string, string>;

function norm(r: unknown): RoutingMap {
  if (!r || typeof r !== 'object' || Array.isArray(r)) return {};
  const src = r as Record<string, unknown>;
  const out: RoutingMap = {};
  for (const k of Object.keys(src)) {
    if (typeof src[k] === 'string' && src[k]) out[k] = src[k];
  }
  return out;
}

function readInitial(): RoutingMap {
  try {
    const s = mirrorS();
    if (s && s.routing && typeof s.routing === 'object') return norm(s.routing);
  } catch {
    /* noop */
  }
  return {};
}

let value: RoutingMap = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.routing = { ...value };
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

function same(a: RoutingMap, b: RoutingMap): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getRouting(): RoutingMap {
  return { ...value };
}

export function setRoutingSlice(next: RoutingMap): RoutingMap {
  const v = norm(next);
  if (same(v, value)) { mirror(); return getRouting(); }
value = v;
mirror();
notify();
  return getRouting();
}

export function setRoutingTask(task: string, modelId: string): RoutingMap {
  if (typeof task !== 'string' || !task || typeof modelId !== 'string' || !modelId) return getRouting();
  return setRoutingSlice({ ...getRouting(), [task]: modelId });
}

export function syncRoutingFromS(): RoutingMap {
  try {
    const s = mirrorS();
    if (s && s.routing && typeof s.routing === 'object') {
      const cur = norm(s.routing);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getRouting();
    }
    if (s && !s.routing) {
mirror();
      return getRouting();
    }
  } catch {
    /* noop */
  }
  return getRouting();
}

export function subscribeRouting(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: RoutingMap | undefined = undefined;

export function getRoutingSnapshot(): RoutingMap {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getRouting();
  }
  return snapRef as RoutingMap;
}

export function useRouting(): RoutingMap {
  return useSyncExternalStore(subscribeRouting, getRoutingSnapshot, getRoutingSnapshot);
}

export function __resetRoutingForTests(seed?: RoutingMap): void {
value = norm(seed || {});
listeners.clear();
mirror();
}
