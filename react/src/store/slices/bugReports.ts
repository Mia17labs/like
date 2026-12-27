import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export type BugReport = { at: string; user: string; view: string; text: string };

function norm(list: unknown): BugReport[] {
  if (!Array.isArray(list)) return [];
  return list.filter((m) => m && typeof m === 'object').map((m) => ({
at: String(m.at || ''),
user: String(m.user || ''),
view: String(m.view || ''),
text: String(m.text || ''),
  }));
}

function readInitial(): BugReport[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.bugReports)) return norm(s.bugReports);
  } catch {
    /* noop */
  }
  return [];
}

let value: BugReport[] = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.bugReports = value.map((m) => ({ ...m }));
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

function same(a: BugReport[], b: BugReport[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getBugReports(): BugReport[] {
  return value.map((m) => ({ ...m }));
}

export function setBugReportsSlice(list: BugReport[]): BugReport[] {
  const v = norm(list);
  if (same(v, value)) { mirror(); return getBugReports(); }
value = v;
mirror();
notify();
  return getBugReports();
}

export function pushBugReportSlice(msg: BugReport): BugReport[] {
  const v = [...value, {
at: String(msg.at || ''),
user: String(msg.user || ''),
view: String(msg.view || ''),
text: String(msg.text || ''),
  }];
  const capped = v.length > 200 ? v.slice(-200) : v;
value = capped;
mirror();
notify();
  return getBugReports();
}

export function subscribeBugReports(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function syncBugReportsFromS(): BugReport[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.bugReports)) {
      const cur = norm(s.bugReports);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getBugReports();
    }
    if (s && !s.bugReports) {
mirror();
      return getBugReports();
    }
  } catch {
    /* noop */
  }
  return getBugReports();
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: BugReport[] | undefined = undefined;

export function getBugReportsSnapshot(): BugReport[] {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getBugReports();
  }
  return snapRef as BugReport[];
}

export function useBugReports(): BugReport[] {
  return useSyncExternalStore(subscribeBugReports, getBugReportsSnapshot, getBugReportsSnapshot);
}

export function __resetBugReportsForTests(seed?: BugReport[]): void {
value = norm(seed || []);
listeners.clear();
mirror();
}
