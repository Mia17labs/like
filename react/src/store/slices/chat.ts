import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface LearnEntry { id?: string; at?: number; mode?: string; model?: string; project?: string; skills?: string[]; user?: string; assistant?: string; feedback?: number | null; tags?: string[]; q?: unknown; synced?: boolean; }

export interface ChatLearning {
version: number;
entries: LearnEntry[];
}
export interface ChatState {
learning: ChatLearning;
}

function normLearning(l: unknown): ChatLearning {
  const d = ((l && typeof l === 'object') ? l : {}) as Partial<ChatLearning>;
  return {
version: typeof d.version === 'number' ? d.version : 1,
entries: Array.isArray(d.entries) ? [...d.entries] : [],
  };
}

function norm(c: unknown): ChatState {
  const d = ((c && typeof c === 'object') ? c : {}) as Partial<ChatState>;
  return { learning: normLearning(d.learning) };
}

function readInitial(): ChatState {
  try {
    const s = mirrorS();
    if (s && s.chat && typeof s.chat === 'object') return norm(s.chat);
  } catch {
    /* noop */
  }
  return { learning: { version: 1, entries: [] } };
}

let value: ChatState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.chat = { learning: { version: value.learning.version, entries: [...value.learning.entries] } };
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

function same(a: ChatState, b: ChatState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getChat(): ChatState {
  return { learning: { version: value.learning.version, entries: [...value.learning.entries] } };
}

export function setChatSlice(next: ChatState): ChatState {
  const v = norm(next);
  if (same(v, value)) { mirror(); return getChat(); }
value = v;
mirror();
notify();
  return getChat();
}

export function syncChatFromS(): ChatState {
  try {
    const s = mirrorS();
    if (s && s.chat && typeof s.chat === 'object') {
      const cur = norm(s.chat);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getChat();
    }
    if (s && !s.chat) {
mirror();
      return getChat();
    }
  } catch {
    /* noop */
  }
  return getChat();
}

export function subscribeChat(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: ChatState | undefined = undefined;

export function getChatSnapshot(): ChatState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getChat();
  }
  return snapRef as ChatState;
}

export function useChat(): ChatState {
  return useSyncExternalStore(subscribeChat, getChatSnapshot, getChatSnapshot);
}

export function __resetChatForTests(seed?: Partial<ChatState>): void {
value = norm({ learning: { version: 1, entries: [], ...((seed && seed.learning) || {}) } });
listeners.clear();
mirror();
}
