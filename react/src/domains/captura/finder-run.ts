import type { ActName } from '../../lib/actNames';
import { getBiz, syncBizFromS } from '../../store/slices/biz';
import { syncConnFromS } from '../../store/slices/conn';
import { getRadar, syncRadarFromS } from '../../store/slices/radar';
import {
getClfGen, setClfGenSlice, setClfLastResultsSlice, setClfResultsSlice,
getClfLastResults, syncClfLastResultsFromS,
} from '../../store/slices/misc';

import { resolveAct } from '../../lib/events';

function renderBizIntelProfile(rec: unknown): void {
  try {
    const f = resolveAct('renderBizIntelProfile');
    if (typeof f === 'function') f(rec);
  } catch { /* sin intel: noop */ }
}

import { safeCatch as safeCatchDirect, errText as errTextH } from '../../lib/utils';
import { accessKeyForData as accessKeyForDataDirect } from '../../lib/access';
import { sbOn as sbOnDirect } from '../../lib/prov-fetch';

import { googleTextSearch as googleTextSearchData } from '../sistema/misc';
function googleTextSearchDirect(...a: [apiKey?: string, textQuery?: string, lat?: number | null, lng?: number | null, radiusM?: number | null]): Promise<unknown[]> {
  return googleTextSearchData(...a);
}

function apiApolloOrgSearchDirect(...a: unknown[]): Promise<unknown[]> {
  try {
    const f = resolveAct('apiApolloOrgSearch');
    if (typeof f === 'function') return f(...a) as Promise<unknown[]>;
  } catch { /* sin vista */ }
  return Promise.resolve([]);
}
import { dedupeBusinessRecords as dedupeBusinessRecordsDirect } from '../intel/bizintel';
import type { BizItem } from '../../store/slices/biz';
import { sortByReal as sortByRealDirect } from '../sistema/bizpred';
import { jobStart as jobStartDirect, jobDone as jobDoneDirect, jobFail as jobFailDirect } from '../../lib/jobs';

function adpFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* */ }
  return null;
}
function searchFoursquareDirect(...a: unknown[]): Promise<unknown[]> {
  const f = adpFn('searchFoursquare');
  return f ? f(...a) as Promise<unknown[]> : Promise.resolve([]);
}
function searchYelpDirect(...a: unknown[]): Promise<unknown[]> {
  const f = adpFn('searchYelp');
  return f ? f(...a) as Promise<unknown[]> : Promise.resolve([]);
}
function searchTripadvisorDirect(...a: unknown[]): Promise<unknown[]> {
  const f = adpFn('searchTripadvisor');
  return f ? f(...a) as Promise<unknown[]> : Promise.resolve([]);
}

function safe(e: unknown, ctx = 'finder'): void {
  try {
safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

interface _GPlace { displayName?: { text?: string }; name?: string; nationalPhoneNumber?: string; internationalPhoneNumber?: string; websiteUri?: string; formattedAddress?: string; id?: string; rating?: number; userRatingCount?: number; googleMapsUri?: string; location?: { latitude?: number; longitude?: number }; primaryType?: string }

function bizList(): BizItem[] {
syncBizFromS();
  const b = getBiz();
  return Array.isArray(b) ? b : [];
}

export function runLocal(q: string, city: string, biz?: BizItem[]): unknown[] {
  const list = Array.isArray(biz) ? biz : bizList();
  const ql = String(q || '').toLowerCase();
  const cl = String(city || '').toLowerCase();
  return list.filter((b) => {
    const blob = ((b.name || '') + ' ' + (b.city || '') + ' ' + (b.sector || '') + ' ' + (b.phone || '') + ' ' + (b.website || '')).toLowerCase();
    if (ql && blob.indexOf(ql) < 0) return false;
    if (cl && String(b.city || '').toLowerCase().indexOf(cl) < 0) return false;
    return true;
  }).slice(0, 30).map((b) => ({
source: 'cartera', id: b.id, name: b.name, city: b.city, country: b.country,
phone: b.phone, website: b.website, rating: b.rating, reviews: b.reviews,
prob: null, inPortfolio: true,
  }));
}

export async function runPlaces(q: string, city: string): Promise<unknown[]> {
syncConnFromS();
  const key = accessKeyForDataDirect('places');
  if (!sbOnDirect() && !key) throw new Error('Sin Google Places en Conectar');
  const text = q + (city ? ' en ' + city : '');
  const places = await googleTextSearchDirect(key, text, null, null, null);
  const biz = bizList();
  return ((places || []) as _GPlace[]).map((p: _GPlace) => {
    const name = (p.displayName && p.displayName.text) || p.name || '';
    const phone = p.nationalPhoneNumber || p.internationalPhoneNumber || '';
    const website = p.websiteUri || '';
    const addr = p.formattedAddress || '';
    const pid = p.id || (p.name && String(p.name).replace('places/', '')) || '';
    const exists = biz.some((b) => !!pid && b.placeId === pid);
    return {
source: 'places', placeId: pid, name, address: addr, city: city || '',
phone, website, rating: p.rating ?? null, reviews: p.userRatingCount ?? null,
mapsUri: p.googleMapsUri || '', lat: p.location && p.location.latitude,
lng: p.location && p.location.longitude, primaryType: p.primaryType || '',
inPortfolio: exists, raw: p,
    };
  });
}

export async function runApollo(q: string): Promise<unknown[]> {
syncConnFromS();
  const key = accessKeyForDataDirect('apollo').trim();
  if (!sbOnDirect() && !key) throw new Error('Sin Apollo en Conectar → Datos');
  return apiApolloOrgSearchDirect(q, key);
}

export function dedupeRows(rows: unknown[]): unknown[] {
  try {
    return dedupeBusinessRecordsDirect(rows);
  } catch (e) {
safe(e);
  }
  const seen: Record<string, number> = {};
  const u: unknown[] = [];
  ((rows || []) as { name?: string; city?: string }[]).forEach((r) => {
    const k = ((r.name || '') + '|' + (r.city || '')).toLowerCase();
    if (seen[k]) return;
seen[k] = 1;
u.push(r);
  });
  return u;
}

export function sortRowsReal(rows: unknown[]): unknown[] {
  try {
    return sortByRealDirect(rows as { reviews?: number | null }[]);
  } catch (e) {
safe(e);
  }
  return ((rows || []) as { reviews?: number }[]).slice().sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
}

export function statusText(rows: unknown[], errors: string[]): string {
  return rows.length + ' resultados' + (errors.length ? ' · avisos: ' + errors.join(' · ') : '');
}

export interface FinderRun {
stale: boolean;
rows: unknown[];
errors: string[];
fatal?: string;
}

export async function runFinder(q: string, city: string, src: string): Promise<FinderRun> {
  const s = src || 'places';
setClfGenSlice((getClfGen() || 0) + 1);
  const myGen = getClfGen();
  const job = jobStartDirect('Client Finder · ' + String(q || '').slice(0, 24), { view: 'radar' });
  let rows: unknown[] = [];
  const errors: string[] = [];
  try {
    if (s === 'cartera' || s === 'all' || s === 'auto') {
rows = rows.concat(runLocal(q, city));
    }
    if (s === 'places' || s === 'all' || s === 'auto' || s === 'discovery') {
      try {
rows = rows.concat(await runPlaces(q, city));
      } catch (e) {
errors.push('Places: ' + (errTextH(e)));
      }
    }
    if (s === 'apollo' || s === 'all' || s === 'auto') {
      try {
rows = rows.concat(await runApollo(q + (city ? ' ' + city : '')));
      } catch (e) {
errors.push('Apollo: ' + (errTextH(e)));
      }
    }
    if (s === 'foursquare' || s === 'all' || s === 'auto' || s === 'discovery') {
      try {
rows = rows.concat(await searchFoursquareDirect({ query: q, near: city || q, limit: 20, city }));
      } catch (e) {
errors.push('Foursquare: ' + (errTextH(e)));
      }
    }
    if (s === 'tripadvisor' || s === 'all' || s === 'auto') {
      try {
rows = rows.concat(await searchTripadvisorDirect({ query: q + (city ? ' ' + city : ''), city }));
      } catch (e) {
errors.push('TripAdvisor: ' + (errTextH(e)));
      }
    }
    if (s === 'yelp' || s === 'all' || s === 'auto') {
      try {
rows = rows.concat(await searchYelpDirect({ term: q, location: city || q, limit: 20, city }));
      } catch (e) {
errors.push('Yelp: ' + (errTextH(e)));
      }
    }
rows = dedupeRows(rows);
rows = sortRowsReal(rows);
    if (getClfGen() !== myGen) return { stale: true, rows: [], errors: [] };
setClfLastResultsSlice(rows);
setClfResultsSlice(rows);
    if (job) {
      try {
jobDoneDirect(job, rows.length + ' únicos');
      } catch (e) {
safe(e);
      }
    }
    return { stale: false, rows, errors };
  } catch (e) {
    if (job) {
      try {
jobFailDirect(job, errTextH(e, 'error'));
      } catch (e2) {
safe(e2);
      }
    }
    return { stale: false, rows: [], errors: [], fatal: errTextH(e) };
  }
}

export function radarCityGuess(): string {
syncRadarFromS();
  const r= getRadar() || {};
  const z = r.zone;
  if (z) return z;
  return '';
}

export function openProfile(i: string | number): boolean {
syncClfLastResultsFromS();
  const idx = parseInt(String(i), 10);
  const rows = getClfLastResults() || [];
  if (!rows[idx]) return false;

  try {
renderBizIntelProfile(rows[idx]);
  } catch (e) {
safe(e);
    return false;
  }
  return true;
}
