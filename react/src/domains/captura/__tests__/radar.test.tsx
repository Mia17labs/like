// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { RadarTitle, OppRow, RadarList, ToolRowItem, KeyHint, radarBoxText } from '../radar';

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

describe('opp row 1:1 (data-args JSON)', () => {
  const b = { id: `a'b&c`, name: 'N', sector: 'S', city: 'C', country: 'ES', rating: 4.55, reviews: 7, dist: 1.2, prob: null };
it('inner exacto', () => {
    const { el, root } = mount(<OppRow b={b} />);

expect(el.querySelector('[data-args]')?.getAttribute('data-args')).toBe(`["a'b&c","web"]`);
expect(el.querySelector('b')?.textContent).toBe('N');
expect(el.querySelector('.flag')?.textContent).toBe('ES');

expect(el.querySelector('.lead-rate')?.textContent).toBe('★4.5');
expect(el.textContent).toContain('7 reseñas');
expect(el.textContent).toContain('1.2 km');

expect(el.querySelector('[title="Sin medición real disponible"]')).toBeNull();
unmount(el, root);
  });
it('lista === fila', () => {
    const a = mount(<RadarList items={[b]} />);
    const o = mount(<OppRow b={b} />);
expect(a.el.innerHTML).toBe(o.el.innerHTML);
unmount(a.el, a.root);
unmount(o.el, o.root);
  });
it('sin rating', () => {
    const { el, root } = mount(<OppRow b={{ name: 'N', reviews: 0, dist: 0 }} />);
expect(el.textContent).toContain('0 reseñas');
unmount(el, root);
  });
it('acciones biz con handlers (sin data-act)', () => {
    const { el, root } = mount(<OppRow b={b} />);
expect(el.querySelectorAll('[data-act="showBiz"]').length).toBe(0);
expect(el.querySelector('[data-args]')).not.toBeNull();
unmount(el, root);
  });
});

describe('title 1:1', () => {
it('desc/asc', () => {
    const { el, root } = mount(<RadarTitle dir="desc" />);
expect(el.textContent).toContain('Resultados de este barrido');
    const btn = el.querySelector('[data-act="toggleRadarResultsSort"]');
expect(btn?.getAttribute('title')).toBe('Ordenar por reseñas');
expect(btn?.textContent).toBe('↓ reseñas');
unmount(el, root);
    const a = mount(<RadarTitle dir="asc" />);
expect(a.el.textContent).toContain('↑ reseñas');
unmount(a.el, a.root);
  });
});

describe('tool rows 1:1', () => {
it('mail+web+portfolio', () => {
    const r = { source: 'hunter', name: 'P', website: 'x@yy.com', meta: 'CEO', email: 'p@yy.com' };
    const { el, root } = mount(<ToolRowItem r={r} />);
    const copy = el.querySelector('[data-act="radarToolCopy"]');
expect(copy?.getAttribute('data-arg')).toBe('p@yy.com');
expect(el.querySelector('[data-act="radarToolAddLead"]')).not.toBeNull();
expect(el.querySelector('b')?.textContent).toBe('P');
unmount(el, root);
  });
it('error/info sin botón portfolio', () => {
    const e = mount(<ToolRowItem r={{ source: 'error', name: 'Boom' }} />);
expect(e.el.querySelectorAll('[data-act="radarToolAddLead"]').length).toBe(0);
unmount(e.el, e.root);
    const i = mount(<ToolRowItem r={{ source: 'info', name: 'I' }} />);
expect(i.el.querySelectorAll('[data-act="radarToolAddLead"]').length).toBe(0);
unmount(i.el, i.root);
  });
});

describe('box textos exactos', () => {
it('searching/message/tool-missing/error', () => {

expect(radarBoxText({ kind: 'searching' })).toBe('Searching…');
expect(radarBoxText({ kind: 'message', text: 'X' })).toBe('X');
expect(radarBoxText({ kind: 'tool-missing', tool: 'zz' })).toBe('Tool not implemented: zz');
expect(radarBoxText({ kind: 'error', message: 'E' })).toBe('E');
  });
});

describe('keyhint 1:1', () => {
it('ok/miss', () => {
    const o = mount(<KeyHint b="Places key OK" />);
expect(o.el.querySelector('.rtool-keychip.ok')?.textContent).toBe('Places key OK');
unmount(o.el, o.root);
    const m = mount(<KeyHint b="Hunter missing" />);
expect(m.el.querySelector('.rtool-keychip.miss')?.textContent).toBe('Hunter missing');
unmount(m.el, m.root);
  });
});

describe('RadarView · herramientas', () => {
it('tool tabs y filas desde radarTool', async () => {
    const { RadarView } = await import('../radarview');
    const { __resetMiscForTests, setRadarToolSlice } = await import('../../../store/slices/misc');
    const { __resetViewForTests } = await import('../../../store/slices/view');
    const { __resetBizForTests } = await import('../../../store/slices/biz');
    const { __resetRadarForTests } = await import('../../../store/slices/radar');
    const { __resetConnForTests } = await import('../../../store/slices/conn');
    const { __resetMapCountryForTests } = await import('../../../store/slices/mapCountry');
    const { __resetMarketForTests } = await import('../../../store/slices/market');
__resetMiscForTests({ radarTool: 'apollo' });
__resetViewForTests('radar');
__resetBizForTests([]);
__resetRadarForTests({} as never);
__resetConnForTests({} as never);
__resetMapCountryForTests('ALL');
__resetMarketForTests('ALL');
setRadarToolSlice('apollo');
    const { el, root } = mount(<RadarView />);
expect(el.querySelector('[data-rtool="apollo"]')).not.toBeNull();
expect(el.querySelector('.scanx-tab.on')).not.toBeNull();
expect(el.querySelector('[data-for="apollo"]')).not.toBeNull();
expect((el.querySelector('[data-for="apollo"]') as HTMLElement | null)?.hidden).toBe(false);
expect((el.querySelector('[data-for="places"]') as HTMLElement | null)?.hidden).toBe(true);
unmount(el, root);
  });
});

describe('RadarView · zona y estadísticas', () => {
it('stats + zona + textos desde slices', async () => {
    const { RadarView } = await import('../radarview');
    const { __resetBizForTests, setBizSlice } = await import('../../../store/slices/biz');
    const { __resetRadarForTests, setRadarSlice } = await import('../../../store/slices/radar');
    const { __resetConnForTests } = await import('../../../store/slices/conn');
    const { __resetMapCountryForTests } = await import('../../../store/slices/mapCountry');
    const { __resetMarketForTests } = await import('../../../store/slices/market');
    const { __resetViewForTests } = await import('../../../store/slices/view');
__resetBizForTests([]);
__resetRadarForTests({ zone: 'c1', source: 'auto', depth: 10 } as never);
__resetConnForTests({} as never);
__resetMapCountryForTests('ALL');
__resetMarketForTests('ALL');
__resetViewForTests('radar');
setBizSlice([
      { id: 'b1', name: 'Caliente', city: 'C1', stage: 'nuevo', reviews: 2, phone: '111', rating: 4.5 },
      { id: 'b2', name: 'Frio', city: 'C1', stage: 'nuevo', reviews: 30, phone: '', rating: 0 },
    ]);
setRadarSlice({ zone: 'c1' } as never);
    const { el, root } = mount(<RadarView />);
expect(el.querySelector('#radDetected')?.textContent).toBe('2');
expect(el.querySelector('#radNoSig')?.textContent).toBe('1');
expect(el.querySelector('#radWithPhone')?.textContent).toBe('1');
expect(el.querySelector('#radAvgRating')?.textContent).toBe('4.5');
expect(el.querySelector('#zoneLabel')?.textContent).toBe('c1');
expect(el.textContent).toContain('Overpass (OpenStreetMap)');
unmount(el, root);
  });
});

describe('RadarView · alcance y orden', () => {

it('scope/sort con on desde el slice (sin reseteo a all/name)', async () => {
    const { RadarView } = await import('../radarview');
    const { __resetViewForTests } = await import('../../../store/slices/view');
    const { __resetBizForTests } = await import('../../../store/slices/biz');
    const { __resetRadarForTests } = await import('../../../store/slices/radar');
    const { __resetConnForTests } = await import('../../../store/slices/conn');
    const { __resetMapCountryForTests } = await import('../../../store/slices/mapCountry');
    const { __resetMarketForTests } = await import('../../../store/slices/market');
    const { __resetMiscForTests } = await import('../../../store/slices/misc');
    const { __resetZoneForTests } = await import('../../../store/slices/zone');
    try {
__resetViewForTests('radar');
__resetBizForTests([]);
__resetRadarForTests({} as never);
__resetConnForTests({} as never);
__resetMapCountryForTests('ALL');
__resetMarketForTests('ALL');
__resetMiscForTests({ radarTool: 'places' });
__resetZoneForTests();
      const d = mount(<RadarView />);
expect(d.el.querySelector('[data-zscope="all"]')).not.toBeNull();
expect(d.el.querySelector('.zfan-chip.on')).not.toBeNull();
unmount(d.el, d.root);
__resetZoneForTests({ scope: 'nat', sort: 'count' });
      const { el, root } = mount(<RadarView />);
expect(el.querySelector('[data-act="setZoneScope"]')).not.toBeNull();
      const nat = el.querySelector('[data-zscope="nat"]');
expect(nat?.className).toContain('zfan-chip');
expect(nat?.className).toContain('on');
      const sort = el.querySelector('[data-zsort="count"]');
expect(sort?.className).toContain('zfan-chip');
expect(sort?.className).toContain('on');
unmount(el, root);
    } finally {
__resetZoneForTests();
    }
  });
});
