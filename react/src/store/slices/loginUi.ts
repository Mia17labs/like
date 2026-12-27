import { useSyncExternalStore } from 'react';

let err = '';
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

export function getLoginErr(): string {
  return err;
}

export function setLoginErrSlice(msg: unknown): string {
  const next = typeof msg === 'string' ? msg : '';
  if (next === err) return err;
err = next;
notify();
  return err;
}

export function subscribeLoginErr(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useLoginErr(): string {
  return useSyncExternalStore(subscribeLoginErr, getLoginErr, getLoginErr);
}

export function __resetLoginErrForTests(seed?: string): void {
err = typeof seed === 'string' ? seed : '';
listeners.clear();
}
