import type { ActName } from '../../lib/actNames';
import type { MockProd, ShopProd } from './genera';
import { setShopMockViewSlice as _setShopMockViewSlice, setShopFbViewSlice as _setShopFbViewSlice, setShopProdsViewSlice as _setShopProdsViewSlice } from '../../store/slices/misc';
import { getShop, syncShopFromS } from '../../store/slices/commerce';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import { setShopUiSlice } from '../../store/slices/shopUi';
import { setBodyFlag } from '../../store/slices/bodyFlags';
import { safeCatch } from '../../lib/utils';

import { apiIsConnectedData as apiIsConnected } from '../sistema/connect-run';

import { showView } from '../sistema/hub-run';
import { toast, $, openExternal } from '../../lib/dom';
import { resolveAct } from '../../lib/events';
import { shopPickPlatData, shopifyAdminBaseData, wooAdminBaseData, shopifyNavPathData, wooNavPathData, shopGenerateHeadlessData, shopProvUrlData } from './shops-run';

export interface Plat {
plat: string;
brand?: string;
name: string;
desc: string;
}

export const PLATS: Plat[] = [
  { plat: 'standalone', name: 'Standalone', desc: 'HTML store · generate & export' },
  { plat: 'shopify', brand: 'shopify', name: 'Shopify', desc: 'Real admin · products & orders' },
  { plat: 'woo', brand: 'woo', name: 'WooCommerce', desc: 'WordPress admin · WC panels' },
  { plat: 'medusa', name: 'Headless', desc: 'API storefront shell' },
];

export const SHOPIFY_NAV = ['home', 'products', 'orders', 'customers', 'analytics', 'settings'];
export const SHOPIFY_LBL = ['Home', 'Products', 'Orders', 'Customers', 'Analytics', 'Settings'];
export const WOO_NAV = ['home', 'products', 'orders', 'customers', 'analytics', 'settings'];
export const WOO_LBL = ['Dashboard', 'Products', 'Orders', 'Customers', 'Analytics', 'Settings'];

export function pickShopPlat(p: string): void {

  try {
shopPickPlat(p, null);
  } catch {
    /* noop */
  }
}

export function callShop(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

export function shopMockState(v: unknown): MockProd[] | null {
  if (!v || typeof v !== 'object') return null;
  const list = (v as { prods?: unknown }).prods;
  if (!Array.isArray(list)) return null;
  return list.filter((p): p is MockProd => !!p && typeof p === 'object');
}
export function shopProdsState(v: unknown): { board: string; prods: ShopProd[] } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { board?: unknown; prods?: unknown };
  if (typeof o.board !== 'string' || !Array.isArray(o.prods)) return null;
  return { board: o.board, prods: o.prods.filter((p): p is ShopProd => !!p && typeof p === 'object') };
}

export function showShopMock(prods: MockProd[]): void {
_setShopMockViewSlice({ prods: prods.filter((p) => !!p && typeof p === 'object') });
}
export function showShopsFb(): void {
_setShopFbViewSlice(true);
}
export function showShopProds(boardId: string, listId: string, prods: ShopProd[]): void {

  void listId;

  if (!boardId) return;
_setShopProdsViewSlice({ board: boardId, prods: prods.filter((p) => !!p && typeof p === 'object') });
}

export function shopConn() {
    try { syncConnFromS(); } catch { /* noop */ }
    try { return getConn() || {}; } catch { return {}; }
}
export function shopState() {
    try { syncShopFromS(); } catch { /* noop */ }
    try { return getShop() || {}; } catch { return {}; }
}

export function shopPickPlat(p: string, btn: Element | null) {
    void btn;
shopPickPlatData(p);
}

export function shopifyAdminBase() {
    return shopifyAdminBaseData();
}
export function shopifyOpenAdmin(path?: string) {

openExternal(shopifyAdminBase() + (path || ''));
}
export function shopifyNav(section?: string, btn?: Element | null) {

    void btn;
shopifyOpenAdmin(shopifyNavPathData(section));
}
export function shopifyRefreshUI() {
    const c = shopConn();

setShopUiSlice({ nativeShopify: (apiIsConnected('shopify') && c.shopifyShop) ? c.shopifyShop : 'not connected' });
}

export function wooAdminBase() {
    return wooAdminBaseData();
}
export function wooOpenAdmin(path?: string) {
    const base = wooAdminBase();
    if (!base) {
toast('Connect WooCommerce URL in Connections', 'warn');
showView('connect');
        return;
    }

openExternal(base + (path || ''));
}
export function wooNav(section?: string, btn?: Element | null) {

    void btn;
wooOpenAdmin(wooNavPathData(section));
}
export function wooRefreshUI() {
    const c = shopConn();

setShopUiSlice({ nativeWoo: (apiIsConnected('woo') && c.wooUrl) ? c.wooUrl : 'not connected' });
}

export function shopGenerateHeadless() {
    const html = shopGenerateHeadlessData(
        (($('#headlessName') as HTMLInputElement | null)?.value) || undefined,
        (($('#headlessApi') as HTMLInputElement | null)?.value) || undefined);

setShopUiSlice({ headlessHtml: html, headlessStatus: 'Shell ready' });
}

let _shopPopup: Window | null = null;

function _openShopWin(url: string, expanded: boolean): void {
    try {
        const ref = window.open(url, 'mialike_shop_workspace', _shopPopupFeatures(expanded));
        if (ref)
_shopPopup = ref;
    }
    catch {
        /* */
    }
    try {
        if (_shopPopup && !_shopPopup.closed && typeof _shopPopup.focus === 'function')
_shopPopup.focus();
    }
    catch {
        /* */
    }
}
export function _shopPopupFeatures(expanded: boolean) {
    const w = expanded ? Math.min(screen.availWidth - 40, 1280) : 980;
    const h = expanded ? Math.min(screen.availHeight - 60, 900) : 720;
    const left = Math.max(0, Math.floor((screen.availWidth - w) / 2));
    const top = Math.max(0, Math.floor((screen.availHeight - h) / 2));
    return 'popup=yes,noopener=yes,width=' + w + ',height=' + h + ',left=' + left + ',top=' + top + ',scrollbars=yes,resizable=yes';
}

export function shopProvOpen(kind: string) {
    const sh = shopState();
kind = kind || String(sh.plat || 'shopify');
    const url = shopProvUrlData(kind);
_openShopWin(url, false);

setShopUiSlice({ provWin: { active: true, kind } });
    const frame = (document.getElementById('shopProvFrame') as HTMLElement);
    if (frame) {
frame.removeAttribute('src');
frame.hidden = true;
    }
    const fb = (document.getElementById('shopProvFallback') as HTMLElement);
    if (fb) {
showShopsFb();
    }
toast('Store workspace window open');
}
export function shopProvExpand() {
    const sh = shopState();
    let url: string = String(sh._provUrl || '');
    if (!url) {
shopProvOpen(String(sh.plat || 'shopify'));
url = String(sh._provUrl || '');
    }
    if (!url)
        return;
    try {
        if (_shopPopup && !_shopPopup.closed && typeof _shopPopup.close === 'function')
_shopPopup.close();
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'shops');
    }
_openShopWin(url, true);
toast('Workspace enlarged');
}
export function shopProvExternal() {
    const sh = shopState();
    let url: string = String(sh._provUrl || '');
    if (!url) {
shopProvOpen(String(sh.plat || 'shopify'));
url = String(sh._provUrl || '');
    }
    if (url)

openExternal(url);
}
export function shopProvCloseWin() {
    try {
        if (_shopPopup && !_shopPopup.closed && typeof _shopPopup.close === 'function')
_shopPopup.close();
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'shops');
    }
_shopPopup = null;

setShopUiSlice({ provWin: null });
setBodyFlag('prov-win-expanded', false);
    const frame = (document.getElementById('shopProvFrame') as HTMLElement);
    if (frame) {
frame.removeAttribute('src');
frame.hidden = true;
    }
}
