// @vitest-environment happy-dom

import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { TallerView } from '../tallerview';
import { __resetTallerForTests, setTallerSlice } from '../../../store/slices/taller';
import { __resetTermForTests, setTermSlice } from '../../../store/slices/term';
import { __resetBizForTests, setBizSlice } from '../../../store/slices/biz';
import { __resetViewForTests } from '../../../store/slices/view';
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
__resetTallerForTests({ step: 1, pack: null, biz: null, hist: [], lang: 'auto', tone: 'profesional' });
__resetTermForTests({ model: 'puter-auto' } as never);
__resetBizForTests([]);
__resetViewForTests('taller');
  const g = globalThis as unknown as Record<string, unknown>;
setAip([
    ['m1', 'puter', 'Puter', 'Modelo Uno', 0, 0, '—', 'free'],
    ['m2', 'openrouter', 'OR', 'Modelo Dos', 0, 0, '—', 'paid'],
  ]);
stubs.isProviderReady = () => true;
stubs.isMediaModel = () => false;

  delete g.BRAND_ICO;

});

const aip = vi.hoisted(() => ({ rows: [] as AipRow[] }));
function setAip(rows: AipRow[]): void { aip.rows.length = 0; aip.rows.push(...rows); }

const stubs = vi.hoisted(() => ({ isProviderReady: (_p: unknown) => true, isMediaModel: (_p: unknown) => false }));
vi.mock('../../../core/catalog', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return { ...m, AIP: aip.rows };
});
vi.mock('../term-run', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return {
    ...m,
termModelsByProviderData: (): Record<string, AipRow[]> => {
      const by: Record<string, AipRow[]> = {};
      (aip.rows || []).forEach((p: AipRow) => {
        if (!stubs.isProviderReady(p[1])) return;
        if (stubs.isMediaModel(p)) return;
        const k = String(p[1]);
        (by[k] = by[k] || []).push(p);
      });
      return by;
    },
  };
});

describe('TallerView · selectores', () => {
it('selects sincronizados con el slice', () => {
setBizSlice([{ id: 'b1', name: 'Uno', city: 'C1' }]);
setTallerSlice({ biz: 'b1', lang: 'es', tone: 'directo' });
    const { el, root } = mount(<TallerView />);
expect(el.textContent).toContain('Uno · C1');
expect(el.querySelector('#tallerLangSelect')).not.toBeNull();
expect(el.querySelector('#tallerToneSelect')).not.toBeNull();
unmount(el, root);
  });

it('radios espejo al día para ops.ts', () => {
setTallerSlice({ lang: 'it', tone: 'premium' });
    const { el, root } = mount(<TallerView />);
expect(el.querySelector('input[name="tallerLang"]:checked')?.getAttribute('value')).toBe('it');
expect(el.querySelector('input[name="tallerTone"]:checked')?.getAttribute('value')).toBe('premium');
unmount(el, root);
  });

it('hist desde el slice (vacío y con entradas)', () => {
    const e = mount(<TallerView />);
expect(e.el.textContent).toContain('Aún no hay packs generados.');
unmount(e.el, e.root);
setTallerSlice({
hist: [{ title: 'P1', delivered: true, bizName: 'B1', when: 'hoy', ai: true, html: '', plain: '' }],
    });
    const { el, root } = mount(<TallerView />);
expect(el.textContent).toContain('P1');
expect(el.textContent).toContain('Entregado');
unmount(el, root);
  });
});

describe('TallerView · modelos', () => {
it('menú de modelos declarativo 1:1 con tallerFillModels', () => {
setTallerSlice({ model: 'm2' });
    const { el, root } = mount(<TallerView />);
expect(el.querySelector('#tallerModelMenu')).not.toBeNull();
expect(el.querySelector('.win98-cascade.taller-cascade')).not.toBeNull();
expect(el.querySelector('[data-prov="puter"]')).not.toBeNull();
expect(el.querySelector('[data-model="m2"]')).not.toBeNull();
expect((el.querySelector('#tallerModel') as HTMLInputElement | null)?.value).toBe('m2');
unmount(el, root);
  });

it('fallback puter-auto sin proveedores', () => {
setAip([]);
setTallerSlice({ model: '' });
setTermSlice({ model: '' });
    const { el, root } = mount(<TallerView />);
expect(el.textContent).toContain('Conecta una API en Conexiones');
expect((el.querySelector('#tallerModel') as HTMLInputElement | null)?.value).toBe('puter-auto');
unmount(el, root);
  });
});

describe('TallerView · formulario', () => {
it('form con handlers (sin data-act/data-change-act; enter intacto)', () => {
setTallerSlice({ step: 2, pack: 'pack-ficha' });
    const { el, root } = mount(<TallerView />);
    for (const a of ['tallerBackToPick', 'tallerToggleModelMenu', 'tallerMakeQr', 'tallerQrFromReview',
'tallerQrFromWa', 'tallerCopyPlain', 'tallerDownloadHTML', 'tallerExportPDF',
'tallerExportApp', 'tallerMarkDelivered', 'tallerCorrectSend', 'tallerSetBiz', 'tallerSetLang', 'tallerSetTone']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
expect(el.querySelectorAll('[data-change-act="' + a + '"]').length).toBe(0);
    }

    const previews = Array.from(el.querySelectorAll('button')).filter((b) => b.textContent === 'Vista previa');
expect(previews.some((b) => !(b as HTMLElement).hidden && !b.hasAttribute('data-act'))).toBe(true);
    const dsBtn = el.querySelector('#dsPreviewBtn');
expect((dsBtn as HTMLElement | null)?.hidden).toBe(true);
expect(dsBtn?.getAttribute('data-act')).toBe('tallerOpenPreview');

expect(el.querySelector('[data-act="tallerGenerate"]')).not.toBeNull();
expect(el.querySelector('[data-enter-act="tallerCorrectSend"]')).not.toBeNull();
expect(el.querySelector('#tallerExportRow')).not.toBeNull();
unmount(el, root);
  });
});
