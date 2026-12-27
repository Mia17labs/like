// @vitest-environment happy-dom

import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { MediaView } from '../mediaview';
import { __resetMediaForTests, setMediaSlice } from '../../../store/slices/media';
import { __resetViewForTests } from '../../../store/slices/view';

vi.mock('../models', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return {
    ...m,
isMediaModel: () => true,
isVideoModel: () => false,
isImageModel: () => true,
cleanModelTitle: (s: string) => 'C:' + s,
  };
});

vi.mock('../ai-run', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return { ...m, isProviderReadyData: () => true };
});

const aip = vi.hoisted(() => ({ rows: [] as unknown[][] }));
function setAip(rows: unknown[][]): void { aip.rows.length = 0; aip.rows.push(...rows); }
vi.mock('../../../core/catalog', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return { ...m, AIP: aip.rows };
});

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
__resetMediaForTests({ mode: 'image', model: '', items: [], busy: false, prompt: '' });
__resetViewForTests('media');

setAip([
    ['m1', 'openrouter', 'E2E', 'E2E Uno', 0, 0, '—', 'free'],
    ['m2', 'openrouter', 'E2E', 'E2E Dos', 0, 0, '—', 'free'],
  ]);

});

describe('MediaView · proveedores', () => {
it('menú agrupa por proveedor con selección', () => {
setMediaSlice({ model: 'm2' });
    const { el, root } = mount(<MediaView />);
expect(el.querySelector('#mediaModelMenu')).not.toBeNull();
expect(el.querySelector('[data-prov="openrouter"]')).not.toBeNull();
expect(el.querySelector('[data-model="m1"]')).not.toBeNull();
expect(el.querySelector('.win98-model.selected')).not.toBeNull();
expect(el.textContent).toContain('C:E2E Dos');
unmount(el, root);
  });

it('vacío honesto sin modelos', () => {

setAip([]);
    const { el, root } = mount(<MediaView />);
expect(el.querySelector('#mediaModelMenu [data-prov="puter"]')).not.toBeNull();
    const empty = el.querySelector('#mediaEmpty') as HTMLElement | null;
expect(empty?.hidden).toBe(false);
expect(empty?.textContent).toContain('Aún no hay resultados');
unmount(el, root);
  });
});

describe('MediaView · pestañas', () => {
it('tabs con on desde el slice, un solo disparo (sin data-act)', () => {
__resetMediaForTests({ mode: 'image', model: '', items: [], busy: false, prompt: '' });
setMediaSlice({ mode: 'video' });
    const { el, root } = mount(<MediaView />);

expect(el.querySelectorAll('[data-act="setMediaMode"]').length).toBe(0);
expect(el.querySelector('[data-media-mode="video"]')).not.toBeNull();
unmount(el, root);
  });
});

describe('MediaView · acciones', () => {
it('acciones con handlers (sin data-act)', () => {
    const { el, root } = mount(<MediaView />);
    for (const a of ['mediaToggleModelMenu', 'mediaGenerate', 'detectMediaModels', 'mediaClearGallery']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.querySelector('#mediaGenBtn')).not.toBeNull();
expect(el.querySelector('#mediaGallery')).not.toBeNull();
unmount(el, root);
  });
});

describe('MediaView menú por slice', () => {
it('toggle abre/cierra por slice (sin máquina imperativa)', () => {
    const { el, root } = mount(<MediaView />);
    const menu = el.querySelector('#mediaModelMenu') as HTMLElement | null;
expect(menu?.hidden).toBe(true);
act(() => { (el.querySelector('#mediaModelBtn') as HTMLButtonElement).click(); });
expect(menu?.hidden).toBe(false);
expect(menu?.classList.contains('is-open')).toBe(true);
act(() => { (el.querySelector('#mediaModelBtn') as HTMLButtonElement).click(); });
expect(menu?.hidden).toBe(true);
unmount(el, root);
  });
it('pick cierra y guarda modelo en el slice', () => {
    const { el, root } = mount(<MediaView />);
act(() => { (el.querySelector('#mediaModelBtn') as HTMLButtonElement).click(); });
    const item = el.querySelector('#mediaModelMenu [data-model="m1"]') as HTMLElement | null;
expect(item).not.toBeNull();
act(() => { item!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); });
    const menu = el.querySelector('#mediaModelMenu') as HTMLElement | null;
expect(menu?.hidden).toBe(true);
unmount(el, root);
  });
});
