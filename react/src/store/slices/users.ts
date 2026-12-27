import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface UserItem {
id?: string;
name?: string;
email?: string;
role?: string;
phone?: string;
zone?: string;
active?: boolean;
passHash?: string;

login?: string;
pass?: string;
notes?: string;
workMode?: string;

createdAt?: number;
lastLogin?: number | null;
avatar?: string;
}

function norm(list: unknown): UserItem[] {
  if (!Array.isArray(list)) return [];
  return list.filter((u) => u && typeof u === 'object').map((u) => ({ ...u }));
}

function readInitial(): UserItem[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.users)) return norm(s.users);
  } catch {
    /* noop */
  }
  return [];
}

let value: UserItem[] = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.users = value.map((u) => ({ ...u }));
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

function same(a: UserItem[], b: UserItem[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getUsers(): UserItem[] {
  return value.map((u) => ({ ...u }));
}

export function setUsersSlice(list: UserItem[]): UserItem[] {
  const v = norm(list);
  if (same(v, value)) { mirror(); return getUsers(); }
value = v;
mirror();
notify();
  return getUsers();
}

export function addUserSlice(u: UserItem): UserItem[] {
  const v = [...value, { ...(u || {}) }];
value = v;
mirror();
notify();
  return getUsers();
}

export function patchUserSlice(id: string, patch: UserItem): boolean {
  let found = false;
  const v = value.map((u) => {
    if (String(u.id) === String(id)) {
found = true;
      return { ...u, ...patch };
    }
    return u;
  });
  if (!found) return false;
value = v;
mirror();
notify();
  return true;
}

export function deleteUserSlice(id: string): boolean {
  const v = value.filter((u) => String(u.id) !== String(id));
  if (v.length === value.length) { mirror(); return false; }
value = v;
mirror();
notify();
  return true;
}

export function syncUsersFromS(): UserItem[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.users)) {
      const cur = norm(s.users);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getUsers();
    }
    if (s && !s.users) {
mirror();
      return getUsers();
    }
  } catch {
    /* noop */
  }
  return getUsers();
}

export function subscribeUsers(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: UserItem[] | undefined = undefined;

export function getUsersSnapshot(): UserItem[] {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getUsers();
  }
  return snapRef as UserItem[];
}

export function useUsers(): UserItem[] {
  return useSyncExternalStore(subscribeUsers, getUsersSnapshot, getUsersSnapshot);
}

export function __resetUsersForTests(seed?: UserItem[]): void {
value = norm(seed || []);
listeners.clear();
mirror();
}
