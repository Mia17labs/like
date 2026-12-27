import { useSyncExternalStore } from 'react';

export interface ShopProvWin {
active: boolean;
kind: string;
}

export interface ShopUiState {
liveText: string;
liveCls: string;
shop: string;
shopifyCount: string;
wooCount: string;
attach: string;
provWin: ShopProvWin | null;

nativeShopify: string;
nativeWoo: string;

previewMode: 'mock' | 'iframe';
previewHero: string;
headlessStatus: string;
headlessHtml: string;
}

const EMPTY: ShopUiState = { liveText: '', liveCls: '', shop: '', shopifyCount: '', wooCount: '', attach: '', provWin: null, nativeShopify: '', nativeWoo: '', previewMode: 'mock', previewHero: '', headlessStatus: '', headlessHtml: '' };
let state: ShopUiState = { ...EMPTY, provWin: null };
const listeners = new Set<() => void>();

function notify(): void {
listeners.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

export function getShopUi(): ShopUiState {
  return state;
}

export function setShopUiSlice(patch: Partial<Omit<ShopUiState, 'provWin'>> & { provWin?: ShopProvWin | null }): ShopUiState {
  const next: ShopUiState = {
liveText: typeof patch.liveText === 'string' ? patch.liveText : state.liveText,
liveCls: typeof patch.liveCls === 'string' ? patch.liveCls : state.liveCls,
shop: typeof patch.shop === 'string' ? patch.shop : state.shop,
shopifyCount: typeof patch.shopifyCount === 'string' ? patch.shopifyCount : state.shopifyCount,
wooCount: typeof patch.wooCount === 'string' ? patch.wooCount : state.wooCount,
attach: typeof patch.attach === 'string' ? patch.attach : state.attach,
provWin: patch.provWin !== undefined ? patch.provWin : state.provWin,
nativeShopify: typeof patch.nativeShopify === 'string' ? patch.nativeShopify : state.nativeShopify,
nativeWoo: typeof patch.nativeWoo === 'string' ? patch.nativeWoo : state.nativeWoo,
previewMode: patch.previewMode === 'iframe' || patch.previewMode === 'mock' ? patch.previewMode : state.previewMode,
previewHero: typeof patch.previewHero === 'string' ? patch.previewHero : state.previewHero,
headlessStatus: typeof patch.headlessStatus === 'string' ? patch.headlessStatus : state.headlessStatus,
headlessHtml: typeof patch.headlessHtml === 'string' ? patch.headlessHtml : state.headlessHtml,
  };
  if (
next.liveText === state.liveText && next.liveCls === state.liveCls && next.shop === state.shop &&
next.shopifyCount === state.shopifyCount && next.wooCount === state.wooCount && next.attach === state.attach &&
JSON.stringify(next.provWin) === JSON.stringify(state.provWin) &&
next.nativeShopify === state.nativeShopify && next.nativeWoo === state.nativeWoo &&
next.previewMode === state.previewMode && next.previewHero === state.previewHero &&
next.headlessStatus === state.headlessStatus && next.headlessHtml === state.headlessHtml
  ) return state;
state = next;
notify();
  return state;
}

export function subscribeShopUi(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

export function useShopUi(): ShopUiState {
  return useSyncExternalStore(subscribeShopUi, getShopUi, getShopUi);
}

export function __resetShopUiForTests(seed?: Partial<ShopUiState>): void {
state = {
liveText: seed && typeof seed.liveText === 'string' ? seed.liveText : '',
liveCls: seed && typeof seed.liveCls === 'string' ? seed.liveCls : '',
shop: seed && typeof seed.shop === 'string' ? seed.shop : '',
shopifyCount: seed && typeof seed.shopifyCount === 'string' ? seed.shopifyCount : '',
wooCount: seed && typeof seed.wooCount === 'string' ? seed.wooCount : '',
attach: seed && typeof seed.attach === 'string' ? seed.attach : '',
provWin: seed && seed.provWin !== undefined ? seed.provWin : null,
nativeShopify: seed && typeof seed.nativeShopify === 'string' ? seed.nativeShopify : '',
nativeWoo: seed && typeof seed.nativeWoo === 'string' ? seed.nativeWoo : '',
previewMode: seed && (seed.previewMode === 'iframe' || seed.previewMode === 'mock') ? seed.previewMode : 'mock',
previewHero: seed && typeof seed.previewHero === 'string' ? seed.previewHero : '',
headlessStatus: seed && typeof seed.headlessStatus === 'string' ? seed.headlessStatus : '',
headlessHtml: seed && typeof seed.headlessHtml === 'string' ? seed.headlessHtml : '',
  };
listeners.clear();
}
