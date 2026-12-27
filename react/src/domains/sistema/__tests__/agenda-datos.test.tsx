// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { AgendaBody, type AgendaBlock } from '../agenda';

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

const base = { id: 'b1', name: 'Bar Uno', city: 'Madrid', stage: 'nuevo', followNote: '' };

function bloque(rows: AgendaBlock['rows'], title = 'Seguimientos vencidos'): AgendaBlock {
  return { title, kind: 'due', empty: 'Nada vencido.', rows };
}

describe('fichas de agenda con datos reales', () => {
it('consenso real → pill IA 74/100 (origen en title); N/A muerto fuera', () => {
    const { el, root } = mount(<AgendaBody blocks={[bloque([{ ...base, score: 74, scoreSource: 'multi-agent' }])]} />);
    const pill = el.querySelector('.agenda-row .pill-ia');
expect(pill?.textContent).toBe('74/100');
expect(pill?.getAttribute('title') || '').toContain('multi-agent');
expect(el.querySelector('.agenda-row .pill-nd')).toBeNull();
unmount(el, root);
  });
it('rating real → ★; sin nada → nada (sin ruido)', () => {
    const rate = mount(<AgendaBody blocks={[bloque([{ ...base, rating: 4.6 }])]} />);
expect(rate.el.querySelector('.kan-rate')?.textContent).toBe('4.6 ★');
expect(rate.el.querySelector('.pill-nd')).toBeNull();
    const nada = mount(<AgendaBody blocks={[bloque([base])]} />);
expect(nada.el.querySelector('.pill-nd')).toBeNull();
expect(nada.el.querySelector('.kan-rate')).toBeNull();
unmount(rate.el, rate.root);
unmount(nada.el, nada.root);
  });
it('guardía truth: score 0/texto no consenso', () => {
    const { el, root } = mount(<AgendaBody blocks={[bloque([{ ...base, score: 0 }, { ...base, id: 'b2', score: 'pendiente' }])]} />);
expect(el.querySelectorAll('.pill-ia').length).toBe(0);
expect(el.querySelectorAll('.pill-nd').length).toBe(0);
unmount(el, root);
  });
it('head de bloque: micro-label + badge de conteo; vencido mantiene .overdue', () => {
    const pasado = Date.now() - 3600e3;
    const { el, root } = mount(<AgendaBody blocks={[bloque([{ ...base, nextFollowAt: pasado }])]} />);
    const h = el.querySelector('.agenda-block-h') as HTMLElement | null;
expect(h?.querySelector('span')?.textContent).toBe('Seguimientos vencidos');
expect(h?.querySelector('.agx-count')?.textContent).toBe('1');
expect(el.querySelector('.agenda-row.overdue')).not.toBeNull();
unmount(el, root);
  });
it('bloque vacío → copy honesto del bloque', () => {
    const { el, root } = mount(<AgendaBody blocks={[bloque([])]} />);
expect(el.textContent).toContain('Nada vencido.');
expect(el.querySelector('.agx-count')).toBeNull();
unmount(el, root);
  });
});
