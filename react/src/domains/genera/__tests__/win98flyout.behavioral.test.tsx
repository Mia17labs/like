// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Win98Menu, setWin98Open, termCloseAllFlyouts, type Win98MenuState } from '../win98menu';

const ST: Win98MenuState = {
kind: 'menu',
wrap: null,
provs: [
    {
ci: 0, on: true, prov: 'openrouter', ico: { img: '', brand: '' }, label: 'OpenRouter', n: 1,
fams: [{ fk: 'vision', ico: { img: '', brand: '' }, n: 1, series: [{ head: null, n: 1, btns: [{ id: 'm1', selected: false, title: 'M1', free: false }] }] }],
flat: null,
    },
  ],
};

function render(): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(<Win98Menu state={ST} boxKey="win98:test" />); });
  return { el, root };
}

describe('Win98 flyouts (behavioral)', () => {
it('open por registro monta portal L1 posicionado; closeAll lo desmonta', () => {
    const { el, root } = render();
expect(document.body.querySelector('.win98-flyout-portal')).toBe(null);
    const item = el.querySelector('.win98-item[data-prov="openrouter"]') as HTMLElement | null;
expect(item).not.toBe(null);

act(() => {
setWin98Open('win98:test', { prov: 'openrouter', fam: null });
    });
    const portal = document.body.querySelector('.win98-flyout-portal') as HTMLElement | null;
expect(portal).not.toBe(null);
expect(portal && portal.style.position).toBe('fixed');
expect(item && item.classList.contains('open')).toBe(true);
act(() => { termCloseAllFlyouts(); });
expect(document.body.querySelector('.win98-flyout-portal')).toBe(null);
act(() => {
setWin98Open('win98:test', { prov: 'openrouter', fam: 'vision' });
    });
    const l2 = document.body.querySelector('.win98-flyout-portal-l2') as HTMLElement | null;
expect(l2).not.toBe(null);
act(() => {
termCloseAllFlyouts();
root.unmount();
    });
el.remove();
  });
});
