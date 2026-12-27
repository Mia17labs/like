import { describe, expect, it } from 'vitest';
import { osmDedupKey } from '../geoscan';

describe('osmDedupKey', () => {
it('homónimos con distinto id OSM = claves distintas', () => {
    const a = osmDedupKey({ type: 'node', id: 1, tags: { name: 'Bar Central' }, lat: 40.4, lon: -3.7 });
    const b = osmDedupKey({ type: 'node', id: 2, tags: { name: 'Bar Central' }, lat: 41.4, lon: 2.1 });
expect(a).not.toBe(b);
  });
it('el mismo elemento repetido (dos categorías) = misma clave', () => {
    const el = { type: 'way', id: 77, tags: { name: 'Farmacia' }, center: { lat: 40.4, lon: -3.7 } };
expect(osmDedupKey(el)).toBe(osmDedupKey({ ...el }));
  });
it('sin id: nombre + posición (~100 m); lejos = distintos', () => {
    const a = osmDedupKey({ tags: { name: 'Kiosko' }, lat: 40.41234, lon: -3.70001 });
    const b = osmDedupKey({ tags: { name: 'Kiosko' }, lat: 40.41236, lon: -3.70004 });
    const c = osmDedupKey({ tags: { name: 'Kiosko' }, lat: 40.5, lon: -3.7 });
expect(a).toBe(b);
expect(a).not.toBe(c);
  });
it('sin nombre no entra', () => {
expect(osmDedupKey({ type: 'node', id: 3, tags: {} })).toBe('');
  });
});
