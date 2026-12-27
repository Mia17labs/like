import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
allCitiesMapData, cityGetData, nearestFromCoords, buildCityOptionsData,
cityConnFlags, cascData, runCitySearch, pickerSetData, addCustomData,
decodeCityGeo,
} from '../city-run';
import { __resetCommerceForTests, getCustomCities } from '../../../store/slices/commerce';
import { __resetConnForTests } from '../../../store/slices/conn';
import { __resetRadarForTests, setRadarSlice } from '../../../store/slices/radar';
import { seedS } from '../../../store/testSeed';

import { __resetCitiesForTests } from '../../../core/cities';

const CITIES: Record<string, [string, number, number]> = {
C1: ['ES', 40.4, -3.7],
Roma: ['IT', 41.9, 12.5],
};

function resetAll() {
seedS({});
__resetCitiesForTests({ ...CITIES });
seen.persisted = 0;
__resetCommerceForTests({ customCities: [] } as any);
__resetConnForTests({} as any);
__resetRadarForTests({} as any);
}

const seen = vi.hoisted(() => ({ persisted: 0 }));

vi.mock('../../../lib/persist', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, persist: () => { seen.persisted++; }, persistDebounced: () => { seen.persisted++; } };
});

beforeEach(resetAll);

describe('allCitiesMapData / cityGetData', () => {
it('CITIES + guardadas (1:1)', () => {
expect(allCitiesMapData().C1).toEqual(['ES', 40.4, -3.7]);
__resetCommerceForTests({ customCities: [{ name: 'Test', cc: 'XX', lat: 1, lon: 2 }] } as any);
expect(allCitiesMapData().Test).toEqual(['XX', 1, 2]);
  });
it('directo · base · insensible exacto (no prefijo C1→MX)', () => {
__resetCitiesForTests({ ...CITIES, 'C1 MX': ['MX', 19, -99] });
expect(cityGetData('Roma')).toEqual(['IT', 41.9, 12.5]);
expect(cityGetData('roma')).toEqual(['IT', 41.9, 12.5]);
expect(cityGetData('C1')).toEqual(['ES', 40.4, -3.7]);
expect(cityGetData('')).toBe(null);
expect(cityGetData('NoExiste')).toBe(null);
  });
it('WORLD_HUBS sin coords → null (no fabricar 0,0) + lastGeo del radar', () => {
__resetCitiesForTests({ Roma: ['IT', 41.9, 12.5] });
expect(cityGetData('c1')).toBe(null);
setRadarSlice({ lastGeo: { name: 'Test', cc: 'XX', lat: 7, lon: 8 } } as any);
expect(cityGetData('test')).toEqual(['XX', 7, 8]);
  });
});

describe('nearestFromCoords', () => {
it('top-N por distancia (haversine domains)', () => {
    const rows = nearestFromCoords(40.4, -3.7, 12);
expect(rows[0]).toMatchObject({ name: 'C1', cc: 'ES', km: 0 });
expect(rows[1].name).toBe('Roma');
expect(nearestFromCoords(0, 0, 1).length).toBe(1);
  });
});

describe('buildCityOptionsData', () => {
it('optgroups por país + selected (1:1)', () => {
    const html = buildCityOptionsData('Roma');

expect(html).toContain('<optgroup label="IT">');
expect(html).toContain('<option value="Roma" selected>Roma</option>');
expect(html).toContain('<option value="C1">C1</option>');
  });
it('país solo de guardadas sin hueco', () => {
__resetCommerceForTests({ customCities: [{ name: 'Test', cc: 'XX' }] } as any);
    const html = buildCityOptionsData('');
expect(html).toContain('<optgroup label="XX">');
  });
});

describe('cityConnFlags / cascData', () => {
it('flags por slice + key por slice', () => {
expect(cityConnFlags()).toMatchObject({ om: false, anySrc: false, hasKey: false });
__resetConnForTests({ geoOpenMeteo: true, geoPlaces: true } as any);
expect(cityConnFlags()).toMatchObject({ om: true, anySrc: true, pl: false });
__resetConnForTests({ geoOpenMeteo: true, geoPlaces: true, google: 'k' } as any);
expect(cityConnFlags()).toMatchObject({ pl: true, hasKey: true });
  });
it('short/nosource/search (1:1)', () => {
expect(cascData('')).toEqual({ kind: 'short', any: false });
expect(cascData('c1')).toEqual({ kind: 'nosource' });
__resetConnForTests({ geoNominatim: true } as any);
expect(cascData('c1')).toEqual({ kind: 'search' });
expect(cascData('m')).toEqual({ kind: 'short', any: true });
  });
it('runCitySearch sin fuente resuelve [] (la red la corre el wrapper)', async () => {
    await expect(runCitySearch('c1')).resolves.toEqual([]);
  });
});

describe('pickerSetData / decodeCityGeo', () => {
it('valor + botón con bandera (1:1)', () => {
expect(pickerSetData('C1')).toEqual({
value: 'C1', btnName: 'C1', cm: { name: 'ES', flag: 'ES' },
    });
expect(pickerSetData('')).toMatchObject({ value: '' });
  });
it('decode válido/roto/ausente', () => {
    const g = encodeURIComponent(JSON.stringify({ name: 'X' }));
expect(decodeCityGeo(g)).toEqual({ name: 'X' });
expect(decodeCityGeo('%ZZ')).toBe(null);
expect(decodeCityGeo(null)).toBe(null);
  });
});

describe('addCustomData', () => {
it('valida nombre y coords (1:1)', () => {
expect(addCustomData({ name: '', cc: 'ES', lat: '1', lon: '2' })).toEqual({ ok: false, warn: 'City name required' });
expect(addCustomData({ name: 'X', cc: 'ES', lat: '', lon: '' })).toEqual({ ok: false, warn: 'Lat / Lon required' });
  });
it('guarda en slice + reemplaza duplicado', () => {
expect(addCustomData({ name: 'Test', cc: 'XX', lat: '1.5', lon: '-2.5' })).toEqual({ ok: true, name: 'Test' });
expect(getCustomCities()).toEqual([{ name: 'Test', cc: 'XX', lat: 1.5, lon: -2.5 }]);
expect(seen.persisted).toBe(1);
addCustomData({ name: 'Test', cc: 'YY', lat: '0', lon: '0' });
expect(getCustomCities()).toEqual([{ name: 'Test', cc: 'YY', lat: 0, lon: 0 }]);
  });
});
