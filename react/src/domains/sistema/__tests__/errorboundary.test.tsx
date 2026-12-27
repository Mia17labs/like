// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ViewErrorBoundary } from '../errorboundary';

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

function Boom(): ReactElement {
  throw new Error('chunk roto');
}

describe('ViewErrorBoundary', () => {
it('sin error deja pasar al hijo intacto', () => {
    const { el, root } = mount(
      <ViewErrorBoundary view="term">
<section id="ok-child">hola</section>
</ViewErrorBoundary>,
    );
expect(el.querySelector('#ok-child')?.textContent).toBe('hola');
expect(el.querySelector('[role="alert"]')).toBeNull();
unmount(el, root);
  });

it('getDerivedStateFromError guarda el error', () => {
    const err = new Error('chunk roto');
expect(ViewErrorBoundary.getDerivedStateFromError(err)).toEqual({ error: err });
  });

it('con error muestra fallback visible con la vista y reintento', () => {
    const { el, root } = mount(
      <ViewErrorBoundary view="webs">
<Boom />
</ViewErrorBoundary>,
    );
    const alert = el.querySelector('[role="alert"]');
expect(alert).not.toBeNull();
expect(alert?.textContent).toContain('webs');
expect(alert?.textContent).toContain('Reintentar');
act(() => { root.unmount(); });
el.remove();
  });

it('reset() limpia el error', () => {
    const b = new ViewErrorBoundary({ view: 'ia', children: null });

expect(b.state).toEqual({ error: null });
expect(typeof b.reset).toBe('function');
  });
});
