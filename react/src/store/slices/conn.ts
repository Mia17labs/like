import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

export interface Conn {
anymail?: string; apiBase?: string; apollo?: string; brandfetch?: string;
builtwith?: string; clearbit?: string; custom?: string; customBaseUrl?: string;
customModel?: string; elevenKey?: string; emailJsKey?: string;
emailJsService?: string; emailJsTemplate?: string; emailUrl?: string;
foursquare?: string; gemini?: string; google?: string; googlePlaces?: string;
hunter?: string; huggingface?: string; iplogger?: string; mistral?: string;
mistralCurated?: unknown; openai?: string; openaiTtsKey?: string;
opencodePass?: string; opencodeUrl?: string; opencodeUser?: string;
opencodego?: string; openrouter?: string; orcarouter?: string;
places?: string; qwen?: string; shopifyShop?: string; shopifyToken?: string;
tgBotToken?: string; tgDefaultChat?: string;   tripadvisor?: string; waApiVersion?: string; waBusinessId?: string;
waPhoneId?: string; waTemplate?: string; waToken?: string; waUrl?: string;
wappalyzer?: string; wooKey?: string; wooSecret?: string; wooUrl?: string;
yelp?: string;
geoNominatim?: boolean; geoOpenMeteo?: boolean; geoPlaces?: boolean; geoPlacesOff?: boolean;
mistralEu?: boolean; opencodeOn?: boolean; pollinationsEnabled?: boolean;
puterEnabled?: boolean;
  [k: string]: unknown;
}

function norm(c: unknown): Conn {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return {};
  const out = { ...c } as Conn & Record<string, unknown>;
  if (typeof out.opencodezen === 'string' && out.opencodezen && typeof out.opencodego !== 'string') out.opencodego = out.opencodezen;
  delete out.opencodezen;
  return out;
}

function readInitial(): Conn {
  try {
    const s = mirrorS();
    if (s && s.conn && typeof s.conn === 'object') return norm(s.conn);
  } catch {
    /* noop */
  }
  return {};
}

let value: Conn = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.conn = { ...value };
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

function same(a: Conn, b: Conn): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getConn(): Conn {
  return { ...value };
}

export function setConnSlice(patch: Partial<Conn>): Conn {
  const v = norm({ ...value, ...(patch || {}) });
  if (same(v, value)) {
mirror();
    return getConn();
  }
value = v;
mirror();
notify();
  return getConn();
}

export function replaceConnSlice(next: Conn): Conn {
  const v = norm(next);
  if (same(v, value)) {
mirror();
    return getConn();
  }
value = v;
mirror();
notify();
  return getConn();
}

export function deleteConnKey(id: string): Conn {
  if (typeof id !== 'string' || !id || !(id in value)) {
mirror();
    return getConn();
  }
  const v = { ...value };
  delete v[id];
value = v;
mirror();
notify();
  return getConn();
}

export function syncConnFromS(): Conn {
  try {
    const s = mirrorS();
    if (s && s.conn && typeof s.conn === 'object') {
      const cur = norm(s.conn);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getConn();
    }
    if (s && !s.conn) {
mirror();
      return getConn();
    }
  } catch {
    /* noop */
  }
  return getConn();
}

export function subscribeConn(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapRef: Conn | null = null;
let snapSrc: Conn | null = null;

export function getConnSnapshot(): Conn {
  const cur = value;
  if (snapSrc !== cur || snapRef === null) {
snapSrc = cur;
snapRef = { ...cur };
  }
  return snapRef;
}

export function useConn(): Conn {
  return useSyncExternalStore(subscribeConn, getConnSnapshot, getConnSnapshot);
}

export function __resetConnForTests(seed?: Conn): void {
value = norm(seed || {});
listeners.clear();
mirror();
}
