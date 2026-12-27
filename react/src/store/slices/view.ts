import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

function readInitial(): string {
  try {
    const s = mirrorS();
    return (s && typeof s.view === 'string' && s.view) || 'connect';
  } catch {
    return 'connect';
  }
}

let value: string = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.view = value;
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

export function getView(): string {
  return value;
}

export function syncViewFromS(): string {
  try {
    const s = mirrorS();
    if (s && typeof s.view === 'string' && s.view && KNOWN_VIEWS.has(s.view)) {
      if (s.view !== value) {
value = s.view;
notify();
      }
      return getView();
    }
    if (s && !s.view) {
mirror();
      return getView();
    }
  } catch {
    /* noop */
  }
  return getView();
}

const KNOWN_VIEWS: ReadonlySet<string> = new Set([
'connect', 'ia', 'tools', 'panel', 'agenda', 'pipeline', 'mapa', 'score',
'radar', 'prospectos', 'scanners', 'analisis', 'term', 'datos', 'webs', 'webbook', 'shops',
'media', 'bots', 'smm', 'smspool', 'taller', 'servicios', 'propuestas',
'campanas', 'entrega', 'auto', 'servicio', 'apps', 'osint', 'users',
'clientes', 'admin', 'guia', 'blockchain', 'cuenta',
]);

export function isKnownView(v: unknown): boolean {
  return typeof v === 'string' && KNOWN_VIEWS.has(v);
}

export function setViewSlice(v: unknown): string {
  const next = typeof v === 'string' && v ? v : value;
  if (!KNOWN_VIEWS.has(next)) { mirror(); return value; }
  if (next === value) { mirror(); return value; }
value = next;
mirror();
notify();
  return value;
}

export function subscribeView(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useView(): string {
  return useSyncExternalStore(subscribeView, getView, getView);
}

export function __resetViewForTests(seed?: string): void {
value = typeof seed === 'string' && seed ? seed : 'connect';
listeners.clear();
mirror();
}
