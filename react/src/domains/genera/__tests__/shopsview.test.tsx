// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';

import { registerAct } from '../../../lib/events';
import { ShopsView } from '../shopsview';
import { _shopPopupFeatures } from '../shopsview';
import { __resetCommerceForTests, setShopSlice } from '../../../store/slices/commerce';
import { __resetTermForTests, setTermSlice } from '../../../store/slices/term';
import { __resetViewForTests } from '../../../store/slices/view';

function mount(node: ReactElement): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(node); });
  return { el, root };
}

function unmount(el: HTMLDivElement, root: ReturnType<typeof createRoot>): void {
act(() => { root.unmount(); });
el.remove();
}

beforeEach(() => {
__resetCommerceForTests({ shop: { plat: 'standalone', model: '' } });
__resetTermForTests({ model: 'puter-auto' });
__resetViewForTests('shops');
registerAct('resolveMpickShell', (uid: unknown, selected: unknown, onlyReady: unknown, _opts: unknown) => ({
uid,
selected,
onlyReady,
cls: 'mpick',
label: 'L:' + String(selected),
works: [],
  }));
});

describe('ShopsView · modelo', () => {
it('shell con modelo shop>term>auto + hidden sincronizado', () => {
setShopSlice({ plat: 'standalone', model: 'm-shop' });
    const a = mount(<ShopsView />);
expect(a.el.querySelector('#shopModelWrap')).not.toBeNull();
expect(a.el.querySelector('[data-mpick="shop"]')).not.toBeNull();
expect(a.el.querySelector('[data-value="m-shop"]')).not.toBeNull();
unmount(a.el, a.root);
setShopSlice({ plat: 'standalone', model: '' });
setTermSlice({ model: 'm-term' });
    const b = mount(<ShopsView />);
expect(b.el.querySelector('[data-value="m-term"]')).not.toBeNull();
unmount(b.el, b.root);
  });

it('sin builder no hay shell (guard)', () => {
registerAct('resolveMpickShell', () => null);
    const { el, root } = mount(<ShopsView />);
expect(el.querySelector('[data-mpick="shop"]')).toBeNull();
unmount(el, root);
  });
});

describe('ShopsView · plataformas', () => {
it('plats con on + panel visible desde el slice', () => {
setShopSlice({ plat: 'shopify', model: '' });
    const { el, root } = mount(<ShopsView />);
expect(el.querySelector('[data-plat="shopify"]')).not.toBeNull();
expect(el.querySelector('.shop-plat.on')).not.toBeNull();
expect(el.querySelector('#shopPanel-shopify')).not.toBeNull();
expect(el.querySelector('#shopModel')).not.toBeNull();
unmount(el, root);
  });

it('pick conserva data-act fallback y panel standalone oculto si shopify', () => {
setShopSlice({ plat: 'shopify', model: '' });
    const { el, root } = mount(<ShopsView />);
expect(el.querySelector('[data-act="shopPickPlat"]')).not.toBeNull();
expect((el.querySelector('#shopPanel-standalone') as HTMLElement | null)?.hidden).toBe(true);
unmount(el, root);
  });
});

describe('ShopsView · generación', () => {
it('generar con handlers (sin data-act propio)', () => {
setShopSlice({ plat: 'standalone', model: '' });
    const { el, root } = mount(<ShopsView />);
    for (const a of ['shopGenerate', 'shopPreview', 'shopExport', 'shopGenerateHeadless']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.querySelector('#shopStatus')).not.toBeNull();
unmount(el, root);
  });
});

describe('ShopsView · navegación', () => {
it('side nav + admin con handlers (sin data-act, on desde estado)', () => {
setShopSlice({ plat: 'shopify', model: '' });
    const { el, root } = mount(<ShopsView />);
    for (const a of ['shopifyNav', 'wooNav', 'shopifyOpenAdmin', 'wooOpenAdmin']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.querySelector('.shop-side-item.on')).not.toBeNull();
expect(el.querySelector('[data-arg="/products"]')).not.toBeNull();
unmount(el, root);
  });
});

describe('ShopsView · proveedor', () => {
it('workspace provider con handlers (sin data-act)', () => {
setShopSlice({ plat: 'shopify', model: '' });
    const { el, root } = mount(<ShopsView />);
    for (const a of ['shopProvOpen', 'shopProvExpand', 'shopProvExternal', 'shopProvCloseWin']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.querySelector('[data-arg="shopify"]')).not.toBeNull();
expect(el.querySelector('#shopProvWin')).not.toBeNull();
unmount(el, root);
  });
});

describe('ShopsView · conexión', () => {
it('attach/pull/test con handlers (sin data-act)', () => {
setShopSlice({ plat: 'shopify', model: '' });
    const { el, root } = mount(<ShopsView />);
    for (const a of ['shopAttachUrl', 'testShopifyConn', 'testWooConn', 'shopPullProducts']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.querySelector('#shopAttachUrl')).not.toBeNull();
expect(el.querySelector('#shopAttachStatus')).not.toBeNull();
unmount(el, root);
  });
});

describe('ShopsView · ventana externa', () => {
it('popup provider con noopener=yes (reverse-tabnabbing)', () => {

    (globalThis as unknown as Record<string, unknown>).screen = { availWidth: 1600, availHeight: 900 };
    try {
      for (const f of [_shopPopupFeatures(false), _shopPopupFeatures(true)]) {
expect(f).toContain('noopener=yes');
expect(f).not.toContain('noopener=no');
      }
    } finally {
      delete (globalThis as unknown as Record<string, unknown>).screen;
    }
  });
});
