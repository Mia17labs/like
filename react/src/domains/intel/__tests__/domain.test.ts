import { describe, expect, it } from 'vitest';
import { mkBizFromCanonical, mkBizManual } from '../domain';
import type { BizItem } from '../../../store/slices/biz';

describe('Distancia: haversine y validación de coordenadas', () => {
it('acepta latitud=0 como válida (no rechaza por truthiness)', () => {
    const biz = mkBizFromCanonical({
name: 'Negocio en Ecuador',
lat: 0,
lng: -75.5,
    }, 'Quito') as BizItem;
expect(biz.lat).toBe(0);
expect(biz.lng).toBe(-75.5);
  });

it('acepta longitud=0 como válida (Meridiano Prime)', () => {
    const biz = mkBizFromCanonical({
name: 'Negocio en Greenwich',
lat: 51.5,
lng: 0,
    }, 'Londres') as BizItem;
expect(biz.lat).toBe(51.5);
expect(biz.lng).toBe(0);
  });

it('rechaza coordenadas inválidas (NaN, Infinity)', () => {
    const biz = mkBizFromCanonical({
name: 'Negocio X',
lat: NaN,
lng: -75.5,
    }, 'Unknown') as BizItem;
expect(biz.lat).toBeNull();
  });

it('maneja ausencia de coordenadas (null/undefined)', () => {
    const biz = mkBizFromCanonical({
name: 'Sin ubicación',
lat: null,
lng: undefined,
    }, 'Unknown') as BizItem;
expect(biz.lat).toBeNull();
expect(biz.lng).toBeNull();
  });
});

describe('mkBizManual: entrada manual sin coords reales', () => {
it('manual entry no inventa lat/lng/dist; N/D (DATA TRUTH)', () => {
    const biz = mkBizManual('Madrid', {
name: 'Mi Tienda Manual',
sector: 'Tienda',
rating: 4.5,
reviews: 0,
    }) as BizItem;
expect(biz.lat).toBeNull();
expect(biz.lng).toBeNull();
expect(biz.dist).toBeNull();  
  });
});
