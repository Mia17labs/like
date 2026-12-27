import { describe, expect, it } from 'vitest';
import { scanGaps } from '../scan';
import { runScannerOnList } from '../scan';

describe('scan puro', () => {
it('negocio vacío: sin teléfono + sin web', () => {
    const ids = scanGaps({}).map((g: any) => g.id);
expect(ids).toContain('no_phone');
expect(ids).toContain('no_web');
  });
it('ficha débil y rating bajo', () => {
    const ids = scanGaps({ signals: { ficha: 1 }, reviews: 0, rating: 3.5, website: 'x' }).map((g: any) => g.id);
expect(ids).toContain('weak_gbp');
expect(ids).toContain('low_rating');
  });
it('ordenado por severidad (high antes que low)', () => {
    const sevs = scanGaps({ signals: { social: 10 }, reviews: 0, rating: 5, website: 'x', phone: '1234567' }).map((g: any) => g.sev);
expect(sevs[0]).toBe('high');
expect(sevs[sevs.length - 1]).toBe('low');
  });
it('runScannerOnList: filas ordenadas por nº gaps (C102)', () => {
    const rows = runScannerOnList('gbp', [
      { id: 'a', name: 'A', reviews: 1 },
      { id: 'b', name: 'B', reviews: 100, website: 'x', phone: '1234567', signals: { social: 90 } },
    ]);
expect(rows[0].id).toBe('a');
expect(rows[0].lang).toBe('es');
expect(rows[0].prob).toBeNull();
  });
});
