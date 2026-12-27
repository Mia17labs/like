import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface ScoreLast {
ctx?: string;
results?: unknown[];
consensus?: unknown;
bizIndex?: number;
at?: number;
}
export interface ScoreState {
models?: string[];
nModels?: number;
last?: ScoreLast | null;
  [k: string]: unknown;
}

function norm(s: unknown): ScoreState {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return {};
  return { ...s };
}

function readInitial(): ScoreState {
  try {
    const sc = mirrorS();
    if (sc && sc.score && typeof sc.score === 'object') return norm(sc.score);
  } catch {
    /* noop */
  }
  return {};
}

let value: ScoreState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.score = { ...value };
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

function same(a: ScoreState, b: ScoreState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getScore(): ScoreState {
  return { ...value };
}

export function setScoreSlice(patch: ScoreState): ScoreState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) {
mirror();
    return getScore();
  }
value = v;
mirror();
notify();
  return getScore();
}

export function syncScoreFromS(): ScoreState {
  try {
    const s = mirrorS();
    if (s && s.score && typeof s.score === 'object') {
      const cur = norm(s.score);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getScore();
    }
    if (s && !s.score) {
mirror();
      return getScore();
    }
  } catch {
    /* noop */
  }
  return getScore();
}

export function subscribeScore(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: ScoreState | undefined = undefined;

export function getScoreSnapshot(): ScoreState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getScore();
  }
  return snapRef as ScoreState;
}

export function useScore(): ScoreState {
  return useSyncExternalStore(subscribeScore, getScoreSnapshot, getScoreSnapshot);
}

export function __resetScoreForTests(seed?: ScoreState): void {
value = norm(seed === undefined ? {} : seed);
listeners.clear();
mirror();
}
