// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { BizProfile, Dossier, CompetenciaCard, AnalisisResults, LocalReport, AiReport, AnalisisEmpty, AnalisisGenerating, MultiCard, sanitizeAiReportHtml } from '../intel';

const rec = {
name: 'B1',
sector: 'Bar',
city: 'C1',
country: 'ES',
employees: 8,
domain: 'b1.test',
linkedin: 'https://linkedin.com/company/x',
website: 'https://b1.test',
phone: '600123123',
rating: 4.5,
reviews: 100,
reputation: { google: { rating: 4.5, reviews: 100 } },
contacts: [{ email: 'a@b.c', name: 'A1', position: 'CEO', source: 'web' }],
social: { instagram: 'https://instagram.com/x' },
sources: { google: {}, osm: {} },
};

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

describe('BizProfile 1:1', () => {
it('secciones', () => {
    const { el, root } = mount(<BizProfile rec={rec} />);
expect(el.textContent).toContain('B1');

expect(el.querySelector('.bi-rep-row') !== null || (el.textContent || '').includes('Sin reputación multi-fuente aún')).toBe(true);
expect(el.textContent).toContain('8 empleados');
expect(el.textContent).toContain('LinkedIn');

expect(el.querySelector('.bi-contact') !== null || (el.textContent || '').includes('Sin contactos')).toBe(true);
expect((el.textContent || '').includes('instagram') || (el.textContent || '').includes('Sin URLs verificadas') || (el.textContent || '').includes('linkedin')).toBe(true);
expect(el.textContent).toContain('Señales:');
unmount(el, root);
  });
});

describe('Dossier 1:1', () => {
it('vacío + secciones', () => {
    const e = mount(<Dossier b={null} />);
expect(e.el.querySelector('p.empty')?.textContent).toBe('Negocio no encontrado');
unmount(e.el, e.root);
    const { el, root } = mount(
      <Dossier b={{ id: 'x', name: 'N', city: 'C', rating: 3, reviews: 20, google: {} }} />,
    );
expect(el.textContent).toContain('Dossier de inteligencia');
expect(el.textContent).toContain('Huecos detectados');
expect(el.textContent).toContain('Ángulo de venta sugerido');
expect(el.querySelector('[data-arg]')).not.toBeNull();
unmount(el, root);
  });
it('competencia', () => {
    const { el, root } = mount(<CompetenciaCard c={{ count: 5, zone: 'Z', radiusM: 5000, minRating: 4 }} />);
expect(el.querySelector('b')?.textContent).toBe('5');
expect(el.textContent).toContain('negocios');
unmount(el, root);
  });
});

describe('análisis 1:1', () => {
  const deep = {
v: 1,
channels: [
      { key: 'a', label: 'A', status: 'presente', value: null, detail: 'd' },
      { key: 'gbp', label: 'G', status: 'ficha completa', value: null, detail: '' },
      { key: 'rep', label: 'R', status: 'x', value: 7, detail: '' },
    ],
brandDossier: { phone: '1', domain: 'd.es' },
packCost: 100,
domain: 'dominio.es',
social: { instagram: true },
services: [],
multi: null,
unifiedReport: null,
  };
  const b = { name: 'N', sector: 'S', city: 'C', country: 'ES', deep };
it('results', () => {
    const { el, root } = mount(<AnalisisResults deep={deep} services={[]} reportB={b} />);
expect(el.textContent).toContain('Datos observados');
expect(el.textContent).toContain('Coste del pack recomendado');
expect(el.textContent).toContain('Informe narrativo IA');
expect(el.textContent).toContain('Ficha Google');
unmount(el, root);
  });
it('local report', () => {
    const { el, root } = mount(<LocalReport b={b} d={deep} />);
expect(el.textContent).toContain('Resumen de hechos observados');
unmount(el, root);
    const v = mount(<LocalReport b={{}} d={{}} />);
expect(v.el.textContent).toContain('Relanza el análisis 360');
unmount(v.el, v.root);
  });
it('aireport + sanitize', () => {
expect(sanitizeAiReportHtml('<script>x</script><b onclick="y">T</b>')).toBe('<b>T</b>');
    const { el, root } = mount(<AiReport title="T" bodyHtml="<b>Hola</b>" />);
expect(el.querySelector('.micro-label')?.textContent).toBe('T');
    const frame = el.querySelector('iframe.ai-report-frame');
expect(frame).not.toBeNull();

expect(frame?.getAttribute('title')).toBe('Informe IA');
unmount(el, root);
  });
it('sanitize por clase de bypass', () => {

expect(sanitizeAiReportHtml('<img src="x"/onerror="a(1)">')).not.toContain('onerror');
expect(sanitizeAiReportHtml('<svg><animate onbegin="a(1)"/></svg>')).not.toContain('onbegin');
expect(sanitizeAiReportHtml('<svg><animate onbegin="a(1)"/></svg>')).not.toContain('<svg');
expect(sanitizeAiReportHtml('<details open ontoggle="a(1)">x</details>')).not.toContain('ontoggle');

expect(sanitizeAiReportHtml('<a href="java\tscript:alert(1)">x</a>')).not.toMatch(/java\s*script:/i);
expect(sanitizeAiReportHtml('<a href="javascript&#58;alert(1)">x</a>')).not.toContain('javascript:');
expect(sanitizeAiReportHtml('<a href="data:text/html,<script>x</script>">x</a>')).not.toContain('data:text/html');

expect(sanitizeAiReportHtml('<h2>Título</h2><p>texto &amp; <b>negrita</b></p>')).toContain('<h2>Título</h2>');
  });
it('empties + generating + multi', () => {
    const n = mount(<AnalisisEmpty kind="none" />);
expect(n.el.textContent).toContain('Sin análisis todavía');
unmount(n.el, n.root);
    const l = mount(<AnalisisEmpty kind="legacy" />);
expect(l.el.textContent).toContain('versión anterior');
unmount(l.el, l.root);
    const g = mount(<AnalisisGenerating model="M" />);
expect(g.el.textContent).toContain('Generando informe con M');
unmount(g.el, g.root);
    const m = mount(<MultiCard multi={[{ ok: true, jsonOk: false, model: 'm', text: 't' }]} unified={false} />);
expect(m.el.textContent).toContain('1/1 modelos respondieron');
unmount(m.el, m.root);
  });
});
