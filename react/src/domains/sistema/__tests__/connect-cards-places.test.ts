import { describe, expect, it, beforeEach, vi } from 'vitest';
import { connIsOn } from '../connect-cards';

const srvSeen = vi.hoisted(() => ({ has: {} as Record<string, boolean> }));
vi.mock('../../../lib/ai-edge', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, hasServerKey: (p?: string) => !!srvSeen.has[String(p || '')] };
});

describe('connIsOn reconoce la clave de Places en el servidor', () => {
  beforeEach(() => {
    srvSeen.has = {};
  });

  it('sin clave local ni en el servidor: desconectado', () => {
    expect(connIsOn('google', {}, {}, {} as any)).toBe(false);
  });

  it('con clave en el Vault: conectado (aunque el navegador no la tenga)', () => {
    srvSeen.has = { places: true };
    expect(connIsOn('google', {}, {}, {} as any)).toBe(true);
  });

  it('con clave local: conectado', () => {
    expect(connIsOn('google', { google: 'AIza-local' }, {}, {} as any)).toBe(true);
  });

  it('la presencia reactiva que trae la vista manda sobre la caché', () => {
    srvSeen.has = {};
    expect(connIsOn('google', {}, {}, {} as any, true)).toBe(true);
    expect(connIsOn('google', {}, {}, {} as any, false)).toBe(false);
  });
});
