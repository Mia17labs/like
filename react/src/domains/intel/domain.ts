import { canonicalBusinessKey, normalizeProviderRecord, mergeBusinessRecords } from './bizintel';
import { osmSector, typeLabel } from '../captura/geotypes';
import { haversineKm } from '../captura/geo';
import { cityGet } from '../captura/city-parts';

import { currentUser } from '../sistema/auth-run';

import { validateBizAddressAsync } from '../captura/ds-async';
import { getBiz, setBizSlice, syncBizFromS } from '../../store/slices/biz';
import type { BizItem, BizSignals } from '../../store/slices/biz';
import { openPlaceCardUi } from '../../store/slices/placeCardUi';

import { getMapCountry } from '../../store/slices/mapCountry';
import { getMarket } from '../../store/slices/market';

export function recalc() {
    /* */
}
export function visible() {
    try {
syncBizFromS();
    } catch { /* noop */ }
    const mc = getMapCountry(), mk = getMarket();
    const m = mc && mc !== 'ALL' ?
mc :
mk && mk !== 'ALL' ?
mk :
'ALL';
    const list = getBiz() || [];
    return m === 'ALL' ? list.slice() : list.filter(function (b: BizItem) {
        return b.country === m;
    });
}

export function bizById(id: string | null | undefined) {
    if (!id) return null;

    try {
syncBizFromS();
    } catch { /* noop */ }
    return (getBiz() || []).find(function (b: BizItem) {
        return b.id === id;
    }) || null;
}
export function stats() {
    const l = visible();
    const n = l.length;
    const rated = l.filter(function (b: BizItem) { return (b.rating || 0) > 0; });
    const ratingAvg = n ? Math.round(rated.length ? rated.reduce(function (a: number, b: BizItem) {
        return a + (b.rating || 0);
    }, 0) / rated.length * 10 : 10) / 10 : 0;
    return {
n: n,
ratingAvg: ratingAvg,
prob: ratingAvg, 
mrrPot: l.filter(function (b: BizItem) { return b.stage === 'ganado'; }).reduce(function (a: number, b: BizItem) {
            return a + (b.mrr || 0);
        }, 0),
    };
}

export function assignOwnerToNewBiz(b: BizItem | null) {
    if (!b)
        return b;
    try {
        const u = typeof currentUser === 'function' ? currentUser() : null;
        if (u && u.active && (u.role === 'comercial' || u.role === 'agent')) {
b.ownerId = u.id;
b.ownerName = u.name || u.email || '';
        }
        else if (!b.ownerId) {
b.ownerId = '';
b.ownerName = '';
        }
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'domain');
    }
    return b;
}
export function baseBiz(city: string, c?: Array<string | number> | null): BizItem & { signals: BizSignals } {

    const cc = c || [];
    return {
id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36),
city: city,
country: (cc[0] || '') as string,
reviews: null,
rating: null,
dist: 0,
phone: '',
priceLevel: 0,
openNow: null,
mapsUri: '',
businessStatus: '',
source: 'osm',
signals: {
resenas: null,
cercania: null,
ficha: null,
social: null,
demanda: null
        },
stage: 'nuevo',
lang: (c && c[0]) === 'IT' ? 'it' : 'es',
setup: 0,
mrr: 0,
counted: false,
prob: null, 
ratingAvg: null,
ownerId: '',
ownerName: ''
    };
}
export interface OsmElement {
type?: string;
id?: number | string;

tags?: Record<string, string | undefined>;
lat?: number;
lon?: number;
center?: { lat?: number; lon?: number };
}
function coordinate(value: number | undefined, limit: number): number | null {
    return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= limit ? value : null;
}
export function mkBizFromOSM(el: OsmElement, city: string) {
    const c = cityGet(city), t = el.tags || {};
    const b = baseBiz(city, c);
Object.assign(b, {
name: t.name || t['name:es'] || t['name:it'] || 'Comercio',
sector: osmSector(t),
lat: coordinate(el.lat ?? el.center?.lat, 90),
lng: coordinate(el.lon ?? el.center?.lon, 180),
sources: el.type && el.id != null ? { osm: { id: el.type + ":" + el.id } } : {},
phone: t.phone || t['contact:phone'] || t['contact:mobile'] || t['contact:whatsapp'] || '',
email: t.email || t['contact:email'] || ''
    });
b.dist = (c && c[1] != null && b.lat != null && b.lng != null) ? Math.round(haversineKm(b.lat, b.lng, Number(c[1]), Number(c[2])) * 10) / 10 : null;
b.signals.cercania = null; 
    return assignOwnerToNewBiz(b);
}
export function mkBizFromCanonical(rec: unknown, city: string) {
    const c = cityGet(city) || null; 
    const n = normalizeProviderRecord(rec);
    const b = baseBiz(city, c);
Object.assign(b, {
source: n.provider || n.source || 'import',
name: n.name || 'Comercio',
sector: n.sector || (n.categories && n.categories[0]) || '',
lat: n.lat,
lng: n.lng,
reviews: n.reviews ?? null,
rating: n.rating ?? null,
phone: n.phone || '',
website: n.website || '',
placeId: n.placeId || n.providerId || '',
mapsUri: n.mapsUri || '',
sources: n.sources || {},
reputation: n.reputation || {},
social: n.social || {},
logo: n.logo || '',
employees: n.employees,
linkedin: n.linkedin || ''
    });
    if (b.lat != null && b.lng != null && c && c[1] != null) {
b.dist = Math.round(haversineKm(b.lat, b.lng, c[1], c[2]) * 10) / 10;
b.signals.cercania = null; 
    }
    return assignOwnerToNewBiz(b);
}
export interface GooglePlace {
id?: string;
rating?: number;
userRatingCount?: number;
currentOpeningHours?: { periods?: unknown[]; openNow?: boolean; weekdayDescriptions?: string[] };
photos?: unknown[];
nationalPhoneNumber?: string;
internationalPhoneNumber?: string;
formattedAddress?: string;
displayName?: { text?: string };
primaryType?: string;
primaryTypeDisplayName?: { text?: string };
location?: { latitude?: number; longitude?: number };
priceLevel?: string;
googleMapsUri?: string;
businessStatus?: string;
reservable?: boolean;
types?: string[];
  websiteUri?: string;
  editorialSummary?: { text?: string };
  reviews?: unknown[];
}
export function mkBizFromGoogle(place: GooglePlace, city: string) {
    const c = cityGet(city);
    const b = baseBiz(city, c);
    const rating = place.rating ?? null, reviews = place.userRatingCount ?? null;
    const hasHours = !!(place.currentOpeningHours && place.currentOpeningHours.periods && place.currentOpeningHours.periods.length);
    const photos = (place.photos && place.photos.length) || 0;
    const completeness = (hasHours ? 1 : 0) + (photos > 0 ? 1 : 0) + (place.nationalPhoneNumber ? 1 : 0) + (place.formattedAddress ? 1 : 0) + (rating != null && rating > 0 ? 1 : 0);
Object.assign(b, {
source: 'google',

placeId: place.id || '',
name: (place.displayName && place.displayName.text) || 'Comercio',
sector: typeLabel(place.primaryType, place.primaryTypeDisplayName && place.primaryTypeDisplayName.text),
lat: place.location && place.location.latitude,
lng: place.location && place.location.longitude,
reviews: reviews,
rating: rating,
phone: place.nationalPhoneNumber || place.internationalPhoneNumber || '',
priceLevel: ({
PRICE_LEVEL_FREE: 0,
PRICE_LEVEL_INEXPENSIVE: 1,
PRICE_LEVEL_MODERATE: 2,
PRICE_LEVEL_EXPENSIVE: 3,
PRICE_LEVEL_VERY_EXPENSIVE: 4
        } as Record<string, number>)[place.priceLevel ?? ''] || 0,
openNow: hasHours ? !!(place.currentOpeningHours?.openNow) : null,
mapsUri: place.googleMapsUri || '',
businessStatus: place.businessStatus || '',
reservable: place.reservable === true,
primaryType: place.primaryType || '',
types: place.types || [],
        hours: (place.currentOpeningHours?.weekdayDescriptions || []).join(' · '),
        photos: place.photos || [],
        editorialSummary: (place.editorialSummary && place.editorialSummary.text) || '',
        internationalPhone: place.internationalPhoneNumber || '',
        websiteUri: place.websiteUri || ''
    });
    if (c && c[1] != null) {
b.dist = Math.round(Math.sqrt(Math.pow((b.lat as number) - c[1], 2) + Math.pow((b.lng as number) - c[2], 2)) * 1110) / 10;
    }
b.signals.cercania = null; 
b.signals.resenas = rating != null && reviews != null ? clamp(Math.round(rating / 5 * 55 + Math.min(reviews, 150) / 150 * 45), 3, 98) : null;

b.signals.ficha = completeness;
b.signals.social = null; 
b.signals.demanda = null; 
    return assignOwnerToNewBiz(b);
}
export function mkBizManual(city: string, data: { name?: string; sector?: string; phone?: string; rating?: number; reviews?: number; address?: string }) {
    const c = cityGet(city);
    const b = baseBiz(city, c);

Object.assign(b, {
source: 'google-manual',
name: data.name,
sector: data.sector || 'Comercio',
phone: data.phone || '',
rating: data.rating ?? null,
reviews: data.reviews ?? null,
lat: null,  
lng: null
    });
b.dist = null;  
b.signals.cercania = null; 
b.signals.resenas = b.rating != null && b.reviews != null ? clamp(Math.round((b.rating / 5 * 55) + Math.min(b.reviews, 150) / 150 * 45), 3, 98) : null;
b.signals.ficha = null; 
b.signals.social = null; 
b.signals.demanda = null; 

    if (data.address) {
b.address = data.address;
            void validateBizAddressAsync(b);
    }
    return assignOwnerToNewBiz(b);
}
export function dedupeCartera() {
    try {
        if (!confirm('¿Eliminar negocios duplicados de la cartera? Esta acción no se puede deshacer.'))
            return;
    }
    catch (eC) {
        if (typeof safeCatch === "function")
safeCatch(eC, "domain");
    }

    try {
syncBizFromS();
    } catch { /* noop */ }
    const seen: Record<string, BizItem> = {};
    const kept: BizItem[] = [];
    let removed = 0;
    (getBiz() || []).forEach((b: BizItem) => {
        const key = (canonicalBusinessKey(b)) ||
            (normTextDirect(b.name || '', '') + '|' + (b.city || ''));
        if (seen[key]) {
            const prev = seen[key];
            {
                const merged = mergeBusinessRecords(prev, b);

merged.stage = prev.stage || b.stage;
merged.prob = null; 
merged.ratingAvg = null;
merged.id = prev.id || b.id;
                const idx = kept.indexOf(prev);
                if (idx >= 0)
kept[idx] = Object.assign({}, prev, merged, { id: prev.id || b.id, stage: prev.stage || b.stage }) as BizItem;

seen[key] = merged as BizItem;
                if (idx >= 0)
seen[key] = kept[idx];
            }
removed++;
        }
        else {
seen[key] = b;
kept.push(b);
        }
    });
setBizSlice(kept);
recalc();
persistDebounced();

    { const f = resolveAct('renderAll'); if (typeof f === 'function') f(); }

    const nl = (getBiz() || []).length;
toast(removed ? ('Duplicados eliminados: ' + removed + ' · Cartera: ' + nl + ' negocios') : ('Sin duplicados · ' + nl + ' negocios'));
}

import { registerAct, resolveAct } from '../../lib/events';

import { safeCatch } from '../../lib/utils';

import { clamp, toast, normText as normTextDirect } from '../../lib/dom';

import { persistDebounced } from '../../lib/persist';
registerAct('bizById', (...a: unknown[]) => bizById(typeof a[0] === 'string' ? a[0] : ''));
registerAct('openPlaceCard', (...a: unknown[]) => {
  openPlaceCardUi((a[0] ?? null) as BizItem | null);
});
registerAct('recalc', () => { recalc(); });
registerAct('stats', () => stats());
registerAct('baseBiz', (...a: unknown[]) => baseBiz(typeof a[0] === 'string' ? a[0] : '', (a[1] ?? null) as Array<string | number> | null));
registerAct('assignOwnerToNewBiz', (...a: unknown[]) => assignOwnerToNewBiz((a[0] ?? null) as BizItem | null));
registerAct('mkBizFromGoogle', (...a: unknown[]) => mkBizFromGoogle((a[0] ?? {}) as GooglePlace, typeof a[1] === 'string' ? a[1] : ''));
registerAct('mkBizManual', (...a: unknown[]) => mkBizManual(typeof a[0] === 'string' ? a[0] : '', (a[1] ?? {}) as { name?: string; sector?: string; phone?: string; rating?: number; reviews?: number; address?: string }));
registerAct('dedupePortfolio', () => { dedupeCartera(); });
