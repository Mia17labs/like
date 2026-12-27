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
    if (s && Array.isArray(s.inbox)) return norm(s.inbox);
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
    if (s) s.inbox = value.map((m) => ({ ...m }));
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

export function getInbox(): QueueMsg[] {
  return value.map((m) => ({ ...m }));
}

export function setInboxSlice(list: QueueMsg[]): QueueMsg[] {
  const v = norm(list);
  if (same(v, value)) { mirror(); return getInbox(); }
value = v;
mirror();
notify();
  return getInbox();
}

export function pushInboxMsgSlice(msg: QueueMsg): QueueMsg[] {
  const v = [{ ...msg, id: String(msg.id || ''), ts: Number(msg.ts) || Date.now() }, ...value];
  const capped = v.length > 200 ? v.slice(0, 200) : v;
value = capped;
mirror();
notify();
  return getInbox();
}

export function syncInboxFromS(): QueueMsg[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.inbox)) {
      const cur = norm(s.inbox);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getInbox();
    }
    if (s && !s.inbox) {
mirror();
      return getInbox();
    }
  } catch {
    /* noop */
  }
  return getInbox();
}

export function subscribeInbox(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: QueueMsg[] | undefined = undefined;

export function getInboxSnapshot(): QueueMsg[] {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getInbox();
  }
  return snapRef as QueueMsg[];
}

export function useInbox(): QueueMsg[] {
  return useSyncExternalStore(subscribeInbox, getInboxSnapshot, getInboxSnapshot);
}

export function __resetInboxForTests(seed?: QueueMsg[]): void {
value = norm(seed || []);
listeners.clear();
mirror();
}
