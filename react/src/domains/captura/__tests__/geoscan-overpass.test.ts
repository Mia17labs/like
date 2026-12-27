import { describe, expect, it, beforeEach, vi } from 'vitest';

const fetchMock = vi.fn();
let sbMode = false;

vi.mock('../../../lib/prov-fetch', () => ({
  provJson: vi.fn(),
  provFetch: vi.fn(),
  sbOn: () => sbMode,
}));

vi.mock('../ds-async', () => ({
  resolveScanCoordsAsync: async () => ({ lat: 40.4168, lon: -3.7038, cc: 'ES' }),
}));

vi.mock('../city-parts', () => ({
  cityGet: () => ['ES', 40.4168, -3.7038],
}));

vi.mock('../../../lib/utils', async () => {
  const real = await vi.importActual<Record<string, unknown>>('../../../lib/utils');
  return { ...real, fetchWithTimeout: (u: unknown, o: unknown) => fetchMock(u, o) };
});

import { buildOsmCatQuery, fetchOverpass, overpassDown } from '../geoscan';
import { buildOverpassQuery, buildOverpassQueryExtra } from '../overpass';
import { OVERPASS_MIRRORS } from '../geotypes';

const okJson = (elements: unknown[]) => ({ ok: true, status: 200, json: async () => ({ elements }) });

describe('barrido OSM por POST', () => {
  beforeEach(() => {
    sbMode = false;
    fetchMock.mockReset();
    overpassDown();
  });

  it('la query unificada lleva TODA la taxonomía en una sola ida y vuelta', () => {
    const q = buildOverpassQuery(5000, 40.4168, -3.7038);
    expect(q).toContain('["shop"]');
    expect(q).toContain('restaurant|cafe');
    expect(q).toContain('hairdresser|electrician');
    expect(q).toContain('estate_agent|accountant');
    expect(q).toContain('["leisure"]');
    expect(q).toContain('["tourism"]');
    expect(q).toContain('(around:5000,40.416800,-3.703800)');
    expect(q).toContain('out center 400');
    const q2 = buildOverpassQueryExtra(5000, 40.4168, -3.7038);
    expect(q2).toContain('["leisure"]');
  });

  it('buildOsmCatQuery: sigue la fórmula de siempre (around + filtro + out center)', () => {
    const q = buildOsmCatQuery(40.4168, -3.7038, 5000, 'shop=bakery');
    expect(q).toContain('["shop"="bakery"]');
    expect(q).toContain('(around:5000,40.416800,-3.703800)');
    expect(q).toContain('out center 80');
  });

  it('el mirror que responde va primero; el de Suiza (solo datos suizos) el último', () => {
    expect(OVERPASS_MIRRORS[0]).toContain('lz4.overpass-api.de');
    expect(OVERPASS_MIRRORS[OVERPASS_MIRRORS.length - 1]).toContain('overpass.osm.ch');
  });

  it('una sola llamada por barrido (radio 5 km), por POST y con la query en el cuerpo', async () => {
    fetchMock.mockResolvedValue(okJson([{ type: 'node', id: 1, lat: 40.4, lon: -3.7, tags: { name: 'Café Luz', phone: '+34 600 111 222' } }]));
    const els = await fetchOverpass('Madrid', 5000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const opts = (fetchMock.mock.calls[0] as unknown[])[1] as { method?: string; body?: string };
    expect(opts.method).toBe('POST');
    expect(String(opts.body || '')).toContain('data=');
    expect(els.length).toBe(1);
    expect(els[0].tags?.name).toBe('Café Luz');
  });

  it('filtra los negocios que ya tienen web (regla IA-1)', async () => {
    fetchMock.mockResolvedValue(okJson([
      { type: 'node', id: 1, lat: 40.4, lon: -3.7, tags: { name: 'Café Luz', phone: '+34 600 111 222' } },
      { type: 'node', id: 2, lat: 40.4, lon: -3.7, tags: { name: 'Con Web', website: 'https://x.es' } },
    ]));
    const els = await fetchOverpass('Madrid', 5000);
    expect(els.length).toBe(1);
    expect(els[0].tags?.name).toBe('Café Luz');
  });

  it('radio grande → 2 queries (la unificada + la extra) y mirrors en orden', async () => {
    fetchMock.mockResolvedValue(okJson([]));
    await fetchOverpass('Madrid', 20000);
    const calls = fetchMock.mock.calls as unknown as Array<[string, { body?: string }]>;
    expect(calls.length).toBeGreaterThanOrEqual(2);
    
    expect(String(calls[0][1].body || '')).toContain('shop');
    expect(String(calls[1][1].body || '')).toContain('leisure');
    
    expect(String(calls[0][0])).toContain('lz4.overpass-api.de');
  });

  it('red muerta → [] sin reventar (y el motivo queda en el log del radar)', async () => {
    fetchMock.mockRejectedValue(new Error('Failed to fetch'));
    const els = await fetchOverpass('Madrid', 5000);
    expect(els).toEqual([]);
  });
});
