// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { OvResults } from '../OvResults';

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

describe('OvResults', () => {
it('querying', () => {
    const { el, root } = mount(<OvResults state={{ kind: 'querying' }} />);
expect(el.querySelector('p.empty')?.textContent).toBe('Querying Overpass…');
unmount(el, root);
  });
it('host con escapado', () => {
    const { el, root } = mount(<OvResults state={{ kind: 'host', host: 'A&B' }} />);
expect(el.querySelector('p.empty')?.textContent).toBe('Consultando A&B…');
unmount(el, root);
  });
it('results vacío', () => {
    const { el, root } = mount(<OvResults state={{ kind: 'results', els: [] }} />);
expect(el.querySelector('p.empty')?.textContent).toBe('Sin resultados en esta zona.');
unmount(el, root);
  });
it('results con filas (mismo DOM; el texto viaja decodificado)', () => {
    const { el, root } = mount(
      <OvResults state={{ kind: 'results', els: [{ tags: { name: `A&B<C>"D'E`, shop: 'x' } }] }} />,
    );
expect(el.querySelector('.tbl-scroll table.tbl thead tr')).not.toBeNull();
    const ths = Array.from(el.querySelectorAll('th')).map((t) => t.textContent);
expect(ths).toEqual(['Negocio', 'Tipo', 'Estado']);
expect(el.querySelector('tbody')).not.toBeNull();

expect(el.querySelector('tbody b')?.textContent).toBe(`A&B<C>"D'E`);
unmount(el, root);
  });
it('results capado a 60', () => {
    const els = Array.from({ length: 70 }, () => ({ tags: { name: 'B' } }));
    const { el, root } = mount(<OvResults state={{ kind: 'results', els }} />);
expect(el.querySelectorAll('tbody tr').length).toBe(60);
unmount(el, root);
  });
it('error sin separador tras </b>', () => {
    const { el, root } = mount(<OvResults state={{ kind: 'error', message: 'boom' }} />);
expect(el.querySelector('p.empty b')?.textContent).toBe('Error de conexión');
expect(el.querySelector('p.empty')?.textContent).toBe('Error de conexiónboom');
unmount(el, root);
  });
});
