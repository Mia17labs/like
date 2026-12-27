// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ComRows, AutoLogList, PlacesBox, Briefing, EnrichBtnLabel } from '../auto';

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

describe('ComRows 1:1', () => {
it('vacío + filas', () => {
    const e = mount(<ComRows coms={[]} />);
expect(e.el.querySelector('p.dim.small')?.textContent).toBe('Crea comerciales en Usuarios para asignar leads en round-robin.');
unmount(e.el, e.root);
    const { el, root } = mount(<ComRows coms={[{ name: 'A&B', zone: 'N', phone: '', n: 3 }]} />);
expect(el.querySelector('b')?.textContent).toBe('A&B');
expect(el.textContent).toContain('N · sin tlf');
expect(el.querySelector('em')?.textContent).toBe('3 leads');
unmount(el, root);
  });
});

describe('AutoLogList 1:1', () => {
it('filas con kind', () => {
    const { el, root } = mount(<AutoLogList log={[{ kind: 'warn', ts: 't', msg: 'M<M' }]} />);
expect(el.querySelector('.log-row.warn')).not.toBeNull();
expect(el.textContent).toContain('M<M');
unmount(el, root);
  });
});

describe('PlacesBox 1:1', () => {
it('4 estados', () => {
    const q = mount(<PlacesBox state={{ kind: 'querying', city: 'C1' }} />);
expect(q.el.querySelector('p.empty')?.textContent).toBe('Consultando Google Places en C1…');
unmount(q.el, q.root);
    const m = mount(<PlacesBox state={{ kind: 'msg', msg: 'M' }} />);
expect(m.el.querySelector('p.empty')?.textContent).toBe('M');
unmount(m.el, m.root);
    const e = mount(<PlacesBox state={{ kind: 'error', message: 'E' }} />);
expect(e.el.querySelector('p.empty')?.textContent).toBe('Error: E');
unmount(e.el, e.root);
    const { el, root } = mount(<PlacesBox state={{ kind: 'done', added: 2, city: 'C', radiusKm: 1, onlyNoWeb: true }} />);
expect(el.querySelector('b')?.textContent).toBe('+2 negocios');
expect(el.textContent).toContain('Solo sin web.');
unmount(el, root);
  });
});

describe('Briefing 1:1', () => {
it('estructura', () => {
    const { el, root } = mount(<Briefing lines={'a\nb'} />);
expect(el.querySelector('.card-title')?.textContent).toBe('Briefing del día');
expect(el.querySelector('[data-act="copyBriefingText"]')).not.toBeNull();
unmount(el, root);
  });
it('enrich btn label', () => {
    const { el, root } = mount(<EnrichBtnLabel />);
expect(el.querySelector('svg.ico')).not.toBeNull();
expect(el.textContent).toContain('Enriquecer débiles con Google');
unmount(el, root);
  });
});
