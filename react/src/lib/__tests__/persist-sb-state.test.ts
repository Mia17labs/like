// @vitest-environment happy-dom

import { describe, expect, it, beforeEach, vi } from 'vitest';

const sbMode = vi.hoisted(() => ({ ready: true }));

vi.mock('../supabase', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, supabaseReady: () => sbMode.ready };
});

import { load, persist, registerPersistFlush } from '../persist';
import { getBiz, __resetBizForTests } from '../../store/slices/biz';
import { seedS } from '../../store/testSeed';

const KEY = 'mialike.state.v7';

function snapshot(): string {
  return JSON.stringify({ schemaVersion: 9, biz: [{ id: 'local-1', name: 'Del navegador' }], exportedAt: '2020-01-01T00:00:00.000Z' });
}

describe('en SB el estado no vive en el navegador', () => {
  beforeEach(() => {
    sbMode.ready = true;
    seedS({});
    __resetBizForTests([] as any);
    localStorage.clear();
  });

  it('modo SB: NO lee el estado del navegador al arrancar', () => {
    localStorage.setItem(KEY, snapshot());
    load();
    expect(getBiz().length).toBe(0);
  });

  it('modo SB: NO escribe el estado de negocio en el navegador', () => {
    load();
    persist();
    const raw = localStorage.getItem(KEY);
    expect(raw === null || raw.indexOf('"biz"') < 0).toBe(true);
  });

  it('al salir (pagehide) se ejecutan los enganches de guardado (keepalive)', () => {
    let n = 0;
    const off = registerPersistFlush(() => { n++; });
    window.dispatchEvent(new Event('pagehide'));
    expect(n).toBe(1);
    off();
    window.dispatchEvent(new Event('pagehide'));
    expect(n).toBe(1);
  });

  it('modo LOCAL (sin Supabase): el navegador sigue siendo la casa', () => {
    sbMode.ready = false;
    localStorage.setItem(KEY, snapshot());
    load();
    expect(getBiz().length).toBe(1);
    expect(getBiz()[0].id).toBe('local-1');
    persist();
    const raw = localStorage.getItem(KEY);
    expect(!!raw).toBe(true);
    expect(String(raw).indexOf('local-1')).toBeGreaterThan(0);
  });
});
