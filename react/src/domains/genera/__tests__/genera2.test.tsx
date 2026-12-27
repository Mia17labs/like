// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { WebDnaView, WebDnaEmpty, AttachBar, SkillsBar, MediaCatalog, MediaMenu, MediaGallery, AiCost, AiProvidersCta, AiProvidersError, RoutingError } from '../genera';
import { TermArts } from '../termcomps';
import { TermWelcomeView, termWelcomeCopy, TermChats } from '../termcomps';
import { seedS } from '../../../store/testSeed';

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

function leafTexts(el: HTMLDivElement): string[] {
  return Array.from(el.querySelectorAll('*'))
    .filter((n) => n.children.length === 0)
    .map((n) => n.textContent || '');
}

describe('term 1:1', () => {
it('welcome copy + view', () => {
seedS({ term: { mode: 'agency' } });
    const copy = termWelcomeCopy();
expect(copy.h2).toBe('¿Qué cerramos hoy?');
expect(copy.suggs.length).toBe(4);
    const { el, root } = mount(<TermWelcomeView copy={copy} />);

expect(el.querySelector('#claudeWelcome')).not.toBeNull();
    const logos = Array.from(el.querySelectorAll('img'));
expect(logos.some((i) => (i.getAttribute('src') || '').includes('logo3-256.png'))).toBe(true);
unmount(el, root);
seedS({});
  });
it('chats/arts', () => {
    const e = mount(<TermChats chats={[]} />);
expect(e.el.textContent).toContain('se guardan aquí');
unmount(e.el, e.root);
    const { el, root } = mount(<TermChats chats={[{ id: 'a"b', title: 'T', on: true }]} />);
expect(el.querySelector('.claude-side-item.on')).not.toBeNull();
expect(el.textContent).toContain('T');
unmount(el, root);
    const a = mount(<TermArts arts={[]} />);
expect(a.el.textContent).toContain('aparecen aquí');
unmount(a.el, a.root);
  });
it('attach/skills', () => {
    const e = mount(<AttachBar files={[]} />);
expect(e.el.textContent).toBe('');
unmount(e.el, e.root);
    const { el, root } = mount(<AttachBar files={[{ isImg: true, name: 'f.png' }]} />);
expect(el.textContent).toContain('Imagen');
unmount(el, root);
    const s = mount(<SkillsBar skills={[{ id: 's', name: 'N', desc: 'D', icon: 'copy', on: false }]} />);
expect(s.el.querySelector('.term-plus-skill')).not.toBeNull();
unmount(s.el, s.root);
  });
});

describe('webs/media/ai 1:1', () => {
it('dna', () => {
    const { el, root } = mount(<WebDnaView dna={{ company: 'C', model: 'M', colors: ['#ff0000zz'], font: 'F', tone: 'T', tagline: 'G' }} protos={{ kind: 'pending-list', names: ['P'], c1: '#0a84ff', c2: '#64d2ff' }} />);
expect(el.querySelector('.dna-wrap')).not.toBeNull();
expect(el.querySelector('.proto-grid')).not.toBeNull();
unmount(el, root);
    const v = mount(<WebDnaEmpty />);
expect(v.el.textContent).toContain('Pulsa Analizar');
unmount(v.el, v.root);
  });
it('media', () => {
    const { el, root } = mount(<MediaCatalog rows={[{ id: 'm1', need: 'x', name: 'N', kind: 'video', on: true, brandKey: 'openai' }]} />);
expect(el.querySelector('.is-connected')).not.toBeNull();
unmount(el, root);

    const d = mount(
      <MediaCatalog
rows={[
          { id: 'a1', need: 'openai', name: 'A', kind: 'image', on: false, brandKey: 'openai' },
          { id: 'a2', need: 'openai', name: 'B', kind: 'video', on: true, brandKey: 'openai' },
        ]}
      />,
    );
expect(leafTexts(d.el)).toContain('A');
expect(leafTexts(d.el)).toContain('B');
unmount(d.el, d.root);
    const m = mount(<MediaMenu keys={[]} mode="video" />);
expect(m.el.textContent).toContain('vídeo');
unmount(m.el, m.root);
    const g = mount(<MediaGallery items={[{ kind: 'image', safeUrl: 'https://x.es/a?b=1&c=2', model: 'M', prompt: 'P' }]} />);
expect(g.el.textContent).toContain('Descargar');
unmount(g.el, g.root);
  });
it('ai', () => {
    const { el, root } = mount(<AiCost rows={[{ task: 'T', model: 'M', cost: 'Free' }]} total="0.00" />);
expect(el.textContent).toContain('ESCENARIO');
expect(el.textContent).toContain('Total escenario');
unmount(el, root);
    const c = mount(<AiProvidersCta />);
expect(c.el.textContent).toContain('Ir a Connections');
unmount(c.el, c.root);
    const r = mount(<AiProvidersError />);
expect(r.el.textContent).toContain('Error al listar');
unmount(r.el, r.root);
    const o = mount(<RoutingError />);
expect(o.el.textContent).toContain('enrutado');
unmount(o.el, o.root);
  });
});
