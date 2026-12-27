import { useSyncExternalStore } from 'react';

export interface MpickFilters {
work: string[];
tier: string[];
brand: string[];
}

export type MpickFilterKey = keyof MpickFilters;

export interface MpickNav {
prov: string;
fam: string;
}

const EMPTY_Q = '';
let queries: Record<string, string> = {};
let openUid: string | null = null;
let selected: Record<string, string> = {};
let labels: Record<string, string> = {};

let counts: Record<string, string> = {};

let saved: Record<string, boolean> = {};
const savedTimers = new Map<string, ReturnType<typeof setTimeout>>();

let ver = 0;
const snapCache = new Map<string, { ver: number; f: MpickFilters; s: { id: string; label: string }; n: MpickNav }>();

const EMPTY_F: MpickFilters = { work: [], tier: [], brand: [] };

let filters: Record<string, MpickFilters> = {};

const EMPTY_N: MpickNav = { prov: '', fam: '' };
let nav: Record<string, MpickNav> = {};
const listeners = new Set<() => void>();

function notify(): void {
ver++;
listeners.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

function cur(uid: string): MpickFilters {
  const f = filters[uid];
  return f ? { work: [...f.work], tier: [...f.tier], brand: [...f.brand] } : { ...EMPTY_F };
}

export function getMpickFilters(uid: string): MpickFilters {
  return cur(uid || 'x');
}

export function setMpickFilters(uid: string, key: MpickFilterKey, arr: string[]): MpickFilters {
  const id = uid || 'x';
  const next = cur(id);
next[key] = (arr || []).filter(Boolean);
  const prev = filters[id];
  if (prev && prev.work.join(',') === next.work.join(',') && prev.tier.join(',') === next.tier.join(',') && prev.brand.join(',') === next.brand.join(','))
    return cur(id);
filters = { ...filters, [id]: next };
notify();
  return cur(id);
}

export function subscribeMpickUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useMpickFilters(uid: string): MpickFilters {
  const id = uid || 'x';
  return useSyncExternalStore(
subscribeMpickUi,
    () => snapFor(id).f,
    () => snapFor(id).f,
  );
}

function snapFor(uid: string): { ver: number; f: MpickFilters; s: { id: string; label: string }; n: MpickNav } {
  const id = uid || 'x';
  const hit = snapCache.get(id);
  if (hit && hit.ver === ver) return hit;
  const snap = { ver: ver, f: cur(id), s: curSel(id), n: curNav(id) };
snapCache.set(id, snap);
  return snap;
}

function curSel(uid: string): { id: string; label: string } {
  const id = uid || 'x';
  return { id: selected[id] ?? '', label: labels[id] ?? '' };
}

export function getMpickQ(uid: string): string {
  return queries[uid || 'x'] ?? EMPTY_Q;
}

export function setMpickQ(uid: string, q: string): void {
  const id = uid || 'x';
  const next = typeof q === 'string' ? q : '';
  if ((queries[id] ?? '') === next) return;
queries = { ...queries, [id]: next };
notify();
}

export function getMpickOpen(): string | null {
  return openUid;
}

export function setMpickOpen(uid: string | null): void {
  const next = uid || null;
  if (openUid === next) return;
openUid = next;
notify();
}

export function getMpickSelected(uid: string): { id: string; label: string } {
  const id = uid || 'x';
  return { id: selected[id] ?? '', label: labels[id] ?? '' };
}

export function setMpickSelected(uid: string, id: string, label: string): void {
  const u = uid || 'x';
  const nid = typeof id === 'string' ? id : '';
  const nlab = typeof label === 'string' ? label : '';
  if ((selected[u] ?? '') === nid && (labels[u] ?? '') === nlab) return;
selected = { ...selected, [u]: nid };
labels = { ...labels, [u]: nlab };
notify();
}

export function useMpickOpen(): string | null {
  return useSyncExternalStore(subscribeMpickUi, getMpickOpen, getMpickOpen);
}

export function useMpickQ(uid: string): string {
  return useSyncExternalStore(
subscribeMpickUi,
    () => getMpickQ(uid),
    () => getMpickQ(uid),
  );
}

export function useMpickSelected(uid: string): { id: string; label: string } {
  const id = uid || 'x';
  return useSyncExternalStore(
subscribeMpickUi,
    () => snapFor(id).s,
    () => snapFor(id).s,
  );
}

export function getMpickCount(uid: string): string {
  return counts[uid || 'x'] ?? '';
}

export function setMpickCount(uid: string, text: string): void {
  const id = uid || 'x';
  const next = typeof text === 'string' ? text : '';
  if ((counts[id] ?? '') === next) return;
counts = { ...counts, [id]: next };
notify();
}

export function useMpickCount(uid: string): string {
  const id = uid || 'x';
  return useSyncExternalStore(
subscribeMpickUi,
    () => getMpickCount(id),
    () => getMpickCount(id),
  );
}

export function getMpickSaved(uid: string): boolean {
  return saved[uid || 'x'] === true;
}

function setSaved(id: string, on: boolean): void {
  if ((saved[id] === true) === on) return;
saved = { ...saved, [id]: on };
notify();
}

export function flashMpickSaved(uid: string, ms = 1600): void {
  const id = uid || 'x';
  const prev = savedTimers.get(id);
  if (prev) clearTimeout(prev);
setSaved(id, true);
savedTimers.set(
id,
setTimeout(() => {
savedTimers.delete(id);
setSaved(id, false);
    }, ms),
  );
}

export function useMpickSaved(uid: string): boolean {
  const id = uid || 'x';
  return useSyncExternalStore(
subscribeMpickUi,
    () => getMpickSaved(id),
    () => getMpickSaved(id),
  );
}

function curNav(uid: string): MpickNav {
  const n = nav[uid];
  return n ? { prov: n.prov, fam: n.fam } : { ...EMPTY_N };
}

export function getMpickNav(uid: string): MpickNav {
  return curNav(uid || 'x');
}

export function setMpickNav(uid: string, patch: Partial<MpickNav>): MpickNav {
  const id = uid || 'x';
  const next: MpickNav = {
prov: typeof patch.prov === 'string' ? patch.prov : curNav(id).prov,
fam: typeof patch.fam === 'string' ? patch.fam : curNav(id).fam,
  };
  const prev = nav[id];
  if (prev && prev.prov === next.prov && prev.fam === next.fam) return curNav(id);
nav = { ...nav, [id]: next };
notify();
  return curNav(id);
}

export function __resetMpickUiForTests(seed?: Record<string, MpickFilters>): void {
filters = seed ? { ...seed } : {};
nav = {};
queries = {};
openUid = null;
selected = {};
labels = {};
counts = {};
saved = {};
savedTimers.forEach((t) => clearTimeout(t));
savedTimers.clear();
ver++;
snapCache.clear();
listeners.clear();
}
