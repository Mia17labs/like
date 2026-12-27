import { describe, expect, it } from 'vitest';
import { placeMatchesBiz } from '../auto-run';

const at = (text: string, latitude?: number, longitude?: number) => ({ displayName: { text }, location: latitude == null ? null : { latitude, longitude } });

describe('placeMatchesBiz', () => {
it('primer resultado de otro negocio → no', () => {
expect(placeMatchesBiz(at('Peluquería Lola', 40.4, -3.7), { name: 'Taller Paco', lat: 40.4, lng: -3.7 })).toBe(false);
  });
it('mismo nombre (acentos y mayúsculas aparte) → sí', () => {
expect(placeMatchesBiz(at('Café Peñón'), { name: 'cafe penon' })).toBe(true);
  });
it('homónimo lejano → no', () => {
expect(placeMatchesBiz(at('Bar Pepe', 41.39, 2.17), { name: 'Bar Pepe', lat: 40.42, lng: -3.7 })).toBe(false);
  });
it('mismo nombre y cerca → sí', () => {
expect(placeMatchesBiz(at('Bar Pepe', 40.4201, -3.7001), { name: 'Bar Pepe', lat: 40.42, lng: -3.7 })).toBe(true);
  });
it('prefijo («Bar» / «Bar Pepe») solo con coordenadas cercanas', () => {
expect(placeMatchesBiz(at('Bar Pepe'), { name: 'Bar' })).toBe(false);
expect(placeMatchesBiz(at('Bar Pepe', 40.4201, -3.7001), { name: 'Bar', lat: 40.42, lng: -3.7 })).toBe(true);
  });
it('sin nombre → no', () => {
expect(placeMatchesBiz(at(''), { name: 'X' })).toBe(false);
  });
});
