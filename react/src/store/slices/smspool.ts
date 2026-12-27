import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface SmsCountry { ID?: unknown; id?: unknown; short_name?: string; name?: string; }
export interface SmsService { name?: string; ID?: unknown; id?: unknown; }
export interface SmsOrder { order_id?: string; [k: string]: unknown; }
export interface SmspoolState {
key: string;
balance: number | string | null;
countries: Array<SmsCountry | string>;
services: SmsService[];
orders: SmsOrder[];
}

const DEFAULTS: SmspoolState = { key: '', balance: null, countries: [], services: [], orders: [] };

function norm(d: unknown): SmspoolState {
  const s = ((d && typeof d === 'object') ? d : {}) as Partial<SmspoolState>;
  return {
key: typeof s.key === 'string' ? s.key : '',
balance: s.balance === undefined ? null : s.balance,
countries: Array.isArray(s.countries) ? [...s.countries] : [],
services: Array.isArray(s.services) ? [...s.services] : [],
orders: Array.isArray(s.orders) ? [...s.orders] : [],
  };
}

function readInitial(): SmspoolState {
  try {
    const s = mirrorS();
    if (s && s.smspool && typeof s.smspool === 'object') return norm(s.smspool);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS, countries: [], services: [], orders: [] };
}

let value: SmspoolState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) {
      const prev = s.smspool as { _polls?: unknown } | null | undefined;
      const polls = (prev && prev._polls) || undefined;
      const next: SmspoolState & { _polls?: unknown } = { ...value, countries: [...value.countries], services: [...value.services], orders: [...value.orders] };
s.smspool = next;
      if (polls !== undefined) next._polls = polls;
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

function same(a: SmspoolState, b: SmspoolState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getSmspool(): SmspoolState {
  return { ...value, countries: [...value.countries], services: [...value.services], orders: [...value.orders] };
}

export function setSmspoolSlice(patch: Partial<SmspoolState>): SmspoolState {
  const v = norm({ ...value, ...patch });
  if (same(v, value)) { mirror(); return getSmspool(); }
value = v;
mirror();
notify();
  return getSmspool();
}

export function pushSmspoolOrderSlice(order: SmsOrder): SmspoolState {
  const v = norm({ ...value, orders: [{ ...(order || {}) }, ...value.orders].slice(0, 300) });
value = v;
mirror();
notify();
  return getSmspool();
}

export function syncSmspoolFromS(): SmspoolState {
  try {
    const s = mirrorS();
    if (s && s.smspool && typeof s.smspool === 'object') {
      const { _polls, ...rest } = s.smspool as Record<string, unknown>;
      const cur = norm(rest);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getSmspool();
    }
    if (s && !s.smspool) {
mirror();
      return getSmspool();
    }
  } catch {
    /* noop */
  }
  return getSmspool();
}

export function subscribeSmspool(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: SmspoolState | undefined = undefined;

export function getSmspoolSnapshot(): SmspoolState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getSmspool();
  }
  return snapRef as SmspoolState;
}

export function useSmspool(): SmspoolState {
  return useSyncExternalStore(subscribeSmspool, getSmspoolSnapshot, getSmspoolSnapshot);
}

export function __resetSmspoolForTests(seed?: Partial<SmspoolState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
