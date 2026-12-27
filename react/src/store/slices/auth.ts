import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface AuthState {
loggedIn: boolean;
userId: string | null;
  [k: string]: unknown; 
}

const DEFAULTS: AuthState = { loggedIn: false, userId: null };

function norm(a: unknown): AuthState {
  const d = ((a && typeof a === 'object') ? a : {}) as Partial<AuthState>;
  const out: AuthState = { loggedIn: false, userId: null, ...d };
out.loggedIn = d.loggedIn === true;
out.userId = typeof d.userId === 'string' && d.userId ? d.userId : null;
  return out;
}

function readInitial(): AuthState {
  try {
    const s = mirrorS();
    if (s && s.auth && typeof s.auth === 'object') return norm(s.auth);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS };
}

let value: AuthState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.auth = { ...value };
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

function same(a: AuthState, b: AuthState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getAuth(): AuthState {
  return { ...value };
}

export function setAuthSlice(next: AuthState): AuthState {
  const v = norm(next);
  if (same(v, value)) { mirror(); return getAuth(); }
value = v;
mirror();
notify();
  return getAuth();
}

export function syncAuthFromS(): AuthState {
  try {
    const s = mirrorS();
    if (s && s.auth && typeof s.auth === 'object') {
      const cur = norm(s.auth);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getAuth();
    }
    if (s && !s.auth) {
mirror();
      return getAuth();
    }
  } catch {
    /* noop */
  }
  return getAuth();
}

export function subscribeAuth(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: AuthState | undefined = undefined;

export function getAuthSnapshot(): AuthState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getAuth();
  }
  return snapRef as AuthState;
}

export function useAuth(): AuthState {
  return useSyncExternalStore(subscribeAuth, getAuthSnapshot, getAuthSnapshot);
}

export function __resetAuthForTests(seed?: Partial<AuthState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
