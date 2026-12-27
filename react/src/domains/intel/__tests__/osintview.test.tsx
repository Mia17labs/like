// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { OsintView } from '../osintview';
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
__resetViewForTests('osint');
});

describe('OsintView · pestañas', () => {
it('tabs iplogger con ip on y panes por estado (sin data-act propio)', () => {
    const { el, root } = mount(<OsintView />);
expect(el.querySelectorAll('[data-act="setIplTab"]').length).toBe(0);
expect(el.querySelector('[data-ipl="short"]')).not.toBeNull();
expect(el.querySelector('.ipl-tab.on')).not.toBeNull();
expect((el.querySelector('#iplPanel-short') as HTMLElement | null)?.hidden).toBe(true);
expect((el.querySelector('#iplPanel-ip') as HTMLElement | null)?.hidden).toBe(false);
unmount(el, root);
  });
});

describe('OsintView · WHOIS', () => {
it('whois con handlers (sin data-act)', () => {
    const { el, root } = mount(<OsintView />);
expect(el.querySelectorAll('[data-act="osintOpenWhois"]').length).toBe(0);
expect(el.querySelector('[data-arg="rdap"]')).not.toBeNull();
expect(el.querySelector('#osintWhoisQ')).not.toBeNull();
unmount(el, root);
  });
});
