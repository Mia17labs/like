import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string | null {
  try {
    const s = mirrorS();
    return (s && typeof s.notesUserId === 'string' && s.notesUserId) || null;
  } catch {
    return null;
  }
}

let value: string | null = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.notesUserId = value;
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

export function getNotesUserId(): string | null {
  return value;
}

export function setNotesUserIdSlice(id: unknown): string | null {
  const next = typeof id === 'string' && id ? id : null;
  if (next === value) { mirror(); return value; }
value = next;
mirror();
notify();
  return value;
}

export function subscribeNotesUserId(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useNotesUserId(): string | null {
  return useSyncExternalStore(subscribeNotesUserId, getNotesUserId, getNotesUserId);
}

export function __resetNotesUserIdForTests(seed?: string | null): void {
value = typeof seed === 'string' && seed ? seed : null;
listeners.clear();
mirror();
}
