import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface StoredBot {
id?: string | number;
updated?: number;
name?: string;
sector?: string;
lang?: string;
model?: string;
welcome?: string;
system?: string;
tone?: string;
status?: string;
captureLead?: boolean;
hours?: string;
escalate?: string;
faqs?: string;
rules?: Array<{ id?: number; trigger?: string; action?: string; value?: string }>;
channels?: { web?: boolean; wa?: boolean; tg?: boolean };
}
export interface TestMsg { role?: string; text?: string; }

export interface BotsViewRule { id?: number; trigger?: string; action?: string; value?: string }
export interface BotsTestView { msgs: TestMsg[]; welcome: string | null }

export interface BotsState {
list: StoredBot[];
activeId: string | number | null;
testMsgs: TestMsg[];
rulesView: BotsViewRule[] | null;
testView: BotsTestView | null;
}

const DEFAULTS: BotsState = { list: [], activeId: null, testMsgs: [], rulesView: null, testView: null };

function validRules(v: unknown): BotsViewRule[] | null {
  if (!Array.isArray(v)) return null;
  const out = v.filter((r): r is BotsViewRule => !!r && typeof r === 'object');
  return out;
}

function validTestView(v: unknown): BotsTestView | null {
  if (!v || typeof v !== 'object') return null;
  const t = v as Partial<BotsTestView>;
  if (!Array.isArray(t.msgs)) return null;
  return { msgs: t.msgs.filter((m): m is TestMsg => !!m && typeof m === 'object'), welcome: typeof t.welcome === 'string' ? t.welcome : null };
}

function norm(d: unknown): BotsState {
  const s = ((d && typeof d === 'object') ? d : {}) as Partial<BotsState>;
  return {
list: Array.isArray(s.list) ? [...s.list] : [],
activeId: typeof s.activeId === 'string' && s.activeId ? s.activeId : null,
testMsgs: Array.isArray(s.testMsgs) ? [...s.testMsgs] : [],
rulesView: validRules(s.rulesView),
testView: validTestView(s.testView),
  };
}

function readInitial(): BotsState {
  try {
    const s = mirrorS();
    if (s && s.bots && typeof s.bots === 'object') return norm(s.bots);
  } catch {
    /* noop */
  }
  return { ...DEFAULTS, list: [], testMsgs: [] };
}

let value: BotsState = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();

    if (s) s.bots = { ...value, list: [...value.list], testMsgs: [...value.testMsgs], rulesView: null, testView: null };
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

function same(a: BotsState, b: BotsState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getBots(): BotsState {
  return { ...value, list: [...value.list], testMsgs: [...value.testMsgs], rulesView: value.rulesView ? [...value.rulesView] : null, testView: value.testView ? { msgs: [...value.testView.msgs], welcome: value.testView.welcome } : null };
}

export function setBotsSlice(patch: Partial<BotsState>): BotsState {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) { mirror(); return getBots(); }
value = v;
mirror();
notify();
  return getBots();
}

export function syncBotsFromS(): BotsState {
  try {
    const s = mirrorS();
    if (s && s.bots && typeof s.bots === 'object') {
      const cur = norm(s.bots);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getBots();
    }
    if (s && !s.bots) {
mirror();
      return getBots();
    }
  } catch {
    /* noop */
  }
  return getBots();
}

export function subscribeBots(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: BotsState | undefined = undefined;

export function getBotsSnapshot(): BotsState {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getBots();
  }
  return snapRef as BotsState;
}

export function useBots(): BotsState {
  return useSyncExternalStore(subscribeBots, getBotsSnapshot, getBotsSnapshot);
}

export function __resetBotsForTests(seed?: Partial<BotsState>): void {
value = norm({ ...DEFAULTS, ...seed });
listeners.clear();
mirror();
}
