import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface AwsState {
accessKey: string;
secretKey: string;
sessionToken: string;
region: string;

models?: unknown[];
}

const DEFAULTS: AwsState = { accessKey: '', secretKey: '', sessionToken: '', region: 'eu-south-2' };

function str(v: unknown, fb: string): string {
  return typeof v === 'string' ? v : fb;
}

function norm(d: unknown): AwsState {
  const s = ((d && typeof d === 'object') ? d : {}) as Partial<AwsState>;
  return {
accessKey: str(s.accessKey, ''),
secretKey: str(s.secretKey, ''),
sessionToken: str(s.sessionToken, ''),
region: str(s.region, 'eu-south-2') || 'eu-south-2',
  };
}

function readInitial(): AwsState {
  try {
    const s = mirrorS();
    if (s && s.aws && typeof s.aws === 'object') return norm(s.aws);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS };
}

let value: AwsState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.aws = { ...value };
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

function same(a: AwsState, b: AwsState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getAws(): AwsState {
  return { ...value };
}

export function setAwsSlice(patch: Partial<AwsState>): AwsState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) { mirror(); return getAws(); }
value = v;
mirror();
notify();
  return getAws();
}

export function syncAwsFromS(): AwsState {
  try {
    const s = mirrorS();
    if (s && s.aws && typeof s.aws === 'object') {
      const cur = norm(s.aws);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getAws();
    }
    if (s && !s.aws) {
mirror();
      return getAws();
    }
  } catch {
    /* noop */
  }
  return getAws();
}

export function subscribeAws(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: AwsState | undefined = undefined;

export function getAwsSnapshot(): AwsState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getAws();
  }
  return snapRef as AwsState;
}

export function useAws(): AwsState {
  return useSyncExternalStore(subscribeAws, getAwsSnapshot, getAwsSnapshot);
}

export function __resetAwsForTests(seed?: Partial<AwsState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
