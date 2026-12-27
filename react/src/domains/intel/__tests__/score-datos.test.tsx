// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ScoreTable, ScoreFichas } from '../intel-score-view';
import type { ScoreBiz } from '../intel-base';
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

const sin: ScoreBiz = { id: 'b1', name: 'Bar Dos', city: 'Toledo', country: 'ES', reviews: null, dist: null, stage: 'nuevo' };
const con: ScoreBiz = { id: 'b1', name: 'Bar Uno', city: 'Madrid', country: 'ES', reviews: 31, dist: 2.4, stage: 'nuevo', score: 74, scoreSource: 'multi-agent' };

beforeEach(() => {
__resetBizForTests([]);
__resetViewForTests('score');
});

describe('tabla IA + fichas (solo lo medido)', () => {
it('consenso real → pill IA con origen; sin medición → pill N/A', () => {
    const { el, root } = mount(<ScoreTable list={[con]} />);
    const pill = el.querySelector('.pill-ia');
expect(pill).not.toBeNull();
expect(pill?.textContent || '').toContain('74');
expect(pill?.getAttribute('title') || '').toContain('multi-agent');
    const un = mount(<ScoreTable list={[sin]} />);
expect(un.el.querySelector('.pill-nd')?.textContent).toBe('N/A');
expect(un.el.querySelector('.pill-ia')).toBeNull();
unmount(el, root);
unmount(un.el, un.root);
  });
it('Ficha por fila navega a análisis 360 (botón real con aria)', () => {
    const { el, root } = mount(<ScoreTable list={[con]} />);
    const btn = el.querySelector('.pill-ia')?.closest('tr')?.querySelector('td:last-child button');
expect(btn).not.toBeNull();
expect(btn?.getAttribute('aria-label') || '').toContain('análisis 360');
unmount(el, root);
  });
it('sin id en la cartera → Ficha como guion (sin botón muerto)', () => {
    const { el, root } = mount(<ScoreTable list={[{ ...con, id: undefined }]} />);
    const last = (el.querySelector('.pill-ia')?.closest('tr')?.querySelector('td:last-child') as HTMLElement) || null;
expect(last?.textContent).toBe('—');
expect(last?.querySelector('button')).toBeNull();
unmount(el, root);
  });
it('ScoreFichas pinta fichas de los puntuados y vacío honesto', () => {
    const fichas = mount(<ScoreFichas list={[con, sin]} />);
expect(fichas.el.querySelectorAll('.sc-ficha').length).toBe(1);
expect(fichas.el.querySelector('.sc-ficha-score')?.textContent).toBe('74');
expect(fichas.el.querySelector('.sc-ficha-meta b')?.textContent).toBe('Bar Uno');
unmount(fichas.el, fichas.root);
    const vacia = mount(<ScoreFichas list={[sin]} />);
expect(vacia.el.textContent || '').toContain('Aún no hay consenso');
expect(vacia.el.querySelector('.sc-ficha')).toBeNull();
unmount(vacia.el, vacia.root);
  });
it('score 0/negativo/basura NO cuenta como IA (guardía truth)', () => {
    const { el, root } = mount(<ScoreTable list={[{ ...con, score: 0 }, { ...con, id: 'b2', score: 'pendiente' }]} />);
expect(el.querySelectorAll('.pill-ia').length).toBe(0);
expect(el.querySelectorAll('.pill-nd').length).toBe(2);
unmount(el, root);
  });
});
