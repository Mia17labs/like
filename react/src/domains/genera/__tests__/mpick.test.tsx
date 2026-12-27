// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { normHtml } from '../../../test-utils';
import { MpickBrands, MpickChips, MpickListView, MpickSlots } from '../mpick';
import { MpickShell } from '../mpickshell';
import { Win98Menu } from '../win98menu';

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

describe('mpick brands 1:1', () => {
it('Todos + marcas con/sin logo + on + escapado', () => {
    const { el, root } = mount(
      <MpickBrands total={5} allOn={false} items={[{ brand: 'Acme & Co', n: 3, on: true, logo: '' }, { brand: 'L', n: 2, on: false, logo: 'lg.png' }]} />,
    );
expect(normHtml(el.innerHTML)).toContain('<button type="button" class="mpick-rail-item" data-brand=""><span class="mpick-rail-dot"></span><span class="mpick-rail-name">Todos</span><span class="mpick-n">5</span></button>');
expect(normHtml(el.innerHTML)).toContain('<button type="button" class="mpick-rail-item on" data-brand="Acme &amp; Co"><span class="mpick-rail-dot"></span><span class="mpick-rail-name">Acme &amp; Co</span><span class="mpick-n">3</span></button>');
    const logo = el.querySelector('img.mpick-rail-logo');
expect(logo?.getAttribute('src')).toBe('lg.png');
expect(logo?.getAttribute('alt')).toBe('');
expect(logo?.getAttribute('width')).toBe('14');
expect(logo?.getAttribute('height')).toBe('14');
unmount(el, root);
    const a = mount(<MpickBrands total={0} allOn={true} items={[]} />);
expect(normHtml(a.el.innerHTML)).toContain('<button type="button" class="mpick-rail-item on" data-brand="">');
unmount(a.el, a.root);
  });
});

describe('mpick chips 1:1', () => {
it('chips + clear; vacío dim', () => {
    const { el, root } = mount(
      <MpickChips chips={[{ kind: 'work', val: 'code', label: 'Uso: Code ×' }, { kind: 'tier', val: 'free', label: 'Coste: Free ×' }, { kind: 'brand', val: 'B&', label: 'Marca: B& ×' }]} />,
    );
expect(normHtml(el.innerHTML)).toContain('<span class="mpick-chip" data-remove-work="code">Uso: Code ×</span>');
expect(normHtml(el.innerHTML)).toContain('<span class="mpick-chip" data-remove-tier="free">Coste: Free ×</span>');
expect(normHtml(el.innerHTML)).toContain('<span class="mpick-chip" data-remove-brand="B&amp;">Marca: B&amp; ×</span>');
    const clear = el.querySelector('button.mpick-chip-clear');
expect(clear?.getAttribute('data-mpick-reset')).toBe('true');
expect(clear?.textContent).toBe('Clear filters');
unmount(el, root);
    const v = mount(<MpickChips chips={[]} />);
expect(v.el.querySelector('.mpick-chip-dim')?.textContent).toBe('No filters · all ready models');
unmount(v.el, v.root);
  });
});

describe('mpick list 1:1', () => {
  const item = { id: 'm1', on: true, rec: true, recCls: 'rec', recText: 'Top análisis', name: 'M & <x>', tierCls: 'free', tierLabel: 'Free', roles: 'Chat' };
it('empty con/sin catálogo', () => {
    const { el, root } = mount(<MpickListView state={{ kind: 'empty', hayCatalogo: true }} />);
expect(el.textContent).toContain('Sin coincidencias con los filtros o la búsqueda.');
expect(el.textContent).toContain('Sincronizar modelos');
unmount(el, root);
    const v = mount(<MpickListView state={{ kind: 'empty', hayCatalogo: false }} />);
expect(v.el.textContent).toContain('0 modelos disponibles.');
unmount(v.el, v.root);
  });
it('item exacto + series + rec', () => {
    const noop = (): void => undefined;
    const { el, root } = mount(
      <MpickListView
state={{
kind: 'full',
rec: { head: '★ Recomendados · Code', n: 1, items: [item] },
casc: { kind: 'fam', headLogo: '', headName: 'P', fams: [], modelsHeadLogo: '', modelsHeadName: 'F', groups: [{ series: 'S&', n: 1, items: [item] }], onFam: noop },
        }}
      />,
    );
expect(normHtml(el.innerHTML)).toContain(
'<div class="mpick-item on mpick-rec" data-id="m1" role="option"><div class="mpick-item-main"><span class="mpick-item-name">M &amp; &lt;x&gt;</span><span class="mpick-item-badges"><button type="button" class="help-dot help-dot--sm" data-mpick-fav data-arg="m1" title="Añadir a favoritos" aria-label="Añadir a favoritos">☆</button><em class="mpick-badge rec">Top análisis</em><em class="mpick-badge free">Free</em></span></div><div class="mpick-item-sub"><span class="mpick-roles">Chat</span><code title="m1">m1</code></div></div>',
    );
expect(normHtml(el.innerHTML)).toContain('<div class="mpick-series mpick-series-sub"><span>S&amp;</span><em>1</em></div>');
expect(normHtml(el.innerHTML)).toContain('<span class="mpick-brand-name">★ Recomendados · Code</span><em>1</em>');
unmount(el, root);
  });
it('cascada fam con placeholder + provs', () => {
    const noop = (): void => undefined;
    const f = mount(
      <MpickListView state={{ kind: 'full', rec: null, casc: { kind: 'fam', headLogo: 'h.png', headName: 'N&P', fams: [{ name: 'F', n: 2, on: true, logo: '', fbUri: 'data:fb', prov: 'N&P' }], modelsHeadLogo: '', modelsHeadName: null, groups: null, onFam: noop } }} />,
    );
    const headImg = f.el.querySelector('img');
expect(headImg?.getAttribute('src')).toBe('h.png');
expect(headImg?.getAttribute('width')).toBe('14');
expect(headImg?.getAttribute('height')).toBe('14');
expect(f.el.querySelector('b')?.textContent).toBe('N&P');
    const famBtn = f.el.querySelector('[data-mp-fam="F"]');
expect(famBtn?.getAttribute('data-mp-prov')).toBe('N&P');
expect(famBtn?.className).toContain('on');
    const fbIco = f.el.querySelector('img.mpick-casc-ico');
expect(fbIco?.getAttribute('src')).toBe('data:fb');
expect(f.el.textContent).toContain('Elige un fabricante');
unmount(f.el, f.root);
    const p = mount(
      <MpickListView state={{ kind: 'full', rec: null, casc: { kind: 'provs', provs: [{ name: 'Q', n: 1, logo: 'l.png', fbUri: '' }], onProv: noop } }} />,
    );
expect(p.el.querySelector('[data-mp-prov-only="Q"]')).not.toBeNull();
expect(p.el.textContent).toContain('Elige proveedor');
unmount(p.el, p.root);
  });
});

describe('mpick shell 1:1 (modelPickerHtml)', () => {
  const d = { uid: 'term', selected: 'm&1', onlyReady: true, cls: 'mpick', label: 'M & <x>', works: [{ id: 'all', hint: 'h&', label: 'All' }] };
it('root + btn + head + input + tiers', () => {
    const { el, root } = mount(<MpickShell d={d} />);
expect(normHtml(el.innerHTML)).toContain('<div class="mpick" data-mpick="term" data-value="m&amp;1" data-onlyready="1" data-tier="all" data-brand="" data-work="all">');
expect(normHtml(el.innerHTML)).toContain('<span class="mpick-label">M &amp; &lt;x&gt;</span>');
expect(normHtml(el.innerHTML)).toContain('<button type="button" class="mpick-work on" data-work="all" title="h&amp;">All</button>');
    const search = el.querySelector('input[type="search"]');
expect(search).not.toBeNull();

expect(search?.getAttribute('autocomplete')).toBe('off');
expect(search?.getAttribute('spellcheck')).toBe('false');
expect(el.querySelector('[data-tier="free"]')).not.toBeNull();
expect(el.querySelector('[data-mpick-agent-go]')).not.toBeNull();
expect(el.querySelector('.mpick-brands.mpick-brand-filters')).not.toBeNull();
expect(el.querySelector('.mpick-list')).not.toBeNull();
unmount(el, root);
  });
});

describe('win98 menu 1:1', () => {
it('vacío', () => {
    const { el, root } = mount(<Win98Menu boxKey="test" state={{ kind: 'empty' }} />);
expect(el.querySelector('.win98-empty')?.textContent).toBe('Conecta una API en Conexiones');
unmount(el, root);
  });
it('prov → fam → series → btn', () => {
    const btn = { id: 'm&1', selected: true, title: 'M <x>', free: true };
    const { el, root } = mount(
      <Win98Menu
boxKey="test"
state={{
kind: 'menu',
wrap: null,
provs: [
            {
ci: 0, on: true, prov: 'p&', ico: { img: 'l.png', brand: '' }, label: 'L&', n: 2,
fams: [{ fk: 'F&', ico: { img: '', brand: '' }, n: 1, series: [{ head: 'S&', n: 1, btns: [btn] }] }],
flat: null,
            },
            {
ci: 1, on: false, prov: 'q', ico: { img: '', brand: 'puter' }, label: 'Q', n: 1,
fams: null, flat: [{ head: null, n: 1, btns: [{ ...btn, selected: false, free: false }] }],
            },
          ],
        }}
      />,
    );
    const item = el.querySelector('.win98-item.on');
expect(item?.getAttribute('data-win98')).toBe('0');
expect(item?.getAttribute('data-prov')).toBe('p&');
    const flyImg = el.querySelector('.win98-fly-head img');
expect(flyImg?.getAttribute('src')).toBe('l.png');
expect(el.querySelector('.win98-fly-head b')?.textContent).toBe('L&');
expect(el.querySelector('[data-fam="F&"]')).not.toBeNull();
expect(el.querySelector('.win98-series-head')?.textContent).toContain('S&');
    const model = el.querySelector('[data-model="m&1"]');
expect(model?.textContent).toContain('M <x>');
expect(model?.className).toContain('selected');
expect(model?.querySelector('.win98-free')?.textContent).toBe('FREE');
expect(el.querySelector('.win98-fly-head svg')?.getAttribute('viewBox')).toBe('0 0 24 24');
unmount(el, root);
  });
});

describe('mpick slots 1:1 (analisis/score)', () => {
it('grid + slot sin wrappers extra', () => {
    const { el, root } = mount(
      <MpickSlots gridCls="score-models-grid ana-slots-grid" slots={[{ wrapCls: 'prop-field ana-slot', labelCls: null, labelTag: 'label', label: 'Modelo 1', uid: 'anaMulti0', cur: 'a"b' }]} />,
    );
expect(normHtml(el.innerHTML)).toContain('<div class="score-models-grid ana-slots-grid"><div class="prop-field ana-slot"><label>Modelo 1</label>');
expect(el.querySelector('#anaMulti0Wrap')).not.toBeNull();
expect(el.querySelector('#anaMulti0')).not.toBeNull();
unmount(el, root);
    const b = mount(
      <MpickSlots gridCls={null} slots={[{ wrapCls: null, labelCls: 'score-pick-label', labelTag: 'div', label: 'Model 1', uid: 'scoreM0', cur: '' }]} />,
    );

expect(b.el.querySelector('.score-pick-label')?.textContent).toBe('Model 1');
expect(b.el.querySelector('#scoreM0Wrap')).not.toBeNull();
    const hid = b.el.querySelector('#scoreM0') as HTMLInputElement | null;
expect(hid?.getAttribute('type')).toBe('hidden');
expect(hid?.value).toBe('');
unmount(b.el, b.root);
  });
});
