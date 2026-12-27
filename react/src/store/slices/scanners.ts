import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface ScanRow { id?: string; name?: string; city?: string; country?: string; sector?: string; phone?: string; rating?: number | null; reviews?: number | null; lang?: string; prob?: unknown; gaps?: Array<{ id?: string; sev?: string; title?: string; why?: string; pitch?: string; packs?: string[] }>; packs?: string[]; topPitch?: string; }

export interface ScannersState {
tab: string;
results: ScanRow[];
busy: boolean;
status: string;
scope: string;

cache?: Record<string, ScanRow[]>;
}

const DEFAULTS: ScannersState = { tab: 'gbp', results: [], busy: false, status: 'Ready', scope: 'visible', cache: {} };

function normCache(v: unknown): Record<string, ScanRow[]> {
  const out: Record<string, ScanRow[]> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  let n = 0;
  for (const k of Object.keys(v as Record<string, unknown>)) {
    if (n >= 12) break;
    const arr = (v as Record<string, unknown>)[k];
    if (Array.isArray(arr)) {
      out[k] = (arr as ScanRow[]).slice(0, 120).filter((r) => r && typeof r === 'object');
      n++;
    }
  }
  return out;
}

function norm(d: unknown): ScannersState {
  const s = ((d && typeof d === 'object') ? d : {}) as Partial<ScannersState>;
  return {
tab: typeof s.tab === 'string' && s.tab ? s.tab : 'gbp',
results: Array.isArray(s.results) ? s.results.slice(0, 120) : [],
busy: s.busy === true,
status: typeof s.status === 'string' ? s.status : 'Ready',
scope: typeof s.scope === 'string' && s.scope ? s.scope : 'visible',
cache: normCache(s.cache),
  };
}

function readInitial(): ScannersState {
  try {
    const s = mirrorS();
    if (s && s.scanners && typeof s.scanners === 'object') return norm(s.scanners);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS, results: [] };
}

let value: ScannersState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.scanners = { ...value, results: [...value.results], cache: value.cache };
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

function same(a: ScannersState, b: ScannersState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getScanners(): ScannersState {
  return { ...value, results: [...value.results] };
}

export function setScannersSlice(patch: Partial<ScannersState>): ScannersState {
  const p = patch || {};
  const nextTab = typeof p.tab === 'string' && p.tab ? p.tab : value.tab;
  const merged: Partial<ScannersState> = { ...p };
  
  if (p.tab !== undefined && p.results === undefined) {
    const cached = value.cache && value.cache[nextTab];
    merged.results = Array.isArray(cached) ? cached.slice() : [];
  }
  if (p.results !== undefined && Array.isArray(p.results)) {
    
    const inPatch = p.cache && typeof p.cache === 'object' && !Array.isArray(p.cache)
      ? p.cache as Record<string, ScanRow[]>
      : {};
    merged.cache = { ...(value.cache || {}), ...inPatch, [nextTab]: p.results.slice() };
  }
  const v = norm({ ...value, ...merged });
  if (same(v, value)) { mirror(); return getScanners(); }
value = v;
mirror();
notify();
  return getScanners();
}

export function syncScannersFromS(): ScannersState {
  try {
    const s = mirrorS();
    if (s && s.scanners && typeof s.scanners === 'object') {
      const cur = norm(s.scanners);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getScanners();
    }
    if (s && !s.scanners) {
mirror();
      return getScanners();
    }
  } catch {
    /* noop */
  }
  return getScanners();
}

export function subscribeScanners(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: ScannersState | undefined = undefined;

export function getScannersSnapshot(): ScannersState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getScanners();
  }
  return snapRef as ScannersState;
}

export function useScanners(): ScannersState {
  return useSyncExternalStore(subscribeScanners, getScannersSnapshot, getScannersSnapshot);
}

export function __resetScannersForTests(seed?: Partial<ScannersState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
