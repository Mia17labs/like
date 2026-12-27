// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import {
setAnaResultsViewSlice,
setAnaReportViewSlice,
setAnaMultiViewSlice,
__resetMiscForTests,
} from '../../../store/slices/misc';
import { AnalisisView } from '../analisisview';

afterEach(() => {
__resetMiscForTests();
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

describe('anaResults host', () => {
it('boot 1:1 (sin pintar = empty/none)', () => {
    const { el, root } = mount(<AnalisisView />);
expect(el.textContent).toContain('Sin análisis todavía');
unmount(el, root);
  });
it('empty legacy', () => {
setAnaResultsViewSlice({ kind: 'empty', empty: 'legacy' });
    const { el, root } = mount(<AnalisisView />);
expect(el.textContent).toContain('versión anterior');
unmount(el, root);
  });
it('results pinta informe + reporte local por defecto', () => {
setAnaResultsViewSlice({ kind: 'results', deep: { channels: [] }, services: [], reportB: { name: 'N' } });
    const { el, root } = mount(<AnalisisView />);
expect(el.textContent).toContain('Informe narrativo IA');
expect(el.textContent).toContain('Relanza el análisis 360');
unmount(el, root);
  });
it('dossier', () => {
setAnaResultsViewSlice({ kind: 'dossier', b: null });
    const { el, root } = mount(<AnalisisView />);
expect(el.textContent).toContain('Negocio no encontrado');
unmount(el, root);
  });
});

describe('anaReport sub-host', () => {
  const results = { kind: 'results', deep: { channels: [] }, services: [], reportB: { name: 'N' } };
it('generating', () => {
setAnaResultsViewSlice(results);
setAnaReportViewSlice({ kind: 'generating', model: 'M' });
    const { el, root } = mount(<AnalisisView />);
expect(el.textContent).toContain('Generando informe con M');
unmount(el, root);
  });
it('ai', () => {
setAnaResultsViewSlice(results);
setAnaReportViewSlice({ kind: 'ai', title: 'T', bodyHtml: 'plano' });
    const { el, root } = mount(<AnalisisView />);
expect(el.textContent).toContain('T');
expect(el.querySelector('.ai-report-frame')).not.toBeNull();
unmount(el, root);
  });
it('nuevo resultado resetea el override (1:1 con el mount)', () => {
setAnaResultsViewSlice(results);
setAnaReportViewSlice({ kind: 'generating', model: 'M' });
    const a = mount(<AnalisisView />);
expect(a.el.textContent).toContain('Generando informe con M');
unmount(a.el, a.root);

setAnaReportViewSlice(null);
setAnaResultsViewSlice(results);
    const b = mount(<AnalisisView />);
expect(b.el.textContent).toContain('Relanza el análisis 360');
unmount(b.el, b.root);
  });
});

describe('anaMulti sub-host', () => {
it('pinta AiReport cuando hay override', () => {
setAnaResultsViewSlice({ kind: 'results', deep: { channels: [], multi: [], unifiedReport: 'u' }, services: [], reportB: null });
    const a = mount(<AnalisisView />);
expect(a.el.textContent).toContain('Informe multi-modelo');
unmount(a.el, a.root);
setAnaMultiViewSlice({ title: 'Consenso', bodyHtml: 'plano' });
    const { el, root } = mount(<AnalisisView />);
expect(el.textContent).toContain('Consenso');
expect(el.querySelector('.ai-report-frame')).not.toBeNull();
unmount(el, root);
  });
});
