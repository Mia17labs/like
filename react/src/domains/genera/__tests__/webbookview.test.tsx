// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { WebbookView } from '../webbookview';
import { __resetCommerceForTests } from '../../../store/slices/commerce';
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
__resetCommerceForTests({ webbook: { plat: 'standalone' } });
__resetViewForTests('webbook');
  (globalThis as unknown as Record<string, unknown>).resolveMpickShell = undefined;
});

describe('WebbookView · exportación', () => {
it('generar/vista/exportar con handlers (sin data-act)', () => {
    const { el, root } = mount(<WebbookView />);
    for (const a of ['webbookGenerate', 'webbookPreview', 'webbookExport']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.querySelector('#webbookPreviewCard')).not.toBeNull();
expect(el.querySelector('#webbookIframe')).not.toBeNull();
unmount(el, root);
  });
});

describe('WebbookView · proveedor', () => {
it('workspace provider con handlers (sin data-act)', () => {
    const { el, root } = mount(<WebbookView />);
    for (const a of ['bkProvOpenPrimary', 'bkProvExpand', 'bkProvExternal', 'bkProvCloseWin']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.querySelector('#bkProvWin')).not.toBeNull();
unmount(el, root);
  });
});
