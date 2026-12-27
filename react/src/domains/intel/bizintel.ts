import { normText as normTextDirect } from '../../lib/dom';
interface _RepEntry { rating?: number | null; reviews?: number | null; source?: string; ranking?: unknown }
interface _BizRep { google?: _RepEntry | null; yelp?: _RepEntry | null; tripadvisor?: _RepEntry | null }
interface _RepAgg { average: number | null; totalReviews: number; sources: Record<string, { rating: number; reviews: number; source: string }>; consistency: string }
export interface _BizContact { email?: string; name?: string; position?: string; confidence?: unknown; source?: string }
interface _SrcEntry { id?: string; rating?: number | null; reviews?: number | null; name?: string; domain?: string }
interface _BizRec {
id?: string; canonicalName?: string; name?: string; address?: string; formattedAddress?: string; location?: string;
city?: string; country?: string; lat?: number | null; lng?: number | null;
latitude?: number | null; lon?: number | null; longitude?: number | null;
phone?: string; website?: string; web?: string; domain?: string;
sector?: string; category?: string; primaryType?: string; industry?: string;
categories?: string[]; rating?: number | string | null; reviews?: number | string | null; employees?: number | string | null;
reputation?: _BizRep; sources?: Record<string, _SrcEntry>;
contacts?: _BizContact[]; social?: Record<string, string>; logo?: string; linkedin?: string;
mapsUri?: string; raw?: unknown; inPortfolio?: boolean;
provider?: string; source?: string; providerId?: string; placeId?: string;
signals?: unknown; enrichment?: Record<string, unknown>;

stage?: string; prob?: number | null; ratingAvg?: number | null;
opportunityReasons?: { id: string; label: string }[]; reputationAgg?: _RepAgg;
}
export interface _Canon extends _BizRec {
sources: Record<string, _SrcEntry>;
social: Record<string, string>; reputation: _BizRep; categories: string[]; contacts: _BizContact[];
rating?: number | null; reviews?: number | null;
}
export function biNormText(s?: unknown) {
    return normTextDirect(s == null ? '' : s, ' ').trim().replace(/\s+/g, ' ');
}
export function biNormDomain(raw?: unknown) {
    let s= String(raw == null ? "" : raw).trim().toLowerCase();
    if (!s)
        return "";
    if (s.indexOf("@") > 0)
s = s.split("@").pop() || "";
s = s.replace(/^https?:\/\//i, "").replace(/^\/\//, "");
s = s.split("/")[0].split("?")[0].split("#")[0];
s = s.replace(/:\d+$/, "").replace(/^www\./, "");
s = s.replace(/[^a-z0-9.-]/g, "");
    return s;
}
export function biNormPhone(raw?: unknown) {
    let d= String(raw == null ? "" : raw).replace(/\D+/g, "");
    if (d.length < 7)
        return "";
    if (d.length > 11 && d.charAt(0) === "0")
d = d.slice(1);
    return d.slice(-11);
}
export function biRoundCoord(n?: unknown, places?: unknown): number | null {
    const x = Number(n);
    if (!isFinite(x))
        return null;
    const p = Number(places ?? 4);
    const m = Math.pow(10, p);
    return Math.round(x * m) / m;
}

export function canonicalBusinessKey(rec?: unknown | null): string {
    if (!rec || typeof rec !== "object")
        return "";
    const r = rec as _BizRec;

    const pid = r.placeId ||
        (r.sources && r.sources.google && r.sources.google.id) ||
"";
    if (pid)
        return "pid:" + String(pid);
    if (r.sources?.osm?.id) return "osm:" + r.sources.osm.id;
    const lat = biRoundCoord(r.lat, 3);
    const lng = biRoundCoord(r.lng != null ? r.lng : r.lon, 3);
    const nm = biNormText(r.canonicalName || r.name || "");
    if (lat != null && lng != null && nm)
        return "geo:" + lat + "," + lng + "|" + nm;
    const city = biNormText(r.city || "");
    if (nm && city)
        return "nc:" + nm + "|" + city;
    if (nm)
        return "n:" + nm;

    const ph = biNormPhone(r.phone || "");
    if (ph)
        return "tel:" + ph;
    return "";
}
export function emptyCanonical(): _Canon {
    return {
id: "",
canonicalName: "",
name: "",
address: "",
city: "",
country: "",
lat: null,
lng: null,
phone: "",
website: "",
domain: "",
sector: "",
categories: [],
rating: null,
reviews: null,
reputation: { google: null, yelp: null, tripadvisor: null },
sources: {},
contacts: [],
social: {
instagram: "",
facebook: "",
linkedin: "",
tiktok: "",
youtube: ""
        },
logo: "",
employees: null,
linkedin: "",
signals: {},
enrichment: {},
inPortfolio: false,
provider: "",
providerId: ""
    };
}
export function normalizeProviderRecord(rec?: unknown | null): _Canon {
    const o: _Canon = emptyCanonical();
    if (!rec || typeof rec !== "object")
        return o;
    const r = rec as _BizRec;
    let prov= String(r.provider || r.source || "").toLowerCase();
    if (prov === "places")
prov = "google";
    if (prov === "cartera")
prov = "portfolio";
o.provider = prov;
o.providerId = String(r.providerId || r.placeId || r.id || "");
o.placeId = r.placeId || (prov === "google" ? o.providerId : "") || "";
o.name = String(r.name || "").trim();
o.canonicalName = o.name;
o.address = String(r.address || r.formattedAddress || "").trim();
o.city = String(r.city || "").trim();
o.country = String(r.country || "").trim();
o.lat = r.lat != null ? Number(r.lat) : r.latitude != null ? Number(r.latitude) : null;
    if (o.lat != null && !Number.isFinite(o.lat)) o.lat = null;
o.lng =
r.lng != null
? Number(r.lng)
: r.lon != null
? Number(r.lon)
: r.longitude != null
? Number(r.longitude)
: null;
    if (o.lng != null && !Number.isFinite(o.lng)) o.lng = null;
o.phone = String(r.phone || "").trim();
o.website = String(r.website || r.web || "").trim();
o.domain = biNormDomain(r.domain || o.website);
o.sector = String(r.sector || r.category || r.primaryType || r.industry || "").trim();
o.categories = Array.isArray(r.categories) ? r.categories.slice() : o.sector ? [o.sector] : [];
o.rating = r.rating != null && r.rating !== "" ? Number(r.rating) : null;
    if (o.rating != null && !isFinite(o.rating))
o.rating = null;
o.reviews = r.reviews != null && r.reviews !== "" ? Number(r.reviews) : null;
    if (o.reviews != null && !isFinite(o.reviews))
o.reviews = null;
o.employees = r.employees != null && r.employees !== "" ? r.employees : null;
o.linkedin = String(r.linkedin || "").trim();
o.logo = String(r.logo || "").trim();
o.mapsUri = String(r.mapsUri || "").trim();
o.inPortfolio = !!r.inPortfolio;
o.raw = r.raw || null;
    if (prov) {
o.sources[prov] = {
id: o.providerId,
rating: o.rating,
reviews: o.reviews,
name: o.name
        };
    }
    if (prov === "google" && (o.rating != null || o.reviews != null)) {
o.reputation.google = { rating: o.rating, reviews: o.reviews, source: "google" };
    }
    if (prov === "yelp" && (o.rating != null || o.reviews != null)) {
o.reputation.yelp = { rating: o.rating, reviews: o.reviews, source: "yelp" };
    }
    if (o.linkedin)
o.social.linkedin = o.linkedin;
o.contacts = Array.isArray(r.contacts) ? r.contacts.slice() : [];
o.id = canonicalBusinessKey(o) || (prov + ":" + (o.providerId || biNormText(o.name)));
    return o;
}
export function mergeBusinessRecords(a?: unknown | null, b?: unknown | null): _Canon {
    const base = normalizeProviderRecord(a);
    const other = normalizeProviderRecord(b);
    function pickStr(x?: unknown, y?: unknown): string {
        return (x && String(x).trim() ? x : y && String(y).trim() ? y : "") as string;
    }
    function pickNum(x?: unknown, y?: unknown): number | null {
        if (x != null && isFinite(Number(x)))
            return Number(x);
        if (y != null && isFinite(Number(y)))
            return Number(y);
        return null;
    }
    const out: _Canon = emptyCanonical();
out.name = pickStr(base.name, other.name);
out.canonicalName = out.name;
out.address = pickStr(base.address, other.address);
out.city = pickStr(base.city, other.city);
out.country = pickStr(base.country, other.country);
out.phone = pickStr(base.phone, other.phone);
out.website = pickStr(base.website, other.website);
out.domain = biNormDomain(out.domain || base.domain || other.domain || out.website);
out.sector = pickStr(base.sector, other.sector);
out.lat = pickNum(base.lat, other.lat);
out.lng = pickNum(base.lng, other.lng);
out.placeId = pickStr(base.placeId, other.placeId);
out.providerId = pickStr(base.providerId, other.providerId);
out.logo = pickStr(base.logo, other.logo);
out.linkedin = pickStr(base.linkedin, other.linkedin);
out.employees = base.employees != null ? base.employees : other.employees;
out.mapsUri = pickStr(base.mapsUri, other.mapsUri);
out.inPortfolio = !!(base.inPortfolio || other.inPortfolio);

    const br = base.reviews != null ? base.reviews : -1;
    const orr = other.reviews != null ? other.reviews : -1;
    if (br >= orr) {
out.rating = base.rating != null ? base.rating : other.rating;
out.reviews = base.reviews != null ? base.reviews : other.reviews;
    }
    else {
out.rating = other.rating != null ? other.rating : base.rating;
out.reviews = other.reviews != null ? other.reviews : base.reviews;
    }
out.categories = [];
    [base.categories, other.categories].forEach(function (arr) {
        (arr || []).forEach(function (c) {
            if (c && out.categories.indexOf(c) < 0)
out.categories.push(c);
        });
    });
out.sources = Object.assign({}, base.sources || {}, other.sources || {});
out.reputation = {
google: (base.reputation && base.reputation.google) || (other.reputation && other.reputation.google) || null,
yelp: (base.reputation && base.reputation.yelp) || (other.reputation && other.reputation.yelp) || null,
tripadvisor: (base.reputation && base.reputation.tripadvisor) ||
            (other.reputation && other.reputation.tripadvisor) ||
null
    };
    if (base.provider === "google" && base.rating != null) {
out.reputation.google = out.reputation.google || {
rating: base.rating,
reviews: base.reviews,
source: "google"
        };
    }
    if (other.provider === "google" && other.rating != null) {
out.reputation.google = out.reputation.google || {
rating: other.rating,
reviews: other.reviews,
source: "google"
        };
    }
    if (base.provider === "yelp" && base.rating != null) {
out.reputation.yelp = {
rating: base.rating,
reviews: base.reviews,
source: "yelp"
        };
    }
    if (other.provider === "yelp" && other.rating != null) {
out.reputation.yelp = {
rating: other.rating,
reviews: other.reviews,
source: "yelp"
        };
    }
    const socialOther: Record<string, string> = {};
    const otherSocial = other.social || {};
Object.keys(otherSocial).forEach(function (kSk: string) {
        const vSk = otherSocial[kSk];
        if (vSk !== '' && vSk != null)
socialOther[kSk] = vSk;
    });
out.social = Object.assign({}, base.social || {}, socialOther);
    if (out.linkedin && !out.social.linkedin)
out.social.linkedin = out.linkedin;
    const contacts: _BizContact[] = [];
    const seenEm: Record<string, boolean> = {};
    function addContacts(list?: _BizContact[]) {
        (list || []).forEach(function (c) {
            const em= String((c && c.email) || "")
                .trim()
                .toLowerCase();
            if (!em || seenEm[em])
                return;
seenEm[em] = true;
contacts.push(c);
        });
    }
addContacts(base.contacts);
addContacts(other.contacts);
out.contacts = contacts;
out.provider = Object.keys(out.sources).join("+") || base.provider || other.provider;
out.id = canonicalBusinessKey(out) || base.id || other.id;
out.signals = Object.assign({}, base.signals || {}, other.signals || {});
    return out;
}

export function _biSameBiz(hit?: unknown | null, b?: unknown | null): boolean {
    if (!hit || !b)
        return false;
    const hh = hit as _BizRec, bb = b as _BizRec;

    if (hh.placeId && bb.placeId) return hh.placeId === bb.placeId;
    for (const provider of Object.keys(hh.sources || {})) {
        const a = hh.sources?.[provider]?.id, c = bb.sources?.[provider]?.id;
        if (a && c) return a === c;
    }
    if (!biNormText(hh.name) || biNormText(hh.name) !== biNormText(bb.name)) return false;
    if (hh.city && bb.city && biNormText(hh.city) !== biNormText(bb.city)) return false;
    const coords = [hh.lat, hh.lng, bb.lat, bb.lng];
    if (coords.every((v) => typeof v === 'number' && Number.isFinite(v))) {
        return Math.abs(hh.lat! - bb.lat!) < 0.0005 && Math.abs(hh.lng! - bb.lng!) < 0.0005;
    }
    const address = biNormText(hh.address || hh.formattedAddress || hh.location);
    const otherAddress = biNormText(bb.address || bb.formattedAddress || bb.location);
    return !!address && address === otherAddress;

}
export function dedupeBusinessRecords(list?: unknown | null): _Canon[] {
    const map: Record<string, _Canon> = {};
    const order: string[] = [];
    ((list as _BizRec[] | null) || []).forEach(function (raw) {
        const n = normalizeProviderRecord(raw);
        const key = canonicalBusinessKey(n) || n.id || "row:" + order.length;
        if (map[key]) {
map[key] = mergeBusinessRecords(map[key], n);
        }
        else {
map[key] = n;
order.push(key);
        }
    });
    return order.map(function (k: string) {
        return map[k];
    });
}
export function aggregateReputation(business?: unknown | null): _RepAgg {
    const b = (business || {}) as _BizRec;
    const rep = (b.reputation || {}) as Record<string, _RepEntry>;
    const sources: Record<string, { rating: number; reviews: number; source: string }> = {};
    let totalReviews = 0;
    let weighted = 0;
    let weight = 0;
    (["google", "yelp", "tripadvisor"] as const).forEach(function (k) {
        const s = rep[k];
        if (!s || s.rating == null || !isFinite(Number(s.rating)))
            return;
        const r = Number(s.rating);
        const n = s.reviews != null && isFinite(Number(s.reviews)) ? Number(s.reviews) : 0;
sources[k] = { rating: r, reviews: n, source: k };
totalReviews += n;
        const w = Math.max(1, n);
weighted += r * w;
weight += w;
    });
    const avg = weight ? Math.round((weighted / weight) * 100) / 100 : null;
    const vals = Object.keys(sources).map(function (k: string) {
        return sources[k].rating;
    });
    let consistency = "unknown";
    if (vals.length >= 2) {
        const max = Math.max.apply(null, vals);
        const min = Math.min.apply(null, vals);
consistency = max - min >= 1.0 ? "inconsistent" : "aligned";
    }
    else if (vals.length === 1) {
consistency = "single";
    }
    return {
average: avg,
totalReviews: totalReviews,
sources: sources,
consistency: consistency
    };
}

export function opportunitySignals(business?: unknown | null) {
    const b = normalizeProviderRecord(business);
    const reasons = [];
    if (!b.website && !b.domain) {
reasons.push({ id: "noWebsite", label: "Sin web detectada" });
    }
    if (!b.phone) {
reasons.push({ id: "noPhone", label: "Sin teléfono" });
    }
    if (b.reviews != null && b.reviews >= 50) {
reasons.push({ id: "volumeReviews", label: "Volumen de reseñas" });
    }
    if (b.rating != null && b.rating > 0 && b.rating < 4.0) {
reasons.push({ id: "lowRating", label: "Rating mejorable" });
    }
    if (b.rating != null && b.rating >= 4.4 && b.reviews != null && b.reviews >= 30) {
reasons.push({ id: "strongRep", label: "Buena reputación local" });
    }
    const agg = aggregateReputation(b);
    if (agg.consistency === "inconsistent") {
reasons.push({ id: "repGap", label: "Reputación inconsistente entre fuentes" });
    }
    if (b.employees != null && Number(b.employees) >= 5 && Number(b.employees) <= 200) {
reasons.push({ id: "smeSize", label: "Tamaño empresa abordable" });
    }
    return { reasons: reasons, reputation: agg };
}
export function sourceChips(rec?: unknown | null): string[] {
    const n = normalizeProviderRecord(rec);
    let keys = Object.keys(n.sources || {});
    if (!keys.length && n.provider)
keys = String(n.provider).split("+").filter(Boolean);
    return keys.map(function (k: string) {
        return k.charAt(0).toUpperCase() + k.slice(1);
    });
}
