import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export type UserNote = { text: string; updatedAt: number };
export type UserNotes = Record<string, UserNote>;

function norm(n: unknown): UserNotes {
  if (!n || typeof n !== 'object' || Array.isArray(n)) return {};
  const src = n as Record<string, unknown>;
  const out: UserNotes = {};
  for (const k of Object.keys(src)) {
    const r = src[k] as Partial<UserNote> | null | undefined;
    if (r && typeof r === 'object') out[k] = { text: String(r.text || ''), updatedAt: Number(r.updatedAt) || 0 };
  }
  return out;
}

function readInitial(): UserNotes {
  try {
    const s = mirrorS();
    if (s && s.userNotes && typeof s.userNotes === 'object') return norm(s.userNotes);
  } catch {
    /* noop */
  }
  return {};
}

let value: UserNotes = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) {
      const cp: UserNotes = {};
      for (const k of Object.keys(value)) cp[k] = { ...value[k] };
s.userNotes = cp;
    }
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

function same(a: UserNotes, b: UserNotes): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getUserNotes(): UserNotes {
  const cp: UserNotes = {};
  for (const k of Object.keys(value)) cp[k] = { ...value[k] };
  return cp;
}

export function setUserNotesSlice(next: UserNotes): UserNotes {
  const v = norm(next);
  if (same(v, value)) { mirror(); return getUserNotes(); }
value = v;
mirror();
notify();
  return getUserNotes();
}

export function setUserNoteSlice(userId: string, note: UserNote): UserNotes {
  return setUserNotesSlice({ ...getUserNotes(), [userId]: { text: String(note.text || ''), updatedAt: Number(note.updatedAt) || Date.now() } });
}

export function syncUserNotesFromS(): UserNotes {
  try {
    const s = mirrorS();
    if (s && s.userNotes && typeof s.userNotes === 'object') {
      const cur = norm(s.userNotes);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getUserNotes();
    }
    if (s && !s.userNotes) {
mirror();
      return getUserNotes();
    }
  } catch {
    /* noop */
  }
  return getUserNotes();
}

export function subscribeUserNotes(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: UserNotes | undefined = undefined;

export function getUserNotesSnapshot(): UserNotes {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getUserNotes();
  }
  return snapRef as UserNotes;
}

export function useUserNotes(): UserNotes {
  return useSyncExternalStore(subscribeUserNotes, getUserNotesSnapshot, getUserNotesSnapshot);
}

export function __resetUserNotesForTests(seed?: UserNotes): void {
value = norm(seed || {});
listeners.clear();
mirror();
}
