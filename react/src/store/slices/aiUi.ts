import { useSyncExternalStore } from 'react';

export interface AiStatus {
text: string;
cls: string;
}

export type AiConnMap = Record<string, AiStatus>;

let conn: AiConnMap = {};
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

const VOID_STATUS: AiStatus = { text: '', cls: '' };

export function getAiConn(id?: unknown): AiStatus {
  const k = typeof id === 'string' ? id : '';
  return (k && conn[k]) || VOID_STATUS;
}

export function setAiConnStatus(id: unknown, text: unknown, cls: unknown): void {
  if (typeof id !== 'string' || !id) return;
  const t = typeof text === 'string' ? text : '';
  const c = typeof cls === 'string' ? cls : '';
  const prev = conn[id];
  if (prev && prev.text === t && prev.cls === c) return;
conn = { ...conn, [id]: { text: t, cls: c } };
notify();
}

export function subscribeAiUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useAiConn(id: string): AiStatus {
  return useSyncExternalStore(
subscribeAiUi,
    () => getAiConn(id),
    () => getAiConn(id),
  );
}

export function useAiMap(): AiConnMap {
  return useSyncExternalStore(
subscribeAiUi,
    () => conn,
    () => conn,
  );
}

export function __resetAiUiForTests(seed?: AiConnMap): void {
conn = {};
  if (seed && typeof seed === 'object') {
    for (const k of Object.keys(seed)) {
      const v = (seed as AiConnMap)[k];
      if (v && typeof v.text === 'string') conn[k] = { text: v.text, cls: typeof v.cls === 'string' ? v.cls : '' };
    }
  }
listeners.clear();
}
