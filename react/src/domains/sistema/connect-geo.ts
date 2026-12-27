import { geoPlacesKey, geoSourceOn } from './connect-base';
import { googleTextSearch } from './misc';
import { setRadarSlice, syncRadarFromS } from '../../store/slices/radar';
import { setZoneSlice } from '../../store/slices/zone';
import { rememberCityData, placesKeyPresentData } from './connect-run';
import { rememberCity } from '../../core/cities';
import { cityPickerSet, cityCloseCasc } from '../captura/city-parts';
import { resolveScanCoordsAsync } from '../captura/ds-async';
import { pushRadarRecent, pickRadarZone, closeZoneDd } from '../../domains/captura/zonefan';
import { showView } from './hub-run';
import { errText as errTextH, fetchWithTimeout } from '../../lib/utils';
import { safeCatch } from '../../lib/utils';
import { toast } from '../../lib/dom';
export interface _GeoRow { id?: string; name?: string; cc?: string; country?: string; admin?: string; lat?: number | null; lon?: number | null; source?: string; pop?: number; label?: string; placeId?: string }

interface _OmHit { id?: unknown; name?: string; country_code?: string; country?: string; admin1?: string; latitude?: number; longitude?: number; population?: number }
interface _NomAddr { city?: string; town?: string; village?: string; municipality?: string; county?: string; country_code?: string; country?: string; state?: string; region?: string }
interface _NomHit { place_id?: unknown; name?: unknown; display_name?: string; lat?: string; lon?: string; address?: _NomAddr }
interface _GpHit { id?: unknown; name?: unknown; displayName?: { text?: string } | string; formattedAddress?: string; location?: { latitude?: number; longitude?: number } }
interface _AcHit { placePrediction?: { text?: { text?: string }; placeId?: string } }
export async function geoSearchOpenMeteo(q?: string, signal?: AbortSignal | null): Promise<_GeoRow[]> {
    try {
        const url = 'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(q ?? '') + '&count=30&language=en&format=json';
        const r = await fetchWithTimeout(url, { signal: signal });
        if (!r.ok)
            throw new Error('Open-Meteo HTTP ' + r.status);
        const d = await r.json();
        return (d.results || []).map(function (x: _OmHit) {
            return {
id: 'om:' + String(x.id),
name: x.name,
cc: (x.country_code || '').toUpperCase(),
country: x.country || '',
admin: x.admin1 || '',
lat: x.latitude,
lon: x.longitude,
source: 'Open-Meteo',
pop: x.population || 0,
label: x.name + (x.admin1 ? ', ' + x.admin1 : '') + (x.country ? ', ' + x.country : '')
            };
        });
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "geoSearchOpenMeteo");
        throw new Error("geoSearchOpenMeteo: " + (errTextH(e, "network")));
    }
}
export async function geoSearchNominatim(q?: string, signal?: AbortSignal | null): Promise<_GeoRow[]> {
    try {
        const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=20&q=' + encodeURIComponent(q ?? '');
        const r = await fetchWithTimeout(url, {
signal: signal,
headers: {
'Accept': 'application/json'
            }
        });
        if (!r.ok)
            throw new Error('Nominatim HTTP ' + r.status);
        const d = await r.json();
        return (d || []).map(function (x: _NomHit, i: number) {
            const a = (x.address || {}) as _NomAddr;
            const name = a.city || a.town || a.village || a.municipality || a.county || x.name || (x.display_name || '').split(',')[0];
            const cc = (a.country_code || '').toUpperCase();
            return {
id: 'nom:' + String(x.place_id || i),
name: String(name || '').trim(),
cc: cc,
country: a.country || '',
admin: a.state || a.region || '',
lat: parseFloat(x.lat as string),
lon: parseFloat(x.lon as string),
source: 'Nominatim',
pop: 0,
label: x.display_name || (name as string)
            };
        }).filter(function (x: _GeoRow) {
            return x.name && !isNaN(Number(x.lat)) && !isNaN(Number(x.lon));
        });
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "geoSearchNominatim");
        throw new Error("geoSearchNominatim: " + (errTextH(e, "network")));
    }
}
export async function geoSearchGooglePlaces(q?: string, signal?: AbortSignal | null): Promise<_GeoRow[]> {
    const key = geoPlacesKey();
    
    if (!key && !placesKeyPresentData())
        return [];

    try {
        const places = await googleTextSearch(key, q, null, null, 50000);

        return ((places || []) as _GpHit[]).slice(0, 20).map(function (p: _GpHit, i: number) {
            const loc = (p.location || {}) as NonNullable<_GpHit['location']>;
            const dn: unknown = p.displayName;
            const dnText = (typeof dn === 'object' && dn !== null ? (dn as { text?: unknown }).text : dn);
            let name = ((dnText || dn) || p.formattedAddress || p.name || '') as string;
name = String(name).replace(/^places\//, '').split(',')[0].trim();
            return {
id: 'gp:' + String(p.id || i),
name: name,
cc: '',
country: '',
admin: (p.formattedAddress || ''),
lat: loc.latitude != null ? loc.latitude : null,
lon: loc.longitude != null ? loc.longitude : null,
source: 'Google Places',
pop: 0,
label: (typeof dn === 'object' && dn !== null ? (dn as { text?: string }).text : undefined) || p.formattedAddress || name
            };
        }).filter(function (x: _GeoRow) {
            return x.name;
        });
    }
    catch (e1) {

        
        if (!key)
            return [];
        try {
            const url = 'https://places.googleapis.com/v1/places:autocomplete';
            const body = {
input: q
            };
            const r = await fetchWithTimeout(url, {
signal: signal,
method: 'POST',
headers: {
'Content-Type': 'application/json',
'X-Goog-Api-Key': key
                },
body: JSON.stringify(body)
            });
            if (!r.ok)
                throw new Error('Places ' + r.status);
            const d = await r.json();
            const out: _GeoRow[] = [];
            (d.suggestions || []).forEach(function (s: _AcHit, i: number) {
                const p = (s.placePrediction || {}) as NonNullable<_AcHit['placePrediction']>;
                const text = (p.text && p.text.text) || '';
                if (!text)
                    return;
out.push({
id: 'gp:' + (p.placeId || i),
name: String(text).split(',')[0].trim(),
cc: '',
country: '',
admin: '',
lat: null,
lon: null,
source: 'Google Places',
placeId: p.placeId || '',
pop: 0,
label: text
                });
            });
            return out;
        }
        catch {

            if (typeof safeCatch === 'function')
safeCatch(e1, 'geo-places');
            throw e1;
        }
    }
}

const __geoCache: Record<string, { t: number; rows: _GeoRow[] }> = {};
export async function geoSearchAll(q?: string, signal?: AbortSignal | null): Promise<_GeoRow[]> {
q = String(q || '').trim();
    if (q.length < 2)
        return [];
    const om = geoSourceOn('openmeteo'), nom = geoSourceOn('nominatim'), pl = geoSourceOn('places');
    if (!om && !nom && !pl)
        return [];
    const cacheKey = q.toLowerCase() + '|' + [om, nom, pl].map(Number).join('');
    if (__geoCache[cacheKey] && Date.now() - __geoCache[cacheKey].t < 90000) {
        return __geoCache[cacheKey].rows;
    }
    const jobs: Promise<_GeoRow[]>[] = [];

    if (om)
jobs.push(geoSearchOpenMeteo(q, signal).catch(function (e?) {
            if (typeof safeCatch === 'function')
safeCatch(e, 'geo-om');
            return [];
        }));
    else
jobs.push(Promise.resolve([]));
    if (nom)
jobs.push(geoSearchNominatim(q, signal).catch(function (e?) {
            if (typeof safeCatch === 'function')
safeCatch(e, 'geo-nom');
            return [];
        }));
    else
jobs.push(Promise.resolve([]));
    if (pl)
jobs.push(geoSearchGooglePlaces(q, signal).catch(function (e?) {
            if (typeof safeCatch === 'function')
safeCatch(e, 'geo-pl');
            return [];
        }));
    else
jobs.push(Promise.resolve([]));
    const parts = await Promise.all(jobs);
    const merged: _GeoRow[] = [], seen: Record<string, number> = {};
parts.forEach(function (arr) {
        (arr || []).forEach(function (x) {
            const k = (x.name + '|' + (x.cc || '') + '|' + (x.lat != null ? Number(x.lat).toFixed(2) : x.label || '')).toLowerCase();
            if (seen[k])
                return;
seen[k] = 1;
merged.push(x);
        });
    });

    const qLow = q.toLowerCase();
    const HUB_CC: Record<string, number> = { ES: 1, IT: 1, PT: 1, FR: 1, DE: 1, GB: 1, UK: 1, US: 1 };
    function rankRow(x: _GeoRow) {
        const n= String(x.name || '').toLowerCase();
        let score = 0;
        if (n === qLow)
score += 10000;
        else if (n.indexOf(qLow) === 0)
score += 5000;
        else if (n.indexOf(qLow) >= 0)
score += 1000;
        if (HUB_CC[x.cc || ''])
score += 800;

score += Math.min(4000, Math.round((x.pop || 0) / 500));
        return score;
    }
merged.sort(function (a, b) {
        const d = rankRow(b) - rankRow(a);
        if (d)
            return d;
        return (b.pop || 0) - (a.pop || 0) || String(a.name).localeCompare(String(b.name));
    });
__geoCache[cacheKey] = {
t: Date.now(),
rows: merged
    };
    const _ks = Object.keys(__geoCache);
    if (_ks.length > 60) {
_ks.map(function (k2): [string, number] { return [k2, (__geoCache[k2] && __geoCache[k2].t) || 0]; })
            .sort(function (x, y) { return x[1] - y[1]; })
            .slice(0, _ks.length - 60)
            .forEach(function (e1) { delete __geoCache[e1[0]]; });
    }
    return merged;
}

export function geoRememberCity(row?: _GeoRow) {
    try {

rememberCity(row ? { name: row.name, cc: row.cc, country: row.country, lat: row.lat ?? undefined, lon: row.lon ?? undefined } : undefined);
    }
    catch (e) {
safeCatch(e, "connect");
    }
    if (!row)
        return;
    const r = rememberCityData(row as { name?: string; cc?: string; lat?: number; lon?: number; source?: string });
    if (!r.ok)
        return;

}
export async function geoPickAndSetZone(row?: _GeoRow) {
    if (!row)
        return;
    if ((row.lat == null || row.lon == null) && row.placeId && geoPlacesKey()) {
        try {
            const r = await fetchWithTimeout('https://places.googleapis.com/v1/places/' + encodeURIComponent(row.placeId) + '?fields=location,displayName,formattedAddress', {
headers: {
'X-Goog-Api-Key': geoPlacesKey(),
'X-Goog-FieldMask': 'location,displayName,formattedAddress'
                }
            });
            if (r.ok) {
                const d = await r.json();
                if (d.location) {
row.lat = d.location.latitude;
row.lon = d.location.longitude;
                }
            }
        }
        catch (e) {
safeCatch(e, "connect");
        }
    }

    if ((row.lat == null || row.lon == null) && row.name) {
        try {
            const g = await resolveScanCoordsAsync(row.name);
            if (g && g.lat != null && g.lon != null) {
row.lat = g.lat;
row.lon = g.lon;
                if (!row.cc && g.cc) row.cc = g.cc;
            }
        }
        catch (eG) {
safeCatch(eG, "connect");
        }
    }
geoRememberCity(row);
    try {
syncRadarFromS();
        if (row.lat != null && row.lon != null) {
setRadarSlice({ lastGeo: {
name: row.name || row.label,
label: row.label || row.name,
lat: Number(row.lat),
lon: Number(row.lon),
cc: row.cc || '',
source: row.source || 'search'
            } });
        }
    }
    catch (eLg) {
        if (typeof safeCatch === "function")
safeCatch(eLg, "connect");
    }
    try {
pushRadarRecent({
name: row.name || row.label,
cc: row.cc || '',
country: row.country || '',
admin: row.admin || '',
lat: row.lat as number,
lon: row.lon as number,
source: row.source || 'search',
label: row.label || row.name
        });
    }
    catch (ePr) {
        if (typeof safeCatch === "function")
safeCatch(ePr, "connect");
    }
pickRadarZone(row.name);
toast((row.source || 'Map') + ' · ' + row.name + (row.country ? (' · ' + row.country) : ''));
}
export async function geoPickAndSetCity(uid?: string, row?: _GeoRow) {
    if (!row)
        return;
geoRememberCity(row);
cityPickerSet(uid, row.name);
    try {
cityCloseCasc(uid);
closeZoneDd();
    }
    catch (eC) {
        if (typeof safeCatch === 'function')
safeCatch(eC, 'connect');
    }
toast((row.source || 'Map') + ' · ' + row.name);
}
export async function reverseGeocodeClient(lat?: number, lon?: number) {
    try {

        const url = 'https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + encodeURIComponent(lat ?? '') + '&longitude=' + encodeURIComponent(lon ?? '') + '&localityLanguage=en';
        const r = await fetchWithTimeout(url);
        if (!r.ok)
            throw new Error('Reverse geo ' + r.status);
        return r.json();
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "reverseGeocodeClient");
        throw new Error("reverseGeocodeClient: " + (errTextH(e, "network")));
    }
}
export async function reverseGeocodeNominatim(lat?: number, lon?: number) {
    try {
        const url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=' + encodeURIComponent(lat ?? '') + '&lon=' + encodeURIComponent(lon ?? '') + '&zoom=10&addressdetails=1';
        const r = await fetchWithTimeout(url, {
headers: {
'Accept': 'application/json'
            }
        });
        if (!r.ok)
            throw new Error('Nominatim ' + r.status);
        return r.json();
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "reverseGeocodeNominatim");
        throw new Error("reverseGeocodeNominatim: " + (errTextH(e, "network")));
    }
}
export function geoResetLocateBtns() {

setZoneSlice({ locateBusy: false });
}
export function openMapConnections() {
    try {
closeZoneDd();
    }
    catch (e) {
safeCatch(e, "connect");
    }
    if (typeof showView === 'function')
showView('connect');
    else
location.hash = '#view-connect';
setTimeout(function () {
        const el = (document.getElementById('apiGate-google') as HTMLElement) || (document.getElementById('connGoogleKey') as HTMLElement);
        if (el)
el.scrollIntoView({
behavior: 'smooth',
block: 'center'
            });
toast('Connections · Google Places — Connect → paste key → Test → Save');
    }, 250);
}
