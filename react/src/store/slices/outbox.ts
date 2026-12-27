import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export type QueueMsg = { id: string; ts: number; [k: string]: unknown };

function norm(list: unknown): QueueMsg[] {
  if (!Array.isArray(list)) return [];
  return list.filter((m) => m && typeof m === 'object').map((m) => ({ ...m }));
}

function readInitial(): QueueMsg[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.outbox)) return norm(s.outbox);
  } catch {
    /* noop */
  }
  return [];
}

let value: QueueMsg[] = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.outbox = value.map((m) => ({ ...m }));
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

function same(a: QueueMsg[], b: QueueMsg[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getOutbox(): QueueMsg[] {
  return value.map((m) => ({ ...m }));
}

export function setOutboxSlice(list: QueueMsg[]): QueueMsg[] {
  const v = norm(list);
  if (same(v, value)) { mirror(); return getOutbox(); }
value = v;
mirror();
notify();
  return getOutbox();
}

export function pushOutboxMsgSlice(msg: QueueMsg): QueueMsg[] {
  const v = [{ ...msg, id: String(msg.id || ''), ts: Number(msg.ts) || Date.now() }, ...value];
  const capped = v.length > 200 ? v.slice(0, 200) : v;
value = capped;
mirror();
notify();
  return getOutbox();
}

export function syncOutboxFromS(): QueueMsg[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.outbox)) {
      const cur = norm(s.outbox);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getOutbox();
    }
    if (s && !s.outbox) {
mirror();
      return getOutbox();
    }
  } catch {
    /* noop */
  }
  return getOutbox();
}

export function subscribeOutbox(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: QueueMsg[] | undefined = undefined;

export function getOutboxSnapshot(): QueueMsg[] {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getOutbox();
  }
  return snapRef as QueueMsg[];
}

export function useOutbox(): QueueMsg[] {
  return useSyncExternalStore(subscribeOutbox, getOutboxSnapshot, getOutboxSnapshot);
}

export function __resetOutboxForTests(seed?: QueueMsg[]): void {
value = norm(seed || []);
listeners.clear();
mirror();
}
