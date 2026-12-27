// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ClientesBody, type ClientesRow } from '../clientes-rows';
import { ClientesView } from '../clientesview';
import { __resetBizForTests, type BizItem } from '../../../store/slices/biz';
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

const row = (over: Partial<ClientesRow>): ClientesRow => ({
id: 'c1', name: 'Café Sol', sector: 'café', city: 'Madrid', country: 'ES',
phone: '', email: '', website: '', reviews: null, source: '', owner: '', ud: 'hoy',
  ...over,
});

beforeEach(() => {
__resetBizForTests([]);
__resetViewForTests('clientes');
});

describe('ficha en fila (solo lo medido)', () => {
it('ficha + redes + IA pinta chips', () => {
__resetBizForTests([{
id: 'c1', name: 'Café Sol', signals: { resenas: null, cercania: null, ficha: 3, social: null, demanda: null },
socialLinks: { instagram: 'https://instagram.com/cafesol', facebook: 'https://fb.com/cafesol' },
score: 7.4, scoreSource: 'multi-agent',
}] as unknown as BizItem[]);
    const { el, root } = mount(<ClientesBody rows={[row({})]} />);
    const chips = el.querySelector('.cl-fchas');
expect(chips).not.toBeNull();
expect(chips?.textContent || '').toContain('Ficha 3/5');
expect(chips?.textContent || '').toContain('2 redes');
expect(chips?.textContent || '').toContain('IA 7.4');
expect(el.querySelector('.cl-fcha--mid')).not.toBeNull();
expect(el.querySelector('.cl-fcha--ia')).not.toBeNull();
unmount(el, root);
  });
it('sin medición → N/D honesto (un solo guión, sin chips inorder)', () => {
    const { el, root } = mount(<ClientesBody rows={[row({})]} />);
    const cell = el.querySelector('[data-l="Ficha"]');
expect(cell?.textContent || '').toBe('—');
expect(el.querySelector('.cl-fchas')).toBeNull();
unmount(el, root);
  });
it('dirección real como tooltip en Ubicación', () => {
__resetBizForTests([{ id: 'c1', name: 'Café Sol', address: 'C/ Mayor 12, Madrid' }] as unknown as BizItem[]);
    const { el, root } = mount(<ClientesBody rows={[row({})]} />);
    const loc = el.querySelector('[data-l="Ubicación"]');
expect(loc?.getAttribute('title') || '').toBe('C/ Mayor 12, Madrid');
unmount(el, root);
  });
it('cabecera Ficha = th plano (sin botón de orden)', () => {
    const { el, root } = mount(<ClientesView />);
    const ths = [...el.querySelectorAll('#crmTable thead th')];
    const hit = ths.find((t) => (t.textContent || '').indexOf('Ficha') >= 0);
expect(hit).toBeTruthy();
expect(hit?.querySelector('button')).toBeNull();
unmount(el, root);
  });
});
