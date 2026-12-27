// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { DnsOptions, Objections, CallScript, ManualCatOptions, ServResults, ServLog } from '../team';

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

describe('team 1:1', () => {
it('dns options', () => {
    const e = mount(<DnsOptions list={[]} />);
    const opts = Array.from(e.el.querySelectorAll('option'));
expect(opts.length).toBe(1);
expect(opts[0].value).toBe('');
expect(opts[0].textContent).toBe('No businesses');
unmount(e.el, e.root);
    const f = mount(<DnsOptions list={[{ id: 'a', name: 'N' }]} />);
expect(f.el.querySelector('option[value="a"]')?.textContent).toBe('N');
unmount(f.el, f.root);
  });
it('objections', () => {
    const { el, root } = mount(<Objections items={[{ q: 'Q&', a: 'A' }]} />);
expect(el.querySelector('[data-obj="0"]')).not.toBeNull();
expect(el.querySelector('summary.obj-sum')?.textContent).toBe('Q&');
expect(el.querySelector('[data-act="copyObjText"]')).not.toBeNull();
unmount(el, root);
  });
it('call script', () => {
    const { el, root } = mount(<CallScript lines={['L1']} />);
expect(el.querySelector('.script-num')?.textContent).toBe('1');
expect(el.querySelector('[data-arg="0"]')).not.toBeNull();
unmount(el, root);
  });
it('manual cat', () => {
    const { el, root } = mount(<ManualCatOptions opts={[{ v: 'a', label: 'L' }]} />);
expect(el.querySelector('option[value=""]')?.textContent).toBe('Negocios en general');
expect(el.querySelector('option[value="a"]')?.textContent).toBe('L');
unmount(el, root);
  });
it('serv results', () => {
    const e = mount(<ServResults rows={[]} />);
expect(e.el.textContent).toContain('Todavía no hay ejecuciones');
unmount(e.el, e.root);
    const { el, root } = mount(
      <ServResults rows={[{ name: 'N', city: 'C', pack: 'P', mrr: 10, estado: 'en cola' }]} />,
    );
expect(el.querySelector('.pill-alta')).not.toBeNull();
expect(el.textContent).toContain('/mes');
unmount(el, root);
  });
it('serv log', () => {
    const { el, root } = mount(<ServLog log={[{ kind: 'warn', t: 't', msg: 'm' }]} />);
expect(el.querySelector('.log-row.warn')).not.toBeNull();
unmount(el, root);
  });
});
