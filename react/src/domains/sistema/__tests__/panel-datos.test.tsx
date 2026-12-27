// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { PanelKpis, PanelTop, PanelProb, type PanelBiz } from '../panel';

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

const sin: PanelBiz = { id: 'b1', name: 'Bar Dos', sector: 'taller', city: 'Toledo', country: 'ES', rating: null, reviews: 9, dist: 3, stage: 'nuevo' };
const con: PanelBiz = { id: 'b2', name: 'Bar Uno', sector: 'bar', city: 'Madrid', country: 'ES', rating: 4.6, reviews: 31, dist: 1.4, stage: 'propuesta', score: 74, scoreSource: 'multi-agent' };

describe('panel con consenso IA real', () => {
it('Top: pill IA en fila puntuada (origen en title); sin score no ensucia', () => {
    const withIa = mount(<PanelTop list={[con]} />);
    const pill = withIa.el.querySelector('.pill-ia');
expect(pill?.textContent).toBe('74/100');
expect(pill?.getAttribute('title') || '').toContain('multi-agent');
    const sinIa = mount(<PanelTop list={[sin]} />);
expect(sinIa.el.querySelector('.pill-ia')).toBeNull();
unmount(withIa.el, withIa.root);
unmount(sinIa.el, sinIa.root);
  });
it('Top: contrato data-args de Análisis 360 intacto (regresión)', () => {
    const { el, root } = mount(<PanelTop list={[con]} />);
expect(el.querySelector('[data-args]')?.getAttribute('data-args')).toBe('["b2","analisis"]');
unmount(el, root);
  });
it('Prob: columnas ★ e IA; rating real, N/A honesto sin medición', () => {
    const { el, root } = mount(<PanelProb list={[con, sin]} />);
    const ths = Array.from(el.querySelectorAll('th')).map((t) => t.textContent);
expect(ths).toContain('★');
expect(ths).toContain('IA');
expect(el.textContent).toContain('4.6');
expect(el.textContent).toContain('—');
    const fila = (nm: string) => Array.from(el.querySelectorAll('tbody tr')).find((r) => (r.textContent || '').indexOf(nm) >= 0) as HTMLTableRowElement | null;
expect(fila('Bar Uno')?.querySelector('.pill-ia')?.textContent).toBe('74/100');
expect(fila('Bar Dos')?.querySelector('.pill-nd')?.textContent).toBe('N/A');
unmount(el, root);
  });
it('KPI «Con IA»: número real con base cartera (de n)', () => {
    const { el, root } = mount(
      <PanelKpis k={{ n: 5, high: 2, phone: 3, prop: 1, won: 0, mrr: 0, pct: 10, closed: 0, target: 12000, ia: 3 }} />,
    );
    const label = Array.from(el.querySelectorAll('dt')).find(dt => dt.textContent === 'Con consenso IA');
    expect(label?.nextElementSibling?.textContent).toBe('3');
    expect(el.querySelector('.sales-total b')?.textContent).toBe('5');
unmount(el, root);
  });
it('score 0/texto NO cuenta como IA (guardía truth)', () => {
    const cero = mount(<PanelTop list={[{ ...con, score: 0 }]} />);
    const texto = mount(<PanelProb list={[{ ...con, id: 'b3', score: 'pendiente' }, { ...sin, id: 'b4', score: '' }]} />);
expect(cero.el.querySelector('.pill-ia')).toBeNull();
expect(texto.el.querySelectorAll('.pill-ia').length).toBe(0);
expect(texto.el.querySelectorAll('.pill-nd').length).toBe(2);
unmount(cero.el, cero.root);
unmount(texto.el, texto.root);
  });
it('dist sin dato → «—» (adiós «undefined km»)', () => {
    const top = mount(<PanelTop list={[{ ...con, dist: null }]} />);
expect((top.el.querySelector('.opp-meta')?.textContent || '')).toContain('—');
    const tabla = mount(<PanelProb list={[{ ...sin, dist: null }]} />);
expect(tabla.el.textContent).toContain('—');
expect(tabla.el.textContent).not.toContain('undefined');
unmount(top.el, top.root);
unmount(tabla.el, tabla.root);
  });
});
