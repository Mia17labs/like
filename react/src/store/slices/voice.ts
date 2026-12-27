import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface VoiceState {
provider: string;
voiceId: string;
}

const DEFAULTS: VoiceState = { provider: 'eleven', voiceId: '21m00Tcm4TlvDq8ikWAM' };

function norm(v: unknown): VoiceState {
  const d = ((v && typeof v === 'object') ? v : {}) as Partial<VoiceState>;
  return {
provider: typeof d.provider === 'string' && d.provider ? d.provider : 'eleven',
voiceId: typeof d.voiceId === 'string' && d.voiceId ? d.voiceId : '21m00Tcm4TlvDq8ikWAM',
  };
}

function readInitial(): VoiceState {
  try {
    const s = mirrorS();
    if (s && s.voice && typeof s.voice === 'object') return norm(s.voice);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS };
}

let value: VoiceState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {

  try {
    const s = mirrorS();
    if (s) {
s.voice = { ...value };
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

function same(a: VoiceState, b: VoiceState): boolean {
  return a.provider === b.provider && a.voiceId === b.voiceId;
}

export function getVoice(): VoiceState {
  return { ...value };
}

export function setVoiceSlice(next: VoiceState): VoiceState {
  const v = norm(next);
  if (same(v, value)) { mirror(); return getVoice(); }
value = v;
mirror();
notify();
  return getVoice();
}

export function syncVoiceFromS(): VoiceState {
  try {
    const s = mirrorS();
    if (s && s.voice && typeof s.voice === 'object') {
      const cur = norm(s.voice);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getVoice();
    }
    if (s && !s.voice) {
mirror();
      return getVoice();
    }
  } catch {
    /* noop */
  }
  return getVoice();
}

export function subscribeVoice(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: VoiceState | undefined = undefined;

export function getVoiceSnapshot(): VoiceState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getVoice();
  }
  return snapRef as VoiceState;
}

export function useVoice(): VoiceState {
  return useSyncExternalStore(subscribeVoice, getVoiceSnapshot, getVoiceSnapshot);
}

export function __resetVoiceForTests(seed?: Partial<VoiceState>): void {
value = norm({ ...DEFAULTS, ...seed });
media = { lastBlob: null, lastUrl: '' };
listeners.clear();
mirror();
}

export interface VoiceMedia {
lastBlob: unknown;
lastUrl: string;
}

let media: VoiceMedia = { lastBlob: null, lastUrl: '' };

export function getVoiceMedia(): VoiceMedia {
  return { ...media };
}

export function setVoiceMedia(next: VoiceMedia): VoiceMedia {
  const v = next && typeof next === 'object' ? next : ({} as Partial<VoiceMedia>);
media = {
lastBlob: (v as Partial<VoiceMedia>).lastBlob ?? null,
lastUrl: typeof (v as Partial<VoiceMedia>).lastUrl === 'string'
? (v as VoiceMedia).lastUrl
: '',
  };
  return getVoiceMedia();
}
