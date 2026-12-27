import { expect, it } from 'vitest';
import { _biSameBiz, canonicalBusinessKey } from '../bizintel';
import { mkBizFromOSM } from '../domain';
import { seedS } from '../../../store/testSeed';

it('OSM conserva ceros, valida rangos y conserva identidades de sucursales', () => {
  seedS({});
  for (const [lat, lon] of [[0, 1], [1, 0], [0, 0]]) {
    const b = mkBizFromOSM({ type: 'node', id: 1, lat, lon, tags: { name: 'Marca' } }, 'C1');
    expect(b).toMatchObject({ lat, lng: lon });
    expect(canonicalBusinessKey(b)).toBe('osm:node:1');
  }
  expect(mkBizFromOSM({ lat: 91, lon: 181 }, 'C1')).toMatchObject({ lat: null, lng: null });
  const a = mkBizFromOSM({ type: 'node', id: 1, tags: { name: 'Marca' } }, 'C1');
  const b = mkBizFromOSM({ type: 'way', id: 1, tags: { name: 'Marca' } }, 'C1');
  expect(canonicalBusinessKey(a)).not.toBe(canonicalBusinessKey(b));
});
it('enriquecimiento exige una ubicación o identidad compartida', () => {
  expect(_biSameBiz({ name: 'Bar', city: 'Madrid' }, { name: 'Bar grande', city: 'Roma' })).toBe(false);
  expect(_biSameBiz({ name: 'Marca', city: 'Madrid' }, { name: 'Marca', city: 'Madrid' })).toBe(false);
  expect(_biSameBiz({ name: 'Marca', address: 'Calle 1' }, { name: 'Marca', address: 'Calle 2' })).toBe(false);
  expect(_biSameBiz({ name: 'Marca', address: 'Calle 1' }, { name: 'Marca', address: 'Calle 1' })).toBe(true);
});
