import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface ChatMsg {
id?: string;
role?: string;
content?: unknown;
model?: string;
artId?: string;
files?: FileRef[];
}
export interface ChatThread {
id?: string;
title?: string;
msgs?: ChatMsg[];
project?: string;
updated?: number;
}
export interface ArtifactItem {
id?: string;
title?: string;
type?: string;
content?: string;
isHtml?: boolean;
model?: string;
at?: number;
}
export interface FileRef {
name?: string;
type?: string;
size?: number;
data?: unknown;
isImg?: boolean;
isVid?: boolean;
isAud?: boolean;
kind?: string;
}
export interface TermState {
model?: string;
chatId?: string | null;
project?: string;
mode?: string;
effort?: string;
chatSearchQ?: string;
chatSearchOpen?: boolean;
titleHint?: 'mode' | 'project' | null;
termErr?: string | null;
genId?: number;
pendingPrefill?: string;
thinking?: string | null;
thinkingGen?: number | null;
busy?: boolean;
abort?: boolean;
projectsCollapsed?: boolean;
_filesSel?: string | null;
_filesFolder?: string;
_ctrl?: AbortController | null;
lastPlain?: string;
lastHtml?: string;
menuHtml?: string;
msgs?: ChatMsg[];
chats?: ChatThread[];
artifacts?: ArtifactItem[];
pendingFiles?: FileRef[];
skills?: string[];
ocTurns?: unknown[];
projects?: unknown[];
  [k: string]: unknown;
}

function norm(t: unknown): TermState {
  if (!t || typeof t !== 'object' || Array.isArray(t)) return {};
  const src = t as Record<string, unknown>;
  const out: TermState = {};
  for (const k of Object.keys(src)) {
    const v = src[k];
out[k] = Array.isArray(v) ? [...v] : v;
  }
  return out;
}

function readInitial(): TermState {
  try {
    const s = mirrorS();
    if (s && s.term && typeof s.term === 'object') return norm(s.term);
  } catch {
    /* noop */
  }
  return {};
}

let value: TermState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) {
      const cp: TermState = {};
      for (const k of Object.keys(value)) {
        const v = (value as Record<string, unknown>)[k];
cp[k] = Array.isArray(v) ? [...v] : v;
      }
s.term = cp;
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

function same(a: TermState, b: TermState): boolean {

  if (a._ctrl !== b._ctrl) return false;
  const ra = { ...a } as Record<string, unknown>;
  const rb = { ...b } as Record<string, unknown>;
  delete ra._ctrl;
  delete rb._ctrl;
  return JSON.stringify(ra) === JSON.stringify(rb);
}

export function getTerm(): TermState {
  const cp: TermState = {};
  for (const k of Object.keys(value)) {
    const v = (value as Record<string, unknown>)[k];
cp[k] = Array.isArray(v) ? [...v] : v;
  }
  return cp;
}

export function setTermSlice(patch: Partial<TermState>): TermState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) { mirror(); return getTerm(); }
value = v;
mirror();
notify();
  return getTerm();
}

export function syncTermFromS(): TermState {
  try {
    const s = mirrorS();
    if (s && s.term && typeof s.term === 'object') {
      const cur = norm(s.term);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getTerm();
    }
    if (s && !s.term) {
mirror();
      return getTerm();
    }
  } catch {
    /* noop */
  }
  return getTerm();
}

export function subscribeTerm(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: TermState | undefined = undefined;

export function getTermSnapshot(): TermState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getTerm();
  }
  return snapRef as TermState;
}

export function useTerm(): TermState {
  return useSyncExternalStore(subscribeTerm, getTermSnapshot, getTermSnapshot);
}

export function __resetTermForTests(seed?: TermState): void {
value = norm(seed || {});
listeners.clear();
mirror();
}
