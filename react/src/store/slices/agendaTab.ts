import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string {
  try {
    const s = mirrorS();
    return (s && typeof s.agendaTab === 'string' && s.agendaTab) || 'hoy';
  } catch {
    return 'hoy';
  }
}

let value: string = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.agendaTab = value;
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

export function getAgendaTab(): string {
  return value;
}

export function setAgendaTabSlice(t: unknown): string {
  const next = typeof t === 'string' && t ? t : value;
  if (next === value) { mirror(); return value; } 
value = next;
mirror();
notify();
  return value;
}

export function syncAgendaTabFromS(): string {
  try {
    const s = mirrorS();
    const cur = (s && typeof s.agendaTab === 'string' && s.agendaTab) || 'hoy';
    if (cur === value) return value;
value = cur;
notify();
  } catch {
    /* noop */
  }
  return value;
}

export function subscribeAgendaTab(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useAgendaTab(): string {
  return useSyncExternalStore(subscribeAgendaTab, getAgendaTab, getAgendaTab);
}

export function __resetAgendaTabForTests(seed?: string): void {
value = typeof seed === 'string' && seed ? seed : 'hoy';
listeners.clear();
mirror();
}
