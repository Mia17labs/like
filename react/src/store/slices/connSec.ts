import { useSyncExternalStore } from 'react';

export type ConnSecOpen = Record<string, boolean>;

let value: ConnSecOpen = {};
const listeners = new Set<() => void>();

function notify(): void {
listeners.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

function subscribe(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function getConnSecOpen(): ConnSecOpen {
  return { ...value };
}

export function isConnSecOpen(id: string): boolean {
  return value[id] === true;
}

function getSnapshot(id: string): boolean {
  return value[id] === true;
}

export function setConnSecOpenSlice(id: string, open: boolean): void {
  if (!id) return;
  if (value[id] === open) return;
value = { ...value, [id]: open };
notify();
}

export function toggleConnSecOpenSlice(id: string): void {
  if (!id) return;
setConnSecOpenSlice(id, !(value[id] === true));
}

export function useConnSecOpen(id: string): boolean {
  return useSyncExternalStore(
subscribe,
    () => getSnapshot(id),
    () => getSnapshot(id)
  );
}

export function __resetConnSecForTests(seed?: ConnSecOpen): void {
value = seed ? { ...seed } : {};
notify();
}
