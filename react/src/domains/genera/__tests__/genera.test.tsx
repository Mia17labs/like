// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import {
botsRuleHtml,
BotRules,
BotTest,
BotsList,
ShopMockGrid,
ShopProdBoard,
CalcOptions,
QrBox,
BookingActs,
BookingFb,
AtTools,
MistralCurated,
SkillsPanel,
MultiSlots,
} from '../genera';
import { SmmPanels, SmmTabs, SmmCatalog } from '../smmcomps';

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

describe('bots/shops 1:1', () => {
it('rule exacta', () => {

expect(botsRuleHtml({ trigger: 'hola', action: 'reply', value: 'v' })).toContain('data-r="trigger"');
    const r = mount(<BotRules rules={[]} />);
expect(r.el.textContent).toBe('');
unmount(r.el, r.root);
    const t = mount(<BotTest msgs={[]} welcome={null} />);
expect(t.el.textContent).toBe('');
unmount(t.el, t.root);
    const w = mount(<BotTest msgs={[]} welcome="H" />);
expect(w.el.querySelector('.bot-bubble.bot')).not.toBeNull();
unmount(w.el, w.root);
  });
it('list', () => {
    const e = mount(<BotsList list={[]} />);
expect(e.el.textContent).toContain('Sin bots todavía');
unmount(e.el, e.root);
    const { el, root } = mount(<BotsList list={[{ id: 'b', name: 'N', sector: 'S', status: 'live', active: true }]} />);
expect(el.querySelector('.bots-st-live')).not.toBeNull();
unmount(el, root);
  });
it('shops', () => {
    const g = mount(<ShopMockGrid prods={[]} />);
expect(g.el.querySelector('.shop-mock-card')).not.toBeNull();
unmount(g.el, g.root);
    const b = mount(<ShopProdBoard prods={[]} />);
expect(b.el.textContent).toContain('No products');
unmount(b.el, b.root);
  });
});

describe('smm/booking/taller 1:1', () => {
it('panels/tabs/catalog', () => {
    const p = mount(<SmmPanels list={[]} />);
expect(p.el.textContent).toContain('Ningún panel aún');
unmount(p.el, p.root);
    const t = mount(<SmmTabs cats={['all']} filter="all" />);
expect(t.el.querySelector('.smmx-tab.on')).not.toBeNull();
unmount(t.el, t.root);
    const c = mount(<SmmCatalog empty="api" list={[]} />);
expect(c.el.textContent).toContain('No products yet');
unmount(c.el, c.root);
    const o = mount(<CalcOptions list={[]} empty="E" />);
    const opts = Array.from(o.el.querySelectorAll('option'));
expect(opts.length).toBe(1);
expect(opts[0].value).toBe('');
expect(opts[0].textContent).toBe('E');
unmount(o.el, o.root);
  });
it('qr', () => {
    const { el, root } = mount(<QrBox url="u" data="d" size={220} cls="u-breakall" link={true} />);
expect(el.querySelector('img')?.getAttribute('width')).toBe('220');
expect(el.querySelector('a[download="qr-mialike.png"]')).not.toBeNull();
unmount(el, root);
    const n = mount(<QrBox url="u" data="d" size={240} cls="c" link={false} />);
expect(n.el.querySelector('a[download]')).toBeNull();
unmount(n.el, n.root);
  });
it('booking/attools', () => {
    const { el, root } = mount(<BookingActs primary="p" admins={[{ url: 'u', label: 'L' }]} signup="" />);
expect(el.textContent).toContain('Open in workspace');
unmount(el, root);
    const f = mount(<BookingFb kind="managed" />);
expect(f.el.textContent).toContain('managed window');
unmount(f.el, f.root);
    const a = mount(<AtTools t={{ kind: 'none' }} />);
expect(a.el.textContent).toBe('');
unmount(a.el, a.root);
  });
it('mistral/skills/slots', () => {
    const { el, root } = mount(<MistralCurated okN={1} quotaN={2} total={3} raw={4} eu={true} items={['a [ok]']} />);
expect(el.textContent).toContain('CUOTA OK: 1');
unmount(el, root);
    const s = mount(<SkillsPanel list={[{ id: 's', name: 'N', prompt: 'P', on: true }]} />);
expect(s.el.querySelector('.web-skill-item.on')).not.toBeNull();
unmount(s.el, s.root);
    const m = mount(<MultiSlots count={2} />);
expect(m.el.querySelector('#webMulti1')).not.toBeNull();
unmount(m.el, m.root);
  });
});
