import { afterEach, describe, expect, it } from 'vitest';
import { initDockDrag } from '../sidebarview';

type FakeNav = {
_dockDragBound?: boolean;
_dockDragging?: boolean;
scrollWidth: number;
clientWidth: number;
scrollLeft: number;
style: Record<string, string>;
handlers: Record<string, ((e: unknown) => void)[]>;
addEventListener: (t: string, fn: (e: unknown) => void) => void;
};

function fakeNav(): FakeNav {
  const nav: FakeNav = {
scrollWidth: 500,
clientWidth: 300,
scrollLeft: 0,
style: {},
handlers: {},
addEventListener(t: string, fn: (e: unknown) => void) {
      (nav.handlers[t] = nav.handlers[t] || []).push(fn);
    },
  };
  return nav;
}

const realDocument = (globalThis as Record<string, unknown>).document;

afterEach(() => {
  (globalThis as Record<string, unknown>).document = realDocument;
});

describe('dockdrag', () => {
it('bindea pointer handlers una sola vez (idempotente)', () => {
    const nav = fakeNav();
    (globalThis as Record<string, unknown>).document = {
querySelector: () => nav,
    };
initDockDrag();
expect(nav._dockDragBound).toBe(true);
expect((nav.handlers['pointerdown'] || []).length).toBe(1);
expect((nav.handlers['pointermove'] || []).length).toBe(1);
expect((nav.handlers['pointerup'] || []).length).toBe(1);
initDockDrag();
expect((nav.handlers['pointerdown'] || []).length).toBe(1);
  });
it('sin nav es noop (no revienta el hook post-mount)', () => {
    (globalThis as Record<string, unknown>).document = {
querySelector: () => null,
    };
expect(() => initDockDrag()).not.toThrow();
  });
});
