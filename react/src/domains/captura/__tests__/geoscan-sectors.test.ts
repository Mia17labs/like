import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchGooglePlaces } from '../geoscan';
import { SECTORS } from '../geotypes';
import { __resetRadarForTests, setRadarSlice } from '../../../store/slices/radar';

const prov = vi.hoisted(() => ({ fn: vi.fn() }));
vi.mock('../../../lib/prov-fetch', () => ({
  sbOn: () => true,
  provFetch: (...a: unknown[]) => prov.fn(...a),
  provJson: vi.fn(),
  provText: vi.fn(),
  provBlob: vi.fn(),
}));
vi.mock('../ds-async', () => ({
  resolveScanCoordsAsync: vi.fn(async () => ({ lat: 40.4, lon: -3.7, cc: 'ES' })),
}));

function sentTypes(): string[] {
  const out: string[] = [];
  for (const c of prov.fn.mock.calls) {
    const body = (c[0] as { data?: { includedTypes?: unknown } }).data || {};
    const arr = Array.isArray(body.includedTypes) ? body.includedTypes : [];
    for (const t of arr) out.push(String(t));
  }
  return out;
}

beforeEach(() => {
__resetRadarForTests();
  prov.fn.mockReset();
  prov.fn.mockResolvedValue({ data: { places: [] } });
});

describe('fetchGooglePlaces por sectores', () => {
  it('manual: solo tipos de los grupos elegidos', async () => {
    const out = await fetchGooglePlaces('Madrid', 1000, '', 10, undefined, undefined, undefined, ['belleza', 'motor']);
    expect(out).toEqual([]);
    const sent = sentTypes();
    expect(sent.length).toBeGreaterThan(0);
    const allowed = SECTORS.filter((s) => s.id === 'belleza' || s.id === 'motor')
      .map((s) => s.types).reduce((a, b) => a.concat(b), [] as string[]);
    for (const t of sent) expect(allowed.indexOf(t) >= 0).toBe(true);
    
    expect(sent.length).toBe(18);
  });
  it('automático: reparte por varios sectores (no solo comida)', async () => {
    await fetchGooglePlaces('Madrid', 1000, '', 10);
    const sent = sentTypes();
    expect(sent.length).toBe(10);
    const sectorOf = (t: string): string => (SECTORS.filter((s) => s.types.indexOf(t) >= 0)[0] || { id: '?' }).id;
    const sectors = Array.from(new Set(sent.map(sectorOf)));
    expect(sectors.length).toBeGreaterThan(2);
  });
  it('sectores del slice cuando no se pasan (persistencia)', async () => {
setRadarSlice({ sectors: ['culto'] });
    await fetchGooglePlaces('Madrid', 1000, '', 10);
    const sent = sentTypes();
    expect(sent.sort()).toEqual(['church', 'mosque', 'synagogue']);
  });
  it('selectivo manda sobre grupos (param + slice)', async () => {
    
    let out = await fetchGooglePlaces('Madrid', 1000, '', 10, undefined, undefined, undefined, ['belleza'], ['dentist', 'gym', 'zz-no-existe']);
    expect(sentTypes().sort()).toEqual(['dentist', 'gym']);
    expect(out).toEqual([]);
    
setRadarSlice({ sectors: ['belleza'], selTypes: ['zoo'] });
prov.fn.mockClear();
    out = await fetchGooglePlaces('Madrid', 1000, '', 10);
    expect(sentTypes()).toEqual(['zoo']);
    expect(out).toEqual([]);
  });
});
