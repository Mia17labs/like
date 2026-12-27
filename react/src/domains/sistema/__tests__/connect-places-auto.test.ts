import { describe, expect, it, beforeEach, vi } from 'vitest';
import { shouldAutoConnectPlaces, autoConnectPlacesData, __resetPlacesToastForTests } from '../connect-places-auto';
import { __resetConnForTests, getConn } from '../../../store/slices/conn';
import { __resetAiKeysForTests } from '../../../store/slices/aiKeys';
import { __resetAdminForTests } from '../../../store/slices/admin';
import { seedS } from '../../../store/testSeed';

const seen = vi.hoisted(() => ({ toasts: [] as string[] }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
const srvSeen = vi.hoisted(() => ({ has: {} as Record<string, boolean> }));
vi.mock('../../../lib/ai-edge', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, hasServerKey: (p?: string) => !!srvSeen.has[String(p || '')] };
});

function resetAll() {
  seedS({});
  __resetPlacesToastForTests();
  seen.toasts = [];
  srvSeen.has = {};
  __resetConnForTests({} as any);
  __resetAiKeysForTests({} as any);
  __resetAdminForTests({ globalKeys: {} } as any);
}

describe('la fuente Google Places se enciende sola si hay clave', () => {
  beforeEach(() => {
    resetAll();
  });

  it('shouldAutoConnectPlaces: solo con clave y el interruptor apagado', () => {
    expect(shouldAutoConnectPlaces(true, false)).toBe(true);
    expect(shouldAutoConnectPlaces(false, false)).toBe(false);
    expect(shouldAutoConnectPlaces(true, true)).toBe(false);
    expect(shouldAutoConnectPlaces(false, true)).toBe(false);
  });

  it('sin clave en el servidor: no toca nada', () => {
    srvSeen.has = {};
    const r = autoConnectPlacesData();
    expect(r).toBe(false);
    expect(getConn().geoPlaces).not.toBe(true);
  });

  it('con clave en el Vault: enciende la fuente (conn.geoPlaces = true)', () => {
    srvSeen.has = { places: true };
    const r = autoConnectPlacesData();
    expect(r).toBe(true);
    expect(getConn().geoPlaces).toBe(true);
    expect(seen.toasts.join(' ')).toContain('Google Places conectado');
  });

  it('el aviso «conectado» sale una sola vez aunque el auto-conectado se repita', () => {
    srvSeen.has = { places: true };
    expect(autoConnectPlacesData()).toBe(true);
    seedS({});
    __resetConnForTests({} as any);
    expect(autoConnectPlacesData()).toBe(true);
    expect(seen.toasts.filter((t) => t.includes('Google Places conectado')).length).toBe(1);
  });

  it('ya encendida: no repite ni avisa dos veces', () => {
    srvSeen.has = { places: true };
    __resetConnForTests({ geoPlaces: true } as any);
    const r = autoConnectPlacesData();
    expect(r).toBe(false);
    expect(seen.toasts.length).toBe(0);
  });

  it('apagada a propósito por el usuario: no se enciende sola', () => {
    srvSeen.has = { places: true };
    __resetConnForTests({ geoPlaces: false, geoPlacesOff: true } as any);
    const r = autoConnectPlacesData();
    expect(r).toBe(false);
    expect(getConn().geoPlaces).not.toBe(true);
    expect(seen.toasts.length).toBe(0);
  });
});
