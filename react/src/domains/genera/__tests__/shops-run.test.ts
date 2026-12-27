import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));

const stub = vi.hoisted(() => ({
fwt: null as null | ((...a: any[]) => any),
conn: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/utils', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
fetchWithTimeout: (...a: any[]) => {
      if (stub.fwt) return stub.fwt(...a);
      throw new Error('red no disponible (fetchWithTimeout ausente)');
    },
  };
});
vi.mock('../../sistema/connectview', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, apiIsConnected: (...a: any[]) => (stub.conn ? stub.conn(...a) : false) };
});
vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (..._a: any[]) => undefined };
});
import {
shopifyAdminBaseData, wooAdminBaseData, shopifyNavPathData, wooNavPathData,
shopGenerateHeadlessData, shopParseProductsData, shopBuildHtmlData,
commerceApiBaseData, commerceApiBaseOrThrowData, commerceFetchData,
shopifyDirectData, testShopifyConnData, testWooConnData, shopActivePlatData,
shopPullProductsData, shopPushProductsData, shopGenerateData,
shopProvUrlData, shopAttachUrlData, shopModelData, shopPickPlatData,
} from '../shops-run';
import { __resetConnForTests } from '../../../store/slices/conn';
import { seedS } from '../../../store/testSeed';

function resetAll() {
stub.fwt = null; stub.conn = null;
  for (const k of ['S', 'toast', 'persist', 'safeCatch', 'storeGet',
'fetchWithTimeout', 'apiIsConnected', 'location']) {
    delete (globalThis as any)[k];
  }
seedS({});
__resetConnForTests({} as any);
}

beforeEach(resetAll);

describe('puros', () => {
it('bases admin + nav paths (1:1)', () => {
expect(shopifyAdminBaseData('')).toBe('https://admin.shopify.com');
expect(shopifyAdminBaseData('mitienda')).toBe('https://admin.shopify.com/store/mitienda');
expect(shopifyAdminBaseData('https://mitienda.myshopify.com/')).toBe('https://admin.shopify.com/store/mitienda');
expect(wooAdminBaseData('')).toBe('');
expect(wooAdminBaseData('https://t.com/')).toBe('https://t.com/wp-admin');
expect(shopifyNavPathData('products')).toBe('/products');
expect(shopifyNavPathData('zz')).toBe('');
expect(wooNavPathData('orders')).toBe('/admin.php?page=wc-orders');
  });
it('parse + buildHtml (1:1)', () => {
expect(shopParseProductsData('A · 10€\n\nB · \n')).toEqual([
      { name: 'A', price: '10€' },
      { name: 'B', price: '' },
    ]);
    const h = shopBuildHtmlData({ name: 'T', niche: 'bares', style: 'dark', plat: 'shopify', prods: [{ name: 'A', price: '1€' }] });
expect(h).toContain('<title>T</title>');
expect(h).toContain('shopify · MiaLike');
expect(h).toContain('background:#0a0a0a');
    const empty = shopBuildHtmlData({});
expect(empty).toContain('Sample');
expect(empty).toContain('<title>Store</title>');
  });
it('headless + pickPlat + activePlat + model (1:1)', () => {
seedS({ shop: {}, term: {} });
    const h = shopGenerateHeadlessData('Mi tienda', 'https://api.x');
expect(h).toContain('Mi tienda');
expect(h).toContain('https://api.x');
expect(shopPickPlatData('woo')).toBe('woo');
expect(shopActivePlatData()).toBe('woo');
expect(shopModelData()).toBe('puter-auto');
  });
it('apiBase: sin fallback a :8787 (backend casero retirado) (1:1)', () => {
seedS({ conn: {} });
    expect(commerceApiBaseData()).toBe('');
seedS({ conn: { apiBase: 'https://api.x/' } });
expect(commerceApiBaseData()).toBe('https://api.x');
expect(commerceApiBaseOrThrowData()).toBe('https://api.x');
  });
it('provUrl + attach (1:1)', () => {
seedS({ shop: { plat: 'woo' }, conn: {} });
expect(shopProvUrlData('shopify')).toBe('https://admin.shopify.com');
expect(shopProvUrlData('woo')).toBe('https://wordpress.com/log-in');
expect(shopAttachUrlData('  ')).toBe(false);
expect(shopAttachUrlData('https://tienda.com')).toBe(true);
  });
});

describe('red simulada', () => {
it('sin fetchWithTimeout lanza explícito (1:1)', async () => {
    __resetConnForTests({ apiBase: 'https://back.x' });
    await expect(commerceFetchData('/x', {})).rejects.toThrow('red no disponible');
    await expect(shopifyDirectData('s', 't', '/p', 'GET')).rejects.toThrow('red no disponible');
  });
it('shopify test proxy→direct (1:1)', async () => {
    __resetConnForTests({ apiBase: 'https://back.x' });
    let n = 0;
stub.fwt = async (url: string) => {
n++;
      if (url.includes('/api/commerce')) throw new Error('proxy caído');
      return { ok: true, json: async () => ({ shop: { name: 'Tienda' } }) };
    };
    const r = await testShopifyConnData({ shop: 's', token: 't' });
expect(r).toMatchObject({ ok: true, direct: true, name: 'Tienda' });
expect(n).toBe(2);
  });
it('woo test ok/err (1:1)', async () => {
    __resetConnForTests({ apiBase: 'https://back.x' });
stub.fwt = async () => ({ ok: true, json: async () => ({}) });
expect(await testWooConnData({ url: 'u', key: 'k', secret: 's' })).toMatchObject({ ok: true });
stub.fwt = async () => ({ ok: false, status: 401, json: async () => ({ error: 'deny' }) });
    const r = await testWooConnData({ url: 'u', key: 'k', secret: 's' });
expect(r.ok).toBe(false);
expect(r.error).toContain('deny');
  });
it('pull sin conexión avisa (1:1)', async () => {
seedS({ shop: { plat: 'shopify' }, conn: {} });
stub.conn = () => false;
expect(await shopPullProductsData()).toMatchObject({ ok: false, error: 'no-conn' });
seedS({ shop: { plat: 'standalone' }, conn: {} });
expect(await shopPullProductsData()).toMatchObject({ ok: false, error: 'no-plat' });
  });
it('pull shopify mapea variantes (1:1)', async () => {
seedS({ shop: { plat: 'shopify' }, conn: { shopifyShop: 's', shopifyToken: 't' } });
stub.conn = () => true;
stub.fwt = async () => ({
ok: true, json: async () => ({ products: [{ title: 'A', variants: [{ price: '9.99' }] }] }),
    });
    const r = await shopPullProductsData();
expect(r).toMatchObject({ ok: true, board: 'shopifyProductBoard' });
expect(r.products).toEqual([{ title: 'A', price: '9.99' }]);
  });
it('push vacío + shopify create (1:1)', async () => {
    seedS({ shop: { plat: 'shopify' }, conn: { shopifyShop: 's', shopifyToken: 't', apiBase: 'https://back.x' } });
stub.conn = () => true;
expect(await shopPushProductsData([], '')).toMatchObject({ ok: false, error: 'empty' });
stub.fwt = async () => ({
ok: true, json: async () => ({ created: [{}, {}], errors: [] }),
    });
    const r = await shopPushProductsData([{ name: 'A', price: '1' }], 'niche');
expect(r).toMatchObject({ ok: true });
expect(r.msg).toContain('Created 2');
  });
it('generate guarda html (1:1)', () => {
seedS({ shop: { plat: 'standalone' }, conn: {} });
    const h = shopGenerateData({ name: 'T', prods: [{ name: 'A', price: '1€' }] });
expect(h).toContain('standalone · MiaLike');
  });
});
