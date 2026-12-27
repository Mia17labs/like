import { dsErr } from './dserr';
import { isoDayUTC } from '../sistema/dates';

import { getConn as _getConn, syncConnFromS as _syncConnFromS } from '../../store/slices/conn';
import { getRadar as _getRadar, syncRadarFromS as _syncRadarFromS } from '../../store/slices/radar';
import { getCompetencia as _getCompetencia, setCompetenciaSlice as _setCompetenciaSlice } from '../../store/slices/misc';
import { getBiz as _getBiz, pushBizSlice as _pushBizSlice } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';

type _FuentesBiz = BizItem & { google?: { placeId?: string }; raw?: { provider?: string; providerId?: string }; yelpId?: string; photoUrl?: string; openmart?: { email?: string; phone?: string; ownerName?: string; at?: number }; vision?: { logos?: Array<string | undefined>; texts?: Array<string | undefined>; at?: number }; youtube?: { title?: string; subs?: number | null; videos?: number | null; views?: number | null; lastUpload?: string }; addressQuality?: { complete?: boolean; formatted?: string; inferred?: boolean; at?: number }; yelp?: { reviewsText?: Array<{ autor?: string; texto?: string; rating?: number; at?: string }> } };
interface _AggOpts { lat?: number; lng?: number; radiusM?: number; types?: string[]; minRating?: number; priceLevels?: string[] }
interface _AzureOpts { lat?: number; lng?: number | null; radius?: number; limit?: number; city?: string }
interface _OmSearchOpts { query?: string; location?: string; limit?: number }
interface _OsSearchOpts { query?: string; limit?: number; cc?: string; city?: string }
import { resolveScanCoords as _resolveScanCoords, radarLog as _radarLog } from './geoscan';
import { GOOGLE_TYPES as _GOOGLE_TYPES } from './geotypes';
import { canonicalBusinessKey as _canonicalBusinessKey, normalizeProviderRecord as _normalizeProviderRecord } from '../intel/bizintel';
import { fetchWithTimeout as _fetchWithTimeout } from '../../lib/utils';
import { provJson as _provJson, provB64 as _provB64, sbOn as _sbOn } from '../../lib/prov-fetch';
import { accessKeyForData as _accessKeyForData, enforceCarteraLimitData as _enforceCarteraLimitData } from '../../lib/access';

import { persist as _persistDirect, persistDebounced as persistDebouncedDirect } from '../../lib/persist';

import { dsPlacesKey, resolveScanCoordsAsync, googleValidateAddress } from './ds-async';

export { googleValidateAddress };

import { mkBizFromCanonical as mkBizFromCanonicalDirect } from '../intel/domain';
function _mkBizFromCanonical(rec: unknown, zone?: string): unknown {
  try {
    return mkBizFromCanonicalDirect(rec, zone as string);
  } catch { /* */ }
  return undefined;
}

function _persist(): void {
  try {
persistDebouncedDirect();
  } catch (e) {
dsErr(e);
  }
}

export function connKey(id?: string) {
_syncConnFromS();
  const c = _getConn() || {};
  return String((id && c[id]) || '').trim();
}

export async function placesAggregateInsights(opts?: _AggOpts) {
  const o: _AggOpts = opts || {};
  const key = dsPlacesKey();
  if (!_sbOn() && !key) throw new Error('Sin Google Places key (Places Aggregate usa la misma clave)');
  if (!(o.lat != null && o.lng != null)) throw new Error('Zona sin coordenadas');
  const filter: { location: { circle: { center: { latitude: number; longitude: number }; radius: number } }; type: string[]; ratingFilter?: { minRating: number; maxRating: number }; priceLevels?: unknown } = {
location: { circle: { center: { latitude: Number(o.lat), longitude: Number(o.lng) }, radius: Math.min(Number(o.radiusM) || 5000, 50000) } },

type: o.types && o.types.length ? o.types.slice() : ['restaurant'],
  };
  if (o.minRating) filter.ratingFilter = { minRating: Number(o.minRating), maxRating: 5.0 };
  if (o.priceLevels && o.priceLevels.length) filter.priceLevels = o.priceLevels;
  
  if (_sbOn()) {
    const pd = (await _provJson({ provider: 'places', method: 'POST', path: '/v1:computeInsights', data: { insights: ['INSIGHT_COUNT'], filter: filter } })) as { count?: unknown };
    return { count: pd && pd.count != null ? Number(pd.count) : 0, filter: filter };
  }
  const d = await fetchJson('https://areainsights.googleapis.com/v1:computeInsights', {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
body: JSON.stringify({ insights: ['INSIGHT_COUNT'], filter: filter }),
  }, 20000);
  return { count: d && d.count != null ? Number(d.count) : 0, filter: filter };
}

export async function competenciaZona(radiusM?: number, minRating?: number) {
_syncRadarFromS();
  const R = _getRadar() || {};
  const coords = _resolveScanCoords(R.zone) || null;
  const cg = R.lastGeo && R.lastGeo.lat != null ? { lat: R.lastGeo.lat, lon: R.lastGeo.lon } : null;
  const cc = coords || cg;
  if (!cc || cc.lat == null) throw new Error('Elige una zona con coordenadas');

  const types = _GOOGLE_TYPES.length ? _GOOGLE_TYPES.slice() : ['restaurant'];
  const res = await placesAggregateInsights({ lat: cc.lat, lng: cc.lon, radiusM: radiusM, types: types, minRating: minRating });
_setCompetenciaSlice({ zone: R.zone || '', radiusM: radiusM, minRating: minRating || 0, count: res.count, at: Date.now() });
_persist();

  return _getCompetencia()! as { count: number; zone: string; radiusM: number; minRating: number };
}

export async function competenciaForBiz(bizId?: string, radiusM?: number, minRating?: number) {
  const b = (_getBiz() || []).find(function (x) {
    return String(x.id) === String(bizId);
  });
  if (!b) throw new Error('Negocio no encontrado');
  if (b.lat == null || b.lng == null) throw new Error('Negocio sin coordenadas reales');

  const types = _GOOGLE_TYPES.length ? _GOOGLE_TYPES.slice() : ['restaurant'];
  return placesAggregateInsights({ lat: b.lat, lng: b.lng, radiusM: radiusM || 5000, types: types, minRating: minRating });
}

export async function cloudVisionAnalyze(dataUrl?: string) {
  const key = dsPlacesKey();
  if (!_sbOn() && !key) throw new Error('Sin Google Places key (Cloud Vision usa la misma clave; habilita la API en tu proyecto)');
  const b64= String(dataUrl).replace(/^data:[^,]*,/, '');
  
  if (_sbOn()) {
    const pd = (await _provJson({ provider: 'places', method: 'POST', path: '/v1/images:annotate', data: { requests: [{ image: { content: b64 }, features: [{ type: 'LOGO_DETECTION', maxResults: 3 }, { type: 'TEXT_DETECTION', maxResults: 5 }, { type: 'IMAGE_PROPERTIES' }] }] } })) as { responses?: Array<{ logoAnnotations?: Array<{ description?: string }>; textAnnotations?: Array<{ description?: string }>; imagePropertiesAnnotation?: { dominantColors?: unknown }; error?: { message?: unknown } }> };
    const pr = pd && pd.responses && pd.responses[0];
    if (!pr) throw new Error('Vision sin respuesta');
    if (pr.error) throw new Error(String(pr.error.message || 'Vision'));
    return {
logos: ((pr.logoAnnotations || []) as Array<{ description?: string }>).map(function (l: { description?: string }) {
        return l.description;
      }),
texts: ((pr.textAnnotations || []) as Array<{ description?: string }>).slice(0, 5).map(function (t: { description?: string }) {
        return t.description;
      }),
brightness: pr.imagePropertiesAnnotation && pr.imagePropertiesAnnotation.dominantColors ? pr.imagePropertiesAnnotation.dominantColors : null,
raw: pr,
    };
  }
  const d = await fetchJson('https://vision.googleapis.com/v1/images:annotate?key=' + encodeURIComponent(key), {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({
requests: [{
image: { content: b64 },
features: [
          { type: 'LOGO_DETECTION', maxResults: 3 },
          { type: 'TEXT_DETECTION', maxResults: 5 },
          { type: 'IMAGE_PROPERTIES' },
        ],
      }],
    }),
  }, 25000);
  const r = d && d.responses && d.responses[0];
  if (!r) throw new Error((d && d.error && d.error.message) || 'Vision sin respuesta');
  return {
logos: (r.logoAnnotations || []).map(function (l: { description?: string }) {
      return l.description;
    }),
texts: (r.textAnnotations || []).slice(0, 5).map(function (t: { description?: string }) {
      return t.description;
    }),
brightness: r.imagePropertiesAnnotation && r.imagePropertiesAnnotation.dominantColors ? r.imagePropertiesAnnotation.dominantColors : null,
raw: r,
  };
}

export async function youtubeChannelStats(query?: string) {
  const key = dsPlacesKey();
  if (!_sbOn() && !key) throw new Error('Sin Google Places key (YouTube Data usa la misma clave; habilita la API en tu proyecto)');
  
  if (_sbOn()) {
    const s = (await _provJson({ provider: 'places', method: 'GET', path: '/youtube/v3/search', query: { part: 'snippet', type: 'channel', maxResults: 1, q: String(query || '') } })) as { items?: Array<{ id?: { channelId?: string }; snippet?: { channelTitle?: string } }> };
    const item = s && s.items && s.items[0];
    if (!item) throw new Error('Sin canal encontrado');
    const ch = (await _provJson({ provider: 'places', method: 'GET', path: '/youtube/v3/channels', query: { part: 'snippet,statistics,contentDetails', id: String((item.id && item.id.channelId) || '') } })) as { items?: Array<{ snippet?: { title?: string }; statistics?: { subscriberCount?: unknown; videoCount?: unknown; viewCount?: unknown }; contentDetails?: { relatedPlaylists?: unknown } }> };
    const c = ch && ch.items && ch.items[0];
    if (!c) throw new Error('Sin datos de canal');
    return {
title: (c.snippet && c.snippet.title) || (item.snippet && item.snippet.channelTitle),
subs: c.statistics && c.statistics.subscriberCount != null ? Number(c.statistics.subscriberCount) : null,
videos: c.statistics && c.statistics.videoCount != null ? Number(c.statistics.videoCount) : null,
views: c.statistics && c.statistics.viewCount != null ? Number(c.statistics.viewCount) : null,
lastUpload: c.contentDetails && c.contentDetails.relatedPlaylists ? 'sí' : 'N/D',
    };
  }
  const q = encodeURIComponent(String(query || ''));
  const s = await fetchJson('https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&maxResults=1&q=' + q + '&key=' + encodeURIComponent(key), undefined, 15000);
  const item = s && s.items && s.items[0];
  if (!item) throw new Error('Sin canal encontrado');
  const ch = await fetchJson('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&id=' + encodeURIComponent(item.id.channelId) + '&key=' + encodeURIComponent(key), undefined, 15000);
  const c = ch && ch.items && ch.items[0];
  if (!c) throw new Error('Sin datos de canal');
  return {
title: (c.snippet && c.snippet.title) || item.snippet.channelTitle,
subs: c.statistics && c.statistics.subscriberCount != null ? Number(c.statistics.subscriberCount) : null,
videos: c.statistics && c.statistics.videoCount != null ? Number(c.statistics.videoCount) : null,
views: c.statistics && c.statistics.viewCount != null ? Number(c.statistics.viewCount) : null,
lastUpload: c.contentDetails && c.contentDetails.relatedPlaylists ? 'sí' : 'N/D',
  };
}

export async function azureMapsPoiSearch(opts?: _AzureOpts) {
  const o: _AzureOpts = opts || {};
  const key = connKey('azuremaps');
  if (!_sbOn() && !key) throw new Error('Sin API key de Azure Maps en Connections');
  if (o.lat == null || o.lng == null) throw new Error('Azure Maps requiere coordenadas');
  
  if (_sbOn()) {
    const pd = (await _provJson({ provider: 'azure', method: 'GET', path: '/search/poi/json', query: { 'api-version': '1.0', lat: Number(o.lat), lon: Number(o.lng), radius: Math.min(Number(o.radius) || 5000, 50000), limit: Math.min(Number(o.limit) || 30, 100), idxSet: 'POI,PAD' } })) as { results?: Array<{ id?: string; poi?: { name?: string; phone?: string; categories?: string[] }; address?: { freeformAddress?: string; municipality?: string; countrySecondarySubdivision?: string }; position?: { lat?: number; lon?: number } }> };
    return ((pd && pd.results) || []).map(function (p) {
      return _normalizeProviderRecord({
provider: 'azure-maps',
providerId: p.id || '',
name: (p.poi && p.poi.name) || '',
address: (p.address && p.address.freeformAddress) || '',
city: (p.address && (p.address.municipality || p.address.countrySecondarySubdivision)) || o.city || '',
lat: p.position && p.position.lat,
lng: p.position && p.position.lon,
phone: (p.poi && p.poi.phone) || '',
website: '',
category: (p.poi && p.poi.categories && p.poi.categories[0]) || '',
categories: (p.poi && p.poi.categories) || [],
raw: p,
      });
    });
  }
  const url =
'https://atlas.microsoft.com/search/poi/json?api-version=1.0&subscription-key=' + encodeURIComponent(key) +
'&lat=' + encodeURIComponent(Number(o.lat)) +
'&lon=' + encodeURIComponent(Number(o.lng)) +
'&radius=' + encodeURIComponent(Math.min(Number(o.radius) || 5000, 50000)) +
'&limit=' + encodeURIComponent(Math.min(Number(o.limit) || 30, 100)) +
'&idxSet=POI,PAD';
  const d = await fetchJson(url, undefined, 20000);
  const results = (d && d.results) || [];
  return results.map(function (p: { id?: string; poi?: { name?: string; phone?: string; categories?: string[] }; address?: { freeformAddress?: string; municipality?: string; countrySecondarySubdivision?: string }; position?: { lat?: number; lon?: number } }) {
    return _normalizeProviderRecord({
provider: 'azure-maps',
providerId: p.id || '',
name: (p.poi && p.poi.name) || '',
address: (p.address && p.address.freeformAddress) || '',
city: (p.address && (p.address.municipality || p.address.countrySecondarySubdivision)) || o.city || '',
lat: p.position && p.position.lat,
lng: p.position && p.position.lon,
phone: (p.poi && p.poi.phone) || '',
website: '',
category: (p.poi && p.poi.categories && p.poi.categories[0]) || '',
categories: (p.poi && p.poi.categories) || [],
raw: p,
    });
  });
}

function openmartHeaders() {
  return { 'Content-Type': 'application/json', 'X-API-Key': connKey('openmart') };
}
export async function openmartEnrichPlace(placeId?: string) {
  const key = connKey('openmart');
  if (!_sbOn() && !key) throw new Error('Conecta Openmart en Conexiones · 3·Datos');
  
  if (_sbOn()) {
    const pd = (await _provJson({ provider: 'openmart', method: 'POST', path: '/api/v1/business_records/list/google_place_id', data: { google_place_id: String(placeId), page_size: 5 } })) as { data?: unknown; record?: unknown; business?: unknown };
    const rec = (pd && ((pd.data && (pd.data as unknown[])[0]) || pd.record || pd.business || null)) as { email?: string; primary_email?: string; contact_email?: string; phone_number?: string; phone?: string; primary_phone?: string; owner_name?: string; decider_name?: string; principal_name?: string } | null;
    if (!rec) throw new Error('Openmart sin registro para ese place_id');
    return {
email: rec.email || rec.primary_email || rec.contact_email || '',
phone: rec.phone_number || rec.phone || rec.primary_phone || '',
ownerName: rec.owner_name || rec.decider_name || rec.principal_name || '',
raw: rec,
    };
  }
  const d = await fetchJson('https://api.openmart.ai/api/v1/business_records/list/google_place_id', {
method: 'POST',
headers: openmartHeaders(),
body: JSON.stringify({ google_place_id: String(placeId), page_size: 5 }),
  }, 25000);
  const rec = d && ((d.data && d.data[0]) || d.record || d.business || null);
  if (!rec) throw new Error('Openmart sin registro para ese place_id');
  return {
email: rec.email || rec.primary_email || rec.contact_email || '',
phone: rec.phone_number || rec.phone || rec.primary_phone || '',
ownerName: rec.owner_name || rec.decider_name || rec.principal_name || '',
raw: rec,
  };
}
export async function openmartSearch(opts?: _OmSearchOpts) {
  const o: _OmSearchOpts = opts || {};
  const key = connKey('openmart');
  if (!_sbOn() && !key) throw new Error('Conecta Openmart en Conexiones · 3·Datos');
  
  if (_sbOn()) {
    const pd = (await _provJson({ provider: 'openmart', method: 'POST', path: '/api/v1/search', data: { query: o.query || '', location: o.location || '', page_size: Math.min(Number(o.limit) || 20, 50) } })) as { data?: unknown; results?: unknown; records?: unknown };
    const rows = ((pd && ((pd.data || pd.results || pd.records) as unknown[])) || []) as Array<{ id?: string; place_id?: string; business_name?: string; name?: string; full_address?: string; address?: string; city?: string; country_code?: string; latitude?: number; lat?: number; longitude?: number; lng?: number; phone_number?: string; phone?: string; website?: string; site?: string; category?: string; primary_type?: string }>;
    return rows.map(function (r) {
      return _normalizeProviderRecord({
provider: 'openmart',
providerId: r.id || r.place_id || '',
name: r.business_name || r.name || '',
address: r.full_address || r.address || '',
city: r.city || o.location || '',
country: r.country_code || '',
lat: r.latitude != null ? Number(r.latitude) : r.lat != null ? Number(r.lat) : undefined,
lng: r.longitude != null ? Number(r.longitude) : r.lng != null ? Number(r.lng) : undefined,
phone: r.phone_number || r.phone || '',
website: r.website || r.site || '',
category: r.category || r.primary_type || '',
raw: r,
      });
    });
  }
  const d = await fetchJson('https://api.openmart.ai/api/v1/search', {
method: 'POST',
headers: openmartHeaders(),
body: JSON.stringify({ query: o.query || '', location: o.location || '', page_size: Math.min(Number(o.limit) || 20, 50) }),
  }, 30000);
  const rows = (d && (d.data || d.results || d.records)) || [];
  return rows.map(function (r: { id?: string; place_id?: string; business_name?: string; name?: string; full_address?: string; address?: string; city?: string; country_code?: string; latitude?: number; lat?: number; longitude?: number; lng?: number; phone_number?: string; phone?: string; website?: string; site?: string; category?: string; primary_type?: string }) {
    return _normalizeProviderRecord({
provider: 'openmart',
providerId: r.id || r.place_id || '',
name: r.business_name || r.name || '',
address: r.full_address || r.address || '',
city: r.city || o.location || '',
country: r.country_code || '',
lat: r.latitude != null ? Number(r.latitude) : r.lat != null ? Number(r.lat) : undefined,
lng: r.longitude != null ? Number(r.longitude) : r.lng != null ? Number(r.lng) : undefined,
phone: r.phone_number || r.phone || '',
website: r.website || r.site || '',
category: r.category || r.primary_type || '',
raw: r,
    });
  });
}

export async function outscraperMapsSearch(opts?: _OsSearchOpts) {
  const o: _OsSearchOpts = opts || {};
  const key = connKey('outscraper');
  if (!_sbOn() && !key) throw new Error('Conecta Outscraper en Conexiones · 3·Datos');
  if (!o.query) throw new Error('Outscraper requiere query «tipo | ciudad»');
  
  if (_sbOn()) {
    const pd = (await _provJson({ provider: 'outscraper', method: 'GET', path: '/maps/search-v3', query: { query: o.query, limit: Math.min(Number(o.limit) || 30, 100), async: 'false', region: o.cc ? String(o.cc).toUpperCase() : '' } })) as { data?: unknown[][] };
    const rows = ((pd && pd.data && pd.data[0]) || []) as Array<{ place_id?: string; name?: string; full_address?: string; city?: string; country_code?: string; latitude?: number; longitude?: number; phone?: string; site?: string; type?: string; rating?: number; reviews?: number }>;
    return rows.map(function (r) {
      return _normalizeProviderRecord({
provider: 'outscraper',
providerId: r.place_id || '',
name: r.name || '',
address: r.full_address || '',
city: r.city || o.city || '',
country: (r.country_code || '').toUpperCase(),
lat: r.latitude != null ? Number(r.latitude) : undefined,
lng: r.longitude != null ? Number(r.longitude) : undefined,
phone: r.phone || '',
website: r.site || '',
category: r.type || '',
rating: r.rating != null ? Number(r.rating) : undefined,
reviews: r.reviews != null ? Number(r.reviews) : undefined,
raw: r,
      });
    });
  }
  const url =
'https://api.outscraper.cloud/maps/search-v3?query=' + encodeURIComponent(o.query) +
'&limit=' + encodeURIComponent(Math.min(Number(o.limit) || 30, 100)) +
'&async=false' + (o.cc ? '&region=' + encodeURIComponent(String(o.cc).toUpperCase()) : '');
  const d = await fetchJson(url, { headers: { 'X-API-KEY': key, Accept: 'application/json' } }, 45000);
  const rows = (d && d.data && d.data[0]) || [];
  return rows.map(function (r: { place_id?: string; name?: string; full_address?: string; city?: string; country_code?: string; latitude?: number; longitude?: number; phone?: string; site?: string; type?: string; rating?: number; reviews?: number }) {
    return _normalizeProviderRecord({
provider: 'outscraper',
providerId: r.place_id || '',
name: r.name || '',
address: r.full_address || '',
city: r.city || o.city || '',
country: (r.country_code || '').toUpperCase(),
lat: r.latitude != null ? Number(r.latitude) : undefined,
lng: r.longitude != null ? Number(r.longitude) : undefined,
phone: r.phone || '',
website: r.site || '',
category: r.type || '',
rating: r.rating != null ? Number(r.rating) : undefined,
reviews: r.reviews != null ? Number(r.reviews) : undefined,
raw: r,
    });
  });
}

export function ingestRows(rows?: unknown, zone?: string, sourceLabel?: string) {
  let added = 0;
  const ids: string[] = [];
  ((rows || []) as unknown[]).forEach(function (rec: unknown) {
    try {
      const b = _mkBizFromCanonical(rec, zone) as BizItem | null | undefined;
      if (!b || !b.name) return;
      const rc = rec as BizItem & { __seenKeys?: Set<string> };
      if (!rc.__seenKeys)
rc.__seenKeys = new Set(
          (_getBiz() || []).map(function (x?) {
            return _canonicalBusinessKey(x) || '';
          }),
        );
      const key = _canonicalBusinessKey(b);
      if (rc.__seenKeys.has(key || '')) return;
rc.__seenKeys.add(key || '');
_pushBizSlice(b);
added++;
ids.push(b.id as string);
    } catch (e1) {
dsErr(e1, 'ingest-' + sourceLabel);
    }
  });
  
  try {
    _enforceCarteraLimitData();
  } catch (eCap) {
dsErr(eCap, 'ingest-cap');
  }
  return { added: added, ids: ids };
}

export async function coordsForZone(zone?: string) {
_syncRadarFromS();
  const R = _getRadar() || {};
  let coords: { lat?: number | null; lon?: number | null; cc?: string } | null | undefined = await resolveScanCoordsAsync(zone);
  if (!coords && R.lastGeo) coords = { lat: R.lastGeo.lat, lon: R.lastGeo.lon };
  return coords;
}

export async function scanAzureIntoZone(zone?: string, radiusM?: number) {
  const coords = await coordsForZone(zone);
  if (!coords || coords.lat == null) {
_radarLog('Azure: sin coordenadas de zona', 'warn');
    return { added: 0 };
  }
  const rows = await azureMapsPoiSearch({ lat: coords.lat, lng: coords.lon, radius: radiusM, limit: 30, city: zone });
  return ingestRows(rows, zone, 'azure');
}

export async function scanOpenmartIntoZone(zone?: string) {
  const coords = await coordsForZone(zone);
  let rows = await openmartSearch({ query: 'local businesses', location: zone || '', limit: 30 });
  if ((!rows || !rows.length) && coords) {
rows = await openmartSearch({ query: 'local businesses near ' + coords.lat + ',' + coords.lon, location: zone || '', limit: 30 });
  }
  return ingestRows(rows, zone, 'openmart');
}

export async function scanOutscraperIntoZone(zone?: string) {
  const query = 'businesses in ' + (zone || '');
  const coords = await coordsForZone(zone);
  const rows = await outscraperMapsSearch({ query: query, limit: 40, city: zone, cc: (coords && coords.cc) || '' });
  return ingestRows(rows, zone, 'outscraper');
}

export async function enrichBizOpenmart(bizId?: string) {
  const b: _FuentesBiz | undefined = (_getBiz() || []).find(function (x) {
    return String(x.id) === String(bizId);
  });
  if (!b) throw new Error('Negocio no encontrado');
  const pid = b.placeId || (b.google && b.google.placeId) || '';
  if (!pid) throw new Error('Sin place_id: enriquece primero con Google');
  const om = await openmartEnrichPlace(pid);
b.openmart = { email: om.email || '', phone: om.phone || '', ownerName: om.ownerName || '', at: Date.now() };
  if (om.email && !b.email) b.email = om.email;
  if (om.phone && !b.phone) b.phone = om.phone;
_persist();
  return b;
}

export async function visionBizPhoto(bizId?: string) {
  const b: _FuentesBiz | undefined = (_getBiz() || []).find(function (x) {
    return String(x.id) === String(bizId);
  });
  if (!b) throw new Error('Negocio no encontrado');
  if (!b.photoUrl) throw new Error('El lead no tiene foto de fachada');
  const res = await cloudVisionAnalyze(b.photoUrl);
b.vision = { logos: res.logos, texts: res.texts, at: Date.now() };
_persist();
  return b;
}

export async function youtubeForBiz(bizId?: string) {
  const b: _FuentesBiz | undefined = (_getBiz() || []).find(function (x) {
    return String(x.id) === String(bizId);
  });
  if (!b) throw new Error('Negocio no encontrado');
  const yt = await youtubeChannelStats(b.name + ' ' + (b.city || ''));
b.youtube = yt;
_persist();
  return b;
}

export async function yelpReviewsForBiz(bizId?: string) {
  const key = connKey('yelp');
  if (!_sbOn() && !key) throw new Error('Conecta Yelp en Conexiones · 3·Datos');
  const b: _FuentesBiz | undefined = (_getBiz() || []).find(function (x) {
    return String(x.id) === String(bizId);
  });
  if (!b) throw new Error('Negocio no encontrado');
  const yid = b.yelpId || (b.raw && b.raw.provider === 'yelp' && b.raw.providerId) || '';
  if (!yid) throw new Error('El lead no tiene id de Yelp (importa la ficha desde fuente Yelp)');
  
  const d = _sbOn()
    ? await _provJson({ provider: 'yelp', method: 'GET', path: '/v3/businesses/' + encodeURIComponent(yid) + '/reviews', query: { limit: 5 } })
    : await fetchJson('https://api.yelp.com/v3/businesses/' + encodeURIComponent(yid) + '/reviews?limit=5', {
headers: { Accept: 'application/json', Authorization: 'Bearer ' + key },
  }, 20000);
  const rows = ((d && d.reviews) || []).map(function (r: { user?: { name?: string }; text?: string; rating?: number; time_created?: string }) {
    return { autor: (r.user && r.user.name) || '', texto: r.text || '', rating: r.rating, at: r.time_created || '' };
  });
b.yelp = b.yelp || {};
b.yelp.reviewsText = rows;
_persist();
  return b;
}

import { fetchJson } from '../../lib/utils';

import { gePlacesKey as _gePlacesKey } from './fuentes-places';
export { googlePlaceDetails, googlePhotoUrl, googleStreetView, googlePlacePhotoB64, googleVisionOcr } from './fuentes-places';

export function googlePagespeed(url?: string): Promise<{ score?: number | null; fcp?: string; lcp?: string; cls?: string; checkedAt?: string }> {
  const key = _gePlacesKey();
  if (!key || !url) return Promise.reject(new Error('Sin key o sin web'));
  const u = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=' + encodeURIComponent(url) + '&strategy=mobile&category=performance&key=' + encodeURIComponent(key);
  return _fetchWithTimeout(u, {}, 60000)
    .then(function (r) {
      if (!r.ok) throw new Error('PSI HTTP ' + r.status);
      return r.json();
    })
    .then(function (j: { lighthouseResult?: { categories?: { performance?: { score?: number | null } }; audits?: Record<string, { displayValue?: string }> } } | null) {
      const lr = (j && j.lighthouseResult) || {};
      const cat = (lr.categories && lr.categories.performance) || {};
      const au = lr.audits || {};
      return {
score: cat.score != null ? Math.round(cat.score * 100) : null,
fcp: au['first-contentful-paint']?.displayValue,
lcp: au['largest-contentful-paint']?.displayValue,
cls: au['cumulative-layout-shift']?.displayValue,
checkedAt: isoDayUTC(),
      };
    });
}

export function googleCustomSearch(q?: string) {
  const key = connKey('csKey');
  const cx = connKey('csCx');
  if (!key || !cx) return Promise.reject(new Error('Sin Custom Search key/cx (Conexiones 3·Datos)'));
  const u = 'https://www.googleapis.com/customsearch/v1?key=' + encodeURIComponent(key) + '&cx=' + encodeURIComponent(cx) + '&num=5&q=' + encodeURIComponent(q ?? '');
  return _fetchWithTimeout(u)
    .then(function (r) {
      if (!r.ok) throw new Error('CS HTTP ' + r.status);
      return r.json();
    })
    .then(function (j: { searchInformation?: { totalResults?: string | number }; items?: Array<{ title?: string; link?: string }> } | null) {
      return {
total: (j && j.searchInformation && Number(j.searchInformation.totalResults)) || 0,
links: ((j && j.items) || []).map(function (it: { title?: string; link?: string }) {
          return { title: it.title, link: it.link };
        }),
      };
    });
}
