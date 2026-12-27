import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface MediaItem { id?: string | number; kind?: string; url?: string; model?: string; prompt?: string; }
export interface MediaState {
mode: string;
model: string;
items: MediaItem[];
busy: boolean;
prompt: string;
}

const DEFAULTS: MediaState = { mode: 'image', model: '', items: [], busy: false, prompt: '' };

function norm(d: unknown): MediaState {
  const s = ((d && typeof d === 'object') ? d : {}) as Partial<MediaState>;
  return {
mode: typeof s.mode === 'string' && s.mode ? s.mode : 'image',
model: typeof s.model === 'string' ? s.model : '',
items: Array.isArray(s.items) ? [...s.items] : [],
busy: s.busy === true,
prompt: typeof s.prompt === 'string' ? s.prompt : '',
  };
}

function readInitial(): MediaState {
  try {
    const s = mirrorS();
    if (s && s.media && typeof s.media === 'object') return norm(s.media);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS, items: [] };
}

let value: MediaState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.media = { ...value, items: [...value.items] };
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

function same(a: MediaState, b: MediaState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getMedia(): MediaState {
  return { ...value, items: [...value.items] };
}

export function setMediaSlice(patch: Partial<MediaState>): MediaState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) { mirror(); return getMedia(); }
value = v;
mirror();
notify();
  return getMedia();
}

export function syncMediaFromS(): MediaState {
  try {
    const s = mirrorS();
    if (s && s.media && typeof s.media === 'object') {
      const cur = norm(s.media);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getMedia();
    }
    if (s && !s.media) {
mirror();
      return getMedia();
    }
  } catch {
    /* noop */
  }
  return getMedia();
}

export function subscribeMedia(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: MediaState | undefined = undefined;

export function getMediaSnapshot(): MediaState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getMedia();
  }
  return snapRef as MediaState;
}

export function useMedia(): MediaState {
  return useSyncExternalStore(subscribeMedia, getMediaSnapshot, getMediaSnapshot);
}

export function __resetMediaForTests(seed?: Partial<MediaState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
