// @vitest-environment happy-dom

import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { TallerView } from '../tallerview';
import { __resetTallerForTests } from '../../../store/slices/taller';
import { __resetTermForTests } from '../../../store/slices/term';
import { __resetBizForTests, setBizSlice } from '../../../store/slices/biz';
import { __resetViewForTests } from '../../../store/slices/view';
import {
setTallerPreviewViewSlice,
setTallerBizViewSlice,
setTallerCardViewSlice,
setTallerFormViewSlice,
setTallerToolsViewSlice,
setTallerQrViewSlice,
__resetMiscForTests,
} from '../../../store/slices/misc';
import type { AipRow } from '../../../store/types';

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
__resetTallerForTests({ step: 2, pack: 'pack-ficha', biz: null, hist: [], lang: 'auto', tone: 'profesional' });
__resetTermForTests({ model: 'puter-auto' } as never);
__resetBizForTests([]);
__resetViewForTests('taller');
__resetMiscForTests();
  const g = globalThis as Record<string, unknown>;
setAip([
    ['m1', 'puter', 'Puter', 'Modelo Uno', 0, 0, '—', 'free'],
  ]);
  delete g.BRAND_ICO;

});

const aip = vi.hoisted(() => ({ rows: [] as AipRow[] }));
function setAip(rows: AipRow[]): void { aip.rows.length = 0; aip.rows.push(...rows); }
vi.mock('../../../core/catalog', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return { ...m, AIP: aip.rows };
});
vi.mock('../term-run', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return {
    ...m,
termModelsByProviderData: (): Record<string, AipRow[]> => {
      return { puter: aip.rows || [] };
    },
  };
});

describe('taller hosts', () => {
it('boot 1:1 (preview vacía + select por defecto)', () => {
    const { el, root } = mount(<TallerView />);
expect(el.textContent).toContain('Sin contenido');
expect(el.textContent).toContain('— Sin negocio —');
unmount(el, root);
  });
it('preview frame/pre/qr/empty', () => {
setTallerPreviewViewSlice({ kind: 'frame', html: '<b>x</b>' });
    const f = mount(<TallerView />);
expect(f.el.querySelector('iframe')?.getAttribute('title')).toBe('Taller preview');
unmount(f.el, f.root);
setTallerPreviewViewSlice({ kind: 'pre', plain: 'a&b' });
    const p = mount(<TallerView />);
expect(p.el.querySelector('pre.taller-pre')?.textContent).toBe('a&b');
unmount(p.el, p.root);
setTallerPreviewViewSlice({ kind: 'qr', url: 'u', data: 'd' });
    const q = mount(<TallerView />);

expect(q.el.querySelector('img[width="240"]')).not.toBeNull();
expect(q.el.querySelector('a[download]')).toBeNull();
unmount(q.el, q.root);
setTallerPreviewViewSlice({ kind: 'empty' });
    const v = mount(<TallerView />);
expect(v.el.textContent).toContain('La preview aparecerá aquí al generar.');
unmount(v.el, v.root);
  });
it('biz override (flujo dsGo) + card + form + tools + qrOut', () => {
setBizSlice([{ id: 'b1', name: 'Uno', city: 'C1' }]);
setTallerBizViewSlice({ first: '— Datos manuales —', opts: [{ id: 'b1', label: 'Uno · C1' }] });
    const a = mount(<TallerView />);
expect(a.el.textContent).toContain('— Datos manuales —');
unmount(a.el, a.root);
setTallerCardViewSlice({ name: 'N', sector: '', city: '', rating: '', reviews: '', phone: '', lang: 'es' });
    const c = mount(<TallerView />);
expect(c.el.textContent).toContain('Idioma: es');
unmount(c.el, c.root);
setTallerFormViewSlice({ id: 'pack-ficha', cat: 'c', title: 'T', desc: 'd', ai: false, hasB: true, name: '', city: '', phone: '', sector: '' });
    const d = mount(<TallerView />);
expect(d.el.querySelector('[data-pack="pack-ficha"]')).not.toBeNull();
unmount(d.el, d.root);
setTallerToolsViewSlice({ kind: 'qr', qr: 'q', url: 'u' });
    const t = mount(<TallerView />);
expect(t.el.textContent).toContain('QR reseñas');
unmount(t.el, t.root);
setTallerQrViewSlice({ url: 'u', data: 'd' });
    const q = mount(<TallerView />);
expect(q.el.querySelector('img[width="220"]')).not.toBeNull();
expect(q.el.querySelector('a[download="qr-mialike.png"]')).not.toBeNull();
unmount(q.el, q.root);
  });
});
