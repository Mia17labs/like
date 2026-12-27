// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { FinderResults, RadarFinderResults } from '../finder';

function norm(html: string): string {
  return html.replace(/<([a-z]+)((?: [a-zA-Z-]+="[^"]*")*)(\/?)>/g, (_m: string, tag: string, attrs: string, self: string) => {
    const parts = attrs.match(/ [a-zA-Z-]+="[^"]*"/g) || [];
parts.sort();
    return '<' + tag + parts.join('') + self + '>';
  });
}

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

describe('FinderResults 1:1', () => {
it('querying / error / vacío', () => {
    const q = mount(<FinderResults state={{ kind: 'querying' }} />);
expect(q.el.querySelector('p.empty')?.textContent).toBe('Consultando…');
unmount(q.el, q.root);
    const e = mount(<FinderResults state={{ kind: 'error', message: 'x' }} />);
expect(e.el.querySelector('p.empty')?.textContent).toBe('x');
unmount(e.el, e.root);
    const v = mount(<FinderResults state={{ kind: 'results', rows: [], errors: [] }} />);
expect(v.el.querySelector('p.empty')?.textContent).toBe('Sin resultados.');
unmount(v.el, v.root);
    const w = mount(<FinderResults state={{ kind: 'results', rows: [], errors: ['a', 'b'] }} />);
expect(w.el.querySelector('p.empty')?.textContent).toBe('Sin resultados. a · b');
unmount(w.el, w.root);
  });
it('card completa byte-idéntica', () => {
    const { el, root } = mount(
      <FinderResults
state={{
kind: 'results',
rows: [{ name: 'A&B', sector: 'Bar', city: 'C1', rating: 4.5, reviews: 10, website: 'https://x.es/a?b=1&c=2', phone: '600' }],
errors: [],
        }}
      />,
    );
expect(norm(el.innerHTML)).toBe(
norm(
'<div class="clf-card" data-clf-i="0" data-arg="0" role="button" tabindex="0">' +
'<div class="clf-card-top"><b>A&amp;B</b> </div>' +
'<div class="dim small">Bar · C1</div>' +
'<div class="clf-card-meta"><span class="mono">4.5★</span> <span class="dim">10 rev</span> · ' +
'<a href="https://x.es/a?b=1&amp;c=2" target="_blank" rel="noopener">web</a> · 600</div></div>',
      ),
    );
unmount(el, root);
  });
it('card mínima (sin web/tel/rating)', () => {
    const { el, root } = mount(
      <FinderResults state={{ kind: 'results', rows: [{ name: 'N' }], errors: [] }} />,
    );
expect(norm(el.innerHTML)).toBe(
norm(
'<div class="clf-card" data-clf-i="0" data-arg="0" role="button" tabindex="0">' +
'<div class="clf-card-top"><b>N</b> </div><div class="dim small"></div>' +
'<div class="clf-card-meta">  · <span class="dim">sin web</span> · <span class="dim">sin tel</span></div></div>',
      ),
    );
unmount(el, root);
  });
});

describe('RadarFinderResults 1:1', () => {
it('searching / error / vacío', () => {
    const s = mount(<RadarFinderResults state={{ kind: 'searching' }} />);
expect(s.el.querySelector('p.empty')?.textContent).toBe('Searching…');
unmount(s.el, s.root);
    const e = mount(<RadarFinderResults state={{ kind: 'error', message: 'Error' }} />);
expect(e.el.querySelector('p.empty')?.textContent).toBe('Error');
unmount(e.el, e.root);
    const v = mount(<RadarFinderResults state={{ kind: 'results', rows: [] }} />);
expect(v.el.querySelector('p.empty')?.textContent).toBe('No results.');
unmount(v.el, v.root);
  });
it('item Places + item portfolio', () => {
    const { el, root } = mount(
      <RadarFinderResults
state={{
kind: 'results',
rows: [
            { source: 'places', name: 'P', city: 'C1', phone: '1', website: 'w', inPortfolio: false },
            { source: 'cartera', name: 'C', inPortfolio: true },
          ],
        }}
      />,
    );
expect(norm(el.innerHTML)).toBe(
norm(
'<div class="clf-item"><div class="clf-item-main"><span class="clf-badge">Places</span><b>P</b>' +
'<span class="dim small">C1 · 1 · w</span></div><div class="clf-item-act">' +
'<button type="button" class="btn btn-mini btn-primary" data-arg="0">Add</button></div></div>' +
'<div class="clf-item"><div class="clf-item-main"><span class="clf-badge">Portfolio</span><b>C</b>' +
'<span class="dim small"></span></div><div class="clf-item-act"><span class="dim small">In portfolio</span></div></div>',
      ),
    );
unmount(el, root);
  });
});
