import { type RadarBoxState } from './finder';
import { type ToolRow } from './radar';
import { setRadarClfViewSlice as _setRadarClfView } from '../../store/slices/misc';

import { setRadarClfStatusSlice } from '../../store/slices/misc';
export function showRadarBox(state: RadarBoxState): void {
_setRadarClfView(state);
}

import { renderRadarResults } from './radar';
export { renderRadarResults };

import { setKeyHintsViewSlice as _setKeyHintsViewSlice } from '../../store/slices/misc';
export function showKeyHints(bits: string[]): void {
_setKeyHintsViewSlice(Array.isArray(bits) ? bits.filter((b) => typeof b === 'string') : []);
}

import { renderRadarView, scanFoursquareIntoZone, scanZone, zoneLabel, setRadarSourceUI } from './radar-scan';
export { renderRadarView, scanFoursquareIntoZone, scanZone, zoneLabel, setRadarSourceUI };

import {
buildRadarZoneOptions as _buildRadarZoneOptions,
} from './zones';
import { getRadar as _getRadar, setRadarSlice as _setRadarSlice, syncRadarFromS as _syncRadarFromS } from '../../store/slices/radar';
import { getBiz as _getBiz, syncBizFromS as _syncBizFromS, unshiftBizSlice as _unshiftBizSlice, type BizItem as _BizItem } from '../../store/slices/biz';

import { setZoneSlice as _setZoneSlice } from '../../store/slices/zone';

interface _YelpOpts { term: string; limit: number; lat?: number; lng?: number; location?: string }

interface _ProvRow { name?: string; website?: string; category?: string; city?: string; address?: string; phone?: string; lat?: number | null; lng?: number | null; providerId?: string; rating?: number | null; reviews?: number | null }

interface _BrandRow { domain?: string; name?: string; logo?: string; icon?: string; colors?: string[]; fonts?: Array<{ name?: string } | string>; description?: string }

function _zoneNear(z: unknown): string {
  if (typeof z === 'string') return z;
  if (z && typeof z === 'object') {
    const r = z as { city?: unknown; name?: unknown };
    if (typeof r.city === 'string' && r.city) return r.city;
    if (typeof r.name === 'string' && r.name) return r.name;
  }
  return '';
}
import { getConn as _getConn, syncConnFromS as _syncConnFromS } from '../../store/slices/conn';

import { resolveScanCoords as _resolveScanCoords } from './geoscan';
import { radarLog as _radarLog } from './geoscan';
import { setRadarToolSlice as _setRadarToolSlice } from '../../store/slices/misc';
import { getRadarTool as _getRadarTool, setRadarToolRowsSlice as _setRadarToolRowsSlice, syncRadarToolFromS as _syncRadarToolFromS } from '../../store/slices/misc';
import { fetchJson as _fetchJson, fetchWithTimeout as _fetchWithTimeout, errText as errTextH } from '../../lib/utils';
import { runClientFinder as _runClientFinder } from './finder';
import { filterRadarZones as _filterRadarZones } from './zonefan';

import { toast as _toastDirect, copyText as _copyTextDirect } from '../../lib/dom';
import { persist as _persistDirect, persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as _safeCatchDirect } from '../../lib/utils';
import { accessKeyForData as _accessKeyForData } from '../../lib/access';
import { provJson as _provJsonDirect, sbOn as _sbOnDirect } from '../../lib/prov-fetch';
import { searchFoursquare as _searchFoursquare, searchYelp as _searchYelp, searchTripadvisor as _searchTripadvisor, enrichBrandfetch as _enrichBrandfetch } from '../intel/adapters';

function _qs(sel: string): HTMLInputElement | null {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) as HTMLInputElement | null : null;
  } catch {
    return null;
  }
}

export function buildRadarZoneOptions(selected: string, filterText: string): unknown {
  return (_buildRadarZoneOptions)(selected, filterText);
}

function _safe(e: unknown, ctx = 'radar'): void {
  try {
_safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

function _toast(msg: string, type?: string): void {
  try {
_toastDirect(msg, type);
  } catch {
    /* noop */
  }
}

function _persist(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

export function toggleRadarResultsSort(): void {
_syncRadarFromS();
_setRadarSlice({ resultsSortDir: (_getRadar().resultsSortDir === 'asc' ? 'desc' : 'asc') });
  try {
_persist();
  } catch (e) {
_safe(e, 'radar-ui');
  }
renderRadarResults();
}

import { addRadarBlip } from '../mount';
export { addRadarBlip };

export function setRadarTool(tool?: unknown, _btn?: unknown): void {
_setRadarToolSlice((tool || 'places') as string);
  const cs = _qs('#radarClfSource');
  if (cs) {
    if (tool === 'places') cs.value = 'places';
    else if (tool === 'apollo' || tool === 'firm' || tool === 'people') cs.value = 'apollo';
    else if (tool === 'cartera') cs.value = 'cartera';
    else cs.value = 'all';
  }
  const hints: Record<string, string> = {
places: 'Google Places · local leads · type filter · add to portfolio',
apollo: 'Apollo · B2B companies · optional location',
email: 'Hunter domain search · optional person · copy emails',
tech: 'Tech stack on domain · Wappalyzer / BuiltWith',
firm: 'Company enrich · Apollo / Clearbit domain',
people: 'People search · title + company (Apollo)',
cartera: 'Filter your portfolio by score / city / name',
foursquare: 'Foursquare Places · POI discovery',
yelp: 'Yelp Fusion · rating & reviews',
tripadvisor: 'TripAdvisor Content API · hospitality',
brand: 'Brandfetch · logo & brand by domain',
  };
setRadarClfStatusSlice(hints[tool as string] || '');
  const q = _qs('#radarClfQuery');
  if (q)

q.placeholder =
      ({
places: 'sector y ciudad…',
apollo: 'empresa y sector…',
email: 'dominio…',
tech: 'dominio…',
firm: 'dominio…',
people: 'optional keywords',
cartera: 'name, city or sector…',
foursquare: 'cocina y ciudad…',
yelp: 'cocina y ciudad…',
tripadvisor: 'hotel y ciudad…',
brand: 'dominio…',
      } as Record<string, string>)[tool as string] || 'Query…';
radarToolKeyHints(tool as string);
}

export function radarToolKeyHints(tool?: unknown): void {
_syncConnFromS();
  const c = _getConn() || {};
  const bits = [];
  const epk = _accessKeyForData('places');
  const has = (p: string): string => { try { return _accessKeyForData(p); } catch { return ''; } };
  if (tool === 'places') bits.push(c.google || epk ? 'Places key OK' : 'Places key missing');
  if (tool === 'foursquare') bits.push(has('foursquare') ? 'Foursquare OK' : 'Foursquare key missing');
  if (tool === 'yelp') bits.push(has('yelp') ? 'Yelp OK' : 'Yelp key missing');
  if (tool === 'tripadvisor') bits.push(has('tripadvisor') ? 'TripAdvisor OK' : 'TripAdvisor key missing');
  if (tool === 'brand') bits.push(has('brandfetch') ? 'Brandfetch OK' : 'Brandfetch key missing');
  if (tool === 'apollo' || tool === 'firm' || tool === 'people') bits.push(has('apollo') ? 'Apollo OK' : 'Apollo missing');
  if (tool === 'firm') bits.push(has('clearbit') ? 'Clearbit OK' : 'Clearbit optional');
  if (tool === 'email') {
bits.push(has('hunter') ? 'Hunter OK' : 'Hunter missing');
bits.push(has('anymail') ? 'Anymail OK' : 'Anymail optional');
  }
  if (tool === 'tech') {
bits.push(has('wappalyzer') ? 'Wappalyzer OK' : 'Wappalyzer missing');
bits.push(has('builtwith') ? 'BuiltWith OK' : 'BuiltWith optional');
  }
  if (tool === 'cartera') bits.push(((_getBiz() || []).length || 0) + ' in portfolio');
showKeyHints(bits);
}

export function radarToolClear(): void {
  const box = _qs('#radarClfResults');
  if (box) showRadarBox({ kind: 'clear' });
setRadarClfStatusSlice('Cleared');
}

export function radarToolAddLead(name?: unknown, website?: unknown, meta?: unknown, source?: unknown): void {
  try {
    const id = 'rt-' + Date.now().toString(36);
    const nm = (name as string) || 'Lead';
    const ws = (website as string) || '';
    const b = {
id: id,
name: nm,
website: ws,
sector: ((meta as string) || (source as string)) || 'Lead',
city: '',
country: '',
prob: null,
source: (source as string) || 'search',
phone: '',
email: /@/.test(ws) ? ws : '',
rating: null,
openNow: null,
ts: Date.now(),
updated: Date.now(),
notes: '',
    };
_syncBizFromS();
    if (
      (_getBiz() || []).some(function (x) {
        return (x.website && ws && x.website === ws) || (x.name === nm && ws);
      })
    ) {
_toast('Already in portfolio', 'warn');
      return;
    }
_unshiftBizSlice(b);
_persist();
_toast('Added to portfolio');
  } catch (e) {
    const em = e instanceof Error ? e.message : (e as { message?: unknown } | null | undefined)?.message;
_toast(String(em || 'Add failed'), 'err');
  }
}

export function radarToolCopy(text?: unknown): void {
  if (!text) return;
  _copyTextDirect(text as string).then(
    function () {
_toast('Copied');
    },
    function () {
_toast('Could not copy', 'warn');
    },
  );
}

export function renderRadarToolRows(rows?: unknown): void {
_setRadarToolRowsSlice(rows || []);
showRadarBox({ kind: 'toolrows', rows: (rows || []) as ToolRow[] });
}

export function setZoneScope(btn?: unknown): void {

_setZoneSlice({ scope: (btn as Element).getAttribute('data-zscope') || 'all' });
_qsa('#radarZoneFilters .zfan-chip').forEach(function (b) {
b.classList.toggle('on', b === btn);
  });
_filterRadarZones(_qs('#radarZoneSearch')?.value || '');
}

export function setZoneSort(btn?: unknown): void {

_setZoneSlice({ sort: (btn as Element).getAttribute('data-zsort') || 'name' });
_qsa('#radarZoneSort .zfan-chip').forEach(function (b) {
b.classList.toggle('on', b === btn);
  });
_filterRadarZones(_qs('#radarZoneSearch')?.value || '');
}

function _qsa(sel: string): Element[] {
  try {
    if (typeof document === 'undefined') return [];
    const out: Element[] = [];
document.querySelectorAll(sel).forEach((b) => out.push(b));
    return out;
  } catch {
    return [];
  }
}

export function renderOverpassResults(): void {
  /* */
}

export function stopRadar(): void {
  if (!_getRadar().scanning) {
_toast('No scan in progress', 'warn');
    return;
  }
_setRadarSlice({ stop: true });
  try {
    const ac = _getRadar()._ac;
    if (ac) ac.abort();
  } catch (e) {
_safe(e, 'radar');
  }
_radarLog('Stop requested — aborting network requests…', 'warn');
_toast('Stopping Radar…', 'warn');
  const stopBtn = _qs('#btnRadarStop');
  if (stopBtn) stopBtn.disabled = true;
}

export async function runRadarToolSearch(): Promise<void> {
_syncRadarFromS();
_syncBizFromS();
_syncConnFromS();
_syncRadarToolFromS();
  const R: { zone?: unknown } = _getRadar() || {};
  const tool = _getRadarTool() || 'places';
  const q = ((_qs('#radarClfQuery')?.value) || '').trim();
  if (tool === 'people') {
    const title = ((_qs('#rtoolPeopleTitle')?.value) || '').trim();
    const co = ((_qs('#rtoolPeopleCo')?.value) || '').trim();
    if (!q && !title && !co) {
_toast('Enter title, company or query', 'warn');
      return;
    }
  }
  let qq = q;
  if (tool === 'people' && !q) {
    const title = ((_qs('#rtoolPeopleTitle')?.value) || '').trim();
    const co = ((_qs('#rtoolPeopleCo')?.value) || '').trim();
qq = (title + ' ' + co).trim();
  }
  if (!qq && tool !== 'people') {
_toast('Escribe qué quieres buscar en el Radar.', 'warn');
    return;
  }
  const box = _qs('#radarClfResults');
setRadarClfStatusSlice('Searching…');
  if (box) showRadarBox({ kind: 'searching' });
  const conn = _getConn() || {};
  const biz: _BizItem[] = _getBiz() || [];
  try {
    if (tool === 'places') {
      const cs = _qs('#radarClfSource');
      if (cs) cs.value = 'places';
      await _runClientFinder();
      return;
    }
    if (tool === 'apollo' || tool === 'firm') {
      const cs2 = _qs('#radarClfSource');
      if (cs2) cs2.value = 'apollo';
      await _runClientFinder();
      return;
    }
    if (tool === 'cartera') {
      const minP = parseInt((_qs('#rtoolPortMin')?.value) || '0', 10) || 0;
      const sort = (_qs('#rtoolPortSort')?.value) || 'prob';
      const ql = qq.toLowerCase();
      const list = biz.filter(function (b) {
        if ((b.reviews || 0) < minP) return false;
        if (!ql) return true;
        return String(b.name || '').toLowerCase().indexOf(ql) >= 0 || String(b.city || '').toLowerCase().indexOf(ql) >= 0 || String(b.sector || '').toLowerCase().indexOf(ql) >= 0;
      });
list.sort(function (a, b) {
        if (sort === 'name') return String(a.name || '').localeCompare(String(b.name || ''));
        if (sort === 'city') return String(a.city || '').localeCompare(String(b.city || ''));
        return (b.reviews || 0) - (a.reviews || 0);
      });
renderRadarToolRows(
list.slice(0, 40).map(function (b) {
          return {
source: 'portfolio',
name: b.name,
website: b.website || '',
meta: (b.city || '') + ' · ' + (b.rating != null ? Number(b.rating).toFixed(1) + '★' : 'N/D') + ' · ' + (b.reviews ?? 0) + ' reseñas · ' + (b.sector || ''),
phone: b.phone || '',
id: b.id,
prob: null,
          };
        }),
      );
setRadarClfStatusSlice(list.length + ' in portfolio match');
      return;
    }
    if (tool === 'email') {
      const domain = qq.replace(/^https?:\/\//i, '').split('/')[0].replace(/^www\./, '');
      const person = ((_qs('#rtoolEmailPerson')?.value) || '').trim();
      const prov = (_qs('#rtoolEmailProv')?.value) || 'auto';
      const out = [];
      const useHunter = (prov === 'hunter' || prov === 'auto') && (_sbOnDirect() ? 'vault' : _accessKeyForData('hunter'));
      const useAny = (prov === 'anymail' || prov === 'auto') && _accessKeyForData('anymail');
      if (useHunter) {
        try {
          
          const dept0 = ((_qs('#rtoolEmailDept')?.value) || '').trim();
          const lim0 = parseInt((_qs('#rtoolEmailLimit')?.value) || '15', 10) || 15;
          const d = _sbOnDirect()
            ? await _provJsonDirect({ provider: 'hunter', method: 'GET', path: '/v2/domain-search', query: { domain: domain, limit: lim0 || 15 } }) as { data?: { emails?: Array<{ first_name?: string; last_name?: string; value?: string; position?: string; confidence?: number }> } }
            : await (async function () {
              let url = 'https://api.hunter.io/v2/domain-search?domain=' + encodeURIComponent(domain) + '&api_key=' + encodeURIComponent(useHunter || '');
              if (person) url += '&full_name=' + encodeURIComponent(person);
              if (dept0) url += '&department=' + encodeURIComponent(dept0);
              const r = await _fetchWithTimeout(url);
              return r.json();
            })();
          const lim = lim0;
          ((d.data && d.data.emails) || []).slice(0, lim || 15).forEach(function (e: { first_name?: string; last_name?: string; value?: string; position?: string; confidence?: number }) {
out.push({
source: 'hunter',
name: ((e.first_name || '') + ' ' + (e.last_name || '')).trim() || e.value,
website: e.value,
meta: (e.position || '') + (e.confidence != null ? ' · ' + e.confidence + '%' : ''),
email: e.value,
            });
          });
        } catch (e) {
out.push({ source: 'error', name: 'Hunter: ' + errTextH(e) });
        }
      }
      if (useAny && person) {
        try {
out.push({ source: 'anymail', name: person, meta: 'Anymail · open Scanners for full person find on ' + domain, website: domain });
        } catch (e) {
_safe(e, 'radar-ui');
        }
      }
      if (!out.length) out.push({ source: 'info', name: conn.hunter || conn.anymail ? 'No emails returned' : 'Connect Hunter or Anymail in Connections' });
renderRadarToolRows(out);
setRadarClfStatusSlice(out.length + ' result(s)');
      return;
    }
    if (tool === 'tech') {
      const domain = qq.replace(/^https?:\/\//i, '').split('/')[0].replace(/^www\./, '');
      const pref = (_qs('#rtoolTechProv')?.value) || 'auto';
      const rows = [];
      const tryW = (pref === 'wappalyzer' || pref === 'auto') && conn.wappalyzer;
      const tryB = (pref === 'builtwith' || pref === 'auto') && conn.builtwith;
      if (tryW) {
        try {
          const d = await _fetchJson('https://api.wappalyzer.com/v2/lookup/?urls=' + encodeURIComponent('https://' + domain), {
headers: { 'x-api-key': tryW || '' },
          }, 20000);
          const techs = Array.isArray(d) ? d[0] : d;
          const list = (techs && techs.technologies) || [];
          if (Array.isArray(list))
list.slice(0, 24).forEach(function (x?) {
rows.push({
source: 'wappalyzer',
name: x.name || x.slug || 'tech',
meta: x.categories && x.categories[0] ? String(x.categories[0].name || x.categories[0]) : '',
website: domain,
              });
            });
        } catch (e) {
rows.push({ source: 'error', name: errTextH(e) });
        }
      }
      if (!rows.length && tryB) {
rows.push({ source: 'builtwith', name: domain, meta: 'BuiltWith key ready · open builtwith.com/' + domain, website: 'https://builtwith.com/' + domain });
      }
      if (!rows.length) rows.push({ source: 'info', name: 'Connect Wappalyzer or BuiltWith in Connections' });
renderRadarToolRows(rows);
setRadarClfStatusSlice(rows.length + ' signal(s)');
      return;
    }
    if (tool === 'people') {
      const cs3 = _qs('#radarClfSource');
      if (cs3) cs3.value = 'apollo';
      await _runClientFinder();
      return;
    }
    if (tool === 'brand') {
      if (!conn.brandfetch) {
renderRadarToolRows([{ source: 'info', name: 'Connect Brandfetch in Connections' }]);
setRadarClfStatusSlice('Key missing');
        return;
      }
      const domain = qq.replace(/^https?:\/\//i, '').split('/')[0].replace(/^www\./, '').trim();
      if (!domain || domain.indexOf('.') < 0) {
_toast('Enter a domain (e.g. tu-dominio.es)', 'warn');
setRadarClfStatusSlice('Need domain');
        if (box) showRadarBox({ kind: 'message', text: 'Domain required for Brandfetch' });
        return;
      }
      const br: _BrandRow = await _enrichBrandfetch(domain);
      const rows = [];
rows.push({
source: 'brandfetch',
name: br.name || domain,
website: domain,
meta: (br.domain || domain) + (br.description ? ' · ' + String(br.description).slice(0, 80) : ''),
logo: br.logo || br.icon || '',
      });
      if (br.colors && br.colors.length) {
rows.push({ source: 'brandfetch', name: 'Colors', meta: (br.colors || []).slice(0, 6).join(' · '), website: domain });
      }
      if (br.fonts && br.fonts.length) {
rows.push({ source: 'brandfetch', name: 'Fonts', meta: (br.fonts || []).slice(0, 4).map(function (f: { name?: string } | string) {
          return typeof f === 'string' ? f : (f.name || f);
        }).join(', '), website: domain });
      }
renderRadarToolRows(rows);
setRadarClfStatusSlice('Brand · ' + domain);
      return;
    }
    if (tool === 'foursquare') {
      if (!conn.foursquare) {
renderRadarToolRows([{ source: 'info', name: 'Connect Foursquare in Connections' }]);
setRadarClfStatusSlice('Key missing');
        return;
      }
      const sf = _searchFoursquare;
      let near = '';
      try {
near = _zoneNear(R.zone);
      } catch (eZ) {
_safe(eZ, 'radar-ui');
      }
      if (!near) near = qq;
      const fsqRows = await sf({ query: qq, near: near, limit: 20 });
renderRadarToolRows(
        (fsqRows || []).map(function (b: _ProvRow) {
          return {
source: 'foursquare',
name: b.name,
website: b.website || '',
meta: [b.category, b.city, b.address].filter(Boolean).join(' · '),
phone: b.phone || '',
lat: b.lat,
lng: b.lng,
id: b.providerId,
          };
        }),
      );
setRadarClfStatusSlice((fsqRows || []).length + ' Foursquare result(s)');
      return;
    }
    if (tool === 'yelp') {
      if (!conn.yelp) {
renderRadarToolRows([{ source: 'info', name: 'Connect Yelp in Connections' }]);
setRadarClfStatusSlice('Key missing');
        return;
      }
      const sy = _searchYelp;
      let locY = '';
      let zCoords = null;
      try {
locY = _zoneNear(R.zone);
        if (typeof R.zone === 'string' && R.zone && locY) zCoords = _resolveScanCoords(locY);
      } catch (eY) {
_safe(eY, 'radar-ui');
      }
      if (!locY) locY = qq;
      const yelpOpts: _YelpOpts = { term: qq, limit: 20 };
      if (zCoords && zCoords.lat && zCoords.lon) {
yelpOpts.lat = zCoords.lat;
yelpOpts.lng = zCoords.lon;
      } else {
yelpOpts.location = locY;
      }
      const yRows = await sy(yelpOpts);
renderRadarToolRows(
        (yRows || []).map(function (b: _ProvRow) {
          return {
source: 'yelp',
name: b.name,
website: b.website || '',
meta: [b.category, b.city, b.rating != null ? '★' + b.rating : '', b.reviews != null ? b.reviews + ' rev' : ''].filter(Boolean).join(' · '),
phone: b.phone || '',
lat: b.lat,
lng: b.lng,
id: b.providerId,
          };
        }),
      );
setRadarClfStatusSlice((yRows || []).length + ' Yelp result(s)');
      return;
    }
    if (tool === 'tripadvisor') {
      if (!conn.tripadvisor) {
renderRadarToolRows([{ source: 'info', name: 'Connect TripAdvisor in Connections (partner key)' }]);
setRadarClfStatusSlice('Key missing');
        return;
      }
      const st3 = _searchTripadvisor;
      const taRows = await st3({ query: qq, limit: 15 });
renderRadarToolRows(
        (taRows || []).map(function (b: _ProvRow) {
          return {
source: 'tripadvisor',
name: b.name,
website: b.website || '',
meta: [b.category, b.city, b.address].filter(Boolean).join(' · '),
phone: b.phone || '',
id: b.providerId,
          };
        }),
      );
setRadarClfStatusSlice((taRows || []).length + ' TripAdvisor result(s)');
      return;
    }
setRadarClfStatusSlice('Unknown tool: ' + tool);
    if (box) showRadarBox({ kind: 'tool-missing', tool: tool });
  } catch (e) {
setRadarClfStatusSlice('Error');
    const em = e instanceof Error ? e.message : (e as { message?: unknown } | null | undefined)?.message;
    if (box) showRadarBox({ kind: 'error', message: String(em || 'Error') });
    try {
_safe(e, 'radar-ui-tool');
    } catch (e2) {
_safe(e2, 'radar-ui');
    }
  }
}

import { registerAct } from '../../lib/events';
registerAct('toggleRadarResultsSort', toggleRadarResultsSort);
registerAct('setRadarSourceUI', setRadarSourceUI);
registerAct('setRadarTool', setRadarTool);
registerAct('radarToolClear', radarToolClear);
registerAct('radarToolAddLead', radarToolAddLead);
registerAct('radarToolCopy', radarToolCopy);
registerAct('setZoneScope', setZoneScope);
registerAct('setZoneSort', setZoneSort);
registerAct('runRadarToolSearch', runRadarToolSearch);

registerAct('scanZone', () => scanZone());
