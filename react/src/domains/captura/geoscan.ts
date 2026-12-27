export function buildScanPoints(lat: number, lon: number, radiusM: number): _ScanPt[] {
    const pts: _ScanPt[] = [{ lat: lat, lon: lon }];
    if (!(radiusM > 8000))
        return pts;
    const ringM = Math.min(radiusM * 0.55, 28000);
    const dLat = ringM / 111000;
    const dLon = ringM / (111000 * Math.max(0.2, Math.cos(lat * Math.PI / 180)));
    let offs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    if (radiusM > 20000)
offs = offs.concat([[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]);
    if (radiusM > 35000)
offs = offs.concat([[0, 0.5], [0, -0.5], [0.5, 0], [-0.5, 0]]);
offs.forEach(function (o: number[]) {
pts.push({ lat: lat + o[0] * dLat, lon: lon + o[1] * dLon });
    });
    return pts;
}
export function filterOsmNoWeb(els?: _OsmEl[] | null): _OsmEl[] {
    return (els || []).filter(function (el) {
        const t2 = el.tags || {};
        return (t2.name || t2['name:es']) && !t2.website && !t2['contact:website'] && !t2.url &&
            (el.lat != null || (el.center && el.center.lat != null));
    });
}

import { getRadarLogView as _getRadarLogView, setRadarLogViewSlice as _setRadarLogViewSlice } from '../../store/slices/misc';
import { fetchWithTimeout as _fetchWithTimeout, errText as errTextH } from '../../lib/utils';
import { provFetch as _provFetch, sbOn as _sbOn } from '../../lib/prov-fetch';
import { getRadar as _getRadar, syncRadarFromS as _syncRadarFromS, type RadarState } from '../../store/slices/radar';

interface _ScanPt { lat: number; lon: number }
interface _OsmEl { type?: string; id?: number; tags?: Record<string, string | undefined>; lat?: number | null; lon?: number | null; center?: { lat?: number | null; lon?: number | null } | null }
interface _GooglePlace { id?: string; websiteUri?: string }

function _radar(): RadarState | null {
    try { _syncRadarFromS(); } catch { /* noop */ }
    try { return _getRadar() || null; } catch { return null; }
}

import { resolveScanCoordsAsync as _resolveScanCoordsAsync } from './ds-async';
import { cityGet as _cityGet } from './city-parts';
import { GOOGLE_TYPES as _GOOGLE_TYPES, NOM_CATS as _NOM_CATS, OVERPASS_MIRRORS as _OVERPASS_MIRRORS, autoTypes as _autoTypes, sectorTypes as _sectorTypes, typeEs as _typeEs } from './geotypes';
import { OVERPASS_TIMEOUT_MS as _OVERPASS_TIMEOUT_MS } from './apiconfig';

import { buildOverpassQuery as _buildOverpassQuery, buildOverpassQueryExtra as _buildOverpassQueryExtra } from './overpass';
import { clamp as _clampDirect, sleep as _sleepDirect } from '../../lib/dom';
import { hmsEs } from '../sistema/dates';
import { safeCatch as _safeCatchDirect, chunk as _chunkDirect } from '../../lib/utils';

function _qs(sel: string) {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) : null;
  } catch {
    return null;
  }
}

export function radarLog(msg?: string, kind?: string): void {
  const log = _qs('#radarLog');
  if (!log) return;

  const cur = (_getRadarLogView() as { time: string; msg: string; cls: string }[]).filter((r) => !!r && typeof r === 'object');
cur.push({ time: hmsEs(), msg: msg ?? '', cls: 'log-row' + (kind ? ' ' + kind : '') });
  while (cur.length > 30) cur.shift();
_setRadarLogViewSlice(cur);
}

import { registerAct } from '../../lib/events';
registerAct('radarLog', (...a: unknown[]) => {
radarLog(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined);
});

function _safe(e: unknown, ctx = 'geo-scan'): void {
  try {
_safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

export function linkRadarAbort(ctrl?: AbortController): void {
  try {
    const r = _radar();
    if (r && r._ac && r._ac.signal) {
      if (r._ac.signal.aborted) {
        try {
ctrl?.abort();
        } catch (e) {
_safe(e, 'geo-scan');
        }
        return;
      }
r._ac.signal.addEventListener(
'abort',
        function () {
          try {
ctrl?.abort();
          } catch (e2) {
_safe(e2, 'geo-scan');
          }
        },
        { once: true },
      );
    }
  } catch (e) {
_safe(e, 'geo-scan');
  }
}

export function isQuotaError(e?: unknown): boolean {
  let msg = '';
  try {
msg = String((e as { message?: unknown } | null | undefined)?.message || e || '');
  } catch {
    return false;
  }
  return /(^|\D)429(\D|$)|\bRESOURCE_EXHAUSTED\b|\bPERMISSION_DENIED\b|\bquota\b|\bQuota exceeded\b|\bbilling\b|\bBILLING\b|API key not valid|API_KEY_INVALID|REQUEST_DENIED/i.test(msg);
}

export async function googleSearchNearby(apiKey?: string, lat?: number, lng?: number, radiusM?: number, includedTypes?: string[]): Promise<_GooglePlace[]> {
  const mask =
'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.websiteUri,places.nationalPhoneNumber,places.internationalPhoneNumber,places.primaryType,places.primaryTypeDisplayName,places.priceLevel,places.businessStatus,places.currentOpeningHours,places.googleMapsUri,places.photos,places.reservable,places.types';
  
  if (_sbOn()) {
    const body = {
includedTypes: includedTypes,
maxResultCount: 20,
rankPreference: 'DISTANCE',
locationRestriction: { circle: { center: { latitude: lat, longitude: lng }, radius: Math.min(radiusM as number, 50000) } },
    };
    const r = await _provFetch({ provider: 'places', method: 'POST', path: '/v1/places:searchNearby', query: { _mask: mask }, data: body });
    const d = ((r && r.data) || {}) as { places?: _GooglePlace[]; error?: { message?: unknown; status?: unknown } };
    if (d.error) throw new Error(String(d.error.message || d.error.status || 'Places'));
    return (d.places || []).filter(function (p: _GooglePlace) { return !!p; });
  }
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  if (ctrl) linkRadarAbort(ctrl);
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;
  const out: _GooglePlace[] = [];

  const mask2 = mask;
  try {
    const body: Record<string, unknown> = {
includedTypes: includedTypes,
maxResultCount: 20,
rankPreference: 'DISTANCE',
locationRestriction: { circle: { center: { latitude: lat, longitude: lng }, radius: Math.min(radiusM as number, 50000) } },
    };
    const r = await _fetchWithTimeout('https://places.googleapis.com/v1/places:searchNearby', {
method: 'POST',
signal: ctrl ? ctrl.signal : undefined,
headers: {
'Content-Type': 'application/json',
'X-Goog-Api-Key': apiKey as string,
'X-Goog-FieldMask': mask2,
      },
body: JSON.stringify(body),
    });
    if (timer) clearTimeout(timer);
    if (!r.ok) {

      const err = (await r.json().catch((): null => null)) as unknown;
      const eObj = (err as { error?: { message?: unknown; status?: unknown } } | null)?.error;
      const eMsg = eObj && eObj.message ? String(eObj.message) : '';
      const eStatus = eObj && eObj.status ? String(eObj.status) : '';
      throw new Error('HTTP ' + r.status + (eStatus ? ' · ' + eStatus : '') + (eMsg ? ' · ' + eMsg : ''));
    }
    const d = await r.json();
    (d.places || []).forEach(function (p: _GooglePlace) {
      if (p) out.push(p);
    });
    if (timer) clearTimeout(timer);
    return out;
  } catch (e) {
    if (timer) clearTimeout(timer);
    throw e;
  }
}

export function placesErrorKind(e?: unknown): 'key' | 'billing' | 'quota' | 'net' {
  let msg = '';
  try {
msg = String((e as { message?: unknown } | null | undefined)?.message || e || '');
  } catch {
    return 'net';
  }

  if (/API_KEY_INVALID|API key not valid|REQUEST_DENIED|SERVICE_DISABLED|service not enabled|API has not been used|Referer|referer|restriction|IP_ADDRESS|IP address/i.test(msg)) return 'key';
  if (/PERMISSION_DENIED|billing|BILLING/i.test(msg)) return 'billing';
  if (isQuotaError(e)) return 'quota';
  return 'net';
}

export function isPlacesReferrerError(e?: unknown): boolean {
  let msg = '';
  try {
msg = String((e as { message?: unknown } | null | undefined)?.message || e || '');
  } catch {
    return false;
  }
  return /Referer|referer|restriction|IP_ADDRESS|IP address/i.test(msg);
}

export async function googleSearchText(apiKey?: string, query?: string): Promise<_GooglePlace[]> {
  
  if (_sbOn()) {
    const r = await _provFetch({ provider: 'places', method: 'POST', path: '/v1/places:searchText', query: { _mask: 'places.id,places.displayName' }, data: { textQuery: query || 'restaurante', pageSize: 1 } });
    const d = ((r && r.data) || {}) as { places?: _GooglePlace[]; error?: { message?: unknown; status?: unknown } };
    if (d.error) throw new Error(String(d.error.message || d.error.status || 'Places'));
    return d.places || [];
  }
  const r = await _fetchWithTimeout('https://places.googleapis.com/v1/places:searchText', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'X-Goog-Api-Key': apiKey as string,
'X-Goog-FieldMask': 'places.id,places.displayName',
    },
body: JSON.stringify({ textQuery: query || 'restaurante', pageSize: 1 }),
  });
  if (!r.ok) {
    const err = (await r.json().catch((): null => null)) as unknown;
    const eObj = (err as { error?: { message?: unknown; status?: unknown } } | null)?.error;
    const eMsg = eObj && eObj.message ? String(eObj.message) : '';
    const eStatus = eObj && eObj.status ? String(eObj.status) : '';
    throw new Error('HTTP ' + r.status + (eStatus ? ' · ' + eStatus : '') + (eMsg ? ' · ' + eMsg : ''));
  }
  const d = await r.json();
  return d.places || [];
}

export function resolveScanCoords(city?: string): { lat: number; lon: number; cc: string } | null {
  const c = _cityGet(city) as [string, number, number] | null | undefined;
  if (c && c.length >= 3 && c[1] && c[2]) return { lat: c[1], lon: c[2], cc: c[0] };
  try {
    const r = _radar();
    if (r && r.lastGeo && r.lastGeo.lat && r.lastGeo.lon) {
      return { lat: Number(r.lastGeo.lat), lon: Number(r.lastGeo.lon), cc: r.lastGeo.cc || '' };
    }
  } catch (e) {
_safe(e, 'geo-scan');
  }
  return null;
}

const PLACES_RETRY_MS = 1200;
export async function fetchGooglePlaces(city?: string, radiusM?: number, apiKey?: string, depth?: number, onAttempt?: (msg: string) => void, onProgress?: (done: number, total: number) => void, retryDelayMs?: number, sectors?: string[] | null, onlyTypes?: string[] | null): Promise<_GooglePlace[]> {
  const coords = await _resolveScanCoordsAsync(city);
  if (!coords) throw new Error('Zona sin coordenadas: ' + city + ' (elige de Results/geo)');

  
  const known: Record<string, boolean> = {};
  for (const t of _GOOGLE_TYPES) known[t] = true;
  const clean = (xs: unknown): string[] => (Array.isArray(xs) ? xs : []).map((x) => String(x)).filter((t) => !!known[t]);
  const strArr = (xs: unknown): string[] => (Array.isArray(xs) ? xs : []).map((x) => String(x));
  let sel: string[] = [];
  let only: string[] = [];
  try {
    const st = _radar();
    sel = Array.isArray(sectors) ? strArr(sectors) : strArr(st ? st.sectors : undefined);
    only = clean(Array.isArray(onlyTypes) ? onlyTypes : (st ? st.selTypes : undefined));
  } catch {
sel = Array.isArray(sectors) ? strArr(sectors) : [];
    only = clean(onlyTypes);
  }
  const depthWanted = depth || 10;
  const depthClamped = _clampDirect(depthWanted, 4, _GOOGLE_TYPES.length);
  
  const types = only.length ? only : (sel.length ? _sectorTypes(sel) : _autoTypes(depthClamped));
  const groups = _chunkDirect(types, 4);
  const points = buildScanPoints(coords.lat, coords.lon, radiusM as number);
  const rm = radiusM as number;
  const subR = points.length > 1 ? Math.min(rm, Math.max(4000, Math.round(rm / Math.sqrt(points.length)))) : rm;
  const byId: Record<string, _GooglePlace> = {};
  const totalSteps = groups.length * points.length;
  let done = 0;
  if (typeof onAttempt === 'function') {
onAttempt((only.length ? 'selectivo ' + only.length : (sel.length ? 'sectores ' + sel.join('+') : 'auto')) + ' · ' + points.length + ' puntos · ' + types.length + ' categorías · radio sub ' + Math.round(subR / 1000) + ' km');
  }
  const typeEs = _typeEs;

  let quotaStop = false;
  
  let fatalMsg = '';

  let netStreak = 0;
  let netFirst = '';
  for (let pi = 0; pi < points.length && !quotaStop; pi++) {
    const rdP = _radar();
    if (rdP && rdP.stop) break;
    const pt = points[pi];
    for (let gi = 0; gi < groups.length; gi++) {
      const rdG = _radar();
      if (rdG && rdG.stop) break;
      const g = groups[gi];

      if (typeof onAttempt === 'function') onAttempt(pi + 1 + '/' + points.length + ' · ' + g.map((ty: string) => typeEs(ty)).join(', '));
      try {
        const places = await googleSearchNearby(apiKey, pt.lat, pt.lon, subR, g);
        (places || []).forEach(function (p) {
          if (p && p.id && !byId[p.id]) byId[p.id] = p;
        });
netStreak = 0;
netFirst = '';
      } catch (e) {

        try {
          const rdS = _radar();
          if (rdS && rdS.stop) { quotaStop = true; break; }
        } catch { /* sin radar: sigue clasificación normal */ }

        const kind = placesErrorKind(e);
        if (kind === 'key' || kind === 'billing' || kind === 'quota' || isQuotaError(e)) {

          let alive = false;
          let eFinal: unknown = e;
          try {
            await _sleepDirect(retryDelayMs == null ? PLACES_RETRY_MS : Math.max(0, retryDelayMs));
            const rdR = _radar();
            if (!rdR || !rdR.stop) {
              const again = await googleSearchNearby(apiKey, pt.lat, pt.lon, subR, g);
              (again || []).forEach(function (p) {
                if (p && p.id && !byId[p.id]) byId[p.id] = p;
              });
netStreak = 0;
netFirst = '';
alive = true;
            }
          } catch (e2) {
eFinal = e2;
alive = false;
          }
          if (alive) {
            if (typeof onAttempt === 'function') onAttempt('Reintento OK · sigue el barrido');
          } else {

            try {
              const rdS2 = _radar();
              if (rdS2 && rdS2.stop) { quotaStop = true; break; }
            } catch { /* sin radar: stop determinista normal */ }
            
            try {
fatalMsg = errTextH(eFinal) || String((eFinal as { message?: unknown } | null | undefined)?.message || eFinal || 'Places');
            } catch { /* conserva el anterior */ }
quotaStop = true;
            const kindF = placesErrorKind(eFinal);
            const exact = errTextH(eFinal);
radarLog(kindF === 'key'
? (isPlacesReferrerError(eFinal)
? 'Google Places: la key rechaza este origen (HTTP Referrer/IP) — Console → Credentials → permite este origen. Exacto: ' + exact + '. Lo ya encontrado se conserva.'
: 'Google Places: key inválida o API sin habilitar — revisa Connections → Google Places. Exacto: ' + exact + '. Lo ya encontrado se conserva.')
: 'Google Places: cuota agotada o key sin facturación — barrido detenido (revisa Connections → Google Places). Exacto: ' + exact + '. Lo ya encontrado se conserva.', 'warn');
            if (typeof onAttempt === 'function') onAttempt(kindF === 'key' ? 'Key Places inválida · detenido' : 'Cuota Google agotada · detenido');
            break;
          }
        }
        if (typeof onAttempt === 'function') onAttempt('Error: ' + (errTextH(e)));

        const em = errTextH(e);
        if (em === netFirst) netStreak++;
        else {
netFirst = em;
netStreak = 1;
        }
        if (netStreak >= 3) {
quotaStop = true;
          try {
fatalMsg = em || fatalMsg;
          } catch { /* conserva el anterior */ }
radarLog('Google Places: error persistente — barrido detenido. Motivo exacto: ' + em, 'warn');
          if (typeof onAttempt === 'function') onAttempt('Error persistente · detenido (' + em + ')');
          break;
        }
      }
done++;
      if (typeof onProgress === 'function') onProgress(done, totalSteps);
    }
  }
  const all = Object.values(byId);
  const noWeb = all.filter(function (p) {
    return !p.websiteUri;
  });
radarLog('Places raw ' + all.length + ' · sin web ' + noWeb.length + ' · puntos ' + points.length, 'ok');
  
  if (!all.length && fatalMsg) throw new Error(fatalMsg);
  
  let stopped = false;
  try {
    stopped = !!((_radar() as { stop?: unknown } | null) || {}).stop;
  } catch { /* noop */ }
  if (!all.length && netFirst && !stopped) throw new Error(netFirst);
  return noWeb.length ? noWeb : all;
}

let _overpassGoodMirror: string | null = null;
let _overpassNetDown = false;
let _overpassFailStreak = 0;

export function overpassDown(): boolean {
  return _overpassNetDown === true;
}

export function overpassMirrorList(): string[] {
  let list = _OVERPASS_MIRRORS.slice();
  if (_overpassGoodMirror) {
list = [_overpassGoodMirror].concat(
list.filter(function (u) {
        return u !== _overpassGoodMirror;
      }),
    );
  }
  return list;
}

export async function overpassRequest(base: string, q: string, timeoutMs?: number): Promise<_OsmEl[]> {
  if (_overpassNetDown) throw new Error('OSM mirrors unreachable (CORS/red)');
  const ms = timeoutMs || _OVERPASS_TIMEOUT_MS;
  const ctrl = new AbortController();
  linkRadarAbort(ctrl);
  const t = setTimeout(function () {
    try {
      ctrl.abort();
    } catch {
      /* noop */
    }
  }, ms);
  
  try {
    const r = await _fetchWithTimeout(base, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Accept: 'application/json' },
      body: 'data=' + encodeURIComponent(q),
    }, ms);
clearTimeout(t);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const d = await r.json();
_overpassFailStreak = 0;
    return (d && (d as { elements?: _OsmEl[] }).elements) || [];
  } catch (e) {
clearTimeout(t);
_overpassFailStreak++;
    if (_overpassFailStreak >= 6) {
_overpassNetDown = true;
      radarLog('OSM: red/CORS bloquea mirrors. Para escanear: Connections → Google Places.', 'warn');
    }
    if (e && (e as { name?: unknown }).name === 'AbortError') throw new Error('Timeout');
    throw e;
  }
}

export function osmDedupKey(el: _OsmEl): string {
  const nm = (el.tags || {}).name;
  if (!nm) return '';
  if (el.type && el.id != null) return el.type + ':' + el.id;
  const la = el.lat != null ? el.lat : el.center && el.center.lat;
  const lo = el.lon != null ? el.lon : el.center && el.center.lon;
  return 'nm:' + nm.toLowerCase() + '@' + (la != null ? Number(la).toFixed(3) : '?') + ',' + (lo != null ? Number(lo).toFixed(3) : '?');
}

export async function fetchNominatimCat(lat: number, lng: number, radiusM?: number, tagQ?: string, timeoutMs?: number): Promise<_OsmEl[]> {
  const q = buildOsmCatQuery(lat, lng, radiusM, tagQ);
  const mirrors = overpassMirrorList();

  const tries = _overpassFailStreak >= 3 ? mirrors.slice(0, 2) : mirrors;
  const ms = timeoutMs == null ? 12000 : timeoutMs;
  for (let mi = 0; mi < tries.length; mi++) {
    try {
      const els = filterOsmNoWeb(await overpassRequest(tries[mi], q, ms));
_overpassGoodMirror = tries[mi];
      return els;
    } catch {
      /* mirror down / CORS → next */
    }
  }
  return [];
}

export function buildOsmCatQuery(lat: number, lng: number, radiusM?: number, tagQ?: string): string {
  const r = Math.max(50, Math.min(50000, Math.round(Number(radiusM) || 1000)));
  const around = r + ',' + Number(lat).toFixed(6) + ',' + Number(lng).toFixed(6);
  const parts = (tagQ || '').indexOf('=') >= 0 ? (tagQ as string).split('=') : ['shop', tagQ || ''];
  const key = parts[0],
val = parts[1] || '';
  const filter = val ? '["' + key + '"="' + val + '"]' : '["' + key + '"]';
  return '[out:json][timeout:15];(node["name"]' + filter + '(around:' + around + ');way["name"]' + filter + '(around:' + around + '););out center 80;';
}

export async function fetchOverpassMirror(base: string, q: string): Promise<_OsmEl[]> {
  return filterOsmNoWeb(await overpassRequest(base, q, _OVERPASS_TIMEOUT_MS));
}

export async function fetchOverpass(city?: string, radiusM?: number, onAttempt?: (msg: string) => void, _delayMs?: number): Promise<_OsmEl[]> {
  let coords = await _resolveScanCoordsAsync(city);
  if (!coords) coords = resolveScanCoords(city);
  if (!coords || coords.lat == null || coords.lon == null) {
    const c = _cityGet(city);
    if (c && c.length >= 3 && Number.isFinite(Number(c[1])) && Number.isFinite(Number(c[2]))) coords = { lat: Number(c[1]), lon: Number(c[2]), cc: String(c[0] || '') };
  }
  if (!coords || !Number.isFinite(coords.lat) || !Number.isFinite(coords.lon)) {
radarLog('OSM: zona sin coordenadas válidas · ' + String(city), 'warn');
    throw new Error('Zona sin coordenadas: ' + city);
  }
  const lat = Number(coords.lat),
lng = Number(coords.lon);
_overpassNetDown = false;
_overpassFailStreak = 0;
  const NOM = _NOM_CATS;
radarLog('OSM · coords ' + lat.toFixed(4) + ',' + lng.toFixed(4) + ' · ' + NOM.length + ' categorías…', 'ok');
  const all: _OsmEl[] = [];
  const seen = new Set<string>();

  
  const rm = radiusM as number;
  const uQueries = rm > 15000
    ? [_buildOverpassQuery(rm, lat, lng), _buildOverpassQueryExtra(rm, lat, lng)]
    : [_buildOverpassQuery(rm, lat, lng)];
  const osDeadline = Date.now() + 100000;
  for (const uq of uQueries) {
    const mirrors = overpassMirrorList();
    for (let i = 0; i < mirrors.length; i++) {
      const rdM = _radar();
      if (rdM && rdM.stop) break;
      const left = osDeadline - Date.now();
      if (left <= 5000) break;
      const base = mirrors[i];
      const host = base.replace('https://', '').split('/')[0];
      if (typeof onAttempt === 'function') onAttempt(host);
      radarLog('OSM mirror (' + (i + 1) + '/' + mirrors.length + '): ' + host + '…');
      try {
        const els = filterOsmNoWeb(await overpassRequest(base, uq, Math.min(60000, left)));
        _overpassGoodMirror = base;
        
        radarLog('OSM mirror OK · ' + els.length + ' negocios', els.length ? 'ok' : 'warn');
        if (els.length) {
          (els || []).forEach(function (el) {
            const key = osmDedupKey(el);
            if (!key || seen.has(key)) return;
            seen.add(key);
            all.push(el);
          });
          break;
        }
      } catch (e) {
        radarLog('OSM mirror fallo · ' + host + ': ' + (errTextH(e)), 'warn');
      }
    }
    if (all.length > 0) break;
  }
  if (all.length > 0) {
    radarLog('OSM total · ' + all.length + ' negocios sin web encontrados', 'ok');
    return all;
  }
  if (overpassDown()) {
    radarLog('OSM: mirrors bloqueados (CORS/red). Conecta Google Places en Connections para escanear.', 'warn');
    return [];
  }
  radarLog('OSM: sin negocios sin web en la zona', 'warn');
  return [];
}
