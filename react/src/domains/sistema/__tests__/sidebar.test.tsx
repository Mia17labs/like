// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { SidebarView } from '../sidebarview';
import { __resetHubModeForTests, setHubModeSlice } from '../../../store/slices/hubMode';
import { __resetViewForTests } from '../../../store/slices/view';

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

beforeEach(() => {
__resetHubModeForTests('marketing');
__resetViewForTests('connect');
});

describe('SidebarView 1:1', () => {
it('36 nav-items con data-act/showView + hub (+ prospectos en Intelligence)', () => {
    const { el, root } = mount(<SidebarView />);
expect(el.querySelectorAll('.nav-item').length).toBe(36);
expect(el.querySelector('[data-view="prospectos"]')).not.toBeNull();

expect(el.querySelectorAll('[data-act="openHub"]').length).toBe(0);
expect(el.querySelector('[data-hub="1"]')).not.toBeNull();
    const connect = el.querySelector('[data-view="connect"]');
expect(connect?.getAttribute('data-act')).toBe('showView');
expect(connect?.getAttribute('data-arg')).toBe('connect');
    const guia = el.querySelector('[data-view="guia"]');
expect(guia?.getAttribute('data-act')).toBe('showView');
expect(guia?.getAttribute('data-arg')).toBe('guia');
unmount(el, root);
  });
it('toggle + brand + labels', () => {
    const { el, root } = mount(<SidebarView />);
expect(el.querySelector('#btnSidebarToggle')).not.toBeNull();

expect(el.querySelectorAll('[data-act="toggleSidebar"]').length).toBe(0);
    const logos = Array.from(el.querySelectorAll('img'));
const mark = logos.find(i => i.getAttribute('src') === 'assets/branding/mialike.svg');
expect(mark?.getAttribute('alt')).toBe('MiaLike');
expect(mark?.closest('[title]')).toBeNull();
expect(el.textContent).toContain('Channels & SMM');
unmount(el, root);
  });
it('badges ocultos + slots dinámicos', () => {
    const { el, root } = mount(<SidebarView />);
    for (const id of ['agendaBadge', 'pipeBadge', 'taskBadge', 'mapaBadge', 'packBadge'])
expect(el.querySelector('#' + id)).not.toBeNull();
expect(el.querySelector('#navUserChip')).not.toBeNull();
expect(el.querySelector('#verPill')).not.toBeNull();
expect(el.textContent).toContain('MiaLike v');
unmount(el, root);
  });
it('pill de versión es estática, sin modal ni historial', () => {
    const { el, root } = mount(<SidebarView />);
    const pill = el.querySelector('#verPill') as HTMLElement | null;
expect(pill).not.toBeNull();
expect(pill?.tagName).toBe('SPAN');
expect(pill?.hasAttribute('role')).toBe(false);
act(() => { pill?.click(); });
expect(el.querySelector('.ver-modal')).toBeNull();
unmount(el, root);
  });
it('backup foot por handler (sin data-act)', () => {
    const { el, root } = mount(<SidebarView />);

expect(el.querySelectorAll('[data-act="exportFullState"]').length).toBe(0);
expect(el.querySelectorAll('[data-act="exportStateNoSecrets"]').length).toBe(0);
expect(el.querySelectorAll('[data-act="importFullState"]').length).toBe(0);
expect(el.textContent).toContain('Backup');
expect(el.textContent).toContain('Restore');
unmount(el, root);
  });
});

describe('SidebarView A-DELTAS nav por estado (sin classList)', () => {
it('modo smm filtra por lista; marketing restaura; active desde useView', () => {
setHubModeSlice('smm');
__resetViewForTests('smm');
    const s1 = mount(<SidebarView />);
    const smmBtn = s1.el.querySelector('[data-arg="smm"]');
expect(smmBtn?.getAttribute('role')).toBe('button');
expect(smmBtn?.hasAttribute('hidden')).toBe(false);
    const panelBtn = s1.el.querySelector('[data-arg="panel"]');
expect(panelBtn?.getAttribute('role')).toBe('button');
expect(panelBtn?.hasAttribute('hidden')).toBe(true);
expect(s1.el.querySelectorAll('.nav-item.active').length).toBeGreaterThan(0);
unmount(s1.el, s1.root);
setHubModeSlice('marketing');
__resetViewForTests('connect');
    const s2 = mount(<SidebarView />);
expect(s2.el.querySelector('[data-arg="panel"]')?.hasAttribute('hidden')).toBe(false);
expect(s2.el.querySelector('[data-arg="smm"]')?.hasAttribute('hidden')).toBe(true);
unmount(s2.el, s2.root);
  });
});
