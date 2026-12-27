// @vitest-environment happy-dom

import { describe, expect, it, vi, beforeEach } from 'vitest';
import { webProOpenBackupPicker } from '../webs-lab';
import { seedS } from '../../../store/testSeed';

const seen = vi.hoisted(() => ({ toasts: [] as string[], opened: [] as unknown[] }));
vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: unknown = await importOriginal();
  return { ...(m as Record<string, unknown>), toast: (msg?: unknown) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../mpick', async (importOriginal) => {
  const m: unknown = await importOriginal();
  return { ...(m as Record<string, unknown>), openMpick: (el?: unknown) => { seen.opened.push(el); } };
});

beforeEach(() => {
seedS({});
seen.toasts = [];
seen.opened = [];
});

describe('webProOpenBackupPicker', () => {
it('abre el picker del slot por uid exacto', () => {
    const d = document.createElement('div');
d.setAttribute('data-mpick', 'webMulti0');
document.body.appendChild(d);
    try {
webProOpenBackupPicker(0);
expect(seen.opened).toEqual([d]);
expect(seen.toasts).toEqual(['Elige modelo para el slot 1']);
    } finally {
d.remove();
    }
  });
it('sin slot: warn tras el retry post-paint (sin crash)', () => {
vi.useFakeTimers();
    try {
webProOpenBackupPicker(5);
vi.advanceTimersByTime(150);
expect(seen.opened).toEqual([]);
expect(seen.toasts.some((t) => t.includes('No se encontró el selector del slot 6'))).toBe(true);
    } finally {
vi.useRealTimers();
    }
  });
});
