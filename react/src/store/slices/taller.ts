import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface TallerState {

pack?: string | null;

biz?: string | null;
hist?: Array<{ title?: string; bizName?: string; bizId?: string | null; when?: string; html?: string; plain?: string; ai?: boolean; delivered?: boolean; pack?: string }>;
step?: number;
catFilter?: unknown[];
lang?: string;
tone?: string;
model?: string;
menuHtml?: string;
lastHtml?: string;
lastPlain?: string;

lastMeta?: { label?: string };
status?: string;
  [k: string]: unknown;
}

const DEFAULTS: TallerState = {
pack: null,
biz: null,
hist: [],
step: 1,
catFilter: [],
lang: 'auto',
tone: 'profesional',
};

function norm(t: unknown): TallerState {
  if (!t || typeof t !== 'object' || Array.isArray(t)) return { ...DEFAULTS, hist: [], catFilter: [] };
  return { ...t };
}

function readInitial(): TallerState {
  try {
    const s = mirrorS();
    if (s && s.taller && typeof s.taller === 'object') return norm(s.taller);
  } catch {
    /* noop */
  }
  return norm(null);
}

let value: TallerState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.taller = { ...value };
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

function same(a: TallerState, b: TallerState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getTaller(): TallerState {
  return { ...value };
}

export function setTallerSlice(patch: TallerState): TallerState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) {
mirror();
    return getTaller();
  }
value = v;
mirror();
notify();
  return getTaller();
}

export function resetTallerSlice(): TallerState {
value = {};
mirror();
notify();
  return getTaller();
}

export function syncTallerFromS(): TallerState {
  try {
    const s = mirrorS();
    if (s && s.taller && typeof s.taller === 'object') {
      const cur = norm(s.taller);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getTaller();
    }
    if (s && !s.taller) {
mirror();
      return getTaller();
    }
  } catch {
    /* noop */
  }
  return getTaller();
}

export function subscribeTaller(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: TallerState | undefined = undefined;

export function getTallerSnapshot(): TallerState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getTaller();
  }
  return snapRef as TallerState;
}

export function useTaller(): TallerState {
  return useSyncExternalStore(subscribeTaller, getTallerSnapshot, getTallerSnapshot);
}

export function __resetTallerForTests(seed?: TallerState): void {
value = seed === undefined ? norm(null) : norm(seed);
listeners.clear();
mirror();
}
