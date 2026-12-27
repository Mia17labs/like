import type { ActName } from '../../lib/actNames';
import { getShop, setShopSlice, syncShopFromS } from '../../store/slices/commerce';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import { getTerm, syncTermFromS } from '../../store/slices/term';

import { toast as toastDirect, esc as escDirect } from '../../lib/dom';

import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, fetchWithTimeout as fetchWithTimeoutDirect, errText as errTextH } from '../../lib/utils';
import { provJson as provJsonDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';
import { apiIsConnectedData as apiIsConnectedDirect } from '../sistema/connect-run';
import { storeGet as storeGetDirect } from '../../lib/persist';

import { resolveAct } from '../../lib/events';
function viewFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* sin vista: se omite el render */ }
  return null;
}

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

function conn() {
  try {
syncConnFromS();
  } catch (e) {
safeCatchDirect(e, 'shops');
  }
  try {
    return getConn() || {};
  } catch (e) {
safeCatchDirect(e, 'shops');
    return {};
  }
}

function shop() {
  try {
syncShopFromS();
  } catch (e) {
safeCatchDirect(e, 'shops');
  }
  try {
    return getShop() || {};
  } catch (e) {
safeCatchDirect(e, 'shops');
    return {};
  }
}

function httpsPage(): boolean {
  try {
    const loc = (globalThis).location;
    if (typeof loc !== 'undefined' && loc && loc.protocol === 'https:') return true;
  } catch {
    /* noop */
  }
  return false;
}

async function httpGuard(url: string, opts?: RequestInit, ms?: number) {
  return fetchWithTimeoutDirect(url, opts, ms);
}

function connectedOf(id?: unknown): boolean {
  try {
    return !!apiIsConnectedDirect(id as string);
  } catch (e) {
safeCatchDirect(e, 'shops');
    return false;
  }
}

export function shopPickPlatData(p?: unknown): string {
  const plat = (p as string) || 'standalone';
  try {
setShopSlice({ plat: plat });
  } catch (e) {
safeCatchDirect(e, 'shops');
  }
  try {
    if (plat === 'standalone') { const f = viewFn('shopRenderMock'); if (f) f(); }
    if (plat === 'shopify') { const f = viewFn('shopifyRefreshUI'); if (f) f(); }
    if (plat === 'woo') { const f = viewFn('wooRefreshUI'); if (f) f(); }
  } catch (e) {
safeCatchDirect(e, 'shops');
  }
  return plat;
}

export function shopifyAdminBaseData(shop?: unknown): string {
  let s: unknown = shop !== undefined ? shop : conn().shopifyShop || '';
  if (!s) return 'https://admin.shopify.com';
s = String(s).replace(/^https?:\/\//i, '').replace(/\/$/, '').replace(/\.myshopify\.com$/i, '');
  return 'https://admin.shopify.com/store/' + s;
}

export function wooAdminBaseData(url?: unknown): string {
  const u: unknown = url !== undefined ? url : conn().wooUrl || '';
  if (!u) return '';
  return String(u).replace(/\/$/, '') + '/wp-admin';
}

export function shopifyNavPathData(section?: unknown): string {
  const map: Record<string, string> = { home: '', products: '/products', orders: '/orders', customers: '/customers', analytics: '/analytics', settings: '/settings/general' };
  return map[section as string] || '';
}

export function wooNavPathData(section?: unknown): string {
  const map: Record<string, string> = {
home: '/admin.php?page=wc-admin',
products: '/edit.php?post_type=product',
orders: '/admin.php?page=wc-orders',
customers: '/admin.php?page=wc-admin&path=%2Fcustomers',
analytics: '/admin.php?page=wc-admin&path=%2Fanalytics/overview',
settings: '/admin.php?page=wc-settings' };
  return map[section as string] || '';
}

export function shopGenerateHeadlessData(name?: unknown, api?: unknown): string {
  const n = name || 'Headless store';

  const a = api || '';
  const html = '<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>' + escDirect(n) + '</title><style>body{margin:0;font-family:system-ui;background:#050505;color:#eee}header{padding:32px;border-bottom:1px solid #222}main{padding:24px;max-width:900px;margin:0 auto}.card{border:1px solid #333;border-radius:12px;padding:16px;margin:12px 0;background:#111}code{color:#8cf}</style></head><body><header><h1>' + escDirect(n) + '</h1><p>Headless shell · API <code>' + escDirect(a) + '</code></p></header><main><div class="card"><b>Next</b><p>Wire fetch to your commerce API for products and checkout.</p></div></main></body></html>';
  try {
setShopSlice({ html: html });
  } catch (e) {
safeCatchDirect(e, 'shops');
  }
persistNow();
toastDirect('Headless shell generated');
  return html;
}

export function shopParseProductsData(text?: unknown): { name: string; price: string }[] {
  return String(text || '').split('\n').map(function (line: string) {
    const p = line.split('·');
    return { name: (p[0] || '').trim(), price: (p[1] || '').trim() };
  }).filter(function (x) {
    return x.name;
  });
}

export function shopBuildHtmlData(args?: { name?: string; niche?: string; style?: string; plat?: string; prods?: { name: string; price: string }[] }): string {
  const name = (args && args.name) || 'Store';
  const niche = (args && args.niche) || '';
  const style = (args && args.style) || 'minimal';
  const plat = (args && args.plat) || shop().plat || 'standalone';
  const prods = (args && args.prods) || [];
  const bg = style === 'dark' ? '#0a0a0a' : style === 'bold' ? '#1a0533' : '#f7f7f5';
  const fg = style === 'dark' || style === 'bold' ? '#f5f5f5' : '#111';
  const cards = prods.map(function (p) {
    return '<article class="p"><div class="ph"></div><h3>' + escDirect(p.name) + '</h3><p>' + escDirect(p.price || '') + '</p><button>Add</button></article>';
  }).join('') || '<article class="p"><h3>Sample</h3></article>';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>' +
escDirect(name) + '</title><style>body{margin:0;font-family:system-ui,sans-serif;background:' +
bg + ';color:' +
fg + '}header{padding:40px 24px;text-align:center;border-bottom:1px solid rgba(127,127,127,.25)}header span{opacity:.6;font-size:13px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px;padding:24px;max-width:1000px;margin:0 auto}.p{border:1px solid rgba(127,127,127,.25);border-radius:14px;padding:14px;background:rgba(127,127,127,.06)}.ph{height:120px;border-radius:10px;background:rgba(127,127,127,.15);margin-bottom:10px}button{border:0;border-radius:10px;padding:8px 12px;background:#3b9eff;color:#fff;font-weight:700;cursor:pointer}.tag{display:inline-block;margin-top:8px;font-size:11px;opacity:.55}</style></head><body><header><h1>' +
escDirect(name) + '</h1><div>' +
escDirect(niche) + '</div><div class="tag">' +
escDirect(plat) + ' · MiaLike</div></header><div class="grid">' +
cards + '</div></body></html>';
}

export function commerceApiBaseData(): string {
  try {
    const c = conn();
    let b = (c && c.apiBase) || '';
    if (!b) {
      try {
b = storeGetDirect('mialike.apiBase', '') || '';
      } catch (e) {
safeCatchDirect(e, 'shops');
      }
    }
    
b = String(b || '').trim().replace(/\/$/, '');
    return b;
  } catch {
    return '';
  }
}

export function commerceApiBaseOrThrowData(): string {
  const b = commerceApiBaseData();
  if (b) return b;
  const msg = 'No hay backend de tiendas disponible: en modo servidor van por el Servidor (Vault); en modo local, solo con tu propio backend (Connections → apiBase).';
toastDirect(msg, 'warn');
  throw new Error(msg);
}

interface _ShopResp { shop?: { name?: unknown }; error?: unknown; message?: unknown; errors?: unknown[]; products?: _ShopRaw[]; created?: unknown[] }
export async function commerceFetchData(path?: unknown, body?: unknown): Promise<_ShopResp> {
  const base = commerceApiBaseOrThrowData();
  const url = base + '/api/commerce' + String(path);
  if (httpsPage() && /^http:\/\/(127\.0\.0\.1|localhost)/i.test(base)) {
    const mix = 'apiBase apunta a HTTP local bajo página HTTPS — el navegador puede bloquear la llamada. Usa un backend HTTPS o sirve la app en http://localhost.';
toastDirect(mix, 'warn');
    throw new Error(mix);
  }
  const r = await httpGuard(url, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(body || {}) }, 20000);
  const data = (await r.json().catch(function () {
    return {};
  })) as _ShopResp;
  if (!r.ok) throw new Error(String(data.error || data.message || 'HTTP ' + r.status));
  return data;
}

export async function shopifyDirectData(shop?: unknown, token?: unknown, path?: unknown, method?: unknown, body?: unknown): Promise<_ShopResp> {
  
  if (sbOnDirect()) {
    if (!shop) throw new Error('Connect Shopify first');
    const data = (await provJsonDirect({ provider: 'shopify', method: (String(method || 'GET') === 'POST' ? 'POST' : 'GET'), path: String(path), query: { _shop: String(shop) }, data: body ?? {} })) as _ShopResp;
    if ((data.errors && JSON.stringify(data.errors)) || data.error) throw new Error(String((data.errors && JSON.stringify(data.errors)) || data.error));
    return data;
  }
  if (!shop || !token) throw new Error('Connect Shopify first');
  if (!shop || !token) throw new Error('Connect Shopify first');
  let base = 'https://' + String(shop).replace(/^https?:\/\//i, '').replace(/\/$/, '');
  if (base.indexOf('.') < 0) base = 'https://' + String(shop) + '.myshopify.com';
  else if (base.indexOf('https://') !== 0) base = 'https://' + String(shop).replace(/^https?:\/\//i, '');
  const url = base + '/admin/api/2024-10' + String(path);
  const opts: { method: string; headers: Record<string, string>; body?: string } = { method: (method as string) || 'GET', headers: { 'X-Shopify-Access-Token': token as string, 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const r = await httpGuard(url, opts);
  const data = (await r.json().catch(function () {
    return {};
  })) as _ShopResp;
  if (!r.ok) throw new Error(String((data.errors && JSON.stringify(data.errors)) || data.error || 'HTTP ' + r.status + ' — if CORS, start backend proxy'));
  return data;
}

export async function testShopifyConnData(creds?: { shop?: string; token?: string }): Promise<{ ok: boolean; name?: string; direct?: boolean; error?: string }> {
  const c = conn();
  const shop = (creds && creds.shop) || c.shopifyShop || '';
  const token = (creds && creds.token) || c.shopifyToken || '';
  
  if (sbOnDirect()) {
    try {
      const d2 = await shopifyDirectData(shop, '', '/shop.json', 'GET');
toastDirect('Shopify OK (Servidor) · ' + (String((d2.shop && d2.shop.name) || '')));
      return { ok: true, name: String((d2.shop && d2.shop.name) || '') };
    } catch (e) {
toastDirect(errTextH(e), 'err');
      return { ok: false, error: errTextH(e) };
    }
  }
  try {
    try {
      const d = await commerceFetchData('/shopify/test', { shop, token });
toastDirect('Shopify OK · ' + (String((d.shop && d.shop.name) || 'store')));
      return { ok: true, name: String((d.shop && d.shop.name) || 'store') };
    } catch {
      const d2 = await shopifyDirectData(shop, token, '/shop.json', 'GET');
toastDirect('Shopify OK (direct) · ' + (String((d2.shop && d2.shop.name) || '')));
      return { ok: true, name: String((d2.shop && d2.shop.name) || ''), direct: true };
    }
  } catch (e) {
toastDirect(errTextH(e), 'err');
    return { ok: false, error: errTextH(e) };
  }
}

export async function testWooConnData(creds?: { url?: string; key?: string; secret?: string }): Promise<{ ok: boolean; error?: string }> {
  const c = conn();
  const url = (creds && creds.url) || c.wooUrl || '';
  
  if (sbOnDirect()) {
    try {
      if (!url) throw new Error('Falta la URL de la tienda');
      await provJsonDirect({ provider: 'woo', method: 'GET', path: '/data', query: { _base: String(url) } });
toastDirect('WooCommerce OK (Servidor)');
      return { ok: true };
    } catch (e) {
toastDirect(errTextH(e), 'err');
      return { ok: false, error: errTextH(e) };
    }
  }
  const key = (creds && creds.key) || c.wooKey || '';
  const secret = (creds && creds.secret) || c.wooSecret || '';
  try {
    await commerceFetchData('/woo/test', { url, key, secret });
toastDirect('WooCommerce OK');
    return { ok: true };
  } catch (e) {
toastDirect(errTextH(e) + ' · start backend if CORS', 'err');
    return { ok: false, error: errTextH(e) };
  }
}

export function shopActivePlatData(): string {
  return String(shop().plat || 'standalone');
}

interface _ShopProd { title?: string; price?: string }

interface _ShopRaw { title?: string; variants?: Array<{ price?: string }>; name?: string; regular_price?: string; price?: string }
export async function shopPullProductsData(): Promise<{ ok: boolean; products?: _ShopProd[]; board?: string; plat?: string; error?: string }> {
  const p = shopActivePlatData();
  try {
    let products: _ShopProd[] = [];
    let board = '';
    if (p === 'shopify') {
      if (!connectedOf('shopify')) {
toastDirect('Connect Shopify in Connections', 'warn');
        return { ok: false, plat: p, error: 'no-conn' };
      }
      const c = conn();
      
      if (sbOnDirect()) {
        const d = (await provJsonDirect({ provider: 'shopify', method: 'GET', path: '/products.json', query: { _shop: String(c.shopifyShop || ''), limit: 25 } })) as { products?: _ShopRaw[] };
        products = d.products || [];
      } else {
      try {
        const d = await commerceFetchData('/shopify/products', { shop: c.shopifyShop, token: c.shopifyToken, limit: 25 });
products = d.products || [];
      } catch {
        const d2 = await shopifyDirectData(c.shopifyShop, c.shopifyToken, '/products.json?limit=25', 'GET');
products = d2.products || [];
      }
      }
board = 'shopifyProductBoard';
products = products.map(function (x: _ShopRaw) {
        return { title: x.title, price: (x.variants && x.variants[0] && x.variants[0].price) || '' };
      });
toastDirect('Pulled ' + products.length);
    } else if (p === 'woo') {
      if (!connectedOf('woo')) {
toastDirect('Connect WooCommerce in Connections', 'warn');
        return { ok: false, plat: p, error: 'no-conn' };
      }
      const c = conn();
      
      if (sbOnDirect()) {
        const d = (await provJsonDirect({ provider: 'woo', method: 'GET', path: '/products', query: { _base: String(c.wooUrl || ''), per_page: 25 } })) as Array<{ name?: string; prices?: { price?: string }; price?: string }> | { products?: _ShopRaw[] };
        const arr = (Array.isArray(d) ? d : (d.products || [])) as Array<{ name?: string; title?: string; prices?: { price?: string }; price?: string }>;
        products = arr.map(function (x) {
          return { title: x.name || x.title, price: (x.prices && x.prices.price) || x.price || '' };
        });
      } else {
      const d = await commerceFetchData('/woo/products', { url: c.wooUrl, key: c.wooKey, secret: c.wooSecret, limit: 25 });
products = d.products || [];
      }
board = 'wooProductBoard';
products = products.map(function (x: _ShopRaw) {
        return { title: (x as _ShopRaw & { title?: string }).title || x.name, price: x.regular_price || x.price || '' };
      });
toastDirect('Pulled ' + products.length);
    } else {
toastDirect('Switch platform to Shopify or Woo', 'warn');
      return { ok: false, plat: p, error: 'no-plat' };
    }
    return { ok: true, products, board, plat: p };
  } catch (e) {
toastDirect(errTextH(e), 'err');
    return { ok: false, plat: p, error: errTextH(e) };
  }
}

export async function shopPushProductsData(catalog?: { name: string; price: string }[], niche?: string): Promise<{ ok: boolean; msg?: string; error?: string }> {
  const p = shopActivePlatData();
  const cat = catalog || [];
  if (!cat.length) {
toastDirect('Add products in the catalog fields', 'warn');
    return { ok: false, error: 'empty' };
  }
  try {
    if (p === 'shopify') {
      if (!connectedOf('shopify')) {
toastDirect('Connect Shopify first', 'warn');
        return { ok: false, error: 'no-conn' };
      }
      const c = conn();
      const payload = cat.map(function (x) {
        return { name: x.name, price: x.price, description: niche || '' };
      });
      try {
        const d = await commerceFetchData('/shopify/products/create', { shop: c.shopifyShop, token: c.shopifyToken, products: payload });
toastDirect('Shopify push done');
        return { ok: true, msg: 'Created ' + ((d.created && d.created.length) || 0) + ' · errors ' + ((d.errors && d.errors.length) || 0) };
      } catch {
        let ok = 0, fail = 0;
        for (let i = 0; i < payload.length; i++) {
          try {
            await shopifyDirectData(c.shopifyShop, c.shopifyToken, '/products.json', 'POST', {
product: {
title: payload[i].name,
body_html: payload[i].description || '',
status: 'active',
variants: [{ price: String(payload[i].price || '0').replace(/[^\d.,]/g, '').replace(',', '.') || '0' }] } });
ok++;
          } catch {
fail++;
          }
        }
toastDirect('Push finished · ' + ok + ' ok');
        return { ok: true, msg: 'Direct push · ok ' + ok + ' · fail ' + fail };
      }
    } else if (p === 'woo') {
      if (!connectedOf('woo')) {
toastDirect('Connect Woo first', 'warn');
        return { ok: false, error: 'no-conn' };
      }
      const c = conn();
      const d = await commerceFetchData('/woo/products/create', { url: c.wooUrl, key: c.wooKey, secret: c.wooSecret, products: cat });
toastDirect('Woo push done');
      return { ok: true, msg: 'Created ' + ((d.created && d.created.length) || 0) + ' · errors ' + ((d.errors && d.errors.length) || 0) };
    }
toastDirect('Use Shopify or Woo platform to push', 'warn');
    return { ok: false, error: 'no-plat' };
  } catch (e) {
toastDirect(errTextH(e), 'err');
    return { ok: false, error: errTextH(e) };
  }
}

export function shopGenerateData(args?: { name?: string; niche?: string; style?: string; prods?: { name: string; price: string }[] }): string {
  const html = shopBuildHtmlData({
name: (args && args.name) || 'Store',
niche: (args && args.niche) || '',
style: (args && args.style) || 'minimal',
plat: String(shop().plat || 'standalone'),
prods: (args && args.prods) || [] });
  try {
setShopSlice({ html: html });
  } catch (e) {
safeCatchDirect(e, 'shops');
  }
persistNow();
toastDirect('Store generated');
  return html;
}

export function shopProvUrlData(kind?: unknown): string {
  const k = kind || shop().plat || 'shopify';
  let url = '';
  if (k === 'shopify') {
    try {
url = shopifyAdminBaseData();
    } catch (e) {
safeCatchDirect(e, 'shops');
    }
    if (!url) url = 'https://admin.shopify.com';
  } else if (k === 'woo') {
    try {
url = wooAdminBaseData();
    } catch (e) {
safeCatchDirect(e, 'shops');
    }
    if (!url) url = 'https://wordpress.com/log-in';
  } else {
url = 'https://admin.shopify.com';
  }
  try {
setShopSlice({ _provUrl: url });
  } catch (e) {
safeCatchDirect(e, 'shops');
  }
  return url;
}

export function shopAttachUrlData(url?: unknown): boolean {
  const u = String(url || '').trim();
  if (!u) {
toastDirect('Paste store URL first', 'warn');
    return false;
  }
  try {
setShopSlice({ storeUrl: u });
  } catch (e) {
safeCatchDirect(e, 'shops');
  }
persistNow();
toastDirect('Store URL attached');
  return true;
}

export function shopModelData(): string {
  try {
syncShopFromS();
    const s = getShop() || {};
    if (s.model) return String(s.model);
  } catch (e) {
safeCatchDirect(e, 'shops');
  }
  try {
syncTermFromS();
    return (getTerm()?.model as string) || 'puter-auto';
  } catch (e) {
safeCatchDirect(e, 'shops');
    return 'puter-auto';
  }
}
