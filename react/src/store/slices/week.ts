import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface WeekState {
id: string | null;
touches: number;
target: number;
props: number;
won: number;
}

function num(v: unknown, fb: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fb;
}

function norm(d: unknown): WeekState {
  const s = ((d && typeof d === 'object') ? d : {}) as Partial<WeekState>;
  return {
id: typeof s.id === 'string' && s.id ? s.id : null,
touches: num(s.touches, 0),
target: num(s.target, 30),
props: num(s.props, 0),
won: num(s.won, 0),
  };
}

function readInitial(): WeekState {
  try {
    const s = mirrorS();
    if (s && s.week && typeof s.week === 'object') return norm(s.week);
  } catch {
    /* noop */
  }
  return { id: null, touches: 0, target: 30, props: 0, won: 0 };
}

let value: WeekState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.week = { ...value };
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

function same(a: WeekState, b: WeekState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getWeek(): WeekState {
  return { ...value };
}

export function setWeekSlice(next: WeekState): WeekState {
  const v = norm(next);
  if (same(v, value)) { mirror(); return getWeek(); }
value = v;
mirror();
notify();
  return getWeek();
}

export function bumpWeekSlice(kind: string): WeekState {
  const cur = getWeek();
  if (kind === 'touch') return setWeekSlice({ ...cur, touches: cur.touches + 1 });
  if (kind === 'prop') return setWeekSlice({ ...cur, props: cur.props + 1 });
  if (kind === 'won') return setWeekSlice({ ...cur, won: cur.won + 1 });
  return cur;
}

export function syncWeekFromS(): WeekState {
  try {
    const s = mirrorS();
    if (s && s.week && typeof s.week === 'object') {
      const cur = norm(s.week);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getWeek();
    }
    if (s && !s.week) {
mirror();
      return getWeek();
    }
  } catch {
    /* noop */
  }
  return getWeek();
}

export function subscribeWeek(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: WeekState | undefined = undefined;

export function getWeekSnapshot(): WeekState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getWeek();
  }
  return snapRef as WeekState;
}

export function useWeek(): WeekState {
  return useSyncExternalStore(subscribeWeek, getWeekSnapshot, getWeekSnapshot);
}

export function __resetWeekForTests(seed?: Partial<WeekState>): void {
value = norm({ id: null, touches: 0, target: 30, props: 0, won: 0, ...seed });
listeners.clear();
mirror();
}
