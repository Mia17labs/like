// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { normHtml } from '../../../test-utils';
import { ScoreDist, ScoreTable, ScoreBizBox, ScoreAgentLoading, ScoreConsensus, EmailResults, DnsResult, ScoreCasc } from '../intel';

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

describe('score 1:1', () => {
it('dist bandas', () => {
    const { el, root } = mount(<ScoreDist list={[{ reviews: 30 }, { reviews: 15 }, {}]} />);
expect(el.textContent).toContain('≥ 25 reseñas');
    const ems = Array.from(el.querySelectorAll('em')).map((e) => e.textContent);
expect(ems).toContain('1');
unmount(el, root);
  });
it('tabla', () => {
    const e = mount(<ScoreTable list={[]} />);
expect(e.el.textContent).toContain('No businesses en la cartera todavía.');
unmount(e.el, e.root);
    const { el, root } = mount(<ScoreTable list={[{ name: 'N', city: 'C', country: 'ES', reviews: 5, dist: 2, stage: 'nuevo' }]} />);
expect(el.querySelector('b')?.textContent).toBe('N');
expect(el.textContent).toContain('Nuevo lead');
unmount(el, root);
  });
it('bizbox/agent/consensus', () => {
    const e = mount(<ScoreBizBox items={[]} empty="E" />);
expect(e.el.querySelector('.score-biz-empty')).not.toBeNull();
unmount(e.el, e.root);
    const b = mount(<ScoreBizBox items={[{ idx: 0, name: 'N', sub: 'S', on: true }]} empty="" />);
expect(b.el.querySelector('.score-biz-item.on')).not.toBeNull();
unmount(b.el, b.root);
    const l = mount(<ScoreAgentLoading />);
expect(l.el.textContent).toContain('Iniciando barrido profundo');
unmount(l.el, l.root);
    const c = mount(
      <ScoreConsensus d={{ brand: null, consensus: 80, results: [{ model: 'm', label: 'L', ok: true, score: 80, text: 't' }] }} />,
    );
expect(c.el.querySelector('b')?.textContent).toBe('80');
expect(c.el.querySelector('span')?.textContent).toBe('/100 consensus');
unmount(c.el, c.root);
    const n = mount(<ScoreConsensus d={{ brand: { b: { name: 'N' }, logoUrl: '', host: '', site: '' }, consensus: null, results: [] }} />);
expect(n.el.textContent).toContain('No consensus');
unmount(n.el, n.root);
  });
});

describe('enrich/osint 1:1', () => {
it('emails', () => {
    const e = mount(<EmailResults state={{ kind: 'empty', errors: ['e1'] }} />);
expect(e.el.textContent).toContain('Sin emails. e1');
unmount(e.el, e.root);
    const r = mount(<EmailResults state={{ kind: 'error', message: 'E' }} />);
expect(r.el.querySelector('p.dim')?.textContent).toBe('E');
unmount(r.el, r.root);
    const { el, root } = mount(
      <EmailResults state={{ kind: 'results', provider: 'P', organization: 'O', pattern: '', emails: [{ email: 'a@b.c', name: 'N' }] }} />,
    );
expect(el.querySelector('[data-em]')?.getAttribute('data-em')).toBe('a@b.c');
unmount(el, root);
  });
it('dns', () => {
    const c = mount(<DnsResult state={{ kind: 'checking', text: 'x' }} />);
expect(c.el.querySelector('p.empty')?.textContent).toBe('Comprobando x…');
unmount(c.el, c.root);
    const s = mount(<DnsResult state={{ kind: 'single', domain: 'd.com', taken: true }} />);
expect(s.el.textContent).toContain('Ocupado');
unmount(s.el, s.root);
    const m = mount(<DnsResult state={{ kind: 'multi', rows: [{ d: 'a', taken: false }] }} />);
expect(m.el.textContent).toContain('Libre');
unmount(m.el, m.root);
  });
});

describe('score casc 1:1', () => {
it('brands + rows + vacío', () => {
    const { el, root } = mount(
      <ScoreCasc
slot={2}
brands={[{ b: 'B&', on: false, logo: 'l.png', fg: '#fff', label: 'Top', slot: 2 }]}
rows={[{ id: 'm&1', on: true, argsJson: '[2,"m&1"]', name: 'M', meta: 'P', fg: '#a', bg: '#b', rank: 1 }]}
      />,
    );
    const brand = el.querySelector('.score-casc-brand');
expect(brand?.getAttribute('data-brand')).toBe('B&');
expect(brand?.getAttribute('data-act')).toBe('scoreCascShowBrand');
expect(brand?.getAttribute('data-arg')).toBe('2');
    const logo = el.querySelector('img');
expect(logo?.getAttribute('src')).toBe('l.png');
expect(logo?.getAttribute('width')).toBe('14');
expect(logo?.getAttribute('height')).toBe('14');
expect(logo?.getAttribute('alt')).toBe('');
expect(el.querySelector('#scoreCascList2.score-casc-list')).not.toBeNull();

    const item = el.querySelector('.score-casc-item.on');
expect(item?.getAttribute('data-act')).toBe('scorePickCasc');
expect(item?.getAttribute('data-args')).toBe('[2,"m&1"]');
    const badge = el.querySelector('.score-casc-badge');
expect(badge?.hasAttribute('data-dyn')).toBe(false);
expect(badge?.textContent).toBe('#1');
unmount(el, root);
    const v = mount(<ScoreCasc slot={0} brands={[]} rows={null} />);
expect(v.el.textContent).toContain('Sin modelos disponibles');
unmount(v.el, v.root);
  });
});

describe('FlagCc', () => {
it('genérico idéntico (GEO sin ramas por país)', async () => {
    const { FlagCc } = await import('../flagcc');
    const { flag } = await import('../../sistema/empty');
    for (const cc of ['ES', 'IT', 'PT', 'US', 'XX', null, undefined]) {
      const m = mount(<FlagCc cc={cc} />);

expect(normHtml(m.el.innerHTML)).toBe(normHtml(flag(cc)));
unmount(m.el, m.root);
    }
  });
});
