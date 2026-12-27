import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface MpickPrefs {
work: string;
tier: string;
brand: string;
defaults: Record<string, string>;
}

const DEFAULTS: MpickPrefs = { work: 'all', tier: 'all', brand: '', defaults: {} };

function norm(p: unknown): MpickPrefs {
  const d = ((p && typeof p === 'object') ? p : {}) as Partial<MpickPrefs>;
  return {
work: typeof d.work === 'string' && d.work ? d.work : 'all',
tier: typeof d.tier === 'string' && d.tier ? d.tier : 'all',
brand: typeof d.brand === 'string' ? d.brand : '',
defaults: (d.defaults && typeof d.defaults === 'object') ? { ...d.defaults } : {},
  };
}

function readInitial(): MpickPrefs {
  try {
    const s = mirrorS();
    if (s && s.mpickPrefs && typeof s.mpickPrefs === 'object') return norm(s.mpickPrefs);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS, defaults: {} };
}

let value: MpickPrefs = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.mpickPrefs = { ...value, defaults: { ...value.defaults } };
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

function same(a: MpickPrefs, b: MpickPrefs): boolean {
  return a.work === b.work && a.tier === b.tier && a.brand === b.brand &&
JSON.stringify(a.defaults) === JSON.stringify(b.defaults);
}

export function getMpickPrefs(): MpickPrefs {
  return { ...value, defaults: { ...value.defaults } };
}

export function setMpickPrefsSlice(patch: Partial<MpickPrefs>): MpickPrefs {
  const v: MpickPrefs = norm({ ...value, ...patch });
  if (same(v, value)) { mirror(); return getMpickPrefs(); }
value = v;
mirror();
notify();
  return getMpickPrefs();
}

export function syncMpickPrefsFromS(): MpickPrefs {
  try {
    const s = mirrorS();
    if (s && s.mpickPrefs && typeof s.mpickPrefs === 'object') {
      const cur = norm(s.mpickPrefs);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getMpickPrefs();
    }
  } catch {
    /* noop */
  }
  return getMpickPrefs();
}

export function subscribeMpickPrefs(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: MpickPrefs | undefined = undefined;

export function getMpickPrefsSnapshot(): MpickPrefs {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getMpickPrefs();
  }
  return snapRef as MpickPrefs;
}

export function useMpickPrefs(): MpickPrefs {
  return useSyncExternalStore(subscribeMpickPrefs, getMpickPrefsSnapshot, getMpickPrefsSnapshot);
}

export function __resetMpickPrefsForTests(seed?: Partial<MpickPrefs>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
