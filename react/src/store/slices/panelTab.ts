import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string {
  try {
    const s = mirrorS();
    return (s && typeof s.panelTab === 'string' && s.panelTab) || 'top';
  } catch {
    return 'top';
  }
}

let value: string = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.panelTab = value;
  } catch {
    /* noop */
  }
}

export function getPanelTab(): string {
  return value;
}

export function setPanelTabSlice(tab: unknown): string {
  const next = typeof tab === 'string' && tab ? tab : value;
  if (next === value) { mirror(); return value; } 
value = next;
mirror();
listeners.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
  return value;
}

export function subscribePanelTab(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function usePanelTab(): string {
  return useSyncExternalStore(subscribePanelTab, getPanelTab, getPanelTab);
}

export function __resetPanelTabForTests(seed?: string): void {
value = typeof seed === 'string' && seed ? seed : 'top';
listeners.clear();
mirror();
}
