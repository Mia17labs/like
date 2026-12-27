// @vitest-environment happy-dom

import { describe, expect, it, beforeEach, vi } from 'vitest';
import { saveConnSb } from '../connect-sbkeys';
import { __resetConnForTests, getConn } from '../../../store/slices/conn';
import { __resetAiKeysForTests } from '../../../store/slices/aiKeys';
import { __resetAdminForTests } from '../../../store/slices/admin';
import { seedS } from '../../../store/testSeed';
import { __resetPlacesToastForTests } from '../connect-places-auto';

const seen = vi.hoisted(() => ({ toasts: [] as string[], gated: [] as string[], saved: [] as string[][] }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../../../lib/supabase', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, supabaseReady: () => true };
});
const srvSeen = vi.hoisted(() => ({ has: {} as Record<string, boolean> }));
vi.mock('../../../lib/ai-edge', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
    hasServerKey: (p?: string) => !!srvSeen.has[String(p || '')],
    saveServerKey: (prov: string, key: string) => { seen.saved.push([prov, key]); return Promise.resolve({ ok: true }); },
    refreshServerKeys: () => Promise.resolve({}),
  };
});
vi.mock('../connect-panel', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
    syncApiGateUI: (id?: unknown) => { seen.gated.push('sync:' + String(id)); },
    closeApiGate: (id?: unknown) => { seen.gated.push('close:' + String(id)); },
  };
});

const KEY = 'AIzaSyTestPlacesKey123';

function resetAll() {
  seedS({});
  __resetPlacesToastForTests();
  seen.toasts = [];
  seen.gated = [];
  seen.saved = [];
  srvSeen.has = { places: true };
  __resetConnForTests({} as any);
  __resetAiKeysForTests({} as any);
  __resetAdminForTests({ globalKeys: {} } as any);
  document.body.innerHTML = '<input id="connGoogleKey" value="' + KEY + '" />';
}

describe('guardar la clave de Places en el servidor', () => {
  beforeEach(() => {
    resetAll();
  });

  it('guarda en el Vault con el proveedor "places"', async () => {
    saveConnSb('google');
    await vi.waitFor(() => { expect(seen.saved.length).toBe(1); });
    expect(seen.saved[0][0]).toBe('places');
    expect(seen.saved[0][1]).toBe(KEY);
  });

  it('sincroniza la tarjeta con su id real ("google", no "places")', async () => {
    saveConnSb('google');
    await vi.waitFor(() => { expect(seen.gated.length).toBeGreaterThan(0); });
    expect(seen.gated).toContain('sync:google');
    expect(seen.gated).not.toContain('sync:places');
  });

  it('enciende la fuente de Places (como en 0.5.05)', async () => {
    saveConnSb('google');
    await vi.waitFor(() => { expect(getConn().geoPlaces).toBe(true); });
    expect(seen.toasts.join(' ')).toContain('Google Places conectado');
  });
});
