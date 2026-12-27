// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { HelpTip, callHelpToggle, toggleHelp } from '../help';

import { registerAct } from '../../../lib/events';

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

describe('HelpTip 1:1', () => {
it('completo con links/where', () => {
    const { el, root } = mount(
      <HelpTip entry={{ title: 'T&A', body: 'B', where: 'W', links: [{ href: 'https://x.es/a?b=1&c=2', label: 'L' }] }} />,
    );
    const tip = el.querySelector('#helpTooltip');
expect(tip).not.toBeNull();
expect(tip?.getAttribute('role')).toBe('tooltip');
expect(tip?.className).toContain('help-tooltip');
    const close = tip?.querySelector('.help-close');
expect(close?.getAttribute('data-act')).toBe('closeHelp');
expect(close?.getAttribute('aria-label')).toBe('Cerrar ayuda');
expect(close?.textContent).toBe('×');

expect(tip?.querySelector('b')?.textContent).toBe('T&A');
expect(tip?.querySelector('p')?.textContent).toBe('B');
expect(tip?.querySelector('.help-where')?.textContent).toBe('W');
    const a = tip?.querySelector('.help-links a');
expect(a?.getAttribute('href')).toBe('https://x.es/a?b=1&c=2');
expect(a?.getAttribute('target')).toBe('_blank');
expect(a?.getAttribute('rel')).toBe('noopener');
expect(a?.textContent).toBe('L');
unmount(el, root);
  });
it('sin where/links', () => {
    const { el, root } = mount(<HelpTip entry={{ title: 'T', body: 'B' }} />);
expect(el.querySelector('.help-where')).toBeNull();
expect(el.querySelector('.help-links')).toBeNull();
unmount(el, root);
  });
});

describe('callHelpToggle', () => {
it('llama al legacy con (key, nodo, evento)', () => {
    const calls: unknown[][] = [];
registerAct('toggleHelp', function (this: unknown, ...args: unknown[]) { calls.push([this, ...args]); });
    const el = { getAttribute: (n: string) => (n === 'data-help-key' ? 'panel' : null), nodeType: 1 };
    const ev = { type: 'click' };
callHelpToggle(el as unknown as Element, ev as unknown as Event);
expect(calls.length).toBe(1);
expect(calls[0][0]).toBe(el);
expect(calls[0][1]).toBe('panel');
expect(calls[0][2]).toBe(el);
expect(calls[0][3]).toBe(ev);
registerAct('toggleHelp', toggleHelp);
  });
it('sin legacy no rompe (guard)', () => {

expect(() => callHelpToggle({ getAttribute: () => 'x' } as unknown as Element)).not.toThrow();
  });
});
