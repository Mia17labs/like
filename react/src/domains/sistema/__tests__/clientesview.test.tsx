// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ClientesView } from '../clientesview';
import { __resetBizForTests } from '../../../store/slices/biz';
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
__resetBizForTests([]);
__resetViewForTests('clientes');
});

describe('ClientesView · acciones en lote', () => {
it('bulk con handlers (sin data-act, import intacto)', () => {
    const { el, root } = mount(<ClientesView />);
    for (const a of ['crmExportJSON', 'crmExportCSV', 'crmSelectAll', 'crmDeleteSelected']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.querySelector('[data-change-act="crmImportJSON"]')).not.toBeNull();
expect(el.querySelector('#crmBody')).not.toBeNull();
expect(el.querySelector('#crmDetail')).not.toBeNull();
unmount(el, root);
  });
});
