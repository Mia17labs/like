import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface TaskItem {
id?: string;
title?: string;
who?: string;
due?: string;
fromName?: string;
notes?: string;
canDelete?: boolean;
toUserId?: string;
status?: string;

doneAt?: number;
fromUserId?: string;
bizId?: string;
ts?: number;
srv?: boolean;
}

function norm(list: unknown): TaskItem[] {
  if (!Array.isArray(list)) return [];
  return list.filter((t) => t && typeof t === 'object').map((t) => ({ ...t }));
}

function readInitial(): TaskItem[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.tasks)) return norm(s.tasks);
  } catch {
    /* noop */
  }
  return [];
}

let value: TaskItem[] = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.tasks = value.map((t) => ({ ...t }));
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

function same(a: TaskItem[], b: TaskItem[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getTasks(): TaskItem[] {
  return value.map((t) => ({ ...t }));
}

export function setTasksSlice(list: TaskItem[]): TaskItem[] {
  const v = norm(list);
  if (same(v, value)) { mirror(); return getTasks(); }
value = v;
mirror();
notify();
  return getTasks();
}

export function addTaskSlice(t: TaskItem): TaskItem[] {
  const v = [{ ...(t || {}) }, ...value].slice(0, 200);
value = v;
mirror();
notify();
  return getTasks();
}

export function patchTaskSlice(id: string, patch: TaskItem): boolean {
  let found = false;
  const v = value.map((t) => {
    if (String(t.id) === String(id)) {
found = true;
      return { ...t, ...patch };
    }
    return t;
  });
  if (!found) return false;
value = v;
mirror();
notify();
  return true;
}

export function deleteTaskSlice(id: string): boolean {
  const v = value.filter((t) => String(t.id) !== String(id));
  if (v.length === value.length) { mirror(); return false; }
value = v;
mirror();
notify();
  return true;
}

export function syncTasksFromS(): TaskItem[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.tasks)) {
      const cur = norm(s.tasks);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getTasks();
    }
    if (s && !s.tasks) {
mirror();
      return getTasks();
    }
  } catch {
    /* noop */
  }
  return getTasks();
}

export function subscribeTasks(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: TaskItem[] | undefined = undefined;

export function getTasksSnapshot(): TaskItem[] {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getTasks();
  }
  return snapRef as TaskItem[];
}

export function useTasks(): TaskItem[] {
  return useSyncExternalStore(subscribeTasks, getTasksSnapshot, getTasksSnapshot);
}

export function __resetTasksForTests(seed?: TaskItem[]): void {
value = norm(seed || []);
listeners.clear();
mirror();
}
