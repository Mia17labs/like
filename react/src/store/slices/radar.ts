import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface RadarGeo {
name?: string;
label?: string;
lat?: number;
lon?: number;
cc?: string;
at?: number;
source?: string;
}

export interface RadarZoneEntry {
name?: string;
cc?: string;
country?: string;
admin?: string;
lat?: number;
lon?: number;
source?: string;
label?: string;
}
export interface RadarState {
zone?: string;
recentZones?: RadarZoneEntry[];
lastAdded?: string[];
depth?: number;
sectors?: string[];
selTypes?: string[];
lastSrc?: string[];
tool?: string;
source?: string;
stop?: boolean;
scanning?: boolean;
geoHits?: unknown[];
lastGeo?: RadarGeo;
_ac?: AbortController | null;
  [k: string]: unknown;
}

function norm(d: unknown): RadarState {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return {};
  const src = d as Record<string, unknown>;
  const out: RadarState = {};
  for (const k of Object.keys(src)) out[k] = src[k];
  return out;
}

function readInitial(): RadarState {
  try {
    const s = mirrorS();
    if (s && s.radar && typeof s.radar === 'object') return norm(s.radar);
  } catch {
    /* noop */
  }
  return {};
}

let value: RadarState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.radar = { ...value };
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

function same(a: RadarState, b: RadarState): boolean {

  if (a._ac !== b._ac) return false;
  const ra = { ...a } as Record<string, unknown>;
  const rb = { ...b } as Record<string, unknown>;
  delete ra._ac;
  delete rb._ac;
  return JSON.stringify(ra) === JSON.stringify(rb);
}

export function getRadar(): RadarState {
  return { ...value };
}

export function setRadarSlice(patch: RadarState): RadarState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) { mirror(); return getRadar(); }
value = v;
mirror();
notify();
  return getRadar();
}

export function syncRadarFromS(): RadarState {
  try {
    const s = mirrorS();
    if (s && s.radar && typeof s.radar === 'object') {
      const cur = norm(s.radar);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getRadar();
    }
    if (s && !s.radar) {
mirror();
      return getRadar();
    }
  } catch {
    /* noop */
  }
  return getRadar();
}

export function subscribeRadar(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: RadarState | undefined = undefined;

export function getRadarSnapshot(): RadarState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getRadar();
  }
  return snapRef as RadarState;
}

export function useRadar(): RadarState {
  return useSyncExternalStore(subscribeRadar, getRadarSnapshot, getRadarSnapshot);
}

export function __resetRadarForTests(seed?: RadarState): void {
value = norm(seed || {});
listeners.clear();
mirror();
}
