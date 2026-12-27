import { setAiConnStatus } from '../../store/slices/aiUi';
import { fetchJsonFriendly } from '../../lib/utils';
import { provJson as provJsonDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';
import { normalizeProviderRecord, biNormDomain } from './bizintel';
import { resolveScanCoords } from '../captura/geoscan';
import { getConn, setConnSlice, syncConnFromS } from '../../store/slices/conn';
import type { Conn } from '../../store/slices/conn';
import { accessKeyForData as accessKeyForDataDirect } from '../../lib/access';

import { getRadar, syncRadarFromS } from '../../store/slices/radar';
import { errText as errTextH } from '../../lib/utils';

interface _SearchOpts { key?: string; query?: string; term?: string; lat?: number | string; lng?: number | string; near?: string; location?: string; radius?: number | string; limit?: number | string; city?: string; lang?: string; category?: string }
interface _FsqPlace { fsq_id?: string; id?: string; name?: string; geocodes?: { main?: { latitude?: number; longitude?: number } }; location?: { formatted_address?: string; address?: string; locality?: string; region?: string; country?: string; latitude?: number; longitude?: number }; categories?: { name?: string }[]; tel?: string; contacts?: { phone?: string }; website?: string }
interface _YelpBiz { id?: string; name?: string; coordinates?: { latitude?: number; longitude?: number }; location?: { display_address?: string[]; address1?: string; city?: string; country?: string }; display_phone?: string; phone?: string; url?: string; categories?: { title?: string }[]; rating?: number; review_count?: number }
interface _BfLogo { type?: string; formats?: { src?: string }[] }
interface _BfColor { hex?: string }
interface _BfLink { name?: string; url?: string }
interface _TaPlace { location_id?: string | number; id?: string | number; name?: string; address_obj?: { address_string?: string; street1?: string; city?: string; location_string?: string; country?: string }; address?: string; category?: { name?: string }; result_type?: string; web_url?: string }
interface _AdRadar { zone?: string | { city?: string; name?: string } }
interface _YelpProbe { key: string; term: string; limit: number; lat?: number; lng?: number; location?: string }
function adSnap(): { c: Conn; rz: _AdRadar } {
    let c: Conn = {}, rz: _AdRadar = {};
    try { syncConnFromS(); c = getConn() || {}; } catch { /* noop */ }
    
    try {
      for (const p of ['foursquare', 'yelp', 'tripadvisor', 'brandfetch']) {
        try { (c as Record<string, unknown>)[p] = accessKeyForDataDirect(p) || ''; } catch { /* noop */ }
      }
    } catch { /* noop */ }
    try { syncRadarFromS(); rz = getRadar() || {}; } catch { /* noop */ }
    return { c, rz };
}

export async function searchFoursquare(opts?: _SearchOpts) {
    const ad = adSnap();
opts = opts || {};
syncConnFromS();
    const key= String(opts.key || ad.c.foursquare || "").trim();
    if (!sbOnDirect() && !key)
        throw new Error("Sin API key de Foursquare en Connections");
    
    if (sbOnDirect()) {
        const q: Record<string, unknown> = { limit: Math.min(Number(opts.limit) || 20, 50) };
        if (opts.query) q.query = opts.query;
        if (opts.lat != null && opts.lng != null) q.ll = Number(opts.lat) + "," + Number(opts.lng);
        else if (opts.near) q.near = opts.near;
        if (opts.radius) q.radius = Math.min(Number(opts.radius) || 5000, 100000);
        const pd = (await provJsonDirect({ provider: 'foursquare', method: 'GET', path: '/v3/places/search', query: q })) as { results?: _FsqPlace[] };
        return (pd.results || []).map(function (p: _FsqPlace) {
            const loc: { latitude?: number; longitude?: number } = p.geocodes && p.geocodes.main ? p.geocodes.main : {};
            const loc2 = p.location || {};
            const cats = (p.categories || []).map(function (c: { name?: string }) {
                return c.name;
            });
            return normalizeProviderRecord({
provider: "foursquare",
providerId: p.fsq_id || p.id || "",
name: p.name || "",
address: loc2.formatted_address || [loc2.address, loc2.locality].filter(Boolean).join(", "),
city: loc2.locality || loc2.region || opts.city || "",
country: loc2.country || "",
lat: loc.latitude != null ? loc.latitude : loc2.latitude,
lng: loc.longitude != null ? loc.longitude : loc2.longitude,
phone: (p.tel || (p.contacts && p.contacts.phone) || "") + "",
website: p.website || "",
category: cats[0] || "",
categories: cats,
raw: p
            });
        });
    }
    const params = [];
    if (opts.query)
params.push("query=" + encodeURIComponent(opts.query));
    if (opts.lat != null && opts.lng != null) {
params.push("ll=" + encodeURIComponent(Number(opts.lat) + "," + Number(opts.lng)));
    }
    else if (opts.near) {
params.push("near=" + encodeURIComponent(opts.near));
    }
    if (opts.radius)
params.push("radius=" + encodeURIComponent(Math.min(Number(opts.radius) || 5000, 100000)));
params.push("limit=" + encodeURIComponent(Math.min(Number(opts.limit) || 20, 50)));
    const url = "https://api.foursquare.com/v3/places/search?" + params.join("&");

    const d = (await fetchJsonFriendly(url, {
headers: {
Accept: "application/json",
Authorization: key
        }
    }, 20000)) as { results?: _FsqPlace[] };
    const results = d.results || [];
    return results.map(function (p: _FsqPlace) {
        const loc: { latitude?: number; longitude?: number } = p.geocodes && p.geocodes.main ? p.geocodes.main : {};
        const loc2 = p.location || {};
        const cats = (p.categories || []).map(function (c: { name?: string }) {
            return c.name;
        });
        return normalizeProviderRecord({
provider: "foursquare",
providerId: p.fsq_id || p.id || "",
name: p.name || "",
address: loc2.formatted_address || [loc2.address, loc2.locality].filter(Boolean).join(", "),
city: loc2.locality || loc2.region || opts.city || "",
country: loc2.country || "",
lat: loc.latitude != null ? loc.latitude : loc2.latitude,
lng: loc.longitude != null ? loc.longitude : loc2.longitude,
phone: (p.tel || (p.contacts && p.contacts.phone) || "") + "",
website: p.website || "",
category: cats[0] || "",
categories: cats,
raw: p
        });
    });
}

export async function searchYelp(opts?: _SearchOpts) {
    const ad = adSnap();
opts = opts || {};
syncConnFromS();
    const key= String(opts.key || ad.c.yelp || "").trim();
    if (!sbOnDirect() && !key)
        throw new Error("Sin API key de Yelp en Connections");
    
    if (sbOnDirect()) {
        if (opts.lat == null && opts.lng == null && !opts.location) throw new Error("Yelp requiere location o coordenadas");
        const yq: Record<string, unknown> = { limit: Math.min(Number(opts.limit) || 20, 50) };
        if (opts.term) yq.term = opts.term;
        if (opts.lat != null && opts.lng != null) { yq.latitude = opts.lat; yq.longitude = opts.lng; }
        else if (opts.location) yq.location = opts.location;
        if (opts.radius) yq.radius = Math.min(Number(opts.radius) || 5000, 40000);
        const yd = (await provJsonDirect({ provider: 'yelp', method: 'GET', path: '/v3/businesses/search', query: yq })) as { businesses?: _YelpBiz[] };
        return (yd.businesses || []).map(function (p: _YelpBiz) {
            const c = p.coordinates || {};
            const loc = p.location || {};
            return normalizeProviderRecord({
provider: "yelp",
providerId: p.id || "",
name: p.name || "",
address: (loc.display_address || []).join(", ") || loc.address1 || "",
city: loc.city || opts.city || "",
country: loc.country || "",
lat: c.latitude,
lng: c.longitude,
phone: p.display_phone || p.phone || "",
website: p.url || "",
category: (p.categories && p.categories[0] && p.categories[0].title) || "",
categories: (p.categories || []).map(function (x: { title?: string }) {
                    return x.title;
                }),
rating: p.rating,
reviews: p.review_count,
raw: p
            });
        });
    }
    const params = [];
    if (opts.term)
params.push("term=" + encodeURIComponent(opts.term));
    if (opts.lat != null && opts.lng != null) {
params.push("latitude=" + encodeURIComponent(opts.lat));
params.push("longitude=" + encodeURIComponent(opts.lng));
    }
    else if (opts.location) {
params.push("location=" + encodeURIComponent(opts.location));
    }
    else {
        throw new Error("Yelp requiere location o coordenadas");
    }
    if (opts.radius)
params.push("radius=" + encodeURIComponent(Math.min(Number(opts.radius) || 5000, 40000)));
params.push("limit=" + encodeURIComponent(Math.min(Number(opts.limit) || 20, 50)));
    const url = "https://api.yelp.com/v3/businesses/search?" + params.join("&");

    const d = (await fetchJsonFriendly(url, {
headers: {
Accept: "application/json",
Authorization: "Bearer " + key
        }
    }, 20000)) as { businesses?: _YelpBiz[] };
    return (d.businesses || []).map(function (p: _YelpBiz) {
        const c = p.coordinates || {};
        const loc = p.location || {};
        return normalizeProviderRecord({
provider: "yelp",
providerId: p.id || "",
name: p.name || "",
address: (loc.display_address || []).join(", ") || loc.address1 || "",
city: loc.city || opts.city || "",
country: loc.country || "",
lat: c.latitude,
lng: c.longitude,
phone: p.display_phone || p.phone || "",
website: p.url || "",
category: (p.categories && p.categories[0] && p.categories[0].title) || "",
categories: (p.categories || []).map(function (x: { title?: string }) {
                return x.title;
            }),
rating: p.rating,
reviews: p.review_count,
raw: p
        });
    });
}

export async function enrichBrandfetch(domain?: string, key?: string) {
    const ad = adSnap();
syncConnFromS();
key = String(key || ad.c.brandfetch || "").trim();
domain = biNormDomain(domain);
    if (!sbOnDirect() && !key)
        throw new Error("Sin API key de Brandfetch en Connections");
    if (!domain)
        throw new Error("Dominio requerido para Brandfetch");
    
    const d = sbOnDirect()
        ? (await provJsonDirect({ provider: 'brandfetch', method: 'GET', path: '/v2/brands/' + encodeURIComponent(domain) })) as { logos?: _BfLogo[]; colors?: _BfColor[]; links?: _BfLink[]; name?: unknown; claimed?: unknown; qualityScore?: unknown }
        : (await fetchJsonFriendly("https://api.brandfetch.io/v2/brands/" + encodeURIComponent(domain), {
headers: {
Accept: "application/json",
Authorization: "Bearer " + key
        }
    }, 20000)) as { logos?: _BfLogo[]; colors?: _BfColor[]; links?: _BfLink[]; name?: unknown; claimed?: unknown; qualityScore?: unknown };
    let logo = "";
    let icon = "";
    const colors: string[] = [];
    (d.logos || []).forEach(function (L: _BfLogo) {
        const u = (L && L.formats && L.formats[0] && L.formats[0].src) || "";
        if (!u)
            return;
        if (L.type === "icon" && !icon)
icon = u;
        if (!logo)
logo = u;
    });
    (d.colors || []).forEach(function (c: _BfColor) {
        if (c && c.hex)
colors.push(c.hex);
    });
    const socials: Record<string, string> = {};
    (d.links || []).forEach(function (L: _BfLink) {
        const name= String((L && L.name) || "").toLowerCase();
        const u = (L && L.url) || "";
        if (!u)
            return;
        if (name.indexOf("instagram") >= 0)
socials.instagram = u;
        if (name.indexOf("facebook") >= 0)
socials.facebook = u;
        if (name.indexOf("linkedin") >= 0)
socials.linkedin = u;
        if (name.indexOf("tiktok") >= 0)
socials.tiktok = u;
        if (name.indexOf("youtube") >= 0)
socials.youtube = u;
    });
    return {
domain: domain,
name: String(d.name || ""),
logo: logo,
icon: icon,
colors: colors.slice(0, 8),
social: socials,
source: "brandfetch",
rawMeta: { claimed: d.claimed, qualityScore: d.qualityScore }
    };
}
export async function testFoursquareKey() {
    const ad = adSnap();
syncConnFromS();
    const key = (((($("#connFoursquareKey") as HTMLInputElement | null)?.value) || ad.c.foursquare || "").trim());
    if (!sbOnDirect() && !key) {
toast("Introduce la API Key de Foursquare", "warn");
        return;
    }
setAiConnStatus('foursquare', 'Probando…', 'pill pill-media');
    try {

        let near = "";
        try {
            const zv = (ad.rz && ad.rz.zone) || "";
            if (typeof zv === "string") {
                if (zv)
near = zv;
            }
            else if (zv && (zv.city || zv.name))
near = zv.city || zv.name || "";
        }
        catch (eZ) {
            if (typeof safeCatch === "function")
safeCatch(eZ, "biz-intel");
        }
        const fsq = await searchFoursquare({ key: key, near: near, query: "cafe", limit: 1 });
        
        if (!sbOnDirect()) setConnSlice({ foursquare: key });
        try {
persistDebounced();
        }
        catch (eP) {
            if (typeof safeCatch === "function")
safeCatch(eP, "biz-intel");
        }
setAiConnStatus('foursquare', 'OK', 'pill pill-alta');
toast("Foursquare OK · probe " + near + (fsq && fsq.length ? (" · " + fsq.length + " hit") : ""), "ok", "foursquare");
    }
    catch (e) {
setAiConnStatus('foursquare', 'Error', 'pill pill-baja');
toast("Foursquare: " + errTextH(e), "err");
    }
}
export async function testYelpKey() {
    const ad = adSnap();
syncConnFromS();
    const key = (((($("#connYelpKey") as HTMLInputElement | null)?.value) || ad.c.yelp || "").trim());
    if (!sbOnDirect() && !key) {
toast("Introduce la API Key de Yelp", "warn");
        return;
    }
setAiConnStatus('yelp', 'Probando…', 'pill pill-media');
    try {

        let locY = "";
        let zCoords = null;
        try {
            const zvY = (ad.rz && ad.rz.zone) || "";
            if (typeof zvY === "string") {
                if (zvY) {
locY = zvY;
zCoords = typeof resolveScanCoords === "function" ? resolveScanCoords(zvY) : null;
                }
            }
            else if (zvY && (zvY.city || zvY.name))
locY = zvY.city || zvY.name || "";
        }
        catch (eZ) {
            if (typeof safeCatch === "function")
safeCatch(eZ, "biz-intel");
        }
        const yopts: _YelpProbe = { key: key, term: "coffee", limit: 1 };
        if (zCoords && zCoords.lat && zCoords.lon) {
yopts.lat = zCoords.lat;
yopts.lng = zCoords.lon;
        }
        else {
yopts.location = locY;
        }
        const yr = await searchYelp(yopts);
        
        if (!sbOnDirect()) setConnSlice({ yelp: key });
        try {
persistDebounced();
        }
        catch (eP) {
            if (typeof safeCatch === "function")
safeCatch(eP, "biz-intel");
        }
setAiConnStatus('yelp', 'OK', 'pill pill-alta');
toast("Yelp OK · probe " + locY + (yr && yr.length ? (" · " + yr.length + " hit") : ""), "ok", "yelp");
    }
    catch (e) {
setAiConnStatus('yelp', 'Error', 'pill pill-baja');
toast("Yelp: " + errTextH(e), "err");
    }
}
export async function testBrandfetchKey() {
    const ad = adSnap();
syncConnFromS();
    const key = (((($("#connBrandfetchKey") as HTMLInputElement | null)?.value) || ad.c.brandfetch || "").trim());
    if (!key) {
toast("Introduce la API Key de Brandfetch", "warn");
        return;
    }
setAiConnStatus('brandfetch', 'Probando…', 'pill pill-media');
    try {

        const probeDomain = "brandfetch.com";
        const br = await enrichBrandfetch(probeDomain, key);
setConnSlice({ brandfetch: key });
        try {
persistDebounced();
        }
        catch (eP) {
            if (typeof safeCatch === "function")
safeCatch(eP, "biz-intel");
        }
setAiConnStatus('brandfetch', 'OK', 'pill pill-alta');
toast("Brandfetch OK · probe " + probeDomain + (br && br.name ? (" · " + br.name) : ""), "ok", "brandfetch");
    }
    catch (e) {
setAiConnStatus('brandfetch', 'Error', 'pill pill-baja');
toast("Brandfetch: " + errTextH(e), "err");
    }
}

const _biCache = Object.create(null);
const _biLastCall = Object.create(null);
export function biCacheKey(parts?: unknown[]) {
    return (parts || []).map(function (p: unknown) { return String(p == null ? '' : p); }).join('|');
}
export function biCacheGet(key?: string, ttlMs?: number) {
    const e = _biCache[key as string];
    if (!e)
        return null;
    if (Date.now() - e.t > (ttlMs || 10 * 60 * 1000)) {
        delete _biCache[key as string];
        return null;
    }
    return e.v;
}
export function biCacheSet(key?: string, val?: unknown) {
_biCache[key as string] = { t: Date.now(), v: val };
    return val;
}
export async function biRateWait(provider?: string, minIntervalMs?: number) {
minIntervalMs = minIntervalMs || 350;
    const last = _biLastCall[provider as string] || 0;
    const wait = minIntervalMs - (Date.now() - last);
    if (wait > 0) {
        await new Promise<void>(function (resolve) { setTimeout(resolve, wait); });
    }
_biLastCall[provider as string] = Date.now();
}

export async function searchTripadvisor(opts?: _SearchOpts) {
    const ad = adSnap();
opts = opts || {};
syncConnFromS();
    const key= String(opts.key || ad.c.tripadvisor || '').trim();
    if (!sbOnDirect() && !key)
        throw new Error('Sin API key de TripAdvisor en Connections');
    await biRateWait('tripadvisor', 400);
    const q = opts.query || opts.term || '';
    if (!q)
        throw new Error('TripAdvisor requiere query');
    const params = [
'key=' + encodeURIComponent(key),
'searchQuery=' + encodeURIComponent(q),
'language=' + encodeURIComponent(opts.lang || 'es')
    ];
    if (opts.lat != null && opts.lng != null) {
params.push('latLong=' + encodeURIComponent(Number(opts.lat) + ',' + Number(opts.lng)));
    }
    if (opts.category)
params.push('category=' + encodeURIComponent(opts.category));
    const url = 'https://api.content.tripadvisor.com/api/v1/location/search?' + params.join('&');

    
    const d = sbOnDirect()
        ? (await provJsonDirect({ provider: 'tripadvisor', method: 'GET', path: '/api/v1/location/search', query: { searchQuery: q, language: opts.lang || 'es', latLong: opts.lat != null && opts.lng != null ? Number(opts.lat) + ',' + Number(opts.lng) : '', category: opts.category || '' } })) as { data?: unknown }
        : (await fetchJsonFriendly(url, { headers: { Accept: 'application/json' } }, 20000)) as { data?: unknown };

    const raw: unknown = d.data || d || [];
    const data = Array.isArray(raw) ? raw : [];
    return data.map(function (p: _TaPlace) {
        return normalizeProviderRecord({
provider: 'tripadvisor',
providerId: String(p.location_id || p.id || ''),
name: p.name || '',
address: (p.address_obj && (p.address_obj.address_string || p.address_obj.street1)) || p.address || '',
city: (p.address_obj && (p.address_obj.city || p.address_obj.location_string)) || opts.city || '',
country: (p.address_obj && p.address_obj.country) || '',
category: p.category && p.category.name ? p.category.name : (p.result_type || ''),
website: p.web_url || '',
raw: p
        });
    });
}
export async function enrichTripadvisorDetails(locationId?: string | number, key?: string) {
    const ad = adSnap();
syncConnFromS();
key = String(key || ad.c.tripadvisor || '').trim();
    if ((!sbOnDirect() && !key) || !locationId)
        return null;
    await biRateWait('tripadvisor', 400);
    const url = 'https://api.content.tripadvisor.com/api/v1/location/' +
encodeURIComponent(String(locationId)) +
'/details?key=' +
encodeURIComponent(key) +
'&language=es&currency=EUR';
    
    const d = sbOnDirect()
        ? (await provJsonDirect({ provider: 'tripadvisor', method: 'GET', path: '/api/v1/location/' + encodeURIComponent(String(locationId)) + '/details', query: { language: 'es', currency: 'EUR' } })) as { rating?: unknown; num_reviews?: unknown; ranking_data?: unknown; website?: unknown; web_url?: unknown; phone?: unknown } | null
        : (await fetchJsonFriendly(url, { headers: { Accept: 'application/json' } }, 20000)) as { rating?: unknown; num_reviews?: unknown; ranking_data?: unknown; website?: unknown; web_url?: unknown; phone?: unknown } | null;
    if (!d)
        return null;
    return {
rating: d.rating != null ? Number(d.rating) : null,
reviews: d.num_reviews != null ? Number(d.num_reviews) : null,
ranking: d.ranking_data || null,
website: String(d.website || d.web_url || ''),
phone: String(d.phone || ''),
source: 'tripadvisor',
rawMeta: { location_id: locationId }
    };
}
export async function testTripadvisorKey() {
    const ad = adSnap();
syncConnFromS();
    const key = (((($('#connTripadvisorKey') as HTMLInputElement | null)?.value) || ad.c.tripadvisor || '').trim());
    if (!sbOnDirect() && !key) {
toast('Introduce la API Key de TripAdvisor', 'warn');
        return;
    }
setAiConnStatus('tripadvisor', 'Probando…', 'pill pill-media');
    try {

        let qTa = '';
        try {
            const zvTa = (ad.rz && ad.rz.zone) || '';
            const znTa = (typeof zvTa === 'string') ? zvTa : ((zvTa && (zvTa.city || zvTa.name)) || '');
            if (znTa)
qTa = 'hotel ' + znTa;
        }
        catch (eZ) {
            if (typeof safeCatch === "function")
safeCatch(eZ, "biz-intel");
        }
        if (!qTa) {
setAiConnStatus('tripadvisor', 'Sin zona', 'pill pill-media');
toast('TripAdvisor: configura una zona real para probar', 'warn');
            return;
        }
        const ta = await searchTripadvisor({ key: key, query: qTa, limit: 1 });
        
        if (!sbOnDirect()) setConnSlice({ tripadvisor: key });
        try {
persistDebounced();
        }
        catch (eP) {
            if (typeof safeCatch === "function")
safeCatch(eP, "biz-intel");
        }
setAiConnStatus('tripadvisor', 'OK', 'pill pill-alta');
toast('TripAdvisor OK · probe ' + qTa + (ta && ta.length ? (' · ' + ta.length + ' hit') : ''), 'ok', 'tripadvisor');
    }
    catch (e) {
setAiConnStatus('tripadvisor', 'Error', 'pill pill-baja');
toast('TripAdvisor: ' + errTextH(e) + ' · requiere Content API key', 'err');
    }
}

import { registerAct } from '../../lib/events';

import { safeCatch } from '../../lib/utils';

import { toast, $ } from '../../lib/dom';

import { persistDebounced } from '../../lib/persist';
registerAct('searchFoursquare', (...a: unknown[]) => searchFoursquare((a[0] ?? undefined) as _SearchOpts | undefined));
registerAct('searchYelp', (...a: unknown[]) => searchYelp((a[0] ?? undefined) as _SearchOpts | undefined));
registerAct('searchTripadvisor', (...a: unknown[]) => searchTripadvisor((a[0] ?? undefined) as _SearchOpts | undefined));
registerAct('enrichBrandfetch', (...a: unknown[]) => enrichBrandfetch(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined));
registerAct('enrichTripadvisorDetails', (...a: unknown[]) => enrichTripadvisorDetails(typeof a[0] === 'string' || typeof a[0] === 'number' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined));
registerAct('biCacheGet', (...a: unknown[]) => biCacheGet(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'number' ? a[1] : undefined));
registerAct('biCacheSet', (...a: unknown[]) => biCacheSet(typeof a[0] === 'string' ? a[0] : undefined, a[1]));
registerAct('biCacheKey', (...a: unknown[]) => biCacheKey(Array.isArray(a[0]) ? a[0] as unknown[] : undefined));
registerAct('biRateWait', (...a: unknown[]) => biRateWait(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'number' ? a[1] : undefined));
registerAct('testFoursquareKey', () => { void testFoursquareKey(); });
registerAct('testYelpKey', () => { void testYelpKey(); });
registerAct('testBrandfetchKey', () => { void testBrandfetchKey(); });
registerAct('testTripadvisorKey', () => { void testTripadvisorKey(); });
