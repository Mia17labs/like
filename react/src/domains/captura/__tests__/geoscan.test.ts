import { describe, expect, it } from 'vitest';
import { buildScanPoints, filterOsmNoWeb } from '../geoscan';

describe('geoscan puro', () => {
it('buildScanPoints: centro solo si radio <= 8000', () => {
expect(buildScanPoints(40.4, -3.7, 1000)).toEqual([{ lat: 40.4, lon: -3.7 }]);
expect(buildScanPoints(40.4, -3.7, 8000)).toEqual([{ lat: 40.4, lon: -3.7 }]);
  });
it('buildScanPoints: anillo de 4 + diagonales + interior', () => {
expect(buildScanPoints(40, -4, 10000)).toHaveLength(5);
expect(buildScanPoints(40, -4, 25000)).toHaveLength(9);
expect(buildScanPoints(40, -4, 40000)).toHaveLength(13);
    const pts = buildScanPoints(40, -4, 10000);
expect(pts[0]).toEqual({ lat: 40, lon: -4 });
expect(pts[3].lat).toBeGreaterThan(40);
  });
it('filterOsmNoWeb: nombre + sin web + con coords', () => {

    const els = [
      { tags: { name: 'Bar' }, lat: 1, lon: 2 },
      { tags: { name: 'X', website: 'http://x.es' }, lat: 1 },
      { tags: { shop: 'y' }, lat: 1 },
      { tags: { 'name:es': 'Y' }, center: { lat: 2 } },
      { tags: { name: 'Z' } },
    ];
expect(filterOsmNoWeb(els).map((e: any) => (e.tags || {}).name || (e.tags || {})['name:es'])).toEqual(['Bar', 'Y']);
expect(filterOsmNoWeb(null)).toEqual([]);
  });
});
