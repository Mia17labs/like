// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { SidebarView } from '../sidebarview';
import { LoginGateView } from '../logingateview';
import { ConnectView } from '../connectview';
import { setAppInert } from '../../../lib/app-inert';

const mounted: Array<{ el: HTMLDivElement; root: ReturnType<typeof createRoot> }> = [];
function mount(node: ReactElement): HTMLDivElement {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(node); });
mounted.push({ el, root });
  return el;
}
afterEach(() => {
  for (const m of mounted.splice(0)) {
act(() => { m.root.unmount(); });
m.el.remove();
  }
});

describe('F18 accesibilidad', () => {
it('cada comando de navegación tiene nombre propio (aunque el texto se oculte)', () => {
    const el = mount(<SidebarView />);
    const items = [...el.querySelectorAll('.nav-item[role="button"]')];
expect(items.length).toBeGreaterThan(30);
    for (const it of items) {
      const name = it.getAttribute('aria-label') || '';
expect(name.trim(), it.outerHTML.slice(0, 80)).not.toBe('');
    }
  });
it('login: los campos se nombran por su etiqueta, no por el placeholder', () => {
    const el = mount(<LoginGateView />);
    for (const id of ['loginUser', 'loginPass']) {
      const input = el.querySelector('#' + id) as HTMLInputElement;
expect(input.hasAttribute('aria-label')).toBe(false);
expect(el.querySelector('label[for="' + id + '"]')).not.toBeNull();
    }
  });
it('Connections: cabeceras sin role=button y el botón de plegar es enfocable', () => {
    const el = mount(<ConnectView />);
    const heads = [...el.querySelectorAll('.conn-sec-head')];
expect(heads.length).toBeGreaterThanOrEqual(5);
    for (const h of heads) {
expect(h.getAttribute('role')).toBe(null);
      const fold = h.querySelector('.conn-fold-btn') as HTMLButtonElement;
expect(fold.getAttribute('aria-hidden')).toBe(null);
expect(fold.tabIndex).not.toBe(-1);
expect(fold.hasAttribute('aria-expanded')).toBe(true);
    }
  });
it('shell inert mientras haya un gate abierto', () => {
    const app = document.createElement('div');
app.className = 'app';
document.body.appendChild(app);
setAppInert('login', true);
expect(app.hasAttribute('inert')).toBe(true);
setAppInert('hub', true);
setAppInert('login', false);
expect(app.hasAttribute('inert')).toBe(true);
setAppInert('hub', false);
expect(app.hasAttribute('inert')).toBe(false);
app.remove();
  });
it('login: contenido en landmarks (axe `region`)', () => {
    const el = mount(<LoginGateView />);
expect(el.querySelector('main.login-card')).not.toBeNull();
expect(el.querySelector('[role="contentinfo"]')).not.toBeNull();
  });
});
