import { getCustomCities, setCustomCitiesSlice, syncCustomCitiesFromS } from '../../store/slices/commerce';

import type { CustomCity } from '../../store/slices/commerce';
import { getRadar, syncRadarFromS } from '../../store/slices/radar';
import { getConn, syncConnFromS } from '../../store/slices/conn';

import { getAllCities } from '../../core/cities';

import type { CityEntry } from '../../core/cities';
import { haversineKm } from './geo';
import type { CityListState, CountryMeta, GeoRow } from './city-types';

import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, errText as errTextH } from '../../lib/utils';
import { accessKeyForData as accessKeyForDataDirect } from '../../lib/access';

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

function safe(e: unknown, ctx = 'city'): void {
  try {
safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

function savedCities(): CustomCity[] {
syncCustomCitiesFromS();
  const s = getCustomCities();
  return Array.isArray(s) ? s : [];
}

export function allCitiesMapData(): Record<string, CityEntry> {
  const map = getAllCities();
savedCities().forEach((c) => {
    if (c && c.name) map[c.name] = [c.cc || 'OTHER', c.lat || 0, c.lon || 0];
  });
  return map;
}

export function cityGetData(name: string): CityEntry | null {
  if (!name) return null;
  const m = allCitiesMapData();
  if (m[name]) return m[name];
  const base= String(name).split('·')[0].split(',')[0].trim();
  if (m[base]) return m[base];
  const low = base.toLowerCase();
  const keys = Object.keys(m || {});
  for (let i = 0; i < keys.length; i++) {
    if (String(keys[i]).toLowerCase() === low) return m[keys[i]];
  }

  try {
syncRadarFromS();
    const r= getRadar() || {};
    if (r.lastGeo && r.lastGeo.lat != null) {
      const gg = r.lastGeo;
      const ln= String(gg.name || gg.label || '').toLowerCase();
      if (ln === low || (ln && ln.indexOf(low) >= 0 && low.length >= 4)) {
        return [gg.cc || 'XX', Number(gg.lat), Number(gg.lon)];
      }
    }
  } catch (e) {
safe(e);
  }
  return null;
}

interface _CityRow { name: string; cc: string; lat: number; lon: number; km: number }

export function nearestFromCoords(lat: number, lon: number, limit?: number, map?: Record<string, [string, number, number]>): _CityRow[] {
  const lim = limit || 12;
  const src = map || allCitiesMapData();
  const rows: _CityRow[] = [];
Object.keys(src || {}).forEach((n: string) => {
    const c = src[n];
    if (!c || c.length < 3) return;
rows.push({ name: n, cc: c[0], lat: c[1], lon: c[2], km: haversineKm(lat, lon, c[1], c[2]) });
  });
rows.sort((a, b) => a.km - b.km);
  return rows.slice(0, lim);
}

export function buildCityOptionsData(selected: string): string {
  const base = getAllCities();
    const ccs = Object.keys(base).map((c: string) => base[c][0]);
savedCities().forEach((c) => {
    if (c && c.cc) ccs.push(c.cc);
  });
  const seen: Record<string, number> = {};
  const list: string[] = [];
ccs.forEach((cc: string) => {
    if (!seen[cc]) {
seen[cc] = 1;
list.push(cc);
    }
  });
list.sort((a, b) => String(a).localeCompare(String(b)));
    const opt = (c: string) => '<option value="' + c + '"' + (c === selected ? ' selected' : '') + '>' + c + '</option>';
  const saved = savedCities();
  return list.map((cc) => {
    const cities = Object.keys(base).filter((c: string) => base[c][0] === cc).sort((a: string, b: string) => a.localeCompare(b, 'es'));
    if (!cities.length && !saved.some((c?) => c && (c.cc || 'OTHER') === cc)) return '';
    return '<optgroup label="' + cc + '">' + cities.map(opt).join('') + '</optgroup>';
  }).join('');
}

export function cityConnFlags(): { om: boolean; nom: boolean; pl: boolean; anySrc: boolean; hasKey: boolean } {
syncConnFromS();
  const c = getConn() || {};
  const om = c.geoOpenMeteo === true;
  const nom = c.geoNominatim === true;
  let hasKey = false;
  try {
hasKey = !!accessKeyForDataDirect('places');
  } catch {
hasKey = false;
  }
  const pl = c.geoPlaces === true && hasKey;
  return { om, nom, pl, anySrc: om || nom || pl, hasKey };
}

export function cascData(q: string): CityListState | { kind: 'search' } {
  const qq = String(q || '').trim();
  if (qq.length < 2) return { kind: 'short', any: cityConnFlags().anySrc };
  if (!cityConnFlags().anySrc) return { kind: 'nosource' };
  return { kind: 'search' };
}

export async function runCitySearch(q: string, signal?: AbortSignal): Promise<GeoRow[] | undefined> {
  return geoSearchAllDirect(q, signal) as GeoRow[] | undefined;
}

export function pickerSetData(name: string): { value: string; btnName: string; cm: CountryMeta } {
  const meta = cityGetData(name);
  const cc = meta ? meta[0] : '';
  const cm = { name: cc || 'OTHER', flag: cc || '' };
  return { value: name || '', btnName: name, cm };
}

export function addCustomData(input?: { name?: string; cc?: string; lat?: number | string; lon?: number | string }): { ok: boolean; warn?: string; name?: string } {
  const name = String((input && input.name) || '').trim();
  if (!name) return { ok: false, warn: 'City name required' };
  const lat = parseFloat(String(input && input.lat !== undefined ? input.lat : ''));
  const lon = parseFloat(String(input && input.lon !== undefined ? input.lon : ''));
  if (isNaN(lat) || isNaN(lon)) return { ok: false, warn: 'Lat / Lon required' };
  const cc = (input && input.cc) || 'OTHER';
syncCustomCitiesFromS();
  const cur = savedCities().filter((c) => c.name !== name);
cur.push({ name, cc, lat, lon });
  try {
setCustomCitiesSlice(cur);
  } catch (e) {
safe(e);
    return { ok: false, warn: String(errTextH(e)) };
  }
persistNow();
  return { ok: true, name };
}

export function decodeCityGeo(g?: string | null) {
  if (!g) return null;
  try {
    return JSON.parse(decodeURIComponent(g));
  } catch (err) {
safe(err);
    return null;
  }
}
