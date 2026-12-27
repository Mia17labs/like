// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ScanRowItem, ScanKpis, ScanBox } from '../scanners';
import { ScannersView } from '../scannersview';
import { __resetScannersForTests, setScannersSlice } from '../../../store/slices/scanners';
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

describe('scan row 1:1', () => {
  const r = {
id: 'b1',
name: 'A&B',
country: 'ES',
lang: 'es',
sector: 'Bar',
city: 'C1',
rating: 4.5,
reviews: 3,
phone: '1',
topPitch: 'Top!',
gaps: [{ sev: 'high', title: 'T', why: 'W', pitch: 'P' }],
packs: ['web-es'],
  };
it('inner exacto con gaps/packs[data-args JSON]', () => {
    const g = globalThis as unknown as Record<string, unknown>;
g.svcById = (id: string) => ({ 1: 'Pack ' + id });
    const { el, root } = mount(<ScanRowItem r={r} />);
expect(el.querySelector('b')?.textContent).toBe('A&B');
expect(el.querySelector('.chip')?.textContent).toBe('ES · ES');
    const gap = el.querySelector('li.scanx-iss.scanx-high');
expect(gap).not.toBeNull();
expect(gap?.querySelector('strong')?.textContent).toBe('T');
expect(gap?.textContent).toContain('W');
expect(gap?.querySelector('.scanx-pitch')?.textContent).toBe('→ P');

expect(el.querySelector('[data-args]')?.getAttribute('data-args')).toBe('["b1","web-es"]');
    const btns = Array.from(el.querySelectorAll('button'));
expect(btns.some((b) => b.textContent === 'Pack web-es')).toBe(true);
expect(el.querySelector('.scanx-top b')?.textContent).toBe('Top!');
    const prop = btns.find((b) => (b.textContent || '').includes('Propuesta'));
expect(prop?.getAttribute('data-arg')).toBe('b1');
expect(btns.some((b) => b.textContent === '360')).toBe(true);
unmount(el, root);
    delete g.svcById;
  });
it('pluralización huecos + sin tel', () => {
    const { el, root } = mount(<ScanRowItem r={{ name: 'N', gaps: [] }} />);
expect(el.textContent).toContain('0 huecos detectados');
expect(el.textContent).toContain('· sin tel');
expect(el.textContent).toContain('★ N/D');
unmount(el, root);
    const v = mount(<ScanRowItem r={{ name: 'N<script>', gaps: [{ sev: 'high"onmouseover="x', title: 'T', why: 'W', pitch: 'P' }] }} />);

expect(v.el.querySelector('script')).toBeNull();
expect(v.el.querySelector('[onmouseover]')).toBeNull();
expect(v.el.textContent).toContain('N<script>');
unmount(v.el, v.root);
  });
it('componente estable', () => {
    const a = mount(<ScanRowItem r={r} />);
    const b = mount(<ScanRowItem r={r} />);
expect(a.el.innerHTML).toBe(b.el.innerHTML);
unmount(a.el, a.root);
unmount(b.el, b.root);
  });
});

describe('kpis 1:1', () => {
it('vacío', () => {
    const { el, root } = mount(<ScanKpis res={[]} />);
    const blocks = Array.from(el.querySelectorAll('.pkpi'));
expect(blocks.length).toBe(3);
expect(blocks[0].querySelector('.pkpi-label')?.textContent).toBe('Estado');
expect(blocks[0].querySelector('b')?.textContent).toBe('—');
expect(blocks[0].querySelector('em')?.textContent).toBe('Elige pestaña y escanea');
expect(blocks[1].querySelector('.pkpi-label')?.textContent).toBe('Lógica');
expect(blocks[1].querySelector('b')?.textContent).toBe('1 gap');
expect(blocks[1].querySelector('em')?.textContent).toBe('= 1 ángulo de venta');
expect(blocks[2].querySelector('.pkpi-label')?.textContent).toBe('Idioma');
expect(blocks[2].querySelector('b')?.textContent).toBe('auto');
expect(blocks[2].querySelector('em')?.textContent).toBe('según país del comercio');
unmount(el, root);
  });
it('conteos por severidad', () => {
    const { el, root } = mount(
      <ScanKpis res={[{ gaps: [{ sev: 'high' }] }, { gaps: [{ sev: 'low' }] }, { gaps: [] }]} />,
    );
expect(el.querySelector('.pkpi-hi b')?.textContent).toBe('1');
expect(el.querySelector('.pkpi-hi .pkpi-label')?.textContent).toBe('Con hueco crítico');
expect(el.textContent).toContain('Mejorables');
expect(el.querySelector('.pkpi-ok b')?.textContent).toBe('1');
expect(el.querySelector('.pkpi-ok .pkpi-label')?.textContent).toBe('Sin huecos');
unmount(el, root);
  });
});

describe('box 1:1', () => {
it('vacío + cap 100', () => {
    const e = mount(<ScanBox res={[]} />);
expect(e.el.querySelector('p.empty b')?.textContent).toBe('Escanear ahora');
expect(e.el.textContent).toContain('Pulsa');
unmount(e.el, e.root);
    const res = Array.from({ length: 120 }, (_, i) => ({ name: 'N' + i }));
    const { el, root } = mount(<ScanBox res={res} />);
expect(el.querySelectorAll('.scanx-row').length).toBe(100);
unmount(el, root);
  });
});

describe('ScannersView · pestañas', () => {
it('tabs con on desde el slice, un solo disparo (sin data-act)', () => {
__resetScannersForTests({ tab: 'gbp', results: [] });
__resetViewForTests('scanners');
setScannersSlice({ tab: 'tech', results: [] });
    const { el, root } = mount(<ScannersView />);

expect(el.querySelectorAll('[data-act="setScannerTab"]').length).toBe(0);
expect(el.querySelector('[data-scan="tech"]')).not.toBeNull();
expect(el.querySelector('.scanx-tab.on')).not.toBeNull();
unmount(el, root);
  });
});
