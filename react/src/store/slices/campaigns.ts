import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface CampaignItem {
id?: string;
typeId?: string;
title?: string;
bizId?: string | null;
budget?: number;
days?: number;
channel?: string;
notes?: string;
status?: string;
plan?: string;
created?: number;
}

function norm(list: unknown): CampaignItem[] {
  if (!Array.isArray(list)) return [];
  return list.filter((t) => t && typeof t === 'object').map((t) => ({ ...t }));
}

function readInitial(): CampaignItem[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.campaigns)) return norm(s.campaigns);
  } catch {
    /* noop */
  }
  return [];
}

let value: CampaignItem[] = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.campaigns = value.map((t) => ({ ...t }));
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

function same(a: CampaignItem[], b: CampaignItem[]): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getCampaigns(): CampaignItem[] {
  return value.map((t) => ({ ...t }));
}

export function setCampaignsSlice(list: CampaignItem[]): CampaignItem[] {
  const v = norm(list);
  if (same(v, value)) { mirror(); return getCampaigns(); }
value = v;
mirror();
notify();
  return getCampaigns();
}

export function addCampaignSlice(t: CampaignItem): CampaignItem[] {
  const v = [{ ...(t || {}) }, ...value].slice(0, 200);
value = v;
mirror();
notify();
  return getCampaigns();
}

export function patchCampaignSlice(id: string, patch: CampaignItem): boolean {
  let found = false;
  const v = value.map((t) => {
    if (String(t.id) === String(id)) {
found = true;
      return { ...t, ...patch };
    }
    return t;
  });
  if (!found) return false;
value = v;
mirror();
notify();
  return true;
}

export function deleteCampaignSlice(id: string): boolean {
  const v = value.filter((t) => String(t.id) !== String(id));
  if (v.length === value.length) { mirror(); return false; }
value = v;
mirror();
notify();
  return true;
}

export function syncCampaignsFromS(): CampaignItem[] {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.campaigns)) {
      const cur = norm(s.campaigns);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getCampaigns();
    }
    if (s && !s.campaigns) {
mirror();
      return getCampaigns();
    }
  } catch {
    /* noop */
  }
  return getCampaigns();
}

export function subscribeCampaigns(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: CampaignItem[] | undefined = undefined;

export function getCampaignsSnapshot(): CampaignItem[] {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getCampaigns();
  }
  return snapRef as CampaignItem[];
}

export function useCampaigns(): CampaignItem[] {
  return useSyncExternalStore(subscribeCampaigns, getCampaignsSnapshot, getCampaignsSnapshot);
}

export function __resetCampaignsForTests(seed?: CampaignItem[]): void {
value = norm(seed || []);
listeners.clear();
mirror();
}
