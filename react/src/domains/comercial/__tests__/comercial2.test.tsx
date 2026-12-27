// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { CampCatalog, CampTypeOptions, CampList, CampPlan, SmsOrders, SmsBalance, SmsCountries, SmsServices, DeliveryPanel, DeliveryEmpty, DeliveryBizOptions, SvcFilters, SvcCatalog, PackList, SvcEmpty } from '../comercial';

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

describe('campañas 1:1', () => {
it('camp catalog/select/list/plan', () => {
    const c = mount(<CampCatalog list={[]} />);
expect(c.el.textContent).toContain('Sin campañas en este filtro');
unmount(c.el, c.root);
    const t = mount(<CampCatalog list={[{ id: 'c', name: 'N', platform: 'P', desc: 'D', steps: ['s1', 's2'], logo: '<i>L</i>' }]} />);
expect(t.el.querySelector('[data-camp-pick="c"]')).not.toBeNull();
unmount(t.el, t.root);
    const o = mount(<CampTypeOptions list={[{ id: 'a', name: 'N' }]} />);
    const opts = Array.from(o.el.querySelectorAll('option'));
expect(opts.length).toBe(1);
expect(opts[0].value).toBe('a');
expect(opts[0].textContent).toBe('N');
unmount(o.el, o.root);
    const l = mount(<CampList list={[]} />);
expect(l.el.textContent).toContain('Aún no hay campañas');
unmount(l.el, l.root);
    const { el, root } = mount(
      <CampList list={[{ id: 'x', title: 'T', typeName: '', platform: 'P', bizName: 'B', budget: 10, days: 5, status: 'borrador', plan: 'PL' }]} />,
    );
expect(el.querySelectorAll('[data-act="campDelete"]').length).toBe(0);
expect(el.querySelector('[data-arg="x"]')).not.toBeNull();
expect(el.textContent).toContain('PL');
unmount(el, root);
    const p = mount(<CampPlan state={{ kind: 'loading' }} />);
expect(p.el.textContent).toContain('Generando plan con IA');
unmount(p.el, p.root);
  });
});

describe('smspool/delivery 1:1', () => {
it('orders/balance/selects', () => {
    const e = mount(<SmsOrders list={[]} statusLabel={() => ''} />);
expect(e.el.textContent).toContain('Sin pedidos todavía');
unmount(e.el, e.root);
    const { el, root } = mount(
      <SmsOrders list={[{ phonenumber: 'P', service: 'S', country: 'C', status: '3', sms: '123', order_id: 'o1' }]} statusLabel={(s) => 'OK' + s} />,
    );
expect(el.querySelector('.sms-order.done')).not.toBeNull();
expect(el.textContent).toContain('123');
unmount(el, root);
    const z = mount(<SmsBalance balance={null} />);
expect(z.el.textContent).toContain('guarda la key');
unmount(z.el, z.root);
    const f = mount(<SmsBalance balance={5} />);
expect(f.el.textContent).toContain('$5');
unmount(f.el, f.root);
    const n = mount(<SmsCountries list={[{ id: 'i', name: 'N', short: 'S' }]} />);
expect(n.el.textContent).toContain('(S)');
unmount(n.el, n.root);
    const v = mount(<SmsServices list={['a', 'b']} />);
expect(v.el.querySelector('option[value="a"]')).not.toBeNull();
unmount(v.el, v.root);
  });
it('delivery', () => {
    const e = mount(<DeliveryEmpty />);
expect(e.el.textContent).toContain('Elige un cliente ganado');
unmount(e.el, e.root);
    const { el, root } = mount(
      <DeliveryPanel name="N" done={1} total={2} pct={50} steps={[{ id: 's', label: 'L', on: true, bizId: 'b' }]} />,
    );
expect(el.textContent).toContain('1/2 · 50%');
expect((el.querySelector('input') as HTMLInputElement | null)?.checked).toBe(true);
unmount(el, root);
  });
it('deliveryBiz options (main.js select)', () => {
    const e = mount(<DeliveryBizOptions opts={[]} />);
    const opts = Array.from(e.el.querySelectorAll('option'));
expect(opts.length).toBe(1);
expect(opts[0].value).toBe('');
expect(opts[0].textContent).toBe('Sin clientes ganados');
unmount(e.el, e.root);
    const { el, root } = mount(<DeliveryBizOptions opts={[{ id: 'a&b', name: 'N<x>' }]} />);

    const full = Array.from(el.querySelectorAll('option'));
expect(full.length).toBe(1);
expect(full[0].value).toBe('a&b');
expect(full[0].textContent).toBe('N<x>');
unmount(el, root);
  });
});

describe('services 1:1', () => {
it('filters/catalog/pack/empty', () => {
    const f = mount(<SvcFilters chips={[{ cat: 'all', label: 'Todos', count: 2, checked: true }]} />);
expect(f.el.querySelector('[data-svc-cat="all"]')).not.toBeNull();
unmount(f.el, f.root);
    const { el, root } = mount(
      <SvcCatalog groups={[{ cat: 'Web', title: 'T', sub: 'S', items: [{ id: 's', name: 'N', cat: 'Web', desc: 'D', setup: 'Setup 1 €', mrr: '2 €/mes', on: true, buildable: false }] }]} />,
    );
expect(el.querySelector('.svc-card.on')).not.toBeNull();
unmount(el, root);
    const p = mount(<PackList rows={[]} emptyInner="E" />);
expect(p.el.querySelector('p.empty')?.textContent).toBe('E');
unmount(p.el, p.root);
    const x = mount(<PackList rows={[{ id: 'x', name: 'N<img>', price: '1<script>' }]} emptyInner="E" />);

expect(x.el.querySelector('img')).toBeNull();
expect(x.el.querySelector('script')).toBeNull();
expect(x.el.textContent).toContain('N<img>');
expect(x.el.textContent).toContain('1<script>');
unmount(x.el, x.root);
    const s = mount(<SvcEmpty kind="disabled" />);
expect(s.el.textContent).toContain('desactivado');
unmount(s.el, s.root);
  });
});
