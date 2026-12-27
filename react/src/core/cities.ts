import { getHubCache, setHubCacheSlice, syncHubCacheFromS } from '../store/slices/sysstate';
import { getCustomCities, syncCustomCitiesFromS } from '../store/slices/commerce';

import { fetchWithTimeout, safeCatch } from '../lib/utils';

import { persistDebounced } from '../lib/persist';
const citiesMap: Record<string, CityEntry> = {};
const pending: Record<string, Promise<unknown> | undefined> = {};
interface CityRow {
name?: string;
cc?: string;
country?: string;
lat?: number;
lon?: number;
lng?: number;
}

export type CityEntry = [string, number, number] & { country?: string; lat?: number; lng?: number };
interface GeocodeHit {
country_code?: string;
}
function put(name?: string, cc?: string, lat?: number, lon?: number) {
    if (!name)
        return;
    const row: CityEntry = [cc || 'OTHER', Number(lat) || 0, Number(lon) || 0];
row.country = row[0];
row.lat = row[1];
row.lng = row[2];
citiesMap[name] = row;
    return row;
}

export function getAllCities(): Record<string, CityEntry> {
    return Object.assign({}, citiesMap);
}

export function __resetCitiesForTests(rows?: Record<string, [string, number, number]>): void {
    for (const k of Object.keys(citiesMap)) delete citiesMap[k];
    for (const [k, v] of Object.entries(rows || {})) citiesMap[k] = v as CityEntry;
}
function mergeList(list?: CityRow[]) {
    (list || []).forEach(function (c: CityRow) {
        if (!c || !c.name)
            return;
put(c.name, c.cc || c.country, c.lat, c.lon != null ? c.lon : c.lng);
    });
}
export function loadCities(customList?: CityRow[]) {
    try {

syncHubCacheFromS();
        const hc = getHubCache() || {};
mergeList(Object.keys(hc).map(function (k: string) {
            const h = hc[k];
            return { name: k, cc: Array.isArray(h) ? h[0] : (h.cc || 'OTHER'), lat: Array.isArray(h) ? h[1] : (h.lat ?? 0), lon: Array.isArray(h) ? h[2] : (h.lon ?? 0) };
        }));
syncCustomCitiesFromS();
mergeList(customList || getCustomCities() || []);
    }
    catch {
mergeList(customList || []);
    }
    return Promise.resolve(citiesMap);
}
export function rememberCity(row?: CityRow) {
    if (!row || !row.name)
        return;
put(row.name, row.cc || row.country, row.lat, row.lon != null ? row.lon : row.lng);
}
function cacheHub(name: string, cc: string, lat: number, lon: number) {
put(name, cc, lat, lon);
    try {

syncHubCacheFromS();
setHubCacheSlice(Object.assign({}, getHubCache(), { [name]: [cc || 'OTHER', lat, lon] }));
        if (typeof persistDebounced === 'function')
persistDebounced();
    }
    catch (e) {
safeCatch(e, "data-loader");
    }
}

async function geocodeName(name: string, countryCode?: string) {

    const url = 'https://geocoding-api.open-meteo.com/v1/search?name=' +
encodeURIComponent(name) + '&count=5&language=en&format=json' +
        (countryCode ? '&countryCode=' + encodeURIComponent(String(countryCode).toLowerCase()) : '');
    const r = await fetchWithTimeout(url);
    if (!r.ok)
        throw new Error('geocode HTTP ' + r.status);
    const d = await r.json();
    const list = d.results || [];
    if (!list.length)
        return null;
    let pick = list[0];

    if (countryCode) {
        const cc= String(countryCode).toUpperCase();
        const hit = list.find(function (x: GeocodeHit) { return String(x.country_code || '').toUpperCase() === cc; });
        if (hit)
pick = hit;
    }
    return {
name: pick.name || name,
cc: String(pick.country_code || countryCode || 'OTHER').toUpperCase(),
lat: pick.latitude,
lon: pick.longitude
    };
}

export async function ensureHubs(hubNames?: string[], countryCode?: string, onProgress?: (done: number, total: number, name: string, ok: boolean) => void) {
    const ready = [];
    const names = hubNames || [];
    for (let i = 0; i < names.length; i++) {
        const n = names[i];
        if (citiesMap[n]) {
ready.push(n);
            if (onProgress)
onProgress(i + 1, names.length, n, true);
            continue;
        }
        if (pending[n]) {
            try {
                await pending[n];
            }
            catch (e) {
safeCatch(e, "data-loader");
            }
            if (citiesMap[n])
ready.push(n);
            if (onProgress)
onProgress(i + 1, names.length, n, !!citiesMap[n]);
            continue;
        }
pending[n] = geocodeName(n, countryCode).then(function (hit?) {
            if (hit)
cacheHub(n, hit.cc, hit.lat, hit.lon);
            return hit;
        }).catch(function (eG?) {
            if (typeof safeCatch === "function")
safeCatch(eG, "data-loader:geocode");
            return null;
        });
        try {
            const hit = await pending[n];
            if (hit)
ready.push(n);
        }
        catch (e) {
safeCatch(e, "data-loader");
        }
        delete pending[n];
        if (onProgress)
onProgress(i + 1, names.length, n, !!citiesMap[n]);
    }
    return ready;
}
export function getCity(name: string) {
    return citiesMap[name] || null;
}

export {};
