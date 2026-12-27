import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface CalEvent { id?: string; date?: string | null; time?: string; title?: string; userId?: string; note?: string; createdAt?: number; }
export interface CalState {
ym: string | null;
day: string | null;
events: CalEvent[];
}

const DEFAULTS: CalState = { ym: null, day: null, events: [] };

function norm(c: unknown): CalState {
  const d = ((c && typeof c === 'object') ? c : {}) as Partial<CalState>;
  return {
ym: typeof d.ym === 'string' && d.ym ? d.ym : null,
day: typeof d.day === 'string' && d.day ? d.day : null,
events: Array.isArray(d.events) ? [...d.events] : [],
  };
}

function readInitial(): CalState {
  try {
    const s = mirrorS();
    if (s && s.cal && typeof s.cal === 'object') return norm(s.cal);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS, events: [] };
}

let value: CalState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.cal = { ...value, events: [...value.events] };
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

function same(a: CalState, b: CalState): boolean {
  return a.ym === b.ym && a.day === b.day && JSON.stringify(a.events) === JSON.stringify(b.events);
}

export function getCal(): CalState {
  return { ...value, events: [...value.events] };
}

export function setCalSlice(next: CalState): CalState {
  const v = norm(next);
  if (same(v, value)) { mirror(); return getCal(); }
value = v;
mirror();
notify();
  return getCal();
}

export function syncCalFromS(): CalState {
  try {
    const s = mirrorS();
    if (s && s.cal && typeof s.cal === 'object') {
      const cur = norm(s.cal);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getCal();
    }
  } catch {
    /* noop */
  }
  return getCal();
}

export function subscribeCal(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: CalState | undefined = undefined;

export function getCalSnapshot(): CalState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getCal();
  }
  return snapRef as CalState;
}

export function useCal(): CalState {
  return useSyncExternalStore(subscribeCal, getCalSnapshot, getCalSnapshot);
}

export function __resetCalForTests(seed?: Partial<CalState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
