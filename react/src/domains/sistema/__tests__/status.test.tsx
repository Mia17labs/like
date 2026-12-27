// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { StatusSpan, StatusPair, StatusDuo } from '../status';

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

function span(el: HTMLDivElement, sel = 'span'): HTMLElement {
  const s = el.querySelector(sel) as HTMLElement | null;
expect(s).not.toBeNull();
  return s as HTMLElement;
}

describe('status 1:1', () => {
it('span exacto + par Places/Gemini', () => {
    const a = mount(<StatusSpan cls="key-status ok" text="Guardado" />);
expect(span(a.el).className).toBe('key-status ok');
expect(span(a.el).textContent).toBe('Guardado');
unmount(a.el, a.root);
    const b = mount(<StatusSpan cls="pill pill-media" text="Probando…" />);
expect(span(b.el).textContent).toBe('Probando…');
unmount(b.el, b.root);

    const c = mount(<StatusSpan cls="dim small" text="A&B" />);
expect(span(c.el).className).toBe('dim small');
expect(span(c.el).textContent).toBe('A&B');
unmount(c.el, c.root);
    const d = mount(<StatusPair />);
    const spans = Array.from(d.el.querySelectorAll('span'));
expect(spans.length).toBe(2);
expect(spans[0].textContent).toBe('Places listo');
expect(spans[0].className).toBe('key-status ok');
expect(spans[1].textContent).toBe('≠ Gemini');
unmount(d.el, d.root);
  });
it('duo con/sin segundo', () => {
    const a = mount(<StatusDuo a={{ cls: 'key-status ok', text: '3 free OK' }} b={{ cls: 'pill pill-baja', text: '1 sin cuota' }} />);
    const spans = Array.from(a.el.querySelectorAll('span'));
expect(spans.length).toBe(2);
expect(spans[0].className).toBe('key-status ok');
expect(spans[0].textContent).toBe('3 free OK');
expect(spans[1].className).toBe('pill pill-baja');
expect(spans[1].textContent).toBe('1 sin cuota');
unmount(a.el, a.root);
    const b = mount(<StatusDuo a={{ cls: 'key-status ok', text: '3 free OK' }} b={null} />);
    const only = Array.from(b.el.querySelectorAll('span'));
expect(only.length).toBe(1);
expect(only[0].textContent).toBe('3 free OK');
unmount(b.el, b.root);
  });
});
