import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface PipeApproval {
id?: string;
biz?: string;
by?: string;
from?: string;
to?: string;
status?: string;
bizId?: string;
byName?: string;
bizName?: string;
fromStage?: string;
toStage?: string;
ts?: number;
decidedAt?: number;
decidedBy?: string;
}

function norm(list: unknown): PipeApproval[] {
  if (!Array.isArray(list)) return [];
  return list.filter((r) => r && typeof r === 'object').map((r) => ({ ...r }));
}

function readInitial(): PipeApproval[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.pipeApprovals)) return norm(s.pipeApprovals);
  } catch {
    /* noop */
  }
  return [];
}

let value: PipeApproval[] = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.pipeApprovals = value.map((r) => ({ ...r }));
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

function same(a: PipeApproval[], b: PipeApproval[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getPipeApprovals(): PipeApproval[] {
  return value.map((r) => ({ ...r }));
}

export function setPipeApprovalsSlice(list: PipeApproval[]): PipeApproval[] {
  const v = norm(list);
  if (same(v, value)) { mirror(); return getPipeApprovals(); }
value = v;
mirror();
notify();
  return getPipeApprovals();
}

export function addPipeApprovalSlice(r: PipeApproval): PipeApproval[] {
  const v = [{ ...(r || {}) }, ...value].slice(0, 100);
value = v;
mirror();
notify();
  return getPipeApprovals();
}

export function decidePipeApprovalSlice(id: string, status: string, by: string): boolean {
  let found = false;
  const now = Date.now();
  const v = value.map((r) => {
    if (String(r.id) === String(id) && r.status === 'pending') {
found = true;
      return { ...r, status, decidedAt: now, decidedBy: by };
    }
    return r;
  });
  if (!found) return false;
value = v;
mirror();
notify();
  return true;
}

export function syncPipeApprovalsFromS(): PipeApproval[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.pipeApprovals)) {
      const cur = norm(s.pipeApprovals);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getPipeApprovals();
    }
    if (s && !s.pipeApprovals) {
mirror();
      return getPipeApprovals();
    }
  } catch {
    /* noop */
  }
  return getPipeApprovals();
}

export function subscribePipeApprovals(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: PipeApproval[] | undefined = undefined;

export function getPipeApprovalsSnapshot(): PipeApproval[] {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getPipeApprovals();
  }
  return snapRef as PipeApproval[];
}

export function usePipeApprovals(): PipeApproval[] {
  return useSyncExternalStore(subscribePipeApprovals, getPipeApprovalsSnapshot, getPipeApprovalsSnapshot);
}

export function __resetPipeApprovalsForTests(seed?: PipeApproval[]): void {
value = norm(seed || []);
listeners.clear();
mirror();
}
