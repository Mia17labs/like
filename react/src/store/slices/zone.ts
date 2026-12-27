import { useSyncExternalStore } from 'react';

export interface ZoneUiState {
activeCc: string;
scope: string;
sort: string;
forceSrc: boolean;
count: string;
open: boolean;
locateBusy: boolean;
btnLabel: string;
}

const DEFAULTS: ZoneUiState = { activeCc: '__recent', scope: 'all', sort: 'name', forceSrc: false, count: '0 zones', open: false, locateBusy: false, btnLabel: '' };

function norm(d: unknown): ZoneUiState {
  const s = ((d && typeof d === 'object') ? d : {}) as Partial<ZoneUiState>;
  return {
activeCc: typeof s.activeCc === 'string' && s.activeCc ? s.activeCc : '__recent',
scope: typeof s.scope === 'string' && s.scope ? s.scope : 'all',
sort: typeof s.sort === 'string' && s.sort ? s.sort : 'name',
forceSrc: s.forceSrc === true,
count: typeof s.count === 'string' ? s.count : '0 zones',
open: s.open === true,
locateBusy: s.locateBusy === true,
btnLabel: typeof s.btnLabel === 'string' ? s.btnLabel : '',
  };
}

let value: ZoneUiState = { ...DEFAULTS };
const listeners = new Set<() => void>();

function notify(): void {
listeners.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

function same(a: ZoneUiState, b: ZoneUiState): boolean {
  return a.activeCc === b.activeCc && a.scope === b.scope && a.sort === b.sort &&
a.forceSrc === b.forceSrc && a.count === b.count && a.open === b.open &&
a.locateBusy === b.locateBusy && a.btnLabel === b.btnLabel;
}

export function getZone(): ZoneUiState {
  return { ...value };
}

export function setZoneSlice(patch: Partial<ZoneUiState>): ZoneUiState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) { return getZone(); }
value = v;
notify();
  return getZone();
}

export function subscribeZone(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: ZoneUiState | undefined = undefined;

export function getZoneSnapshot(): ZoneUiState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getZone();
  }
  return snapRef as ZoneUiState;
}

export function useZone(): ZoneUiState {
  return useSyncExternalStore(subscribeZone, getZoneSnapshot, getZoneSnapshot);
}

export function __resetZoneForTests(seed?: Partial<ZoneUiState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
}
