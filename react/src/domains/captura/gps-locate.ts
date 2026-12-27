import { toast as toastDirect } from '../../lib/dom';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { mountView } from '../../core/viewmount';
import { nearestFromCoords } from './city-run';

import { resolveAct } from '../../lib/events';

import { setZoneSlice } from '../../store/slices/zone';

function _refreshZones(): void {
  try {
    const f = resolveAct('debounceFilterRadarZones') as ((q?: unknown) => void) | null;
    if (f) f('');
  } catch { /* sin zonefan: noop */ }
}

interface _GpsRow { name?: unknown; cc?: unknown; lat?: unknown; lon?: unknown; source?: string; country?: string; label?: string }
interface _GeoRev { city?: unknown; locality?: unknown; principalSubdivision?: unknown; countryCode?: unknown; countryName?: unknown }
interface _NomRev { address?: { city?: unknown; town?: unknown; village?: unknown; municipality?: unknown; country_code?: unknown; country?: unknown } }

function _toast(msg: string, type?: string): void {
  try {
toastDirect(msg, type);
  } catch {
    /* noop */
  }
}

function _safe(e: unknown, ctx = 'auto'): void {
  try {
safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

function _reverseGeocodeClient(...a: unknown[]): Promise<unknown> {
  try {
    const f = resolveAct('reverseGeocodeClient');
    if (f) return (f as (...x: unknown[]) => Promise<unknown>)(...a);
  } catch { /* */ }
  return Promise.resolve(null);
}

function _reverseGeocodeNominatim(...a: unknown[]): Promise<unknown> {
  try {
    const f = resolveAct('reverseGeocodeNominatim');
    if (f) return (f as (...x: unknown[]) => Promise<unknown>)(...a);
  } catch { /* */ }
  return Promise.resolve(null);
}

function _geoSearchOpenMeteo(...a: unknown[]): Promise<unknown> {
  try {
    const f = resolveAct('geoSearchOpenMeteo');
    if (f) return (f as (...x: unknown[]) => Promise<unknown>)(...a);
  } catch { /* */ }
  return Promise.resolve(null);
}

function _geoResetLocateBtns(): Promise<unknown> {
  try {
    const f = resolveAct('geoResetLocateBtns');
    if (f) return (f as (...x: unknown[]) => Promise<unknown>)();
  } catch { /* */ }
  return Promise.resolve(null);
}

function _geoPickAndSetZone(row: unknown): Promise<unknown> {
  try {
    const f = resolveAct('geoPickAndSetZone');
    if (f) return (f as (...x: unknown[]) => Promise<unknown>)(row);
  } catch { /* */ }
  return Promise.resolve(null);
}

async function _ensureConnect(): Promise<void> {
  await mountView('connect');
}

export function locateErrorText(err?: unknown): string {
  let msg = 'Location failed';
  const o = (typeof err === 'object' && err !== null ? err : {}) as { code?: unknown; message?: unknown };
  if (err && o.code === 1) msg = 'Permission denied — allow location for this site';
  else if (err && o.code === 2) msg = 'Position unavailable';
  else if (err && o.code === 3) msg = 'Location timeout';
  else if (err && o.message) msg = String(o.message).slice(0, 100);
  return msg;
}

export async function resolveGpsRow(lat?: number, lon?: number): Promise<_GpsRow | null> {
  let cityName: unknown = null;
  let cc: string | null = null;
  let country = '';
  try {
    const g = (await _reverseGeocodeClient(lat, lon)) as _GeoRev;
cityName = g.city || g.locality || g.principalSubdivision || null;
cc = String(g.countryCode || '').toUpperCase() || null;
country = String(g.countryName || '');
  } catch (e) {
_safe(e, 'geo-bdc');
  }
  if (!cityName) {
    try {
      const n = (await _reverseGeocodeNominatim(lat, lon)) as _NomRev;
      const a = (n && n.address) || {};
cityName = a.city || a.town || a.village || a.municipality || null;
cc = String(a.country_code || '').toUpperCase() || cc;
country = String(a.country || country);
    } catch (e) {
_safe(e, 'geo-nom');
    }
  }
  let row: _GpsRow | null = null;
  if (cityName) {
    try {
      const hits: unknown = await _geoSearchOpenMeteo(cityName);
      const hlist = Array.isArray(hits) ? hits : [];
      if (hlist[0]) row = hlist[0];
    } catch (e) {
_safe(e);
    }
    if (!row) {
row = {
name: cityName, cc: cc || 'OTHER', lat, lon, source: 'GPS',
country, label: String(cityName) + (country ? ', ' + country : ''),
      };
    }
  } else {
    const near: unknown = nearestFromCoords(lat as number, lon as number, 1);
    const nlist = Array.isArray(near) ? near : [];
    if (nlist[0]) {
row = {
name: nlist[0].name, cc: nlist[0].cc, lat: nlist[0].lat, lon: nlist[0].lon,
source: 'GPS · nearest', label: nlist[0].name,
      };
    }
  }
  if (!row) return null;
row.lat = row.lat != null ? row.lat : lat;
row.lon = row.lon != null ? row.lon : lon;
  return row;
}

export async function autoLocateZone(ev?: Event): Promise<void> {
  if (ev) {
ev.preventDefault();
ev.stopPropagation();
  }

setZoneSlice({ locateBusy: true });
_toast('Requesting GPS…');
  if (!(typeof navigator !== 'undefined' && navigator.geolocation)) {
_toast('Geolocation not available', 'warn');
    void _geoResetLocateBtns();
    return;
  }
  try {
    const pos: GeolocationPosition = await new Promise(function (resolve: (value: GeolocationPosition | PromiseLike<GeolocationPosition>) => void, reject: (reason?: unknown) => void) {
navigator.geolocation.getCurrentPosition(resolve, reject, {
enableHighAccuracy: true,
timeout: 20000,
maximumAge: 30000,
      });
    });
    const row = await resolveGpsRow(pos.coords.latitude, pos.coords.longitude);
    if (!row) {
_toast('GPS ok but city not resolved. Type a city name.', 'warn');
      void _geoResetLocateBtns();
      return;
    }

    try {
      await _ensureConnect();
      await _geoPickAndSetZone(row);
    } catch { /* sin vista: noop */ }

    try {
setZoneSlice({ activeCc: '__saved' });
    } catch { /* sin vista: noop */ }
_refreshZones();
  } catch (err) {
_toast(locateErrorText(err), 'warn');
  } finally {
    void _geoResetLocateBtns();
  }
}
