import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface UiState {
topbarCompact: boolean;
lang: string;
}

const DEFAULTS: UiState = { topbarCompact: true, lang: 'es' };

function readInitial(): UiState {

  try {
    const s = mirrorS();
    if (s && s.ui && typeof s.ui === 'object') return fromS(s.ui);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS };
}

function fromS(u: unknown): UiState {
  const o = u as UiState;
  return {
topbarCompact: !!o.topbarCompact,
lang: typeof o.lang === 'string' && o.lang ? o.lang : 'es',
  };
}

let value: UiState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.ui = { ...value };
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

function same(a: UiState, b: UiState): boolean {
  return a.topbarCompact === b.topbarCompact && a.lang === b.lang;
}

export function getUi(): UiState {
  return { ...value };
}

export function setUiSlice(next: UiState): UiState {
  const v: UiState = {
topbarCompact: !!next.topbarCompact,
lang: typeof next.lang === 'string' && next.lang ? next.lang : 'es',
  };
  if (same(v, value)) { mirror(); return getUi(); } 
value = v;
mirror();
notify();
  return getUi();
}

export function syncUiFromS(): UiState {
  try {
    const s = mirrorS();
    if (s && s.ui && typeof s.ui === 'object') {
      const cur = fromS(s.ui);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getUi();
    }
    if (s && !s.ui) {
      if (!same(DEFAULTS, value)) {
value = { ...DEFAULTS };
notify();
      }
mirror(); 
      return getUi();
    }
  } catch {
    /* noop */
  }
  return getUi();
}

export function subscribeUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: UiState | undefined = undefined;

export function getUiSnapshot(): UiState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getUi();
  }
  return snapRef as UiState;
}

export function useUi(): UiState {
  return useSyncExternalStore(subscribeUi, getUiSnapshot, getUiSnapshot);
}

export function __resetUiForTests(seed?: Partial<UiState>): void {
value = { ...DEFAULTS, ...seed };
listeners.clear();
mirror();
}
