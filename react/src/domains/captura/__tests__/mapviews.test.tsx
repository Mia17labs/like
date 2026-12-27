// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { MapCountryOpts, BizList, BizDetail } from '../mapviews';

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

describe('country options 1:1', () => {
it('ALL + ordenadas + selected (GEO: código en bruto, sin tabla)', () => {
    const { el, root } = mount(<MapCountryOpts codes={{ IT: 1, ES: 1 }} cur="ES" />);
    const opts = Array.from(el.querySelectorAll('option'));
expect(opts.map((o) => o.value)).toEqual(['ALL', 'ES', 'IT']);
expect(opts.map((o) => o.textContent)).toEqual(['All countries', 'ES', 'IT']);
unmount(el, root);
  });
});

describe('biz list 1:1', () => {
it('vacía', () => {
    const { el, root } = mount(<BizList list={[]} />);
expect(el.querySelector('p.empty b')?.textContent).toBe('Cartera vacía');
expect(el.textContent).toContain('Lanza el Radar para detectar');
expect(el.textContent).toContain('negocios y llenar tu cartera');
unmount(el, root);
  });
it('filas (pill N/A literal, data-arg crudo)', () => {
    const { el, root } = mount(
      <BizList list={[{ id: 'a&b', name: 'N', sector: 'S', city: 'C', country: 'ES' }]} />,
    );
expect(el.textContent).toContain('Cartera · 1 negocios · haz clic en uno');

expect(el.querySelectorAll('[data-act="selectBiz"]').length).toBe(0);
expect(el.querySelector('[data-arg]')?.getAttribute('data-arg')).toBe('a&b');
expect(el.querySelector('b')?.textContent).toBe('N');

expect(el.querySelectorAll('.pill.pill-nd').length).toBe(0);
unmount(el, root);
  });
});

describe('biz detail 1:1', () => {
  const b = {
id: 'x',
name: 'N',
country: 'XX',
sector: 'S',
city: 'C',
source: 'google',
rating: 4,
reviews: undefined,
phone: '',
priceLevel: 2,
openNow: true,
stage: 'nuevo',
mapsUri: 'https://maps.example/m?a=1&b=2',
  };
it('cabecera + stats con verdad cruda', () => {
    const { el, root } = mount(<BizDetail b={b} />);
    const btns = Array.from(el.querySelectorAll('button'));
expect(btns.some((x) => x.textContent === '← Volver a la lista')).toBe(true);
expect(el.querySelectorAll('[data-act="renderBizSidebarList"]').length).toBe(0);
expect(el.querySelectorAll('[data-act="goProposalFor"]').length).toBe(0);
    const bolds = Array.from(el.querySelectorAll('b')).map((x) => x.textContent);
expect(bolds).toContain('4.0 ★');
expect(bolds).toContain('undefined');
expect(bolds).toContain('—');
expect(bolds).toContain('€€');
expect(bolds).toContain('Abierto ahora');
expect(el.textContent).toContain('Nuevo lead');

expect(el.querySelector('a[href]')?.getAttribute('href')).toBe('https://maps.example/m?a=1&b=2');

expect(el.querySelector('[data-args]')?.getAttribute('data-args')).toBe('["x","analisis"]');
unmount(el, root);
  });
it('sin mapsUri ni precio', () => {
    const { el, root } = mount(<BizDetail b={{ name: 'N' }} />);
expect(el.textContent).not.toContain('Ver en Google Maps');
    const bolds = Array.from(el.querySelectorAll('b')).map((x) => x.textContent);
expect(bolds).toContain('Sin datos');
expect(el.textContent).toContain('undefined km');
unmount(el, root);
  });
});
