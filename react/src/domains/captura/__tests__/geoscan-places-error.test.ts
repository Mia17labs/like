import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchGooglePlaces } from '../geoscan';
import { seedS } from '../../../store/testSeed';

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

beforeEach(() => {
  seedS({});
  prov.fn.mockReset();
});

describe('fetchGooglePlaces habla en vez de callar', () => {
  it('vacío con error persistente = throw con el motivo exacto', async () => {
    
    prov.fn.mockRejectedValue(new Error('no-json'));
    await expect(fetchGooglePlaces('Madrid', 1000, '', 12)).rejects.toThrow('no-json');
    expect(prov.fn.mock.calls.length).toBeGreaterThanOrEqual(3);
  });
  it('con parciales se conservan (sin throw)', async () => {
    prov.fn.mockResolvedValueOnce({ data: { places: [{ id: 'p1', displayName: { text: 'Bar' } }] } });
    prov.fn.mockRejectedValue(new Error('no-json'));
    const out = await fetchGooglePlaces('Madrid', 1000, '', 12);
    expect(out.length).toBe(1);
    expect((out[0] as { id?: string }).id).toBe('p1');
  });
});
