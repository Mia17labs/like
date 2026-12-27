import type { ActName } from '../../lib/actNames';
import {
normalizeProviderRecord, dedupeBusinessRecords, aggregateReputation,
opportunitySignals, _biSameBiz, biNormDomain, mergeBusinessRecords,
} from './bizintel';
import type { _Canon, _BizContact } from './bizintel';

import {
runClientFinderPlaces,
runClientFinderApollo,
apiApolloOrg,
apiClearbitCompany,
} from '../captura/finder';

import { errText as errTextH } from '../../lib/utils';

import { syncConnFromS } from '../../store/slices/conn';
import { accessKeyForData as accessKeyForDataDirect } from '../../lib/access';
import { getBiz, syncBizFromS } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { getClfLastResults, syncClfLastResultsFromS } from '../../store/slices/misc';

import { toast as toastDirect } from '../../lib/dom';
import { safeCatch as safeCatchDirect } from '../../lib/utils';

import { resolveAct } from '../../lib/events';
function adpFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* */ }
  return null;
}
function biRateWaitDirect(...a: unknown[]): unknown {
  const f = adpFn('biRateWait');
  return f ? f(...a) : undefined;
}
function biCacheGetDirect(...a: unknown[]): unknown {
  const f = adpFn('biCacheGet');
  return f ? f(...a) : undefined;
}
function biCacheSetDirect(...a: unknown[]): unknown {
  const f = adpFn('biCacheSet');
  return f ? f(...a) : undefined;
}
function biCacheKeyDirect(...a: unknown[]): unknown {
  const f = adpFn('biCacheKey');
  return f ? f(...a) : undefined;
}
function searchFoursquareDirect(...a: unknown[]): unknown {
  const f = adpFn('searchFoursquare');
  return f ? f(...a) : undefined;
}
function searchYelpDirect(...a: unknown[]): unknown {
  const f = adpFn('searchYelp');
  return f ? f(...a) : undefined;
}
function searchTripadvisorDirect(...a: unknown[]): unknown {
  const f = adpFn('searchTripadvisor');
  return f ? f(...a) : undefined;
}
function enrichTripadvisorDetailsDirect(...a: unknown[]): unknown {
  const f = adpFn('enrichTripadvisorDetails');
  return f ? f(...a) : undefined;
}
function enrichBrandfetchDirect(...a: unknown[]): unknown {
  const f = adpFn('enrichBrandfetch');
  return f ? f(...a) : undefined;
}
import { hunterDomainSearch as hunterDomainSearchDirect } from './enrich-run';
import { jobStart as jobStartDirect, jobProgress as jobProgressDirect, jobDone as jobDoneDirect } from '../../lib/jobs';
import { sortByReal as sortByRealDirect } from '../sistema/bizpred';

interface _DiscoverEntry { ok: boolean; count: number; error?: string }
interface _DiscoverResult { results: _Canon[]; report: Record<string, _DiscoverEntry>; totalRaw: number; totalUnique: number }
interface _TaDetails { rating?: number | null; reviews?: number | null; ranking?: unknown; phone?: string; website?: string }
interface _Brand { domain?: string; name?: string; logo?: string; icon?: string; colors?: string[]; social?: Record<string, string> }

async function rateWait(provider: string, ms: number): Promise<void> {
  try {
    await biRateWaitDirect(provider, ms);
  } catch (e) {
safeCatchDirect(e, 'bizintel');
  }
}

function cacheGet(key: string, ttl: number) {
  try {
    return biCacheGetDirect(key, ttl);
  } catch (e) {
safeCatchDirect(e, 'bizintel');
    return null;
  }
}

function cacheSet(key: string, val: unknown): void {
  try {
biCacheSetDirect(key, val);
  } catch (e) {
safeCatchDirect(e, 'bizintel');
  }
}

function cacheKey(parts: unknown[]): string {
  try {
    return biCacheKeyDirect(parts) as string;
  } catch (e) {
safeCatchDirect(e, 'bizintel');
  }
  return parts.join('|');
}

export interface DiscoverOpts {
providers?: string[];
jobId?: string;
query?: string;
city?: string;
lat?: number;
lng?: number;
radius?: number;
cacheTtl?: number;
limit?: number;
}
export async function discoverBusinessesData(opts?: DiscoverOpts): Promise<_DiscoverResult> {
  const o = opts || {};
  const providers: string[] = o.providers || ['google', 'foursquare', 'osm'];
  let out: _Canon[] = [];
  const report: Record<string, _DiscoverEntry> = {};
  const job = o.jobId || null;
async function run(name: string, fn: () => unknown): Promise<void> {
    if (providers.indexOf(name) < 0) return;
    try {
      await rateWait(name, 300);
      if (job) {
        try {
jobProgressDirect(job, null, name + '…');
        } catch (e) {
safeCatchDirect(e, 'bizintel');
        }
      }
      const rows = (await fn()) as _Canon[];
report[name] = { ok: true, count: (rows || []).length };
out = out.concat(rows || []);
    } catch (e) {
report[name] = { ok: false, count: 0, error: errTextH(e) };
    }
  }
  const q = o.query || '';
  const city = o.city || '';
  const lat = o.lat;
  const lng = o.lng;
  const radius = o.radius || 5000;
  const ck: string = cacheKey(['discover', providers.join(','), q, city, lat, lng, radius]);
  const cached = cacheGet(ck, o.cacheTtl || 8 * 60 * 1000) as _DiscoverResult | null;
  if (cached) return cached;
  if (providers.indexOf('google') >= 0 && q) {
    await run('google', () => runClientFinderPlaces(q, city));
  }
  if (providers.indexOf('foursquare') >= 0) {
    await run('foursquare', () => searchFoursquareDirect({ query: q || undefined, near: city || undefined, lat, lng, radius, limit: o.limit || 25, city }));
  }
  if (providers.indexOf('yelp') >= 0) {
    await run('yelp', () => searchYelpDirect({ term: q || 'business', location: city || q, lat, lng, radius, limit: o.limit || 20, city }));
  }
  if (providers.indexOf('tripadvisor') >= 0 && q) {
    await run('tripadvisor', () => searchTripadvisorDirect({ query: q + (city ? ' ' + city : ''), lat, lng, city }));
  }
  if (providers.indexOf('apollo') >= 0 && q) {
    await run('apollo', () => runClientFinderApollo(q + (city ? ' ' + city : '')));
  }
  const unique = dedupeBusinessRecords(out);
  let results = unique;
  try {
results = sortByRealDirect(unique);
  } catch (e) {
safeCatchDirect(e, 'bizintel');
  }
  const result = { results, report, totalRaw: out.length, totalUnique: unique.length };
cacheSet(ck, result);
  return result;
}

export interface EnrichOpts {
reputation?: boolean;
yelp?: boolean;
tripadvisor?: boolean;
company?: boolean;
apollo?: boolean;
clearbit?: boolean;
brand?: boolean;
brandfetch?: boolean;
contacts?: boolean;
hunter?: boolean;
jobId?: string;
cacheTtl?: number;
limit?: number;
}
export async function enrichBusinessesData(list?: BizItem[], opts?: EnrichOpts): Promise<{ results: _Canon[]; errors: string[] }> {
  const o = opts || {};
  const wantRep = o.reputation !== false && (o.reputation || o.yelp || o.tripadvisor);
  const wantCompany = !!(o.company || o.apollo || o.clearbit || o.brand);
  const wantContacts = !!(o.contacts || o.hunter);
  const wantBrand = !!(o.brand || o.brandfetch);
syncConnFromS();
  const items = (list || []).map((r) => normalizeProviderRecord(r));
  const job = o.jobId || jobStartDirect('Enrich · ' + items.length, { view: 'mapa' });
  const errors: string[] = [];
  for (let i = 0; i < items.length; i++) {
    let b = items[i];
    if (job) {
      try {
jobProgressDirect(job, Math.round(((i + 1) / Math.max(1, items.length)) * 100), b.name || String(i + 1));
      } catch (e) {
safeCatchDirect(e, 'bizintel');
      }
    }
    try {
      if (wantRep && o.yelp !== false && accessKeyForDataDirect('yelp') && b.name) {
        try {
          await rateWait('yelp', 400);
          const yrows = (await searchYelpDirect({ term: b.name, location: b.city || b.address || 'Spain', limit: 3, city: b.city })) as _Canon[];
          if (yrows && yrows[0] && _biSameBiz(yrows[0], b)) {
b = mergeBusinessRecords(b, yrows[0]);
            if (yrows[0].rating != null) {
b.reputation = b.reputation || {};
b.reputation.yelp = { rating: yrows[0].rating, reviews: yrows[0].reviews, source: 'yelp' };
            }
          }
        } catch (eY) {
errors.push('Yelp: ' + (errTextH(eY)));
        }
      }
      if (wantRep && o.tripadvisor !== false && accessKeyForDataDirect('tripadvisor') && b.name) {
        try {
          const trows = (await searchTripadvisorDirect({ query: b.name + (b.city ? ' ' + b.city : ''), city: b.city })) as _Canon[];
          if (trows && trows[0] && trows[0].providerId && _biSameBiz(trows[0], b)) {
            const d = (await enrichTripadvisorDetailsDirect(trows[0].providerId)) as _TaDetails | null;
            if (d) {
b.reputation = b.reputation || {};
b.reputation.tripadvisor = { rating: d.rating, reviews: d.reviews, ranking: d.ranking, source: 'tripadvisor' };
              if (d.rating != null) b.rating = b.rating != null ? b.rating : d.rating;
              if (d.reviews != null) b.reviews = b.reviews != null ? b.reviews : d.reviews;
              if (d.phone && !b.phone) b.phone = d.phone;
              if (d.website && !b.website) b.website = d.website;
b.sources = b.sources || {};
b.sources.tripadvisor = { id: trows[0].providerId };
            }
          }
        } catch (eT) {
errors.push('TripAdvisor: ' + (errTextH(eT)));
        }
      }
      if (wantCompany && o.apollo !== false && accessKeyForDataDirect('apollo') && (b.domain || b.website)) {
        try {
          await rateWait('apollo', 500);
          const ap = await apiApolloOrg(biNormDomain(b.domain || b.website), accessKeyForDataDirect('apollo'));
          if (ap) {
b.employees = b.employees || ap.employees || ap.estimated_num_employees;
b.linkedin = b.linkedin || ap.linkedin_url || '';
b.sector = b.sector || ap.industry || '';
b.sources = b.sources || {};
b.sources.apollo = { id: ap.id || b.domain };
            if (b.linkedin) {
b.social = b.social || {};
b.social.linkedin = b.linkedin;
            }
          }
        } catch (eA) {
errors.push('Apollo: ' + (errTextH(eA)));
        }
      }
      if (wantCompany && o.clearbit !== false && accessKeyForDataDirect('clearbit') && (b.domain || b.website)) {
        try {
          await rateWait('clearbit', 500);
          const cb = await apiClearbitCompany(biNormDomain(b.domain || b.website), accessKeyForDataDirect('clearbit'));
          if (cb) {
b.employees = b.employees || (cb.metrics && cb.metrics.employees);
b.sector = b.sector || ((cb.category && cb.category.industry) || '');
b.sources = b.sources || {};
b.sources.clearbit = { domain: b.domain };
          }
        } catch (eC) {
errors.push('Clearbit: ' + (errTextH(eC)));
        }
      }
      if (wantBrand && accessKeyForDataDirect('brandfetch') && (b.domain || b.website)) {
        try {
          const br = (await enrichBrandfetchDirect(b.domain || b.website)) as _Brand | null;
          if (br) {
b.logo = b.logo || br.logo || br.icon || '';
b.social = Object.assign({}, b.social || {}, br.social || {});
b.enrichment = b.enrichment || {};
b.enrichment.brand = { colors: br.colors, source: 'brandfetch' };
b.sources = b.sources || {};
b.sources.brandfetch = { domain: br.domain };
          }
        } catch (eB) {
errors.push('Brandfetch: ' + (errTextH(eB)));
        }
      }
      if (wantContacts && accessKeyForDataDirect('hunter') && (b.domain || b.website)) {
        try {
          await rateWait('hunter', 500);
          const hu = await hunterDomainSearchDirect(biNormDomain(b.domain || b.website), accessKeyForDataDirect('hunter'));
          if (hu && hu.emails && hu.emails.length) {
b.contacts = b.contacts || [];
            const seen: Record<string, number> = {};
b.contacts.forEach((c) => {
              if (c.email) seen[String(c.email).toLowerCase()] = 1;
            });
hu.emails.forEach((e: _BizContact) => {
              const em= String(e.email || '').toLowerCase();
              if (!em || seen[em]) return;
seen[em] = 1;
b.contacts.push({ email: e.email, name: e.name || '', position: e.position || '', confidence: e.confidence, source: 'hunter' });
            });
b.sources = b.sources || {};
b.sources.hunter = { domain: b.domain };
          }
        } catch (eH) {
errors.push('Hunter: ' + (errTextH(eH)));
        }
      }
      const sig = opportunitySignals(b);
b.opportunityReasons = sig.reasons;
b.reputationAgg = aggregateReputation(b);
items[i] = b;
    } catch (eAll) {
errors.push((b.name || i) + ': ' + (errTextH(eAll)));
    }
  }
  try {
    if (job) jobDoneDirect(job, items.length + ' enriquecidos');
  } catch (e) {
safeCatchDirect(e, 'bizintel');
  }
  return { results: items, errors };
}

export function enrichPool(maxN: number): { pool: BizItem[]; warn?: string } {
syncClfLastResultsFromS();
syncBizFromS();
  let pool = (((getClfLastResults() || []).length ? getClfLastResults() : []) || []) as BizItem[];
  if (!pool.length) {
pool = (getBiz() || []).filter((b) => b && b._enrichSel).slice(0, 20);
  }
  if (!pool.length) {
toastDirect('Busca primero en Client Finder o marca negocios', 'warn');
    return { pool: [], warn: 'empty' };
  }
  let n = parseInt(String(maxN), 10);
  if (!(n > 0)) n = 10;
  return { pool: pool.slice(0, n) };
}
