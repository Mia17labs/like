import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';
import { markBizDirty } from '../../lib/team-leads';

export interface BizSignals {
resenas: number | null;
cercania: number | null;
ficha: number | null;
social: number | null;
demanda: number | null;
}
import { toast } from '../../lib/dom';

export interface BizItem {
id?: string;
name?: string;
sector?: string;
city?: string;
country?: string;
reviews?: number | null;
rating?: number | null; 
dist?: number | null;
phone?: string;
priceLevel?: number;
openNow?: boolean | null;
mapsUri?: string;
businessStatus?: string;
source?: string;
signals?: BizSignals;
stage?: string;
lang?: string;
setup?: number;
mrr?: number;
counted?: boolean;
prob?: number | null;
ratingAvg?: number | null;
ownerId?: string;
ownerName?: string;

foundBy?: string;
lat?: number;
lng?: number;
email?: string;
website?: string;
placeId?: string;
sources?: Record<string, unknown>;
nextFollowAt?: number;
_enrichSel?: boolean;

web?: string;
url?: string;
websiteUri?: string;
n?: string;
locality?: string;
cc?: string;
category?: string;
type?: string;
nationalPhoneNumber?: string;
internationalPhone?: string;
address?: string;
formattedAddress?: string;
types?: string[];
primaryType?: string;
reservable?: boolean;
hours?: string;
photos?: unknown[];

socialLinks?: Record<string, string>;
socialAi?: { model?: string; provider?: string; at?: number; sources?: string[] };
editorialSummary?: string;
score?: unknown;
scoreSource?: unknown;
scoreDetail?: unknown;
propStatus?: string;
deep?: { multi?: unknown[] | null; brandDossier?: unknown; [k: string]: unknown };
note?: string;
followNote?: string;

notes?: string;

prototype?: string;
dna?: { [k: string]: unknown };
updated?: number;
ts?: number;
}

export type Biz = BizItem[];

function norm(b: unknown): Biz {
  if (!Array.isArray(b)) return [];
  return b.slice();
}

function readInitial(): Biz {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.biz)) return norm(s.biz);
  } catch {
    /* noop */
  }
  return [];
}

let value: Biz = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
  try {
    const s = mirrorS();
    if (s) s.biz = value.slice();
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

function same(a: Biz, b: Biz): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function getBiz(): Biz {
  return value.slice();
}

export function setBizSlice(next: Biz): Biz {
  const v = norm(next);
  if (same(v, value)) {
mirror();
    return getBiz();
  }
value = v;
mirror();
notify();
  
  try {
markBizDirty(v);
  } catch { /* noop */ }
  return getBiz();
}

const BIZ_MEM_CAP = 500;

function notifyBizCapReached(count: number): void {
  try {
toast(`Cartera llena: ${count} ${count === 1 ? 'elemento' : 'elementos'} no se ${count === 1 ? 'añadió' : 'añadieron'}`, 'warn');
  } catch {
    /* noop */
  }
}

export function pushBizSlice(...items: BizItem[]): Biz {
  if (!items.length) {
mirror();
    return getBiz();
  }
  const availableSpace = BIZ_MEM_CAP - value.length;
  if (availableSpace <= 0) {
notifyBizCapReached(items.length);
    return getBiz();
  }
  const accepted = items.slice(0, availableSpace);
  const rejected = items.length - accepted.length;

  const cat = value.concat(accepted);
value = cat;
mirror();
notify();
  
  try {
markBizDirty(accepted);
  } catch { /* noop */ }

  if (rejected > 0) {
notifyBizCapReached(rejected);
  }

  return getBiz();
}

export function unshiftBizSlice(item: BizItem): Biz {
  const availableSpace = BIZ_MEM_CAP - value.length;
  if (availableSpace <= 0) {
notifyBizCapReached(1);
    return getBiz();
  }
  const cat = [item].concat(value);
value = cat;
mirror();
notify();
  try {
markBizDirty(item);
  } catch { /* noop */ }
  return getBiz();
}

export function touchBizSlice(): Biz {
mirror();
notify();
  return getBiz();
}

export function syncBizFromS(): Biz {
  try {
    const s = mirrorS();
    if (s && Array.isArray(s.biz)) {
      const cur = norm(s.biz);
      if (!same(cur, value)) {
value = cur;
notify();
      }
      return getBiz();
    }
    if (s && !s.biz) {
mirror();
      return getBiz();
    }
  } catch {
    /* noop */
  }
  return getBiz();
}

export function subscribeBiz(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: Biz | undefined = undefined;

export function getBizSnapshot(): Biz {
  if (!snapHas || snapSrc !== value) {
snapSrc = value;
snapHas = true;
snapRef = getBiz();
  }
  return snapRef as Biz;
}

export function useBiz(): Biz {
  return useSyncExternalStore(subscribeBiz, getBizSnapshot, getBizSnapshot);
}

export function __resetBizForTests(seed?: Biz): void {
value = norm(seed === undefined ? [] : seed);
listeners.clear();
mirror();
}
