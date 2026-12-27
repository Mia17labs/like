// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { registerAct } from '../../../lib/events';
import { OppRow } from '../radar';
import { __resetBizForTests } from '../../../store/slices/biz';
import { seedS } from '../../../store/testSeed';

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

describe('el botón Ficha abre la ficha del lead de la fila', () => {
  const opened: unknown[] = [];

  beforeEach(() => {
    opened.length = 0;
    seedS({});
    __resetBizForTests([] as any);
    registerAct('openPlaceCard', (...a: unknown[]) => { opened.push(a[0]); });
  });

  it('lead en la Cartera: abre su ficha', () => {
    __resetBizForTests([{ id: 'b1', name: 'Café Prueba', city: 'Madrid' }] as any);
    const { el, root } = mount(<OppRow b={{ id: 'b1', name: 'Café Prueba' }} />);
    const btn = el.querySelector('button[aria-label^="Abrir ficha"]') as HTMLButtonElement;
    expect(btn).not.toBeNull();
    act(() => { btn.click(); });
    expect(opened.length).toBe(1);
    expect((opened[0] as { name?: string }).name).toBe('Café Prueba');
    unmount(el, root);
  });

  it('lead SOLO en Prospectos (no en la Cartera): también abre su ficha', () => {
    const { el, root } = mount(<OppRow b={{ id: 'p1', name: 'Pan Probe', city: 'Leganes' }} />);
    const btn = el.querySelector('button[aria-label^="Abrir ficha"]') as HTMLButtonElement;
    expect(btn).not.toBeNull();
    act(() => { btn.click(); });
    expect(opened.length).toBe(1);
    expect((opened[0] as { name?: string }).name).toBe('Pan Probe');
    unmount(el, root);
  });

  it('sin id: no intenta abrir nada (no peta)', () => {
    const { el, root } = mount(<OppRow b={{ name: 'Sin id' }} />);
    const btn = el.querySelector('button[aria-label^="Abrir ficha"]') as HTMLButtonElement;
    act(() => { btn.click(); });
    expect(opened.length).toBe(0);
    unmount(el, root);
  });
});
