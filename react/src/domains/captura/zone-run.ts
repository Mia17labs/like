import { getZone } from '../../store/slices/zone';

import { getRadar, setRadarSlice, syncRadarFromS, type RadarZoneEntry } from '../../store/slices/radar';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import { getCustomCities, syncCustomCitiesFromS } from '../../store/slices/commerce';
import type { CustomCity } from '../../store/slices/commerce';
import { filterGeoHitsByScope } from './clf';
import type { GeoHit } from './clf';

import { cityGet as cityGetData } from './city-parts';
import { allCitiesMapData } from './city-run';
import type { SideData, ZoneBox, ZoneRow } from './zone-types';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { accessKeyForData as accessKeyForDataDirect } from '../../lib/access';
import { resolveGeoPanelData } from '../sistema/connect-run';

import { resolveAct } from '../../lib/events';
function geoSearchAllDirect(...a: unknown[]): unknown {
  try {
    const f = resolveAct('geoSearchAll');
    if (typeof f === 'function') return f(...a);
  } catch { /* sin vista */ }
  return [];
}



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



function countryMeta(cc: string): { name: string; flag: string } {
  return { name: cc, flag: cc || '' };
}

export function zoneLabelOf(z: string): string {
  try {
    {
      const got = cityGetData(z);
      if (got) {
        const cc = got[0];
        return cc ? z + ' · ' + cc : z;
      }
    }
  } catch (e) {
safeCatchDirect(e, 'radar');
  }
  return z;
}

export function connSources(): { om: boolean; nom: boolean; pl: boolean; anySrc: boolean; srcLabel: string } {
syncConnFromS();
  const c = getConn() || {};
  const om = c.geoOpenMeteo === true;
  const nom = c.geoNominatim === true;
  let pl = false;
  try {
pl = c.geoPlaces === true && !!accessKeyForDataDirect('places');
  } catch {
pl = false;
  }
  const anySrc = om || nom || pl;
  const srcLabel = [om && 'Open-Meteo', nom && 'Nominatim', pl && 'Places'].filter(Boolean).join(' · ');
  return { om, nom, pl, anySrc, srcLabel };
}

export function buildSavedBy(saved: CustomCity[]): Record<string, string[]> {
  const by: Record<string, string[]> = {};
  (saved || []).forEach((c) => {
    const cc = (c && c.cc) || 'OTHER';
    if (!by[cc]) by[cc] = [];
by[cc].push(c.name);
  });
  return by;
}

export function savedList(): CustomCity[] {
syncCustomCitiesFromS();
  const s = getCustomCities();
  return Array.isArray(s) ? s.slice() : [];
}

export function resolveSideData(activeCc?: string, override?: { hitsN?: number; savedN?: number; noCountries?: boolean } | null): SideData {
syncRadarFromS();
  const r= getRadar() || {};
  const saved = savedList();
  const by = buildSavedBy(saved);
  const cc = activeCc || '__recent';
  const recentN = (r.recentZones && r.recentZones.length) || 0;
  let hitsN = (r.geoHits && r.geoHits.length) || 0;
  let savedN = saved.length;
  let noCountries = false;
  if (override) {
    if (override.hitsN !== undefined && override.hitsN !== null) hitsN = override.hitsN;
    if (override.savedN !== undefined && override.savedN !== null) savedN = override.savedN;
    if (override.noCountries) noCountries = true;
  }
  const countries = noCountries
? []
: Object.keys(by).sort().map((k) => {
        const cm = countryMeta(k);
        return { cc: String(k), flagHtml: cm.flag, name: cm.name, n: by[k].length, on: k === cc };
      });
  return { recentN, hitsN, savedN, anySrc: connSources().anySrc, activeCc: cc, countries };
}

export function zoneRowOf(zval?: string, flag?: string, name?: string, meta?: string, rowObj?: unknown, cur?: string): ZoneRow {
  const payload = rowObj ? encodeURIComponent(JSON.stringify(rowObj)) : '';
  if (rowObj) {
    return {
zval: String(zval == null ? '' : zval), geo: payload,
flagHtml: String(flag == null ? '' : flag), name: String(name == null ? '' : name),
meta: meta ? String(meta) : '', on: cur === zval, act: 'pickZoneRow' };
  }
  return {
zval: String(zval == null ? '' : zval), geo: '',
flagHtml: String(flag == null ? '' : flag), name: String(name == null ? '' : name),
meta: meta ? String(meta) : '', on: cur === zval, act: 'pickRadarZone' };
}

export function pickSideTarget(nodeCc?: string | null): string {
  return nodeCc || '__recent';
}

export function decodeRowTarget(geo?: string | null, zval?: string | null): { kind: 'geo'; obj: unknown } | { kind: 'zone'; val: string | null } {
  if (geo) {
    try {
      return { kind: 'geo', obj: JSON.parse(decodeURIComponent(geo)) };
    } catch (err) {
safeCatchDirect(err, 'radar');
    }
  }
  return { kind: 'zone', val: zval == null ? null : zval };
}

export function setZone(city: string): { ok: boolean; label?: string } {
  const c = city == null ? '' : String(city).trim();
  if (!c) return { ok: false };
syncRadarFromS();
  const r= getRadar() || {};
  const saved = savedList();
  let known = false;

  try {
    if (!known && cityGetData(c)) known = true;
  } catch (e) {
safeCatchDirect(e, 'radar');
  }
  try {

    const all = allCitiesMapData();
    if (!known && all && all[c]) known = true;
  } catch {
    /* noop */
  }
  if (!known && (saved || []).some((x) => x && x.name === c)) known = true;

  if (!known && !r._allowAnyZone) known = true;
  if (!known) return { ok: false };
  if (r.scanning) {
toastDirect('Stop the scan before changing zone', 'warn');
    return { ok: false };
  }
setRadarSlice({ zone: c });
  try {
    const meta = cityGetData(c);
    if (meta && meta.length >= 3) setRadarSlice({ lastGeo: { name: c, lat: meta[1], lon: meta[2], cc: meta[0] } });
  } catch (e) {
safeCatchDirect(e, 'radar');
  }
  const label = zoneLabelOf(c) || c;
  try {
pushRecent({ name: c, label, source: 'zone' });
  } catch (e) {
safeCatchDirect(e, 'radar');
  }
persistNow();
toastDirect('Active zone: ' + label);
  return { ok: true, label };
}

export function pushRecent(item?: RadarZoneEntry | null): void {
  if (!item || !item.name) return;
syncRadarFromS();
  let cur: RadarZoneEntry[] = getRadar().recentZones || [];
  const key = String(item.name).toLowerCase() + '|' + (item.cc || '');
cur = cur.filter((x) => String(x.name).toLowerCase() + '|' + (x.cc || '') !== key);
cur.unshift({
name: item.name, cc: item.cc || '', country: item.country || '', admin: item.admin || '',
lat: item.lat, lon: item.lon, source: item.source || 'search', label: item.label || item.name });
setRadarSlice({ recentZones: cur.slice(0, 15) });
persistNow();
}

export interface ZoneFilterOpts {
activeCc: string;
forceSrc: boolean;
}

export type ZoneFilterOut =
  | { kind: 'paint'; side: SideData; box: ZoneBox; count: string; activeCc: string; forceSrc: boolean }
  | { kind: 'search'; side: SideData; label: string; count: string; activeCc: string; forceSrc: boolean };

function resultsText(n: number): string {
  return n + ' result' + (n === 1 ? '' : 's');
}

export function filterZone(q: string, opts?: Partial<ZoneFilterOpts>): ZoneFilterOut {
syncRadarFromS();
  const z = getZone();
  let activeCc = (opts && opts.activeCc) || z.activeCc || '__recent';
  let forceSrc = !!(opts && opts.forceSrc);
  const qq = String(q == null ? '' : q).trim();
  const r= getRadar() || {};
  const cur = r.zone || '';
  const src = connSources();
  const saved = savedList();

  if (!(forceSrc && activeCc === '__src') && qq.length >= 2) {
activeCc = '__results';
forceSrc = false;
  }
  const side = resolveSideData(activeCc, null);
  const paint = (box: ZoneBox, count: string): ZoneFilterOut => ({ kind: 'paint', side, box, count, activeCc, forceSrc });
  if (activeCc === '__src') {
    return paint({ kind: 'src', panel: geoPanel() }, src.anySrc ? 'Sources ready' : 'Connect a source');
  }
  if (activeCc === '__results' && qq.length < 2) {
    const hits = (r.geoHits || []) as GeoHit[];
    if (!hits.length) {
      return paint(
        { kind: 'empty', title: 'No search results yet', sub: 'Type a city above with a source connected' },
'0 results',
      );
    }
    const scoped = filterGeoHitsByScope(hits, z.scope || 'all');
    const rows = scoped.map((x) => {
      const cm = x.cc ? countryMeta(x.cc) : null;
      return zoneRowOf(x.name, cm ? cm.flag : '', x.label || x.name, [x.source, x.admin || x.country || x.cc].filter(Boolean).join(' · '), x, cur);
    });
    return paint(
rows.length
? { kind: 'rows', rows }
: { kind: 'empty', title: 'No results in this filter', sub: 'Try All or another region chip' },
resultsText(scoped.length),
    );
  }
  if (activeCc === '__recent') {
    const recent: RadarZoneEntry[] = r.recentZones || [];
    if (!recent.length) {
      return paint(
        { kind: 'empty', title: 'No recent zones', sub: 'Search and pick a city — it appears here' },
'0 recent',
      );
    }
    const rows = recent.map((x) => {
      const cm = x.cc ? countryMeta(x.cc) : null;
      return zoneRowOf(x.name, cm ? cm.flag : '', x.label || x.name, [x.source || 'recent', x.admin || x.country || x.cc].filter(Boolean).join(' · '), x, cur);
    });
    return paint({ kind: 'rows', rows }, recent.length + ' recent');
  }

  if (qq.length >= 2) {
    if (!src.anySrc) {
toastDirect('Connect Open-Meteo or OSM first', 'warn');
      return paint({ kind: 'src', panel: geoPanel() }, 'Connect a source to search');
    }
    return { kind: 'search', side, label: src.srcLabel, count: '…', activeCc, forceSrc };
  }

  if (!src.anySrc) {
    return paint({ kind: 'src', panel: geoPanel() }, 'Connect a source');
  }
  const list = activeCc === '__saved' ? saved : saved.filter((c) => (c.cc || '') === activeCc);
  if (!list.length) {
    return paint(
      { kind: 'empty', title: 'No saved zones', sub: 'Search a city above (Open-Meteo / OSM / Places)' },
'0 · type to search',
    );
  }
  const rows = list.map((c) => {
    const cm = c.cc ? countryMeta(c.cc) : { flag: '' };
    return zoneRowOf(c.name, cm.flag, c.name, c.source || 'Saved', null, cur);
  });
  return paint({ kind: 'rows', rows }, list.length + ' saved');
}

function geoPanel() {
  try {
    return resolveGeoPanelData();
  } catch (e) {
safeCatchDirect(e, 'radar');
  }
  return { rowsA: [], rowsB: [] };
}

export async function runZoneSearch(q: string, signal?: AbortSignal): Promise<GeoHit[] | undefined> {
  return geoSearchAllDirect(q, signal) as GeoHit[] | undefined;
}

export function searchView(rows: GeoHit[]): { side: SideData; box: ZoneBox; count: string } {
syncRadarFromS();
  const r= getRadar() || {};
  const cur = r.zone || '';
setRadarSlice({ geoHits: (rows || []).slice() });
  const z = getZone();
  const scoped = filterGeoHitsByScope(rows || [], z.scope || 'all');
  const saved = savedList();
  const side = resolveSideData('__results', { hitsN: scoped.length, savedN: saved.length, noCountries: true });
  const list = scoped.map((x) => {
    const cm = x.cc ? countryMeta(x.cc) : null;
    return zoneRowOf(x.name, cm ? cm.flag : '', x.label || x.name, [x.source, x.admin || x.country || x.cc].filter(Boolean).join(' · '), x, cur);
  });
  return {
side,
box: list.length
? { kind: 'rows', rows: list }
: { kind: 'empty', title: 'No results in this filter', sub: 'Try All or another region chip' },
count: resultsText(scoped.length) };
}

export function searchErrorView(err: unknown): { box: ZoneBox; count: string } {
  return { box: { kind: 'search-error', message: String(((err as { message?: unknown } | null | undefined)?.message) || err) }, count: 'error' };
}

export function emptySearchView(q: string, srcLabel: string): { box: ZoneBox; count: string } {
  return {
box: { kind: 'empty', title: 'No results for “' + q + '”', sub: 'Try Madrid, Barcelona, Roma… · ' + srcLabel },
count: '0 results' };
}
