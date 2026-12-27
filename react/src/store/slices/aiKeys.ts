import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export type AiKeys = Record<string, string>;

function norm(k: unknown): AiKeys {
  if (!k || typeof k !== 'object' || Array.isArray(k)) return {};
  const src = k as Record<string, unknown>;
  const out: AiKeys = {};
  for (const key of Object.keys(src)) {
    if (key === 'opencodezen') continue;
    if (typeof src[key] === 'string') out[key] = src[key];
  }
  if (!out.opencodego && typeof src.opencodezen === 'string' && src.opencodezen) out.opencodego = src.opencodezen;
  return out;
}

function readInitial(): AiKeys {
  try {
    const s = mirrorS();
    if (s && s.aiKeys && typeof s.aiKeys === 'object') return norm(s.aiKeys);
  } catch {
    /* noop */
  }
  return {};
}

let value: AiKeys = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.aiKeys = { ...value };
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

function same(a: AiKeys, b: AiKeys): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getAiKeys(): AiKeys {
  return { ...value };
}

export function setAiKeysSlice(next: AiKeys): AiKeys {
  const v = norm(next);
  if (same(v, value)) { mirror(); return getAiKeys(); }
value = v;
mirror();
notify();
  return getAiKeys();
}

export function setAiKeySlice(provider: string, key: string): AiKeys {
  if (typeof provider !== 'string' || !provider) return getAiKeys();
  return setAiKeysSlice({ ...getAiKeys(), [provider]: typeof key === 'string' ? key : '' });
}

export function syncAiKeysFromS(): AiKeys {
  try {
    const s = mirrorS();
    if (s && s.aiKeys && typeof s.aiKeys === 'object') {
      const cur = norm(s.aiKeys);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getAiKeys();
    }
    if (s && !s.aiKeys) {
mirror();
      return getAiKeys();
    }
  } catch {
    /* noop */
  }
  return getAiKeys();
}

export function subscribeAiKeys(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapRef: AiKeys | null = null;
let snapSrc: AiKeys | null = null;

export function getAiKeysSnapshot(): AiKeys {
  const cur = value;
  if (snapSrc !== cur || snapRef === null) {
snapSrc = cur;
snapRef = { ...cur };
  }
  return snapRef;
}

export function useAiKeys(): AiKeys {
  return useSyncExternalStore(subscribeAiKeys, getAiKeysSnapshot, getAiKeysSnapshot);
}

export function __resetAiKeysForTests(seed?: AiKeys): void {
value = norm(seed || {});
listeners.clear();
mirror();
}
