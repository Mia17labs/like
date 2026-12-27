// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { normHtml } from '../../../test-utils';
import { FilesRail, FileBodyView, FileActs, ShopsFb, ProviderCards, ProviderFallback, ProvidersError, AiRoutes, ProtosView, WchatMsg, WchatStateView, WchatFiles, TallerPreview, TallerHist, TallerBizOptions, TallerCard, TallerForm, TallerPacks, ClaudeBubble } from '../genera';
import { ArtPanel } from '../termview';
import { OrcaBox, GeminiBox } from '../mpick';
import { PreviewBody } from '../preview';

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

describe('term files 1:1', () => {
it('rail', () => {
    const { el, root } = mount(
      <FilesRail items={[{ id: 'a"b', safe: 'ab', ext: 'HTML', title: 'T · x', on: true }]} />,
    );
expect(el.querySelector('.term-files-item.on')).not.toBeNull();
expect(el.querySelector('[data-art]')?.getAttribute('data-art')).toBe('ab');
unmount(el, root);
  });
it('body states', () => {
    const e = mount(<FileBodyView state={{ kind: 'empty-select' }} />);
expect(e.el.textContent).toContain('Selecciona un archivo');
unmount(e.el, e.root);
    const c = mount(<FileBodyView state={{ kind: 'empty-content' }} />);
expect(c.el.textContent).toContain('No hay contenido');
unmount(c.el, c.root);
    const k = mount(<FileBodyView state={{ kind: 'code', code: 'a<b', limit: 20000 }} />);
expect(k.el.textContent).toContain('a<b');
unmount(k.el, k.root);
    const p = mount(<FileBodyView state={{ kind: 'preview', code: '<b>x</b>', limit: 16000 }} />);
expect(p.el.querySelector('iframe')).not.toBeNull();
unmount(p.el, p.root);
  });
it('acts', () => {
    const { el, root } = mount(<FileActs id="x" isHtml={true} />);
expect(el.textContent).toContain('Vista previa');
unmount(el, root);
    const n = mount(<FileActs id="x" isHtml={false} />);
expect(n.el.textContent).not.toContain('Vista previa');
unmount(n.el, n.root);
  });
});

describe('shops fb', () => {
it('static', () => {
    const { el, root } = mount(<ShopsFb />);
expect(el.textContent).toContain('Store workspace open in managed window');
unmount(el, root);
  });
});

describe('provider cards 1:1 (models.js providerCardHtml)', () => {
  const chips = [{ id: 'm1', label: 'L1' }];
it('puter con toggle y estado', () => {
    const { el, root } = mount(
      <ProviderCards cards={[{ variant: 'puter', on: true, modelsN: 3, chips, moreN: 0, noChips: false, stCls: 'key-status ok', stText: 'Activado' }]} />,
    );
expect(el.querySelector('.ai-card.ai-card-puter.u-bd-cy')).not.toBeNull();
    const logos = Array.from(el.querySelectorAll('img'));
expect(logos.some((i) => (i.getAttribute('src') || '').includes('assets/branding/logo-768.png?v=7'))).toBe(true);
expect(el.querySelector('.mono.dim')?.textContent).toBe('3 modelos sync');

expect(el.querySelectorAll('[data-act="togglePuter"]').length).toBe(0);
    const dis = el.querySelector('[data-arg="true"]');
expect(dis?.textContent).toBe('Desactivar');
expect(el.querySelector('.key-status.ok')?.textContent).toBe('Activado');
unmount(el, root);
    const o = mount(
      <ProviderCards cards={[{ variant: 'puter', on: false, modelsN: 0, chips: [], moreN: 0, noChips: true, stCls: 'key-status no', stText: 'Desactivado' }]} />,
    );
    const offBtns = Array.from(o.el.querySelectorAll('button')).filter((b) => b.getAttribute('data-arg') === 'false');
expect(offBtns.some((b) => b.textContent === 'Activar')).toBe(true);
expect(o.el.querySelector('.ai-chips')).toBeNull();
unmount(o.el, o.root);
  });
it('withTest con gate/panel/on + data-dyn + input exacto', () => {
    const { el, root } = mount(
      <ProviderCards
cards={[
          {
variant: 'withTest', id: 'openai', company: 'OpenAI', sub: 'hint', placeholder: 'API key', keyVal: 'k&1',
logo: { src: 'L', alt: 'OpenAI', fb: true }, border: 'border-color:#12355', connected: false,
modelsN: 2, chips, moreN: 5, saveKeys: false,
          },
        ]}
      />,
    );
expect(el.querySelector('.card.card-pad.conn-card[data-api="openai"]')).not.toBeNull();
expect(el.querySelector('[data-dyn="border-color:#12355"]')).not.toBeNull();
    const img = el.querySelector('img.ai-logo');
expect(img?.getAttribute('src')).toBe('L');
expect(img?.getAttribute('alt')).toBe('OpenAI');
expect(img?.getAttribute('width')).toBe('20');
expect(img?.getAttribute('height')).toBe('20');
expect(img?.getAttribute('data-img-fallback')).toBe('true');
expect(el.querySelector('.card-sub')?.textContent).toBe('hint');
expect((el.querySelector('#apiGate-openai') as HTMLElement | null)?.hidden).toBe(false);
expect((el.querySelector('#apiPanel-openai') as HTMLElement | null)?.hidden).toBe(true);
expect((el.querySelector('#apiOn-openai') as HTMLElement | null)?.hidden).toBe(true);

    const inp = el.querySelector('#extKey_openai') as HTMLInputElement | null;
expect(inp?.getAttribute('type')).toBe('password');
expect(inp?.getAttribute('placeholder')).toBe('API key');
expect(inp?.getAttribute('autocomplete')).toBe('off');
expect(inp?.getAttribute('spellcheck')).toBe('false');
expect(inp?.value).toBe('k&1');
expect(el.querySelector('.ai-chip.more')?.textContent).toBe('+5');
unmount(el, root);
    const on = mount(
      <ProviderCards
cards={[
          {
variant: 'withTest', id: 'x', company: 'X', sub: '', placeholder: 'p', keyVal: '',
logo: { src: 'd:data', alt: '', fb: false }, border: '', connected: true,
modelsN: 1, chips: [], moreN: 0, saveKeys: true,
          },
        ]}
      />,
    );
expect((on.el.querySelector('#apiGate-x') as HTMLElement | null)?.hidden).toBe(true);
expect((on.el.querySelector('#apiOn-x') as HTMLElement | null)?.hidden).toBe(false);
expect(on.el.textContent).toContain('1 modelo');
unmount(on.el, on.root);
  });
it('default con hint/chips/input/status', () => {
    const { el, root } = mount(
      <ProviderCards
cards={[
          {
variant: 'default', id: 'deepseek', company: 'DeepSeek', hint: 'h', placeholder: 'key', keyVal: '',
logo: { src: 'd:data', alt: '', fb: false }, modelsN: 2, chips, moreN: 0, statusOk: false, saveKeys: false,
          },
        ]}
      />,
    );
expect(el.querySelector('.ai-card > .ai-head')).not.toBeNull();
expect(el.querySelector('b')?.textContent).toBe('DeepSeek');
expect(el.querySelector('.ai-hint')?.textContent).toBe('h');
expect(el.querySelector('[data-prov="deepseek"]')).not.toBeNull();

expect(el.querySelectorAll('[data-act="saveKey"]').length).toBe(0);
    const save = el.querySelector('[data-arg="deepseek"]');
expect(save?.textContent).toBe('Guardar');
expect(el.querySelector('.key-status.no')?.textContent).toBe('Desactivado');
unmount(el, root);
  });
it('vacío + fallback + error', () => {
    const e = mount(<ProviderCards cards={[]} />);
expect(e.el.textContent).toContain('No hay proveedores extra');
unmount(e.el, e.root);
    const f = mount(<ProviderFallback list={[]} />);
expect(f.el.textContent).toContain('No hay proveedores extra');
unmount(f.el, f.root);
    const b = mount(<ProviderFallback list={[{ keyId: 'a&b', company: '' }]} />);
expect(b.el.querySelector('.card.card-pad.conn-card')?.getAttribute('data-api')).toBe('a&b');
unmount(b.el, b.root);
    const r = mount(<ProvidersError message="boom <x>" />);
expect(r.el.textContent).toContain('Error cargando proveedores: boom <x>');
unmount(r.el, r.root);
  });
it('routing rows con picker/fallback', () => {
    const shell = { uid: 'route_0', selected: '', onlyReady: true, cls: 'mpick compact', label: 'Elegir modelo', works: [] };
    const { el, root } = mount(
      <AiRoutes rows={[{ task: 'T&', company: 'C', label: 'L', statusOk: true, shell, fallback: 'L' }, { task: 'T2', company: 'C2', label: 'L2', statusOk: false, shell: null, fallback: 'L2' }]} />,
    );
expect(el.querySelector('b')?.textContent).toBe('T&');
expect(el.textContent).toContain('C · L');
expect(el.querySelector('.key-status.ok')?.textContent).toBe('Activado');
expect(el.querySelector('[data-mpick="route_0"]')).not.toBeNull();
expect(el.querySelector('.key-status.no')?.textContent).toBe('Desactivado');
    const dims = Array.from(el.querySelectorAll('.dim')).map((d) => d.textContent);
expect(dims).toContain('L2');
unmount(el, root);
  });
});

describe('protos/wchat 1:1 (webs.js)', () => {
it('pending + cards + error', () => {
    const n = mount(<ProtosView state={{ kind: 'none' }} />);
expect(n.el.textContent).toBe('');
unmount(n.el, n.root);
    const p = mount(<ProtosView state={{ kind: 'pending-pro' }} />);
expect(p.el.textContent).toContain('Web PRO');
unmount(p.el, p.root);
    const pl = mount(<ProtosView state={{ kind: 'pending-list', names: ['Editorial'], c1: '#0a84ff', c2: '#64d2ff' }} />);
expect(pl.el.querySelector('b')?.textContent).toBe('Prototipo Editorial');
expect(pl.el.querySelector('[data-dyn="background:linear-gradient(140deg,#0a84ff,#64d2ff)"]')).not.toBeNull();
unmount(pl.el, pl.root);
    const card = { name: 'N&', tag: 'T', kb: '12', trimmed: true, final: false, error: false, errorMsg: '', model: 'M', srcdoc: '<b>x</b>', bizId: 'b1', idx: 0, argsJson: '["b1",0]' };
    const { el, root } = mount(<ProtosView state={{ kind: 'cards', pro: false, cards: [card, { ...card, name: 'E', srcdoc: '', error: true, errorMsg: 'm&' }] }} />);
expect(normHtml(el.innerHTML)).toContain('<b>N&amp;</b>');
expect(el.textContent).toContain('HTML real · M');
expect(el.textContent).toContain('truncado por cuota');

expect(el.querySelector('iframe')?.getAttribute('srcdoc')).toBe('<b>x</b>');

expect(el.querySelector('[data-args]')?.getAttribute('data-args')).toBe('["b1",0]');
expect(el.querySelector('.err-tag')?.textContent).toBe('Sin HTML');
expect(el.textContent).toContain('m&');
unmount(el, root);
  });
it('wchat msg + states + files', () => {
    const m = mount(<WchatMsg label="Tú" loading={false} content={'a<b>\nc'} />);
expect(m.el.querySelector('b')?.textContent).toBe('Tú');
expect(m.el.textContent).toContain('a<b>');
expect(m.el.querySelector('br')).not.toBeNull();
unmount(m.el, m.root);
    const d = mount(<WchatMsg label="IA · generating…" loading={true} content="" />);
expect(d.el.querySelectorAll('.wchat-dots i').length).toBe(3);
unmount(d.el, d.root);
    const s = mount(<WchatStateView state={{ kind: 'steps', model: 'M&' }} />);
expect(s.el.querySelector('b')?.textContent).toBe('IA · M&');
expect(s.el.querySelector('#webStepsBox')).not.toBeNull();
expect(s.el.querySelector('[data-s="3"]')).not.toBeNull();
unmount(s.el, s.root);
    const g = mount(<WchatStateView state={{ kind: 'generated', model: 'M' }} />);
expect(g.el.textContent).toContain(' Web generada · M');
unmount(g.el, g.root);
    const e = mount(<WchatStateView state={{ kind: 'error', model: 'M', message: 'e&' }} />);
expect(e.el.querySelector('p.u-mt6')?.textContent).toBe('e&');
unmount(e.el, e.root);
    const f = mount(<WchatFiles files={[]} />);
expect(f.el.textContent).toBe('');
unmount(f.el, f.root);
    const w = mount(<WchatFiles files={[{ name: 'a&', idx: 2 }]} />);
    const chip = w.el.querySelector('.term-attach-chip');
expect(chip?.textContent).toContain('a&');
    const btn = chip?.querySelector('button');
expect(btn?.getAttribute('data-arg')).toBe('2');
expect(btn?.getAttribute('aria-label')).toBe('Quitar archivo');
expect(btn?.textContent).toBe('×');
unmount(w.el, w.root);
  });
});

describe('taller 1:1', () => {
it('preview states', () => {
    const f = mount(<TallerPreview state={{ kind: 'frame', html: '<b>x</b>' }} />);
expect(f.el.querySelector('iframe')?.getAttribute('srcdoc')).toBe('<b>x</b>');
expect(f.el.querySelector('iframe')?.getAttribute('title')).toBe('Taller preview');
unmount(f.el, f.root);
    const p = mount(<TallerPreview state={{ kind: 'pre', plain: 'a&b' }} />);
expect(p.el.querySelector('pre.taller-pre')?.textContent).toBe('a&b');
unmount(p.el, p.root);
    const v = mount(<TallerPreview state={{ kind: 'empty' }} />);
expect(v.el.textContent).toContain('La preview aparecerá aquí al generar.');
unmount(v.el, v.root);
  });
it('hist', () => {
    const e = mount(<TallerHist list={null} />);
expect(e.el.textContent).toContain('Aún no hay packs generados.');
unmount(e.el, e.root);
    const { el, root } = mount(<TallerHist list={[{ title: 'P&', delivered: true, bizName: 'B', when: 'hoy', ai: true }]} />);
expect(el.querySelector('[data-arg="0"]')).not.toBeNull();
expect(el.querySelector('b')?.textContent).toContain('P&');
expect(el.querySelector('.taller-badge.done')?.textContent).toBe('Entregado');
expect(el.textContent).toContain('B · hoy · IA');
unmount(el, root);
  });
it('biz options + card', () => {
    const o = mount(<TallerBizOptions first="— X —" opts={[{ id: 'a&b', label: 'N · C ✓' }]} />);
    const opts = Array.from(o.el.querySelectorAll('option'));
expect(opts[0].value).toBe('');
expect(opts[0].textContent).toBe('— X —');
expect(opts[1].value).toBe('a&b');
expect(opts[1].textContent).toBe('N · C ✓');
unmount(o.el, o.root);
    const c = mount(<TallerCard c={{ name: 'N&', sector: 'S', city: '', rating: '5', reviews: '10', phone: '123', lang: 'es' }} />);
expect(c.el.querySelector('b')?.textContent).toBe('N&');
expect(c.el.textContent).toContain('· S');
expect(c.el.textContent).toContain('★ 5 · 10 reseñas ·');
expect(c.el.textContent).toContain('Idioma: es');
unmount(c.el, c.root);
  });
it('form + packs', () => {
    const d = { id: 'pack-ficha', cat: 'C&', title: 'T', desc: 'D', ai: true, hasB: false, name: 'N', city: '', phone: '', sector: '' };
    const { el, root } = mount(<TallerForm d={d} />);
expect(el.querySelector('.at-sheet[data-pack="pack-ficha"]')).not.toBeNull();
expect(el.querySelector('.at-kicker')?.textContent).toBe('C&');
expect(el.querySelector('#tallerStrengths')).not.toBeNull();
expect(el.querySelector('#tallerName')).not.toBeNull();
    const vals = Array.from(el.querySelectorAll('input')).map((i) => (i as HTMLInputElement).value);
expect(vals).toContain('N');

expect(el.querySelectorAll('[data-act="tallerGenerate"]').length).toBe(0);
unmount(el, root);
    const p = mount(<TallerForm d={{ ...d, id: 'pack-x', ai: false, hasB: true }} />);
expect(p.el.textContent).toContain('Completa el contexto y genera.');
    const gen = p.el.querySelector('[data-arg="false"]');
expect(gen?.textContent).toBe('Generar plantilla');
unmount(p.el, p.root);
    const k = mount(<TallerPacks cats={[{ cat: 'C&', packs: [{ id: 'p1', accent: '', icon: 'star', title: 'T', desc: 'D' }] }]} />);
expect(k.el.querySelector('.liq-card')?.hasAttribute('data-dyn')).toBe(false);
expect(k.el.querySelector('.liq-card-ico svg')).not.toBeNull();
unmount(k.el, k.root);
  });
});

describe('burbujas/previews/artefactos/sync 1:1', () => {
it('claude bubble', () => {
    const r = mount(<ClaudeBubble rich={true} text={'a\nb'} />);
expect(r.el.querySelector('.claude-role')?.textContent).toBe('OpenCode · agente');
    const spans = Array.from(r.el.querySelectorAll('.claude-bubble.term-rich span'));
expect(spans.map((s) => s.textContent)).toEqual(['a', 'b']);
expect(r.el.querySelector('.claude-bubble.term-rich br')).not.toBeNull();
unmount(r.el, r.root);
    const u = mount(<ClaudeBubble rich={false} text="" />);
expect(u.el.querySelector('.claude-bubble.u-tri')).not.toBeNull();
unmount(u.el, u.root);
  });
it('preview body', () => {
    const f = mount(<PreviewBody state={{ kind: 'iframe', html: '<b>x</b>', noRef: false }} />);
expect(f.el.querySelector('iframe')?.getAttribute('srcdoc')).toBe('<b>x</b>');
unmount(f.el, f.root);
    const n = mount(<PreviewBody state={{ kind: 'iframe', html: 'x', noRef: true }} />);
expect(n.el.querySelector('iframe')?.getAttribute('referrerpolicy')).toBe('no-referrer');
unmount(n.el, n.root);
    const p = mount(<PreviewBody state={{ kind: 'pre', plain: 'a&' }} />);
expect(p.el.querySelector('pre.preview-pre')?.textContent).toBe('a&');
unmount(p.el, p.root);
  });
it('artifact panel', () => {
    const { el, root } = mount(<ArtPanel d={{ id: 'a1', title: 'T&', isHtml: true, code: '<b>c</b>', preHtml: 'p<' }} />);
expect(el.querySelector('b')?.textContent).toBe('T&');
expect(el.querySelector('[data-arg="a1"]')).not.toBeNull();
expect(el.querySelector('iframe')?.getAttribute('srcdoc')).toBe('<b>c</b>');
expect(el.querySelector('pre.term-art-pre')?.textContent).toBe('p<');
unmount(el, root);
    const n = mount(<ArtPanel d={{ id: 'a', title: 'C', isHtml: false, code: '', preHtml: '' }} />);
expect(n.el.querySelector('iframe')).toBeNull();
unmount(n.el, n.root);
  });
it('sync boxes', () => {
    const o = mount(<OrcaBox n={5} apiTotal={0} freeN={2} />);
expect(o.el.querySelector('b')?.textContent).toBe('5');
expect(o.el.textContent).toContain('modelos');
unmount(o.el, o.root);
    const a = mount(<OrcaBox n={5} apiTotal={7} freeN={2} />);
expect(a.el.textContent).toContain('· API 7');
unmount(a.el, a.root);
    const { el, root } = mount(<GeminiBox d={{ added: 3, okN: 2, quotaN: 1, txtN: 2, imgN: 1, msg: 'm&', okIds: ['a', 'b'], qIds: [] }} />);
expect(el.querySelector('b')?.textContent).toBe('3 modelos');
expect(el.textContent).toContain('Usables ahora:');
expect(el.textContent).toContain('m&');
unmount(el, root);
  });
});
