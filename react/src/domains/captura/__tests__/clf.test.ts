import { describe, expect, it } from 'vitest';
import { clfNormalizeCity, filterGeoHitsByScope } from '../clf';

describe('clf puro', () => {
it('normalizeCity recorta', () => {
expect(clfNormalizeCity('  C1 ')).toBe('C1');
expect(clfNormalizeCity(null)).toBe('');
  });
it('scope: all/nat/city (GEO sin sets EU/AM: eu/am caen a all)', () => {
    const rows = [{ cc: 'ES', name: 'A', pop: 1 }, { cc: 'US', name: 'B', pop: 200000 }, { cc: 'XX', name: '', pop: 10 }];
expect(filterGeoHitsByScope(rows, 'all')).toHaveLength(3);
expect(filterGeoHitsByScope(rows, 'eu').map((r: any) => r.cc)).toEqual(['ES', 'US', 'XX']);
expect(filterGeoHitsByScope(rows, 'am').map((r: any) => r.cc)).toEqual(['ES', 'US', 'XX']);
expect(filterGeoHitsByScope(rows, 'nat').map((r: any) => r.cc)).toEqual(['ES', 'US', 'XX']);
expect(filterGeoHitsByScope(rows, 'city').map((r: any) => r.cc)).toEqual(['ES', 'US']);
  });
});
