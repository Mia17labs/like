import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface AdminState {
agencyName?: string;
avatar?: string;
apiEnabled?: Record<string, boolean>;
apiRemoved?: Record<string, boolean>;

apiRoles?: Record<string, string[]>;
apiUsers?: Record<string, Record<string, boolean>>;

audit?: Array<{ ts: number; by: string; role: string; userId: string; cat: string; msg: string }>;
catalog?: Record<string, boolean>;
features?: Record<string, boolean>;
globalKeys?: Record<string, string>;
limits?: { maxLeads?: number; maxPerCycle?: number; allowExport?: boolean; allowImport?: boolean; leadRoles?: Record<string, { maxPerCycle?: number }>; leadUsers?: Record<string, { maxPerCycle?: number }> };
userKeys?: Record<string, Record<string, string>>;
  [k: string]: unknown;
}

function norm(a: unknown): AdminState {
  if (!a || typeof a !== 'object' || Array.isArray(a)) return {};
  return { ...a };
}

function readInitial(): AdminState {
  try {
    const s = mirrorS();
    if (s && s.admin && typeof s.admin === 'object') return norm(s.admin);
  } catch {
    /* noop */
  }
  return {};
}

let value: AdminState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.admin = { ...value };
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

function same(a: AdminState, b: AdminState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getAdmin(): AdminState {
  return { ...value };
}

export function setAdminSlice(patch: AdminState): AdminState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) {
mirror();
    return getAdmin();
  }
value = v;
mirror();
notify();
  return getAdmin();
}

export function syncAdminFromS(): AdminState {
  try {
    const s = mirrorS();
    if (s && s.admin && typeof s.admin === 'object') {
      const cur = norm(s.admin);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getAdmin();
    }
    if (s && !s.admin) {
mirror();
      return getAdmin();
    }
  } catch {
    /* noop */
  }
  return getAdmin();
}

export function subscribeAdmin(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: AdminState | undefined = undefined;

export function getAdminSnapshot(): AdminState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getAdmin();
  }
  return snapRef as AdminState;
}

export function useAdmin(): AdminState {
  return useSyncExternalStore(subscribeAdmin, getAdminSnapshot, getAdminSnapshot);
}

export function __resetAdminForTests(seed?: AdminState): void {
value = norm(seed === undefined ? {} : seed);
listeners.clear();
mirror();
}
