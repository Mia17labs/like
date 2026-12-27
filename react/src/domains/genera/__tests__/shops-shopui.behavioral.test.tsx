// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ShopsView } from '../shopsview';
import { setShopUiSlice, __resetShopUiForTests } from '../../../store/slices/shopUi';

function renderShops(): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(<ShopsView />); });
  return { el, root };
}

function text(el: HTMLDivElement, id: string): string | null {
  const n = el.querySelector('#' + id) as HTMLElement | null;
  return n ? (n.textContent || '') : null;
}

describe('ShopsView statuses (behavioral)', () => {
it('reposo: textos vacíos y ventana sin activar', () => {
__resetShopUiForTests();
    const { el, root } = renderShops();
expect(text(el, 'shopStatus')).toBe('');
expect(text(el, 'shopAttachStatus')).toBe('');
    const win = el.querySelector('#shopProvWin') as HTMLElement | null;
expect(win && win.classList.contains('is-active')).toBe(false);
act(() => { root.unmount(); });
el.remove();
__resetShopUiForTests();
  });
it('preview mock/iframe + hero + headless por slice (W2)', () => {
__resetShopUiForTests();
    const { el, root } = renderShops();
    const mock = el.querySelector('#shopMock') as HTMLElement | null;
    const iframe = el.querySelector('#shopIframe') as HTMLElement | null;
expect(mock && (mock as HTMLElement).hidden).toBe(false);
expect(iframe && (iframe as HTMLElement).hidden).toBe(true);
act(() => {
setShopUiSlice({ previewMode: 'iframe', previewHero: 'Mi tienda' });
    });
expect(mock && (mock as HTMLElement).hidden).toBe(true);
expect(iframe && (iframe as HTMLElement).hidden).toBe(false);
expect(text(el, 'shopMockHero')).toBe('Mi tienda');
act(() => {
setShopUiSlice({ headlessStatus: 'Shell ready', headlessHtml: '<p>x</p>' });
    });
expect(text(el, 'headlessStatus')).toBe('Shell ready');
    const hifr = el.querySelector('#headlessIframe') as HTMLElement | null;
expect(hifr && (hifr as HTMLElement).hidden).toBe(false);
act(() => {
setShopUiSlice({ nativeShopify: 'x.myshopify.com', nativeWoo: 'not connected' });
    });
expect(text(el, 'shopifyShopLabel')).toBe('x.myshopify.com');
expect(text(el, 'wooShopLabel')).toBe('not connected');
act(() => {
root.unmount();
    });
el.remove();
__resetShopUiForTests();
  });
it('slice pinta status, counts, attach y ventana', () => {
__resetShopUiForTests();
    const { el, root } = renderShops();
act(() => {
setShopUiSlice({
liveText: 'Pulling…',
shop: 'Storefront ready · standalone',
shopifyCount: '3 products',
attach: 'Attached · https://x.com',
provWin: { active: true, kind: 'woo' },
      });
    });
expect(text(el, 'shopStatus')).toBe('Storefront ready · standalone');
expect(text(el, 'shopifyStatus')).toBe('3 products');
expect(text(el, 'shopAttachStatus')).toBe('Attached · https://x.com');
    const win = el.querySelector('#shopProvWin') as HTMLElement | null;
expect(win && win.classList.contains('is-active')).toBe(true);
expect(text(el, 'shopProvWinTitle')).toBe('WooCommerce workspace');
act(() => {
setShopUiSlice({ provWin: null });
root.unmount();
    });
el.remove();
__resetShopUiForTests();
  });
});
