// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { normHtml } from '../../../test-utils';
import {
WeekStrip,
MondayGrid,
PanelKpis,
Hero,
insightCard,
Insights,
PanelTop,
PanelProb,
PanelMarkets,
PanelDemand,
PanelUpsell,
} from '../panel';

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

describe('WeekStrip/monday 1:1', () => {
it('strip', () => {
    const { el, root } = mount(<WeekStrip w={{ id: 'W3', touches: 5, target: 10, props: 2, won: 1 }} due={4} sell={false} />);
expect(el.textContent).toContain('Semana W3');
expect(el.textContent).toContain('5/10 toques · 2 propuestas · 1 cierres');
expect(el.textContent).toContain('Hoy · 4 atrasados');
expect(el.textContent).toContain('Solo vender');
unmount(el, root);
  });
it('grid', () => {
    const { el, root } = mount(<MondayGrid cards={[{ id: 'web-es', name: 'N', desc: 'D', price: 690 }]} />);
expect(el.querySelector('[data-arg="web-es"]')).not.toBeNull();
expect(el.textContent).toContain('Usar en pack');
unmount(el, root);
  });
});

describe('kpis 1:1', () => {
it('cartera, desglose y avance del objetivo', () => {
    const { el, root } = mount(
      <PanelKpis k={{ n: 3, high: 1, phone: 2, prop: 1, won: 1, mrr: 29, pct: 5, closed: 600, target: 12000, ia: 2 }} />,
    );
    const bolds = Array.from(el.querySelectorAll('b')).map((b) => b.textContent);
expect(bolds).toContain('3');
expect(bolds).toContain('5%');
expect(el.textContent).toContain('negocios visibles');
expect(el.textContent).toContain('MRR29');
expect(el.querySelectorAll('dd')).toHaveLength(6);
expect(el.querySelector('circle[stroke-dasharray]')?.getAttribute('stroke-dasharray')).toBe('5 100');
unmount(el, root);
  });
});

describe('hero 1:1 (4 estados)', () => {
it('empty/hot/warm/idle', () => {
    const e = mount(<Hero state={{ kind: 'empty' }} />);
expect(e.el.textContent).toContain('Cartera vacía');
unmount(e.el, e.root);
    const h = mount(<Hero state={{ kind: 'hot', top: { id: 'a&b', name: 'N', sector: 'S', city: 'C' } }} />);
expect(h.el.textContent).toContain('Siguiente acción: envía propuesta a N');
expect(h.el.querySelector('[data-arg="a&b"]')).not.toBeNull();
unmount(h.el, h.root);
    const w = mount(<Hero state={{ kind: 'warm', pend: { id: 'p', name: 'P' } }} />);
expect(w.el.textContent).toContain('seguimiento a P');
unmount(w.el, w.root);
    const i = mount(<Hero state={{ kind: 'idle' }} />);
expect(i.el.textContent).toContain('Sin acciones urgentes');
unmount(i.el, i.root);
  });
});

describe('insights 1:1 (2 cards, la 3ª nunca se pintaba)', () => {
it('cards', () => {
    const { el, root } = mount(
      <Insights
cards={[
          { color: '#8ed0ff', label: 'Top oportunidad', title: 'N', desc: 'D', btn: { act: 'goProposalFor', arg: 'x', label: 'Lanzar propuesta', primary: true } },
          { color: '#ffc864', label: 'Mercado caliente', title: 'T', desc: 'X', btn: null },
        ]}
      />,
    );
expect(el.querySelector('[data-dyn="color:#8ed0ff"]')).not.toBeNull();
    const btn = el.querySelector('[data-arg="x"]');
expect(btn?.textContent).toBe('Lanzar propuesta');
expect(btn?.className).toContain('btn-primary');

expect(el.querySelectorAll('[data-act="goProposalFor"]').length).toBe(0);

expect(normHtml(insightCard('#8ed0ff', 'L', 'T', 'D', ''))).toBe(normHtml('<div class="card insight"><span class="micro-label u-m0" data-dyn="color:#8ed0ff">L</span><b>T</b><p>D</p></div>'));
unmount(el, root);
  });
});

describe('panel tabs 1:1', () => {
  const b = { id: 'x', name: 'N', sector: 'S', city: 'C', country: 'ES', rating: 4, reviews: 5, dist: 1, stage: 'nuevo' };
it('top rows', () => {
    const { el, root } = mount(<PanelTop list={[b]} />);
expect(el.querySelector('.opp-rank')?.textContent).toBe('1');
expect(el.querySelector('[data-args]')?.getAttribute('data-args')).toBe('["x","analisis"]');
unmount(el, root);
  });
it('prob table', () => {
    const { el, root } = mount(<PanelProb list={[b]} />);
    const monos = Array.from(el.querySelectorAll('td.mono')).map((t) => t.textContent);
expect(monos).toContain('5');
expect(el.textContent).toContain('Nuevo lead');
unmount(el, root);
  });
it('markets', () => {
    const { el, root } = mount(
      <PanelMarkets cards={[{ cc: 'ES', name: 'España', color: '#8ed0ff', n: 2, avg: 4.5, won: 1, top: 'N', filterable: true }]} />,
    );
expect(el.textContent).toContain('2 negocios');
expect(el.textContent).toContain('Filtrar mercado');
unmount(el, root);
  });
it('demand', () => {
    const { el, root } = mount(<PanelDemand rows={[{ name: 'Web', price: 690, count: 3, pct: 50 }]} />);
expect(el.querySelector('[data-dyn="width:50%"]')).not.toBeNull();
expect(el.textContent).toContain('3 negocios');
unmount(el, root);
  });
it('upsell lleno/vacío', () => {
    const f = mount(<PanelUpsell items={[{ biz: 'B', desc: 'D', svc: 'Web', price: 100, svcId: 'web-es' }]} emptyInner="X" />);
expect(f.el.textContent).toContain('Añadir al pack');
unmount(f.el, f.root);
    const v = mount(<PanelUpsell items={[]} emptyInner="Sin X" />);
expect(v.el.querySelector('p.empty')?.textContent).toBe('Sin X');
unmount(v.el, v.root);
    const x = mount(<PanelUpsell items={[{ biz: 'B<script>', desc: 'D', svc: 'S', price: 1, svcId: 'x' }]} emptyInner="X" />);

expect(x.el.querySelector('script')).toBeNull();
expect(x.el.textContent).toContain('B<script>');
unmount(x.el, x.root);
  });
});

describe('PanelView · pestañas', () => {
it('tabs con on desde el slice, un solo disparo (sin data-act)', async () => {
    const { PanelView } = await import('../panelview');
    const { __resetPanelTabForTests, setPanelTabSlice } = await import('../../../store/slices/panelTab');
    const { __resetBizForTests } = await import('../../../store/slices/biz');
    const { __resetViewForTests } = await import('../../../store/slices/view');
__resetPanelTabForTests('top');
__resetBizForTests([]);
__resetViewForTests('panel');
setPanelTabSlice('markets');
    const { el, root } = mount(<PanelView />);

expect(el.querySelectorAll('[data-act="setPanelTab"]').length).toBe(0);
expect(el.querySelector('[data-arg="markets"]')).not.toBeNull();
unmount(el, root);
  });
});

describe('PanelView · duplicados', () => {
it('dedupe + scroll con handlers (sin data-act)', async () => {
    const { PanelView } = await import('../panelview');
    const { __resetBizForTests } = await import('../../../store/slices/biz');
    const { __resetViewForTests } = await import('../../../store/slices/view');
__resetBizForTests([]);
__resetViewForTests('panel');
    const { el, root } = mount(<PanelView />);
expect(el.querySelectorAll('[data-act="dedupePortfolio"]').length).toBe(0);
expect(el.querySelectorAll('[data-act="scrollToMondaySprint"]').length).toBe(0);
expect(el.textContent).toContain('Limpiar duplicados');
expect(el.textContent).toContain('Sprint lunes');
unmount(el, root);
  });
});
