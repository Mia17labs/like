import { Fragment } from 'react';
import { safeUrl } from '../../lib/dom';

import { sourceChips } from '../intel/bizintel';
import type { ActName } from '../../lib/actNames';

function attrUrl(escaped: string): string {
  return String(escaped)
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

import { resolveAct } from '../../lib/events';
function callFinder(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

export interface FinderRow {
name?: string;
sector?: string;
category?: string;
city?: string;
address?: string;
rating?: number | null;
reviews?: number | null;
website?: string;
phone?: string;
provider?: string;
source?: string;
industry?: string;
inPortfolio?: boolean;
}

export type FinderState =
  | { kind: 'querying' }
  | { kind: 'error'; message: string }
  | { kind: 'results'; rows: FinderRow[]; errors: string[] };

export type RadarFinderState =
  | { kind: 'searching' }
  | { kind: 'error'; message: string }
  | { kind: 'results'; rows: FinderRow[] };

interface _ApolloCo { name?: string; primary_domain?: string; website_url?: string; city?: string; country?: string; country_code?: string; phone?: string; primary_phone?: { number?: string } | null; industry?: string; estimated_num_employees?: number | string; employee_count?: number | string; linkedin_url?: string }
interface _ApolloOrg { source?: string; name?: string; domain?: string; website?: string; city?: string; country?: string; phone?: string; industry?: string; employees?: string | number; linkedin?: string;

id?: string; estimated_num_employees?: number | string; employee_count?: number | string; linkedin_url?: string }
interface _BwTech { Name?: string; name?: string }
interface _BwGroup { Technologies?: _BwTech[]; technologies?: _BwTech[] }
interface _WappTech { name?: string; slug?: string }
interface _ClearbitCo { name?: string; industry?: string; employees?: string; tech?: string[]; description?: string;

metrics?: { employees?: string; employeesRange?: string }; category?: { industry?: string; sector?: string } }

function chipsOf(r: FinderRow): string[] {
  if (typeof sourceChips === 'function') return sourceChips(r);
  return (r.provider || r.source ? [String(r.provider || r.source)] : []);
}

function FinderCard({ r, i }: { r: FinderRow; i: number }): React.JSX.Element {
  const chips = chipsOf(r);
  return (
    <div className="clf-card" data-clf-i={i} data-arg={i} onClick={() => openClfProfile(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openClfProfile(i); } }} role="button" tabIndex={0}>
<div className="clf-card-top">
<b>{r.name || '—'}</b>{' '}
{chips.map((c, j) => (
          <Fragment key={j}>
{j > 0 ? ' ' : null}
<span className="chip">{c}</span>
</Fragment>
        ))}
</div>
<div className="dim small">
{r.sector || r.category || ''}
{r.city ? ' · ' + r.city : null}
{r.address ? ' · ' + r.address : null}
</div>
<div className="clf-card-meta">
{r.rating != null ? <span className="mono">{String(r.rating)}★</span> : null} {r.reviews != null ? <span className="dim">{String(r.reviews)} rev</span> : null}
{' · '}
{r.website ? (
          <a href={attrUrl(safeUrl(r.website))} target="_blank" rel="noopener">
web
          </a>
        ) : (
          <span className="dim">sin web</span>
        )}
{' · '}
{r.phone ? r.phone : <span className="dim">sin tel</span>}
</div>
</div>
  );
}

export function FinderResults({ state }: { state: FinderState }): React.JSX.Element {
  if (state.kind === 'querying') {
    return <p className="empty">Consultando…</p>;
  }
  if (state.kind === 'error') {
    return <p className="empty">{state.message}</p>;
  }
  const rows = state.rows || [];
  if (!rows.length) {
    return <p className="empty">Sin resultados.{state.errors && state.errors.length ? ' ' + state.errors.join(' · ') : ''}</p>;
  }
  return (
    <>
{rows.map((r, i) => (
        <FinderCard key={i} r={r} i={i} />
      ))}
</>
  );
}

function RadarFinderItem({ r, i }: { r: FinderRow; i: number }): React.JSX.Element {
  const badge = r.source === 'places' ? 'Places' : r.source === 'apollo' ? 'Apollo' : 'Portfolio';
  const meta = [r.city, r.address, r.industry, r.phone, r.website].filter(Boolean).join(' · ');
  return (
    <div className="clf-item">
<div className="clf-item-main">
<span className="clf-badge">{badge}</span>
<b>{r.name || '—'}</b>
<span className="dim small">{meta}</span>
</div>
<div className="clf-item-act">
{r.inPortfolio ? (
          <span className="dim small">In portfolio</span>
        ) : (
          <button type="button" className="btn btn-mini btn-primary" data-arg={i} onClick={(e) => { e.stopPropagation(); callFinder('clientFinderAddRow', i); }}>
Add
          </button>
        )}
</div>
</div>
  );
}

export function RadarFinderResults({ state }: { state: RadarFinderState }): React.JSX.Element {
  if (state.kind === 'searching') {
    return <p className="empty">Searching…</p>;
  }
  if (state.kind === 'error') {
    return <p className="empty">{state.message}</p>;
  }
  const rows = state.rows || [];
  if (!rows.length) {
    return <p className="empty">No results.</p>;
  }
  return (
    <>
{rows.map((r, i) => (
        <RadarFinderItem key={i} r={r} i={i} />
      ))}
</>
  );
}

import {
runLocal as _runLocal,
runPlaces as _runPlaces,
runApollo as _runApollo,
runFinder as _runFinder,
radarCityGuess as _radarCityGuess,
openProfile as _openProfile,
statusText as _statusText,
} from './finder-run';
import { clfNormalizeCity as _clfNormalizeCity } from './clf';
import { getClfResults as _getClfResults, syncClfResultsFromS as _syncClfResultsFromS, setClfViewSlice as _setClfView, setRadarClfViewSlice as _setRadarClfView, setClfStatusSlice as _setClfStatus, setRadarClfStatusSlice as _setRadarClfStatus } from '../../store/slices/misc';
import { fetchWithTimeout as _fetchWithTimeout } from '../../lib/utils';
import { provJson as _provJson, sbOn as _sbOn } from '../../lib/prov-fetch';

function _qs(sel: string): HTMLInputElement | null {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) as HTMLInputElement | null : null;
  } catch {
    return null;
  }
}

function _toast(msg: string, type?: string): void {

  try {
toast(msg, type);
  } catch {
    /* noop */
  }
}

export function showFinderResults(state: FinderState): void {
_setClfView(state);
}

export function showRadarFinderResults(state: RadarFinderState): void {
_setRadarClfView(state);
}

export type RadarBoxState =
  | { kind: 'searching' }
  | { kind: 'clear' }
  | { kind: 'message'; text: string }
  | { kind: 'tool-missing'; tool: string }
  | { kind: 'error'; message: string }
  | { kind: 'toolrows'; rows: unknown[] }
  | { kind: 'finder-results'; state: RadarFinderState };

export async function apiApolloOrgSearch(query: string, key: string): Promise<_ApolloOrg[]> {
  const body = { q_organization_name: query, page: 1, per_page: 10 };
  
  const d = (_sbOn()
    ? await _provJson({ provider: 'apollo', method: 'POST', path: '/api/v1/mixed_companies/search', data: body })
    : await (async function () {
  const r = await _fetchWithTimeout('https://api.apollo.io/api/v1/mixed_companies/search', {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache', 'X-Api-Key': key },
body: JSON.stringify(body),
  });
  return r.json().catch(function () {
    return {};
  });
    })()) as { error?: string; message?: string; organizations?: _ApolloCo[]; accounts?: _ApolloCo[] };
  if ((d as { error?: unknown }).error || (d as { message?: unknown }).message) throw new Error(String((d as { error?: unknown }).error || (d as { message?: unknown }).message || 'Apollo'));
  const orgs = d.organizations || d.accounts || [];
  return orgs.map(function (o: _ApolloCo) {
    return {
source: 'apollo',
name: o.name || '',
domain: (o.primary_domain || o.website_url || '').replace(/^https?:\/\//, '').replace(/\/$/, ''),
website: o.website_url || (o.primary_domain ? 'https://' + o.primary_domain : ''),
city: o.city || '',
country: o.country || o.country_code || '',
phone: o.phone || (o.primary_phone && o.primary_phone.number) || '',
industry: o.industry || '',
employees: o.estimated_num_employees || o.employee_count || '',
linkedin: o.linkedin_url || '',
    };
  });
}
export async function apiBuiltWithDomain(domain: string, key: string): Promise<string[]> {
  
  const d = (_sbOn()
    ? await _provJson({ provider: 'builtwith', method: 'GET', path: '/free1/api.json', query: { LOOKUP: domain } })
    : await (async function () {
  const url = 'https://api.builtwith.com/free1/api.json?KEY=' + encodeURIComponent(key) + '&LOOKUP=' + encodeURIComponent(domain);
  const r = await _fetchWithTimeout(url);
  const dj = await r.json().catch(function () {
    return {};
  });
  if (!r.ok) throw new Error(dj.error || dj.Message || 'BuiltWith HTTP ' + r.status);
  return dj;
    })()) as { error?: unknown; Message?: unknown; Groups?: _BwGroup[]; groups?: _BwGroup[] };
  if (d.error || d.Message) throw new Error(String(d.error || d.Message));
  const groups = d.Groups || d.groups || [];
  const techs: string[] = [];
  (groups || []).forEach(function (g: _BwGroup) {
    (g.Technologies || g.technologies || []).forEach(function (x: _BwTech) {
      const n = x.Name || x.name;
      if (n) techs.push(n);
    });
  });
  return techs.slice(0, 20);
}
export async function apiWappalyzerLookup(domain: string, key: string): Promise<string[]> {
  
  const d = (_sbOn()
    ? await _provJson({ provider: 'wappalyzer', method: 'GET', path: '/v2/lookup/', query: { urls: 'https://' + domain, sets: 'all' } })
    : await (async function () {
  const url = 'https://api.wappalyzer.com/v2/lookup/?urls=' + encodeURIComponent('https://' + domain) + '&sets=all';
  const r = await _fetchWithTimeout(url, { headers: { 'x-api-key': key, Accept: 'application/json' } });
  const dj = await r.json().catch(function () {
    return {};
  });
  if (!r.ok) throw new Error(dj.message || dj.error || 'Wappalyzer HTTP ' + r.status);
  return dj;
    })()) as unknown;
  const row = Array.isArray(d) ? d[0] : d;
  const techs = ((row && row.technologies) || []).map(function (t: _WappTech) {
    return t.name || t.slug || '';
  }).filter(Boolean);
  return techs.slice(0, 20);
}
export async function apiClearbitCompany(domain: string, key: string): Promise<_ClearbitCo> {
  const url = 'https://company.clearbit.com/v2/companies/find?domain=' + encodeURIComponent(domain);
  
  if (_sbOn()) {
    const dl = (await _provJson({ provider: 'clearbit', method: 'GET', path: '/v2/companies/find', query: { domain: domain } }).catch(async function () {
      return _provJson({ provider: 'clearbit', method: 'GET', path: '/v2/companies/find', query: { domain: domain, _auth: 'basic' } });
    })) as { error?: unknown; message?: unknown; name?: string; category?: { industry?: string; sector?: string }; metrics?: { employeesRange?: string; employees?: string }; tech?: string[]; description?: string };
    if (dl.error || dl.message) throw new Error(String(dl.error || dl.message || 'Clearbit'));
    return {
name: dl.name || '',
industry: (dl.category && (dl.category.industry || dl.category.sector)) || '',
employees: (dl.metrics && (dl.metrics.employeesRange || dl.metrics.employees)) || '',
tech: (dl.tech || []).slice(0, 12),
description: dl.description || '',
    };
  }
  let r = await _fetchWithTimeout(url, { headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' } });
  if (r.status === 401 || r.status === 403) {
r = await _fetchWithTimeout(url, { headers: { Authorization: 'Basic ' + btoa(key + ':'), Accept: 'application/json' } });
  }
  const d = await r.json().catch(function () {
    return {};
  });
  if (!r.ok) throw new Error(d.error || d.message || 'Clearbit HTTP ' + r.status);
  return {
name: d.name || '',
industry: (d.category && (d.category.industry || d.category.sector)) || '',
employees: (d.metrics && (d.metrics.employeesRange || d.metrics.employees)) || '',
tech: (d.tech || []).slice(0, 12),
description: d.description || '',
  };
}
export async function apiApolloOrg(domain: string, key: string): Promise<_ApolloOrg> {
  
  if (_sbOn()) {
    const dl = (await _provJson({ provider: 'apollo', method: 'GET', path: '/api/v1/organizations/enrich', query: { domain: domain } })) as { error?: unknown; message?: unknown; organization?: _ApolloCo };
    if (dl.error || dl.message) throw new Error(String(dl.error || dl.message || 'Apollo'));
    const ol = dl.organization || (dl as unknown as _ApolloCo);
    return {
name: ol.name || '',
industry: ol.industry || '',
employees: ol.estimated_num_employees || ol.employee_count || '',
phone: ol.phone || (ol.primary_phone && ol.primary_phone.number) || '',
linkedin: ol.linkedin_url || '',
    };
  }
  const url = 'https://api.apollo.io/api/v1/organizations/enrich?domain=' + encodeURIComponent(domain);
  const r = await _fetchWithTimeout(url, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache', 'X-Api-Key': key } });
  const d = await r.json().catch(function () {
    return {};
  });
  if (!r.ok) throw new Error(d.error || d.message || 'Apollo HTTP ' + r.status);
  const o = d.organization || d;
  return {
name: o.name || '',
industry: o.industry || '',
employees: o.estimated_num_employees || o.employee_count || '',
phone: o.phone || (o.primary_phone && o.primary_phone.number) || '',
linkedin: o.linkedin_url || '',
  };
}

let __clfBusy = false;
export async function runClientFinderPlaces(q: string, city: string): Promise<unknown[]> {
  return await _runPlaces(q, city);
}
export async function runClientFinderApollo(q: string): Promise<unknown[]> {
  return await _runApollo(q);
}
export async function runClientFinder(): Promise<void> {

  if (__clfBusy) {
_toast('Búsqueda en curso', 'warn');
    return;
  }
  const q = ((_qs('#clfQuery')?.value) || '').trim();
  const city = _clfNormalizeCity((_qs('#clfCity')?.value) || '');
  const src = (_qs('#clfSource')?.value) || 'places';
  const box = _qs('#clfResults');
  if (!q) {
_toast('Escribe qué buscas', 'warn');
    return;
  }
__clfBusy = true;
  try {
_setClfStatus('Buscando…');
    if (box) showFinderResults({ kind: 'querying' });
    const out = await _runFinder(q, city, src);
    if (out.stale) return;
    if (out.fatal) {
_setClfStatus('Error');
      if (box) showFinderResults({ kind: 'error', message: out.fatal });
_toast('Client Finder: ' + out.fatal, 'err');
      return;
    }
_setClfStatus(_statusText(out.rows, out.errors));
renderClientFinderResults(out.rows as FinderRow[], out.errors);
  } finally {
__clfBusy = false;
  }
}
export function openClfProfile(i?: unknown): void {
_openProfile(i as string | number);
}
export function renderClientFinderResults(rows?: FinderRow[], errors?: unknown[]): void {
showFinderResults({ kind: 'results', rows: rows || [], errors: (errors || []) as string[] });
}
export function renderRadarClientFinderResults(): void {
_syncClfResultsFromS();
  const rows = (_getClfResults() || []) as FinderRow[];
showRadarFinderResults({ kind: 'results', rows: rows });
}
export async function runRadarClientFinder(): Promise<void> {
  const q = ((_qs('#radarClfQuery')?.value) || '').trim();
  const src = (_qs('#radarClfSource')?.value) || 'places';
  if (!q) {
_toast('Enter a search query', 'warn');
    return;
  }
  const box = _qs('#radarClfResults');
_setRadarClfStatus('Searching…');
  if (box) showRadarFinderResults({ kind: 'searching' });
  const cq = _qs('#clfQuery');
  if (cq) cq.value = q;
  const cs = _qs('#clfSource');
  if (cs) cs.value = src;
  const cc = _qs('#clfCity');
  if (cc) cc.value = _radarCityGuess();
  try {
    await runClientFinder();
_syncClfResultsFromS();
    const rows = (_getClfResults() || []) as FinderRow[];
    if (box) showRadarFinderResults({ kind: 'results', rows: rows });
_setRadarClfStatus(rows.length + ' result(s)');
  } catch (e) {
    const em = e instanceof Error ? e.message : (e as { message?: unknown } | null | undefined)?.message;
_setRadarClfStatus('Error');
    if (box) showRadarFinderResults({ kind: 'error', message: String(em || 'Error') });
_toast(String(em || 'Search error'), 'err');
  }
}
export function renderClfSources(): void {
  /* */
}

import { registerAct } from '../../lib/events';

import { toast } from '../../lib/dom';
registerAct('runClientFinder', runClientFinder);
registerAct('renderRadarClientFinderResults', renderRadarClientFinderResults);

registerAct('apiApolloOrgSearch', (...a: unknown[]) => apiApolloOrgSearch(typeof a[0] === 'string' ? a[0] : '', typeof a[1] === 'string' ? a[1] : ''));
registerAct('renderClientFinderResults', (...a: unknown[]) => { renderClientFinderResults((a[0] ?? undefined) as FinderRow[] | undefined, (a[1] ?? undefined) as unknown[] | undefined); });

registerAct('apiWappalyzerLookup', (...a: unknown[]) => apiWappalyzerLookup(typeof a[0] === 'string' ? a[0] : '', typeof a[1] === 'string' ? a[1] : ''));
registerAct('apiBuiltWithDomain', (...a: unknown[]) => apiBuiltWithDomain(typeof a[0] === 'string' ? a[0] : '', typeof a[1] === 'string' ? a[1] : ''));
registerAct('apiClearbitCompany', (...a: unknown[]) => apiClearbitCompany(typeof a[0] === 'string' ? a[0] : '', typeof a[1] === 'string' ? a[1] : ''));
registerAct('apiApolloOrg', (...a: unknown[]) => apiApolloOrg(typeof a[0] === 'string' ? a[0] : '', typeof a[1] === 'string' ? a[1] : ''));
