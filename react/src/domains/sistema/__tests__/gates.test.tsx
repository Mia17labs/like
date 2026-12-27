// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { HubGateView } from '../hubgateview';
import { LoginGateView } from '../logingateview';
import { __resetGateUiForTests, setGateUiSlice } from '../../../store/slices/gateUi';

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
__resetGateUiForTests();
});

describe('HubGateView 1:1', () => {
it('hub cards + avatar + session', () => {
    const { el, root } = mount(<HubGateView />);

expect(el.querySelectorAll('[data-act="enterHub"]').length).toBe(0);
expect(el.querySelector('[data-hub="marketing"]')).not.toBeNull();
expect(el.querySelector('#hubAdminBtn')?.textContent?.trim()).toBe('');
expect(el.querySelector('#hubAdminBtn')?.getAttribute('aria-controls')).toBe('avatarPicker');
expect(el.querySelector('#hubSessionToggle .hst-sq')).toBeNull();

expect(el.querySelector('#hubAdminAvatarInput')).toBeNull();
expect(el.querySelector('#avatarPicker')).not.toBeNull();
expect(el.querySelector('#hubSessionToggle')).not.toBeNull();

expect(el.querySelectorAll('[data-act="doLogout"]').length).toBe(0);
expect(el.querySelector('#hubChatPick')).not.toBeNull();
unmount(el, root);
  });
});

describe('LoginGateView 1:1', () => {
it('form + binds', () => {
    const { el, root } = mount(<LoginGateView />);
expect(el.querySelector('#loginUser')).not.toBeNull();
expect(el.querySelector('#loginPass')).not.toBeNull();
expect(el.querySelector('#loginBtn')).not.toBeNull();
expect(el.querySelector('[data-act="doLogin"]')).not.toBeNull();
expect(el.querySelector('#loginErr')).not.toBeNull();
expect(el.querySelector('#loginUser')?.getAttribute('autoComplete')).toBe('username');
unmount(el, root);
  });
it('inputs controlados por slice (los lee doLogin)', () => {

    const { el, root } = mount(<LoginGateView />);
act(() => { setGateUiSlice({ user: 'admin', pass: 'x' }); });
expect((el.querySelector('#loginUser') as HTMLInputElement | null)?.value).toBe('admin');
expect((el.querySelector('#loginPass') as HTMLInputElement | null)?.value).toBe('x');
unmount(el, root);
  });
it('aviso restaurando (puerta honesta, no bloquea)', () => {
    const { el, root } = mount(<LoginGateView />);
expect((el.querySelector('#loginRestoring') as HTMLElement | null)?.hidden).toBe(true);
act(() => { setGateUiSlice({ restoring: true }); });
expect((el.querySelector('#loginRestoring') as HTMLElement | null)?.hidden).toBe(false);
expect(el.querySelector('#loginRestoring')?.textContent).toContain('Restaurando');
expect((el.querySelector('#loginUser') as HTMLInputElement | null)?.disabled).toBe(false);
act(() => { setGateUiSlice({ restoring: false }); });
expect((el.querySelector('#loginRestoring') as HTMLElement | null)?.hidden).toBe(true);
unmount(el, root);
  });
});
