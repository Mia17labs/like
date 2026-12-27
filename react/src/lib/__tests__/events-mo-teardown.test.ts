// @vitest-environment happy-dom

import { describe, expect, it, vi } from 'vitest';

describe('initEvents MO debounce tras teardown', () => {
it('sin document global el timer no lanza', async () => {
vi.useFakeTimers();
    try {
      await import('../events');
      const box = document.createElement('div');
box.appendChild(document.createElement('img'));
document.body.appendChild(box);
      await Promise.resolve();
      await new Promise<void>((r) => queueMicrotask(r));

box.remove();
      const g = globalThis as Record<string, unknown>;
      const desc = Object.getOwnPropertyDescriptor(g, 'document');
      delete g.document;
      try {
expect(() => vi.advanceTimersByTime(200)).not.toThrow();
      } finally {
        if (desc) Object.defineProperty(g, 'document', desc);
      }
    } finally {
vi.useRealTimers();
    }
  });
});
