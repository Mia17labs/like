import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface ServState {
scope: string;
country: string;
steps: Record<string, boolean>;
threshold: number;
limit: number;
delay: number;
running: boolean;
stop: boolean;
log: ServLogEntry[];
lastRun: ServRunRow[];
lastStats?: { ana?: number; web?: number; pack?: number; prop?: number };
channel: string;
}

export interface ServLogEntry { msg?: string; kind?: string; ts?: string; }
export interface ServRunRow { name?: string; city?: string; pack?: string | number; mrr?: number; estado?: string; score?: number | null; }

const DEFAULTS: ServState = {
scope: 'top', country: '', steps: { analizar: true, web: true, pack: true, propuesta: true, enviar: true },
threshold: 70, limit: 10, delay: 600, running: false, stop: false, log: [], lastRun: [], lastStats: {}, channel: '',
};

function num(v: unknown, fb: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fb;
}

function norm(d: unknown): ServState {
  const s = ((d && typeof d === 'object') ? d : {}) as Partial<ServState>;
  return {
scope: typeof s.scope === 'string' && s.scope ? s.scope : 'top',
country: typeof s.country === 'string' ? s.country : '',
steps: (s.steps && typeof s.steps === 'object') ? { ...s.steps } : { ...DEFAULTS.steps },
threshold: num(s.threshold, 70),
limit: num(s.limit, 10),
delay: num(s.delay, 600),
running: s.running === true,
stop: s.stop === true,
log: Array.isArray(s.log) ? [...s.log] : [],
lastRun: Array.isArray(s.lastRun) ? [...s.lastRun] : [],
lastStats: (s.lastStats && typeof s.lastStats === 'object') ? { ...s.lastStats } : {},
channel: typeof s.channel === 'string' ? s.channel : '',
  };
}

function readInitial(): ServState {
  try {
    const s = mirrorS();
    if (s && s.serv && typeof s.serv === 'object') return norm(s.serv);
  } catch {
    /* noop */
  }
  return norm({ ...DEFAULTS });
}

let value: ServState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) {
s.serv = {
        ...value, steps: { ...value.steps },
log: [...value.log], lastRun: [...value.lastRun], lastStats: { ...value.lastStats },
      };
    }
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

function same(a: ServState, b: ServState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getServ(): ServState {
  return {
    ...value, steps: { ...value.steps },
log: [...value.log], lastRun: [...value.lastRun], lastStats: { ...value.lastStats },
  };
}

export function setServSlice(patch: Partial<ServState>): ServState {
  const merged = { ...value, ...(patch || {}) };
  if (patch && typeof (patch).steps === 'object') merged.steps = { ...(patch).steps };
  if (patch && Array.isArray((patch).log)) merged.log = [...(patch).log];
  if (patch && Array.isArray((patch).lastRun)) merged.lastRun = [...(patch).lastRun];
  if (patch && typeof (patch).lastStats === 'object') merged.lastStats = { ...(patch).lastStats };
  const v = norm(merged);
  if (same(v, value)) { mirror(); return getServ(); }
value = v;
mirror();
notify();
  return getServ();
}

export function syncServFromS(): ServState {
  try {
    const s = mirrorS();
    if (s && s.serv && typeof s.serv === 'object') {
      const cur = norm(s.serv);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getServ();
    }
    if (s && !s.serv) {
mirror();
      return getServ();
    }
  } catch {
    /* noop */
  }
  return getServ();
}

export function subscribeServ(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: ServState | undefined = undefined;

export function getServSnapshot(): ServState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getServ();
  }
  return snapRef as ServState;
}

export function useServ(): ServState {
  return useSyncExternalStore(subscribeServ, getServSnapshot, getServSnapshot);
}

export function __resetServForTests(seed?: Partial<ServState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
