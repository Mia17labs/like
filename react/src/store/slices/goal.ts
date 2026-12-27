import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface GoalState {
target: number;
closed: number;
}

const DEFAULTS: GoalState = { target: 12000, closed: 0 };

function num(v: unknown, fb: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fb;
}

function norm(g: unknown): GoalState {
  const d = ((g && typeof g === 'object') ? g : {}) as Partial<GoalState>;
  return { target: num(d.target, 12000), closed: num(d.closed, 0) };
}

function readInitial(): GoalState {
  try {
    const s = mirrorS();
    if (s && s.goal && typeof s.goal === 'object') return norm(s.goal);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS };
}

let value: GoalState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.goal = { ...value };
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

function same(a: GoalState, b: GoalState): boolean {
  return a.target === b.target && a.closed === b.closed;
}

export function getGoal(): GoalState {
  return { ...value };
}

export function setGoalSlice(next: GoalState): GoalState {
  const v = norm(next);
  if (same(v, value)) { mirror(); return getGoal(); }
value = v;
mirror();
notify();
  return getGoal();
}

export function addGoalClosed(amount: number): GoalState {
  const cur = getGoal();
  return setGoalSlice({ ...cur, closed: cur.closed + (Number(amount) || 0) });
}

export function syncGoalFromS(): GoalState {
  try {
    const s = mirrorS();
    if (s && s.goal && typeof s.goal === 'object') {
      const cur = norm(s.goal);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getGoal();
    }
    if (s && !s.goal) {
mirror();
      return getGoal();
    }
  } catch {
    /* noop */
  }
  return getGoal();
}

export function subscribeGoal(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: GoalState | undefined = undefined;

export function getGoalSnapshot(): GoalState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getGoal();
  }
  return snapRef as GoalState;
}

export function useGoal(): GoalState {
  return useSyncExternalStore(subscribeGoal, getGoalSnapshot, getGoalSnapshot);
}

export function __resetGoalForTests(seed?: Partial<GoalState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
