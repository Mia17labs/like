import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
visibleList, markerList, countText, markerDescs, countryPoints,
mapCityPicked, selectMapBiz, markerTier,
} from '../map-run';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetMapCountryForTests } from '../../../store/slices/mapCountry';
import { __resetMarketForTests } from '../../../store/slices/market';
import { __resetMapQueryForTests } from '../../../store/slices/mapQuery';
import { __resetMiscForTests, getMapCity } from '../../../store/slices/misc';
import { __resetSysstateForTests, getMapSelected } from '../../../store/slices/sysstate';

import { __resetCommerceForTests } from '../../../store/slices/commerce';
import { seedS } from '../../../store/testSeed';

const BIZ = [
  { id: 'a', name: 'B1', sector: 'Bar', city: 'C1', country: 'ES', lat: 40.4, lng: -3.7, rating: 4, reviews: 10 },
  { id: 'b', name: 'Café Roma', sector: 'Café', city: 'Roma', country: 'IT', lat: 41.9, lng: 12.5, rating: 0, reviews: 0 },
  { id: 'c', name: 'Sin Geo', sector: 'Bar', city: 'C1', country: 'ES', lat: null, lng: null },
];

const seen = vi.hoisted(() => ({ toasts: [] as string[] }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});

function resetAll() {
seedS({});
seen.toasts = [];
__resetBizForTests(BIZ as any);
__resetMapCountryForTests('ALL');
__resetMarketForTests('ALL');
__resetMapQueryForTests('');
__resetMiscForTests();
__resetSysstateForTests();
__resetCommerceForTests({ customCities: [{ name: 'C1', cc: 'ES', lat: 40.4, lon: -3.7 }] } as any);
}

beforeEach(resetAll);

describe('visibleList (domain.js 1:1)', () => {
it('país > mercado > ALL', () => {
expect(visibleList(BIZ as any, 'ALL', 'ALL').length).toBe(3);
expect(visibleList(BIZ as any, 'ES', 'ALL').map((b: any) => b.id)).toEqual(['a', 'c']);
expect(visibleList(BIZ as any, 'ALL', 'IT').map((b: any) => b.id)).toEqual(['b']);
expect(visibleList(BIZ as any, 'ES', 'IT').map((b: any) => b.id)).toEqual(['a', 'c']);
  });
it('lee slices por defecto', () => {
__resetMapCountryForTests('IT');
expect(markerList().map((b: any) => b.id)).toEqual(['b']);
  });
});

describe('markerList / countText / markerDescs', () => {
it('filtro q sobre name+sector+city (1:1)', () => {
expect(markerList('b1').map((b: any) => b.id)).toEqual(['a']);
expect(markerList('bar').map((b: any) => b.id)).toEqual(['a', 'c']);
expect(markerList('zzz')).toEqual([]);
expect(countText(2)).toBe('2 negocios');
  });
it('descriptores solo con coords + tooltip legacy', () => {
    const ds = markerDescs(BIZ as any);
expect(ds.map((d) => d.id)).toEqual(['a', 'b']);
expect(ds[0].tip).toBe('B1 · 4★ · 10 reseñas');
expect(ds[1].tip).toBe('Café Roma');
expect(getBiz().length).toBe(3);
  });
it('tier por rating real (null = nd honesto)', () => {
expect(markerTier(4.8)).toBe('alta');
expect(markerTier(4.5)).toBe('alta');
expect(markerTier(4.2)).toBe('media');
expect(markerTier(4.0)).toBe('media');
expect(markerTier(3.9)).toBe('baja');
expect(markerTier(null)).toBe('nd');
expect(markerTier(undefined)).toBe('nd');
expect(markerTier(NaN)).toBe('nd');
  });
});

describe('countryPoints', () => {
it('puntos del país con coords (1:1)', () => {
expect(countryPoints('ES')).toEqual([[40.4, -3.7]]);
expect(countryPoints('ZZ')).toEqual([]);
  });
});

describe('mapCityPicked', () => {
it('meta → slice + centro + aviso + remarcado (guards)', () => {

    const r = mapCityPicked('C1');
expect(r).toEqual({ ok: true, lat: 40.4, lon: -3.7 });
expect(getMapCity()).toMatchObject({ name: 'C1', lat: 40.4, lon: -3.7, cc: 'ES' });
expect(seen.toasts).toEqual(['Map · C1']);
  });
it('sin meta → slice vacía sin centro', () => {
    const r = mapCityPicked('Nocity');
expect(r).toEqual({ ok: true, lat: null, lon: null });
expect(getMapCity()).toMatchObject({ name: 'Nocity' });
  });
});

describe('selectMapBiz', () => {
it('lookup estricto + slice (1:1)', () => {
expect(selectMapBiz('a')).toEqual({ found: true });
expect(getMapSelected()).toBe('a');
expect(selectMapBiz('zz')).toEqual({ found: false });
  });
});
