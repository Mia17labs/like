import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
zoneLabelOf, connSources, resolveSideData, zoneRowOf,
pickSideTarget, decodeRowTarget, setZone, pushRecent, filterZone,
runZoneSearch, searchView, searchErrorView, emptySearchView,
} from '../zone-run';
import { __resetZoneForTests, setZoneSlice } from '../../../store/slices/zone';
import { __resetRadarForTests, setRadarSlice, getRadar } from '../../../store/slices/radar';
import { __resetConnForTests } from '../../../store/slices/conn';
import { __resetCommerceForTests } from '../../../store/slices/commerce';
import { seedS } from '../../../store/testSeed';

const seen = vi.hoisted(() => ({ toasts: [] as string[], persisted: 0 }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../../../lib/persist', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, persist: () => { seen.persisted++; }, persistDebounced: () => { seen.persisted++; } };
});

const SAVED = [
  { name: 'C9', cc: 'ES', source: 'test' },
  { name: 'Roma', cc: 'IT', source: 'test' },
  { name: 'Lima', cc: 'PE', source: 'test' },
];

beforeEach(() => {
seedS({});
seen.toasts = [];
seen.persisted = 0;
__resetZoneForTests();
__resetRadarForTests({} as any);
__resetConnForTests({} as any);
__resetCommerceForTests({ customCities: SAVED } as any);
});

describe('zoneLabelOf', () => {
it('sin tabla nacional: todo va por cityGet real o tal cual', () => {

expect(zoneLabelOf('ES_NACIONAL')).toBe('ES_NACIONAL');
expect(zoneLabelOf('TalCual')).toBe('TalCual');
  });
it('ciudad conocida vía cityGet real + mapa importado → "ciudad · cc"', () => {

expect(zoneLabelOf('C9')).toBe('C9 · ES');
  });
});

describe('connSources', () => {
it('sin flags → anySrc false', () => {
expect(connSources().anySrc).toBe(false);
  });
it('open-meteo → anySrc + label', () => {
__resetConnForTests({ geoOpenMeteo: true } as any);
    const s = connSources();
expect(s.om).toBe(true);
expect(s.anySrc).toBe(true);
expect(s.srcLabel).toContain('Open-Meteo');
  });
it('places exige key en slices (sin key → false; con key → true)', () => {
__resetConnForTests({ geoPlaces: true } as any);
expect(connSources().pl).toBe(false);
__resetConnForTests({ geoPlaces: true, google: 'k' } as any);
expect(connSources().pl).toBe(true);
  });
it('keyless ON de serie en S (Places sigue OFF)', async () => {

vi.resetModules();
    const st = await import('../../../core/state');
    const c = (st.S && st.S.conn) || {};
expect(c.geoOpenMeteo).toBe(true);
expect(c.geoNominatim).toBe(true);
expect(c.geoPlaces).toBe(false);
  });
});

describe('resolveSideData', () => {
it('conteos + países ordenados + on (1:1)', () => {
setRadarSlice({ recentZones: [{ name: 'A' }, { name: 'B' }], geoHits: [{ name: 'H' }] } as any);
__resetConnForTests({ geoOpenMeteo: true } as any);
    const d = resolveSideData('ES');
expect(d.recentN).toBe(2);
expect(d.hitsN).toBe(1);
expect(d.savedN).toBe(3);
expect(d.anySrc).toBe(true);
expect(d.countries.map((c: any) => c.cc)).toEqual(['ES', 'IT', 'PE']);
expect(d.countries.find((c: any) => c.cc === 'ES')!.on).toBe(true);
expect(d.countries.find((c: any) => c.cc === 'IT')!.n).toBe(1);
  });
it('override post-búsqueda (hitsN/savedN/noCountries)', () => {
    const d = resolveSideData('__results', { hitsN: 5, savedN: 3, noCountries: true });
expect(d.hitsN).toBe(5);
expect(d.countries).toEqual([]);
  });
});

describe('zoneRowOf / pick / decode', () => {
it('con payload → pickZoneRow + on por cur', () => {
    const r = zoneRowOf('C9', '🇪🇸', 'C9', 'OM · ES', { name: 'C9' }, 'C9');
expect(r.act).toBe('pickZoneRow');
expect(r.on).toBe(true);
expect(JSON.parse(decodeURIComponent(r.geo))).toEqual({ name: 'C9' });
  });
it('sin payload → pickRadarZone', () => {
    const r = zoneRowOf('C9', '📌', 'C9', 'Saved', null, 'Roma');
expect(r).toMatchObject({ act: 'pickRadarZone', geo: '', on: false });
  });
it('pickSideTarget: nulo → __recent', () => {
expect(pickSideTarget(null)).toBe('__recent');
expect(pickSideTarget('__saved')).toBe('__saved');
  });
it('decodeRowTarget: geo válido / geo roto cae a zona / sin nada', () => {
    const g = encodeURIComponent(JSON.stringify({ name: 'X' }));
expect(decodeRowTarget(g, 'C9')).toEqual({ kind: 'geo', obj: { name: 'X' } });
expect(decodeRowTarget('%ZZ', 'C9')).toEqual({ kind: 'zone', val: 'C9' });
expect(decodeRowTarget(null, null)).toEqual({ kind: 'zone', val: null });
  });
});

describe('setZone / pushRecent', () => {
it('vacío → noop', () => {
expect(setZone('  ')).toEqual({ ok: false });
  });
it('scanning → aviso y no cambia', () => {
setRadarSlice({ scanning: true } as any);
expect(setZone('C9')).toEqual({ ok: false });
expect(seen.toasts.join('|')).toContain('Stop the scan');
expect(getRadar().zone).not.toBe('C9');
  });
it('válida: slice + recent + toast (guardada acepta sin CITIES)', () => {
    const r = setZone('C9');
expect(r.ok).toBe(true);
expect(getRadar().zone).toBe('C9');
expect(getRadar().recentZones![0]).toMatchObject({ name: 'C9', source: 'zone' });
expect(seen.toasts.join('|')).toContain('Active zone: C9');
expect(seen.persisted).toBeGreaterThan(0);
  });
it('pushRecent deduplica y topa en 15', () => {
    for (let i = 0; i < 20; i++) pushRecent({ name: 'C' + i, cc: 'ES' });
expect(getRadar().recentZones!.length).toBe(15);
pushRecent({ name: 'C19', cc: 'ES' });
expect(getRadar().recentZones!.length).toBe(15);
expect(getRadar().recentZones![0].name).toBe('C19');
  });
});

describe('filterZone', () => {
it('__src → panel + count según fuente', () => {
setZoneSlice({ activeCc: '__src' });
    const empty = filterZone('', { forceSrc: true });
expect(empty.kind).toBe('paint');
    if (empty.kind !== 'paint') return;
expect(empty.box).toMatchObject({ kind: 'src' });
expect(empty.count).toBe('Connect a source');
__resetConnForTests({ geoOpenMeteo: true } as any);
    const ready = filterZone('', { forceSrc: true });
    if (ready.kind !== 'paint') return;
expect(ready.count).toBe('Sources ready');
  });
it('escribir con __src redirige a __results (forceSrc cae)', () => {
setZoneSlice({ activeCc: '__src' });
    const out = filterZone('c9', { forceSrc: false });
expect(out.activeCc).toBe('__results');
expect(out.forceSrc).toBe(false);
  });
it('escribir en __recent también redirige (no más silencio)', () => {
setZoneSlice({ activeCc: '__recent' });
    const out = filterZone('c9');
expect(out.activeCc).toBe('__results');
expect(out.forceSrc).toBe(false);
  });
it('__recent vacío → empty + "0 recent"', () => {
    const out = filterZone('');
expect(out.kind).toBe('paint');
    if (out.kind !== 'paint') return;
expect(out.box).toMatchObject({ kind: 'empty', title: 'No recent zones' });
expect(out.count).toBe('0 recent');
  });
it('__recent con filas → rows con pickZoneRow', () => {
setRadarSlice({ recentZones: [{ name: 'C9', cc: 'ES', label: 'C9', source: 'recent' }] } as any);
    const out = filterZone('');
    if (out.kind !== 'paint') return;
expect(out.box).toMatchObject({ kind: 'rows' });
expect((out.box as any).rows[0]).toMatchObject({ act: 'pickZoneRow', zval: 'C9' });
expect(out.count).toBe('1 recent');
  });
it('q≥2 sin fuente → src + aviso (sin red)', () => {

setZoneSlice({ activeCc: 'ES' });
    const out = filterZone('c9');
    if (out.kind !== 'paint') return;
expect(out.box).toMatchObject({ kind: 'src' });
expect(out.count).toBe('Connect a source to search');
expect(seen.toasts.join('|')).toContain('Connect Open-Meteo or OSM first');
  });
it('q≥2 con fuente → search (la red la corre el wrapper)', () => {
__resetConnForTests({ geoOpenMeteo: true } as any);
setZoneSlice({ activeCc: '__results' });
    const out = filterZone('c9');
expect(out).toMatchObject({ kind: 'search', label: 'Open-Meteo', count: '…' });
  });
it('guardadas por país + __saved (act pickRadarZone)', () => {
__resetConnForTests({ geoOpenMeteo: true } as any);
setZoneSlice({ activeCc: '__saved' });
    const out = filterZone('');
    if (out.kind !== 'paint') return;
expect((out.box as any).rows.map((r: any) => r.zval).sort()).toEqual(['C9', 'Lima', 'Roma']);
expect((out.box as any).rows[0].act).toBe('pickRadarZone');
expect(out.count).toBe('3 saved');
setZoneSlice({ activeCc: 'IT' });
    const it2 = filterZone('');
    if (it2.kind !== 'paint') return;
expect((it2.box as any).rows.map((r: any) => r.zval)).toEqual(['Roma']);
  });
it('sin fuente y sin q → panel conexión', () => {
setZoneSlice({ activeCc: '__saved' });
__resetCommerceForTests({ customCities: [] } as any);
    const out = filterZone('');
    if (out.kind !== 'paint') return;
expect(out.count).toBe('Connect a source');
  });
});

describe('searchView / errores', () => {
it('guarda geoHits + refresca side sin países', () => {
    const rows = [{ name: 'C9', cc: 'ES', label: 'C9', source: 'OM' }];
    const v = searchView(rows);
expect(getRadar().geoHits).toEqual(rows);
expect(v.side.activeCc).toBe('__results');
expect(v.side.hitsN).toBe(1);
expect(v.side.countries).toEqual([]);
expect(v.count).toBe('1 result');
expect(v.box).toMatchObject({ kind: 'rows' });
  });
it('searchErrorView + emptySearchView 1:1', () => {
expect(searchErrorView(new Error('boom'))).toEqual({
box: { kind: 'search-error', message: 'boom' }, count: 'error',
    });
    const em = emptySearchView('c9', 'Open-Meteo');
expect(em.count).toBe('0 results');
expect((em.box as any).title).toContain('c9');
  });
it('runZoneSearch sin fuente resuelve [] (la red la corre el wrapper)', async () => {
    await expect(runZoneSearch('c9')).resolves.toEqual([]);
  });
});
