import { dsErr } from './dserr';
import { cityGet } from './city-parts';
import { getRadar, setRadarSlice, syncRadarFromS } from '../../store/slices/radar';
import { accessKeyForData as accessKeyForDataDirect } from '../../lib/access';
import { fetchJson } from '../../lib/utils';
import { provJson as provJsonDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { resolveAct } from '../../lib/events';

function persistLocal(): void {
  try {
persistDebouncedDirect();
  } catch (e) {
dsErr(e);
  }
}

export function dsPlacesKey(): string {
  try {
    return accessKeyForDataDirect('places');
  } catch {
    return '';
  }
}

export interface GeoResult {
lat?: number;
lng?: number;
formatted?: string;
cc?: string;
placeId?: string;
}

export async function googleGeocode(address?: string): Promise<GeoResult> {
  const key = dsPlacesKey();
  if (!sbOnDirect() && !key) throw new Error('Sin Google Places key (Geocoding usa la misma clave)');
  
  const d = sbOnDirect()
    ? await provJsonDirect({ provider: 'places', method: 'GET', path: '/maps/api/geocode/json', query: { address: String(address ?? '') } })
    : await fetchJson('https://geocoding.googleapis.com/maps/api/geocode/json?address=' + encodeURIComponent(address ?? '') + '&key=' + encodeURIComponent(key), undefined, 12000);
  if (d && d.status !== 'OK') throw new Error('Geocoding ' + d.status);
  const r = d && d.results && d.results[0];
  if (!r) throw new Error('Sin resultados de geocodificación');
  let cc = '';
  (r.address_components || []).forEach(function (c: { types?: string[]; short_name?: string }) {
    if ((c.types || []).indexOf('country') >= 0) cc = c.short_name as string;
  });
  return {
lat: r.geometry && r.geometry.location && r.geometry.location.lat,
lng: r.geometry && r.geometry.location && r.geometry.location.lng,
formatted: r.formatted_address || '',
cc: cc,
placeId: r.place_id || '',
  };
}

export async function googleValidateAddress(address?: string) {
  const key = dsPlacesKey();
  if (!sbOnDirect() && !key) throw new Error('Sin Google Places key (Address Validation usa la misma clave)');
  
  const d = sbOnDirect()
    ? await provJsonDirect({ provider: 'places', method: 'POST', path: '/v1:validateAddress', data: { address: { addressLines: [String(address || '')] } } })
    : await fetchJson('https://addressvalidation.googleapis.com/v1:validateAddress?key=' + encodeURIComponent(key), {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'X-Goog-FieldMask': 'result.verdict,result.formattedAddress,result.addressComponents' },
body: JSON.stringify({ address: { addressLines: [String(address || '')] } }),
  }, 15000);
  const res = d && d.result;
  if (!res) throw new Error((d && d.error && d.error.message) || 'Validación sin resultado');
  return {
complete: !!(res.verdict && res.verdict.addressComplete),
formatted: res.formattedAddress || '',
inferred: !!(res.verdict && (res.verdict.hasInferredComponents || res.verdict.hasUnconfirmedComponents)),
  };
}

export function resolveScanCoords(city?: string): { lat: number; lon: number; cc: string } | null {
  const c = cityGet(city) as [string, number, number] | null | undefined;
  if (c && c.length >= 3 && c[1] && c[2]) return { lat: c[1], lon: c[2], cc: c[0] };
  try {
syncRadarFromS();
    const r = getRadar();
    if (r && r.lastGeo && r.lastGeo.lat && r.lastGeo.lon) {
      return { lat: Number(r.lastGeo.lat), lon: Number(r.lastGeo.lon), cc: r.lastGeo.cc || '' };
    }
  } catch {
    /* noop */
  }
  return null;
}

export interface DsBiz {
address?: string;
addressQuality?: { complete?: boolean; formatted?: string; inferred?: boolean; at?: number };
}

function radarLogView(msg: string, kind: string): void {
  try {

    const f = resolveAct('radarLog');
    if (f) f(msg, kind);
  } catch { /* sin geoscan: noop */ }
}

export async function resolveScanCoordsAsync(city?: string): Promise<{ lat: number; lon: number; cc: string } | null> {
  const local = resolveScanCoords(city);
  if (local && local.lat != null) return local;
  if (!sbOnDirect() && !dsPlacesKey()) return local;
  try {
    const geo = await googleGeocode(city);
    if (geo.lat != null && geo.lng != null) {
      const out = { lat: geo.lat, lon: geo.lng, cc: geo.cc || '' };
setRadarSlice({ lastGeo: { name: city, label: geo.formatted, lat: geo.lat, lon: geo.lng, cc: out.cc, at: Date.now() } });
radarLogView('Geocoding API: ' + geo.formatted, 'ok');
      return out;
    }
  } catch (e) {
dsErr(e, 'geocode-fallback');
  }
  return local;
}

export async function validateBizAddressAsync(b?: DsBiz | null): Promise<DsBiz['addressQuality'] | null> {
  if (!b || !b.address || (!sbOnDirect() && !dsPlacesKey())) return null;
  try {
    const v = await googleValidateAddress(b.address);
b.addressQuality = { complete: v.complete, formatted: v.formatted, inferred: v.inferred, at: Date.now() };
persistLocal();
    return b.addressQuality;
  } catch (e) {
dsErr(e, 'addr-validate');
    return null;
  }
}
