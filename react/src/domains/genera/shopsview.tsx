import { useState } from 'react';

import { PLATS, SHOPIFY_NAV, SHOPIFY_LBL, WOO_NAV, WOO_LBL, pickShopPlat, callShop, shopMockState, shopProdsState } from './shops-ops';

import { useView } from '../../store/slices/view';

import { useShop } from '../../store/slices/commerce';

import { useShopUi } from '../../store/slices/shopUi';

import { useTerm } from '../../store/slices/term';

import type { MpickShellData } from './mpickshell';
import { callHelpToggle } from '../sistema/help';

import { logActivity } from '../sistema/adminview';

import { BrandImg } from '../sistema/icons';

export function ShopsView(): React.JSX.Element {
  const view = useView();
  const shop = useShop();
  const term = useTerm();
  const plat = (shop.plat || 'standalone') as string;

  const mockProds = shopMockState(useShopMockView());
  const shopsFb = useShopFbView();
  const prodsV = shopProdsState(useShopProdsView());

  const shopUi = useShopUi();

  const [shopifySide, setShopifySide] = useState('home');
  const [wooSide, setWooSide] = useState('home');
  const shopModel = String((shop && shop.model) || (term && term.model) || 'puter-auto');
  let shopMpick: MpickShellData | null = null;
  try {

    const f = resolveAct('resolveMpickShell');
    if (f) shopMpick = (f as (...a: unknown[]) => MpickShellData)('shop', shopModel, true, { compact: true });
  } catch {
shopMpick = null;
  }
  return (
    <section className={view === 'shops' ? 'view active' : 'view'} id="view-shops">
<div className="view-head">
<h2>
Tiendas{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="shops"
data-help-key="shops"
aria-label="Ayuda: Tiendas"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Each platform has its own workspace. Shopify and Woo open their real admin; Standalone builds HTML here.</p>
</div>
<div className="web-suite-tabs">
<button type="button" className="web-suite-tab" data-act="showView" data-arg="webs">
Webs
        </button>
<button type="button" className="web-suite-tab" data-arg="pro" onClick={() => callShop('setWebGenModeNav', 'pro')}>
Web PRO
        </button>
<button type="button" className="web-suite-tab" data-act="showView" data-arg="webbook">
Booking
        </button>
<button type="button" className="web-suite-tab on" data-act="showView" data-arg="shops">
Stores
        </button>
</div>
<div className="shop-plat-grid" id="shopPlatforms">
{PLATS.map((p) => (
          <button
key={p.plat}
type="button"
className={'shop-plat' + (p.plat === plat ? ' on' : '')}
data-plat={p.plat}
data-act="shopPickPlat"
data-arg={p.plat}
data-arg-this
onClick={() => pickShopPlat(p.plat)}
          >
{p.brand ? (
              <BrandImg brand={p.brand} size={22} className="ai-logo" />
            ) : null}
<b>{p.name}</b>
<span>{p.desc}</span>
</button>
        ))}
</div>

<div className="shop-panel" id="shopPanel-standalone" hidden={plat !== 'standalone'}>
<div className="shop-steps">
<div className="shop-step">
<b>1 · Catalog</b>
<span>Name, niche, products.</span>
</div>
<div className="shop-step">
<b>2 · Style</b>
<span>Minimal, dark, bold…</span>
</div>
<div className="shop-step">
<b>3 · Export</b>
<span>HTML ready to host.</span>
</div>
</div>
<div className="grid g2">
<div className="card card-pad">
<div className="card-title">Store setup</div>
<div className="prop-field">
<label htmlFor="shopName">Store name</label>
<input
type="text"
id="shopName"
className="input"
placeholder="MiaLike Market"
data-input-act="shopRenderMock"
aria-label="MiaLike Market"
              />
</div>
<div className="prop-field">
<label htmlFor="shopNiche">Niche</label>
<input
type="text"
id="shopNiche"
className="input"
placeholder="Fashion, coffee…"
data-input-act="shopRenderMock"
aria-label="Fashion, coffee…"
              />
</div>
<div className="prop-field">
<label htmlFor="shopProducts">Products (name · price)</label>
<textarea
id="shopProducts"
className="input"
rows={5}
placeholder="Tee · 29€"
data-input-act="shopRenderMock"
aria-label="Tee · 29€"
              ></textarea>
</div>
<div className="prop-field">
<label htmlFor="shopStyle">Style</label>
<select id="shopStyle" className="input" defaultValue="minimal" data-change-act="shopRenderMock">
<option value="minimal">Minimal</option>
<option value="dark">Dark</option>
<option value="bold">Bold</option>
<option value="organic">Organic</option>
</select>
</div>
<div className="prop-field">
<label>AI model</label>
<div id="shopModelWrap">{shopMpick ? <MpickShellDirect key={shopMpick.selected} uid="shop" d={shopMpick} /> : null}</div>
<input type="hidden" id="shopModel" value={shopModel} readOnly />
</div>
<div className="u-row-mt10">
<button type="button" className="btn btn-primary" onClick={() => callShop('shopGenerate')}>
Generate
              </button>
<button type="button" className="btn" onClick={() => callShop('shopPreview')}>
Preview
              </button>
<button type="button" className="btn btn-mini" onClick={() => callShop('shopExport')}>
Export HTML
              </button>
</div>
<p className="dim small u-mt8" id="shopStatus">{shopUi.shop}</p>
</div>
<div className="card card-pad shop-canvas">
<div className="card-title">Canvas</div>
<div className="shop-mock" id="shopMock" hidden={shopUi.previewMode !== 'mock'}>
<div className="shop-mock-top">
<span></span>
<span></span>
<span></span>
</div>
<div className="shop-mock-hero" id="shopMockHero">
{shopUi.previewHero || 'Your store'}
</div>
<div className="shop-mock-grid" id="shopMockGrid">{mockProds ? <ShopMockGrid prods={mockProds} /> : null}</div>
</div>
<iframe id="shopIframe" hidden={shopUi.previewMode !== 'iframe'} className="prev-frame-light" sandbox="allow-scripts" srcDoc={shop && (shop as { html?: unknown }).html ? String((shop as { html?: unknown }).html) : undefined}></iframe>
</div>
</div>
</div>

<div className="shop-panel" id="shopPanel-shopify" hidden={plat !== 'shopify'}>
<div className="shop-native shop-native-shopify">
<div className="shop-native-bar">
<div className="shop-native-brand">
<BrandImg brand="shopify" size={22} className="ai-logo" />
<b>Shopify</b>
<em id="shopifyShopLabel">{shopUi.nativeShopify || 'not connected'}</em>
</div>
<div className="shop-native-actions">
<button type="button" className="btn btn-mini" data-arg="" onClick={() => callShop('shopifyOpenAdmin', '')}>
Admin
              </button>
<button type="button" className="btn btn-mini" data-arg="/products" onClick={() => callShop('shopifyOpenAdmin', '/products')}>
Products
              </button>
<button type="button" className="btn btn-mini" data-arg="/orders" onClick={() => callShop('shopifyOpenAdmin', '/orders')}>
Orders
              </button>
<button type="button" className="btn btn-mini" data-arg="/collections" onClick={() => callShop('shopifyOpenAdmin', '/collections')}>
Collections
              </button>
<button type="button" className="btn btn-primary" data-act="showView" data-arg="connect">
Connect API
              </button>
</div>
</div>
<div className="shop-native-body">
<aside className="shop-native-side">
{SHOPIFY_NAV.map((n, i) => (
                <button
key={n}
type="button"
className={'shop-side-item' + (n === shopifySide ? ' on' : '')}
data-arg={n}
onClick={() => { setShopifySide(n); callShop('shopifyNav', n); }}
                >
{SHOPIFY_LBL[i]}
</button>
              ))}
</aside>
<div className="shop-native-main" id="shopifyMain">
<div className="shop-native-hero">
<h3>Your Shopify store</h3>
<p>
Work in Shopify’s real admin via the in-app window (or external tab). When the store URL is ready,
                  attach it. Optional: connect Admin API in Connections for product pull.
                </p>
<div className="shop-native-cta">
<button type="button" className="btn btn-primary" data-arg="shopify" onClick={() => callShop('shopProvOpen', 'shopify')}>
Open Shopify here
                  </button>
<button type="button" className="btn" onClick={() => callShop('shopProvExpand')}>
Expand window
                  </button>
<button type="button" className="btn" data-arg="" onClick={() => callShop('shopifyOpenAdmin', '')}>
External admin
                  </button>
<button type="button" className="btn" onClick={() => callShop('testShopifyConn')}>
Test API
                  </button>
<button type="button" className="btn" onClick={() => callShop('shopPullProducts')}>
Load products via API
                  </button>
</div>
<div className={'prov-win u-mt14' + (shopUi.provWin && shopUi.provWin.active ? ' is-active' : '')} id="shopProvWin">
<div className="prov-win-bar">
<span className="prov-win-title" id="shopProvWinTitle">
{shopUi.provWin ? ((shopUi.provWin.kind === 'woo' ? 'WooCommerce' : 'Shopify') + ' workspace') : 'Store provider workspace'}
</span>
<div className="prov-win-acts">
<button type="button" className="btn btn-mini" onClick={() => callShop('shopProvExpand')}>
Expand
                      </button>
<button type="button" className="btn btn-mini" onClick={() => callShop('shopProvExternal')}>
External tab
                      </button>
<button type="button" className="btn btn-mini" onClick={() => callShop('shopProvCloseWin')}>
Close
                      </button>
</div>
</div>
<div className="prov-win-frame-wrap">
{}
<iframe
id="shopProvFrame"
className="prov-win-frame"
title="Shop provider"
sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
                    ></iframe>
<div className="prov-win-fallback" id="shopProvFallback">
{shopsFb ? <ShopsFb /> : (
                      <>
<p>
<b>Store workspace</b>
</p>
<p className="dim">
Opens Shopify/Woo admin in a <b>managed window</b>. Expand to enlarge. Attach storefront URL
                        when ready.
                      </p>
</>
                      )}
</div>
</div>
</div>
<div className="prop-field u-mt12">
<label>Attach storefront / admin URL</label>
<div className="u-row">
<input
type="url"
id="shopAttachUrl"
className="input u-flex1-mw200"
placeholder="https://your-store.myshopify.com · https://yoursite.com"
aria-label="https://your-store.myshopify.com · https://yoursite.com"
                    />
<button type="button" className="btn btn-primary btn-mini" onClick={() => callShop('shopAttachUrl')}>
Attach
                    </button>
</div>
<p className="dim small u-m600" id="shopAttachStatus">{shopUi.attach}</p>
</div>
</div>
<div id="shopifyProductBoard" className="shop-product-board">{prodsV && prodsV.board === 'shopifyProductBoard' ? <ShopProdBoard prods={prodsV.prods} /> : null}</div>
<p className="dim small u-mt10" id="shopifyStatus">{shopUi.shopifyCount}</p>
</div>
</div>
</div>
</div>

<div className="shop-panel" id="shopPanel-woo" hidden={plat !== 'woo'}>
<div className="shop-native shop-native-woo">
<div className="shop-native-bar woo-bar">
<div className="shop-native-brand">
<BrandImg brand="woo" size={22} className="ai-logo" />
<b>WooCommerce</b>
<em id="wooShopLabel">{shopUi.nativeWoo || 'not connected'}</em>
</div>
<div className="shop-native-actions">
<button type="button" className="btn btn-mini" data-arg="" onClick={() => callShop('wooOpenAdmin', '')}>
WP Admin
              </button>
<button type="button" className="btn btn-mini" data-arg="/edit.php?post_type=product" onClick={() => callShop('wooOpenAdmin', '/edit.php?post_type=product')}>
Products
              </button>
<button type="button" className="btn btn-mini" data-arg="/admin.php?page=wc-orders" onClick={() => callShop('wooOpenAdmin', '/admin.php?page=wc-orders')}>
Orders
              </button>
<button type="button" className="btn btn-mini" data-arg="/admin.php?page=wc-admin" onClick={() => callShop('wooOpenAdmin', '/admin.php?page=wc-admin')}>
Home
              </button>
<button type="button" className="btn btn-primary" data-act="showView" data-arg="connect">
Connect API
              </button>
</div>
</div>
<div className="shop-native-body">
<aside className="shop-native-side woo-side">
{WOO_NAV.map((n, i) => (
                <button
key={n}
type="button"
className={'shop-side-item' + (n === wooSide ? ' on' : '')}
data-arg={n}
onClick={() => { setWooSide(n); callShop('wooNav', n); }}
                >
{WOO_LBL[i]}
</button>
              ))}
</aside>
<div className="shop-native-main" id="wooMain">
<div className="shop-native-hero woo-hero">
<h3>WordPress + WooCommerce</h3>
<p>
Launch the real wp-admin panels. API keys in Connections power product pull/push without leaving
                  MiaLike when you need bulk actions.
                </p>
<div className="shop-native-cta">
<button type="button" className="btn btn-primary" data-arg="woo" onClick={() => callShop('shopProvOpen', 'woo')}>
Open WP Admin here
                  </button>
<button type="button" className="btn" data-arg="" onClick={() => callShop('wooOpenAdmin', '')}>
External WP Admin
                  </button>
<button type="button" className="btn" onClick={() => callShop('testWooConn')}>
Test API
                  </button>
<button type="button" className="btn" onClick={() => callShop('shopPullProducts')}>
Load products via API
                  </button>
</div>
</div>
<div id="wooProductBoard" className="shop-product-board">{prodsV && prodsV.board === 'wooProductBoard' ? <ShopProdBoard prods={prodsV.prods} /> : null}</div>
<p className="dim small u-mt10" id="wooStatus">{shopUi.wooCount}</p>
</div>
</div>
</div>
</div>

<div className="shop-panel" id="shopPanel-medusa" hidden={plat !== 'medusa'}>
<div className="card card-pad">
<div className="card-title">Headless / Medusa-style</div>
<div className="card-sub">API-first storefront shell. Export a static front that talks to your commerce API later.</div>
<div className="prop-field">
<label htmlFor="headlessApi">API base URL</label>
<input type="url" id="headlessApi" className="input" placeholder="https://api.yourstore.com" aria-label="https://api.yourstore.com" />
</div>
<div className="prop-field">
<label htmlFor="headlessName">Store name</label>
<input type="text" id="headlessName" className="input" placeholder="Headless shop" aria-label="Headless shop" />
</div>
<div className="u-row-mt10">
<button type="button" className="btn btn-primary" onClick={() => callShop('shopGenerateHeadless')}>
Generate shell
            </button>
<button type="button" className="btn btn-mini" onClick={() => callShop('shopExport')}>
Export
            </button>
</div>
<p className="dim small u-mt8" id="headlessStatus">{shopUi.headlessStatus}</p>
<iframe id="headlessIframe" hidden={shopUi.headlessHtml === ''} className="prev-frame-dark" sandbox="allow-scripts" srcDoc={shopUi.headlessHtml || undefined}></iframe>
</div>
</div>
</section>
  );
}

import { ShopMockGrid, ShopProdBoard, ShopsFb } from './genera';

import { useShopMockView, useShopFbView, useShopProdsView } from '../../store/slices/misc';

import { showShopMock, showShopProds, shopConn, shopState } from './shops-ops';
import { setShopSlice, syncShopFromS } from '../../store/slices/commerce';

import { bindModelPickersOnce } from './mpick-bind';
import { onModelPick } from './mpick-models';
import { MpickShellDirect } from './mpick';
import { shopParseProductsData, shopBuildHtmlData, commerceApiBaseData, commerceApiBaseOrThrowData, commerceFetchData, shopifyDirectData, testShopifyConnData, testWooConnData, shopActivePlatData, shopPullProductsData, shopPushProductsData, shopGenerateData, shopAttachUrlData } from './shops-run';

import { shopPickPlat, shopifyOpenAdmin, shopifyNav, shopifyRefreshUI, wooOpenAdmin, wooNav, wooRefreshUI, shopGenerateHeadless, shopProvOpen, shopProvExpand, shopProvExternal, shopProvCloseWin } from './shops-ops';

export { shopPickPlat, shopifyAdminBase, shopifyOpenAdmin, shopifyNav, shopifyRefreshUI, wooAdminBase, wooOpenAdmin, wooNav, wooRefreshUI, shopGenerateHeadless, showShopMock, showShopsFb, showShopProds, _shopPopupFeatures, shopProvOpen, shopProvExpand, shopProvExternal, shopProvCloseWin } from './shops-ops';

export function shopParseProducts() {
    return shopParseProductsData(($('#shopProducts') as HTMLInputElement | null)?.value);
}

export function shopRenderMock() {
    const name = ((($('#shopName') as HTMLInputElement | null)?.value) || 'Your store');

setShopUiSlice({ previewHero: name });
    const grid = $('#shopMockGrid') as HTMLElement | null;
    if (!grid)
        return;
    let prods = shopParseProducts();
    if (!prods.length)
prods = [{
name: 'Product',
price: '—'
            }, {
name: 'Product',
price: '—'
            }, {
name: 'Product',
price: '—'
            }];
showShopMock(prods);
}

export function shopBuildHtml() {
    return shopBuildHtmlData({
name: (($('#shopName') as HTMLInputElement | null)?.value) || undefined,
niche: (($('#shopNiche') as HTMLInputElement | null)?.value) || undefined,
style: (($('#shopStyle') as HTMLSelectElement | null)?.value) || undefined,
prods: shopParseProducts()
    });
}

export function commerceApiBase() {
    return commerceApiBaseData();
}
export function commerceApiBaseOrThrow() {
    return commerceApiBaseOrThrowData();
}
export async function commerceFetch(path?: string, body?: unknown) {
    return commerceFetchData(path, body);
}
export async function shopifyDirect(path?: string, method?: string, body?: unknown) {
    const c = shopConn();
    const shop = c.shopifyShop;
    const token = c.shopifyToken;
    return shopifyDirectData(shop, token, path, method, body);
}

import { setShopUiSlice } from '../../store/slices/shopUi';
export async function testShopifyConn() {
    const c = shopConn();
setShopUiSlice({ liveText: 'Testing Shopify…', liveCls: '' });
    const r = await testShopifyConnData({
shop: c.shopifyShop || (($('#connShopifyShop') as HTMLInputElement | null)?.value),
token: c.shopifyToken || (($('#connShopifyToken') as HTMLInputElement | null)?.value)
    });
    if (r.ok)
setShopUiSlice({ liveText: 'Shopify OK', liveCls: 'pill pill-alta' });
    else
setShopUiSlice({ liveText: r.error as string });
}

export async function testWooConn() {
    const c = shopConn();
setShopUiSlice({ liveText: 'Testing Woo…', liveCls: '' });
    const r = await testWooConnData({
url: c.wooUrl || (($('#connWooUrl') as HTMLInputElement | null)?.value),
key: c.wooKey || (($('#connWooKey') as HTMLInputElement | null)?.value),
secret: c.wooSecret || (($('#connWooSecret') as HTMLInputElement | null)?.value)
    });
    if (r.ok)
setShopUiSlice({ liveText: 'Woo OK', liveCls: 'pill pill-alta' });
    else
setShopUiSlice({ liveText: r.error as string });
}

export function shopActivePlat() {
    return shopActivePlatData();
}
export async function shopTestLive() {
    const p = shopActivePlat();
    if (p === 'shopify')
        return testShopifyConn();
    if (p === 'woo')
        return testWooConn();
toast('Select Shopify or WooCommerce platform', 'warn');
}

export async function shopPullProducts() {
setShopUiSlice({ liveText: 'Pulling…', liveCls: '' });
    const r = await shopPullProductsData();
    if (!r.ok) {
        if (r.error !== 'no-conn' && r.error !== 'no-plat')
setShopUiSlice({ liveText: r.error as string });
        return;
    }

    const prods = r.products || [];
showShopProds(r.board || '', 'shopLiveList', prods);
    if (r.plat === 'shopify')
setShopUiSlice({ shopifyCount: prods.length + ' products' });
    else
setShopUiSlice({ wooCount: prods.length + ' products' });
setShopUiSlice({ liveText: prods.length + (r.plat === 'shopify' ? ' Shopify products' : ' Woo products') });
}

export async function shopPushProducts() {
    const catalog = shopParseProducts();
    if (!catalog.length) {
        await shopPushProductsData([], '');
        return;
    }
setShopUiSlice({ liveText: 'Pushing ' + catalog.length + '…', liveCls: '' });
    const r = await shopPushProductsData(catalog, (($('#shopNiche') as HTMLInputElement | null)?.value) || '');
    if (r.msg)
setShopUiSlice({ liveText: r.msg });
    else if (r.error && r.error !== 'empty' && r.error !== 'no-conn' && r.error !== 'no-plat')
setShopUiSlice({ liveText: r.error as string });
}

export function shopGenerate() {
    const sh = shopState();

shopGenerateData({
name: (($('#shopName') as HTMLInputElement | null)?.value) || undefined,
niche: (($('#shopNiche') as HTMLInputElement | null)?.value) || undefined,
style: (($('#shopStyle') as HTMLSelectElement | null)?.value) || undefined,
prods: shopParseProducts()
    });
    const su = ((($('#shopifyUrl') as HTMLInputElement | null)?.value) || '').trim();

setShopUiSlice({ shop: 'Storefront ready · ' + (sh.plat || 'standalone') + (su ? (' · ' + su) : ''), previewMode: 'iframe' });
}
export function shopPreview() {
    const sh = shopState();
    if (!String(sh.html || '')) {
shopGenerate();
        return;
    }

setShopUiSlice({ previewMode: 'iframe' });
}
export function shopExport() {
    const sh = shopState();
    const html = String(sh.html || '');
    if (!html) {
toast('Genera primero', 'warn');
        return;
    }
    downloadBlob('storefront.html', [html], 'text/html');
    try {

logActivity('Descarga storefront', 'download');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "shops");
    }
}

export function shopAttachUrl() {
    const inp = document.getElementById('shopAttachUrl') as HTMLInputElement | null;
    const url = (inp && inp.value || '').trim();
    if (!shopAttachUrlData(url))
        return;
setShopUiSlice({ attach: 'Attached · ' + url });
}
export function renderShops() {
    const c = shopConn();
    const sh = shopState();

    try {
        if ($('#connShopifyShop') && c.shopifyShop)
            ($('#connShopifyShop') as HTMLInputElement).value = c.shopifyShop;
        if ($('#shopifyUrl') && c.shopifyShop)
            ($('#shopifyUrl') as HTMLInputElement).value = 'https://' + c.shopifyShop;

    }
    catch (e) {
safeCatch(e, "shops");
    }
    const wrap = $('#shopModelWrap');
    if (wrap) {

onModelPick('shop', function (id: string) {
syncShopFromS();
setShopSlice({ model: id });
            const h = ($('#shopModel') as HTMLInputElement | null);
            if (h)
h.value = id;
persistDebounced();
        });
bindModelPickersOnce();
    }

shopRenderMock();
    const plat = String(sh.plat || 'standalone');

shopPickPlat(plat, null);
}

import { registerAct, resolveAct } from '../../lib/events';

import { safeCatch } from '../../lib/utils';

import { toast, $, downloadBlob } from '../../lib/dom';

import { persistDebounced } from '../../lib/persist';

registerAct('shopPickPlat', (a, b) => shopPickPlat(a as string, b as Element | null));
registerAct('shopRenderMock', shopRenderMock);

registerAct('shopAttachUrl', () => { shopAttachUrl(); });
registerAct('shopExport', () => { shopExport(); });
registerAct('shopGenerate', () => { shopGenerate(); });
registerAct('shopGenerateHeadless', () => { shopGenerateHeadless(); });

registerAct('shopifyRefreshUI', () => { shopifyRefreshUI(); });
registerAct('wooRefreshUI', () => { wooRefreshUI(); });
registerAct('shopifyNav', (...a: unknown[]) => { shopifyNav(typeof a[0] === 'string' ? a[0] : undefined, (a[1] ?? null) as Element | null); });
registerAct('shopifyOpenAdmin', (...a: unknown[]) => { shopifyOpenAdmin(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('shopPreview', () => { shopPreview(); });
registerAct('shopProvCloseWin', () => { shopProvCloseWin(); });
registerAct('shopProvExpand', () => { shopProvExpand(); });
registerAct('shopProvExternal', () => { shopProvExternal(); });
registerAct('shopProvOpen', (...a: unknown[]) => { shopProvOpen(typeof a[0] === 'string' ? a[0] : ''); });

registerAct('renderShops', () => { renderShops(); });

registerAct('testWooConn', () => { void testWooConn(); });
registerAct('testShopifyConn', () => { void testShopifyConn(); });

registerAct('wooOpenAdmin', (...a: unknown[]) => { wooOpenAdmin(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('wooNav', (...a: unknown[]) => { wooNav(typeof a[0] === 'string' ? a[0] : undefined, (a[1] ?? null) as Element | null); });
registerAct('shopPullProducts', () => { void shopPullProducts(); });
