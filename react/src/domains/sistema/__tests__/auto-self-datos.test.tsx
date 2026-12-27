// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { AutoView } from '../autoview';
import { ServResults, type ServRow } from '../team';
import { ServicioView } from '../../comercial/servicioview';
import { setBizSlice } from '../../../store/slices/biz';
import { setUsersSlice } from '../../../store/slices/users';
import { setAutoSlice } from '../../../store/slices/auto';
import { setServSlice } from '../../../store/slices/serv';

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

const bizRows = [
  { id: 'a1', name: 'Autoescuela Vía', sector: 'formación', city: 'Madrid', country: 'ES', stage: 'propuesta', rating: 4.6, phone: '+34600444555', score: 74, scoreSource: 'multi-agent', prototype: 'Editorial', recPack: ['p1'], reviews: 52 },
  { id: 'a2', name: 'Taller Ebro', sector: 'taller', city: 'Zaragoza', country: 'ES', stage: 'nuevo', rating: 3.9, phone: '+34977123456', recPack: ['p2'], reviews: 12 },
  { id: 'a3', name: 'Librería Nova', sector: 'retail', city: 'Valencia', country: 'ES', stage: 'nuevo', reviews: 8 },
];

beforeEach(() => {
  setBizSlice(bizRows);
  setUsersSlice([]);
  setServSlice({ scope: 'todos', limit: 10, threshold: 95, country: '', channel: 'wa', steps: {}, running: false, lastRun: [], lastStats: undefined });
  setAutoSlice({ on: false, cycles: 0, log: [], timer: null });
});

describe('Auto: huella real del piloto', () => {
it('lista solo con huella (prototipo/pack) + pill IA real + rating', () => {
    setAutoSlice({ cycles: 3 });
    const { el, root } = mount(<AutoView />);
    const rows = [...el.querySelectorAll('.auto-biz')];
expect(rows.length).toBe(2);
expect(rows[0].textContent).toContain('prototipo Editorial');
    const pill = rows[0].querySelector('.pill-ia');
expect(pill?.textContent).toBe('74/100');
expect(pill?.getAttribute('title') || '').toContain('multi-agent');
expect(rows[1].querySelector('.kan-rate')?.textContent).toBe('3.9 ★');
unmount(el, root);
  });
it('fijo → sin enlace WhatsApp; móvil real → wa.me', () => {
    setAutoSlice({ cycles: 1 });
    const { el, root } = mount(<AutoView />);
    const fija = [...el.querySelectorAll('.auto-biz')].find((r) => (r.textContent || '').indexOf('Taller Ebro') >= 0) as HTMLElement | null;
expect(fija?.querySelector('.kan-ct-wa')).toBeNull();
    const movil = [...el.querySelectorAll('.auto-biz')].find((r) => (r.textContent || '').indexOf('Autoescuela Vía') >= 0) as HTMLElement | null;
expect(movil?.querySelector('.kan-ct-wa')?.getAttribute('href') || '').toContain('wa.me');
unmount(el, root);
  });
it('sin trabajo del piloto → vacío honesto (sin lista)', () => {
    setBizSlice([bizRows[2]]);
    const { el, root } = mount(<AutoView />);
expect(el.textContent).toContain('El piloto todavía no ha trabajado');
expect(el.querySelector('.auto-biz')).toBeNull();
unmount(el, root);
  });
it('KPIs honestos en frío: 0 con sus etiquetas reales (strip .pkpi)', () => {
    const { el, root } = mount(<AutoView />);
    const cap = el.querySelector('#autoCaptured')?.textContent;
expect(cap).toBe('0');
    const lbls = [...el.querySelectorAll('.pkpi .pkpi-label')].map((x) => (x.textContent || '').trim());
expect(lbls).toContain('Leads');
expect(lbls).toContain('Ciclos');
    
expect(el.querySelectorAll('.ops-kpis .pkpi').length).toBe(4);
unmount(el, root);
  });
});

describe('Self-service: tabla con lo medido', () => {
it('pill IA real en fila puntuada; rating junto a ciudad; sin dato → nada (N/A muerto fuera)', () => {
    const rows: ServRow[] = [
      { name: 'Autoescuela Vía', city: 'Madrid', pack: 2, mrr: 40, estado: 'Propuesta', rating: 4.6, cc: 'ES', score: 74, scoreSource: 'multi-agent' },
      { name: 'Librería Nova', city: 'Valencia', pack: 0, mrr: 0, estado: 'Preparado' },
    ];
    const { el, root } = mount(
      <table>
<thead />
<tbody>
          <ServResults rows={rows} />
        </tbody>
</table>,
    );
    const trs = [...el.querySelectorAll('tr')];
    const con = trs.find((t) => (t.textContent || '').indexOf('Autoescuela Vía') >= 0) as HTMLElement | null;
expect(con?.querySelector('.pill-ia')?.textContent).toBe('74/100');
expect(con?.querySelector('.kan-rate')?.textContent).toBe('4.6 ★');
expect(con?.textContent).toContain('ES');
    const sin = trs.find((t) => (t.textContent || '').indexOf('Librería Nova') >= 0) as HTMLElement | null;
expect(sin?.querySelector('.pill-nd')).toBeNull();
expect(sin?.querySelector('.pill-ia')).toBeNull();
unmount(el, root);
  });
it('filas antiguas sin negocio en cartera → sin ruido (nada en col IA)', () => {
    const rows: ServRow[] = [{ name: 'BarFuera', city: 'Soria', pack: 1, mrr: 12, estado: 'Propuesta' }];
    const { el, root } = mount(
      <table>
<thead />
<tbody>
          <ServResults rows={rows} />
        </tbody>
</table>,
    );
expect(el.querySelector('.pill-nd')).toBeNull();
expect(el.querySelector('.pill-ia')).toBeNull();
unmount(el, root);
  });
it('sin ejecuciones → copy honesto', () => {
    const { el, root } = mount(
      <table>
<tbody>
          <ServResults rows={[]} />
        </tbody>
</table>,
    );
expect(el.textContent).toContain('Todavía no hay ejecuciones');
unmount(el, root);
  });
it('alcance real en la vista: nº honesto con config «todos» (3 de la cartera, tope 10)', () => {
    const { el, root } = mount(<ServicioView />);
    const strip = el.querySelector('.serv-scope-strip') as HTMLElement | null;
expect(strip).not.toBeNull();
expect(strip?.querySelector('.serv-scope-n')?.textContent).toBe('3');
expect(strip?.textContent).toContain('tope 10');
unmount(el, root);
  });
it('alcance real con país vacío en scope país → 0 + honesto', () => {
    setServSlice({ scope: 'pais', country: 'PT' });
    const { el, root } = mount(<ServicioView />);
    const strip = el.querySelector('.serv-scope-strip') as HTMLElement | null;
expect(strip?.querySelector('.serv-scope-n')?.textContent).toBe('0');
expect(strip?.textContent).toContain('sin negocios en este alcance');
unmount(el, root);
  });
});
