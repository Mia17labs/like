import type { ActName } from '../../lib/actNames';
import { getBiz, syncBizFromS, pushBizSlice } from '../../store/slices/biz';
import { getClfResults, syncClfResultsFromS } from '../../store/slices/misc';
import type { ClfRow } from '../../store/slices/misc';

import { getAllCities } from '../../core/cities';
import { getRadar, setRadarSlice, syncRadarFromS } from '../../store/slices/radar';
import { getAuto, setAutoSlice } from '../../store/slices/auto';
import { setMapCountrySlice } from '../../store/slices/mapCountry';
import { setMarketSlice } from '../../store/slices/market';

import { setPackSlice } from '../../store/slices/pack';
import { getBugReports, pushBugReportSlice, setBugReportsSlice, syncBugReportsFromS } from '../../store/slices/bugReports';

import { getView } from '../../store/slices/view';
import { setPackBizSlice } from '../../store/slices/packBiz';
import { setPropBizSlice } from '../../store/slices/propBiz';
import { setAnaSelSlice } from '../../store/slices/anaSel';
import { setChatReturnSlice } from '../../store/slices/misc';
import { setBodyFlag } from '../../store/slices/bodyFlags';
import { setPanelTabSlice } from '../../store/slices/panelTab';

import { ROI } from '../comercial/roi';
import { typeEs } from '../captura/geotypes';

import type { BizItem } from '../../store/slices/biz';
type _FinderBiz = BizItem & { domain?: string; linkedin?: string };
type _BookingBiz = BizItem & { hasBooking?: boolean; _bookingManual?: boolean; reservable?: boolean };
interface _NavUser { name?: string; logoDataUrl?: string }
interface _ManualForm { zone?: string; name?: string; hasWeb?: string; cat?: string; rating?: string; reviews?: string; phone?: string; address?: string }

function renderClientFinderResults(...a: unknown[]): void {
  try {

    const f = resolveAct('renderClientFinderResults');
    if (f) f(...a);
  } catch { /* sin finder: noop */ }
}

import { renderMapMarkers, centerMapOn } from '../captura/mapviews';

import { renderRadarResults } from '../captura/radar';
import { runActiveScanner } from '../captura/scanners';

import { goProposalForData } from '../comercial/propuesta-nav';

function renderProposals(...a: unknown[]): void {
  try {

    const f = resolveAct('renderProposals');
    if (f) f(...a);
  } catch { /* sin comercial: noop */ }
}
function renderServices(...a: unknown[]): void {
  try {

    const f = resolveAct('renderServices');
    if (f) f(...a);
  } catch { /* sin comercial: noop */ }
}

import { toast as toastDirect, eur as eurDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, errText as errTextH } from '../../lib/utils';
import { clamp as clampDirect } from '../../lib/dom';

function dmFn(name: ActName) {
  return resolveAct(name);
}
function bizByIdDirect(...a: unknown[]): unknown {
  const f = dmFn('bizById');
  return f ? f(...a) : undefined;
}
function recalcDirect(...a: unknown[]): unknown {
  const f = dmFn('recalc');
  return f ? f(...a) : undefined;
}
function baseBizDirect(...a: unknown[]): unknown {
  const f = dmFn('baseBiz');
  return f ? f(...a) : undefined;
}
function mkBizManualDirect(...a: unknown[]): unknown {
  const f = dmFn('mkBizManual');
  return f ? f(...a) : undefined;
}
function mkBizFromGoogleDirect(...a: unknown[]): unknown {
  const f = dmFn('mkBizFromGoogle');
  return f ? f(...a) : undefined;
}
function assignOwnerToNewBizDirect(...a: unknown[]): unknown {
  const f = dmFn('assignOwnerToNewBiz');
  return f ? f(...a) : undefined;
}

import { resolveAct } from '../../lib/events';
function renderAnalisisDirect(): void {
  try {

    const f = resolveAct('renderAnalisis');
    if (f) f();
  } catch { /* sin intel: noop */ }
}

import { showHubGate as showHubGateDirect, openHub as openHubDirect } from './hubgateview';
import { showView as showViewDirect } from './hub-run';
import { renderAdmin as renderAdminDirect } from './adminview';
import { currentUser as currentUserDirect, isAdmin as isAdminDirect } from './auth-run';
function renderNavUserDirect(): void {
  try {

    const f = resolveAct('renderNavUser');
    if (f) f();
  } catch { /* noop */ }
}
function setMarketDirect(...a: unknown[]): void {
  try {

    const f = resolveAct('setMarket');
    if (f) f(...a);
  } catch { /* noop */ }
}

function renderTopbarDirect(): void {
  try {

    const f = resolveAct('renderTopbar');
    if (f) f();
  } catch { /* sin vista: noop */ }
}
import { sortByReal as sortByRealDirect } from './bizpred';

function goWebsForDirect(...a: unknown[]): void {
  try {

    const f = resolveAct('goWebsFor');
    if (f) f(...a);
  } catch { /* sin webs: noop */ }
}



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



function eurFmt(n?: number): string {
  try {
    return eurDirect(n);
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  return String(n);
}

export function addClientFinderRowData(idx?: number): { ok: boolean } {
syncClfResultsFromS();
  const rows = getClfResults() || [];
  const r = rows[idx ?? -1] as ClfRow | undefined;
  if (!r) return { ok: false };
  if (r.inPortfolio) {
toastDirect('Ya está en cartera', 'warn');
    return { ok: false };
  }
  const base = getAllCities();
  let cityKey = r.city;
  if (cityKey && base && !base[cityKey]) {
    const found = Object.keys(base || {}).find((k) => k.toLowerCase() === String(cityKey).toLowerCase());

cityKey = found || Object.keys(base || {})[0] || '';
  }
  if (!cityKey) cityKey = Object.keys(base)[0] || '';
  let b: _FinderBiz;
  try {
    if (r.source === 'places' && r.raw) {
b = mkBizFromGoogleDirect(r.raw, cityKey) as _FinderBiz;
      if (r.placeId) b.placeId = r.placeId;
    } else {
b = baseBizDirect(cityKey, base[cityKey]) as _FinderBiz;
b.name = r.name || b.name;
b.phone = r.phone || '';
b.website = r.website || '';
b.sector = r.industry || r.primaryType || b.sector || '';
b.rating = r.rating || 0;
b.reviews = r.reviews || 0;
b.source = r.source || 'finder';
      if (r.domain) b.domain = r.domain;
      if (r.linkedin) b.linkedin = r.linkedin;
    }
  } catch (e) {
safeCatchDirect(e, 'views-misc');
    return { ok: false };
  }
syncBizFromS();
  const biz = getBiz() || [];
  const dup = biz.find((x?) => x && x.placeId && r.placeId && x.placeId === r.placeId);
  if (dup) {
toastDirect('Duplicado: ' + dup.name, 'warn');
    return { ok: false };
  }
  try {
assignOwnerToNewBizDirect(b);
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
pushBizSlice(b);
r.inPortfolio = true;
r.id = b.id;
  try {
recalcDirect();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
persistNow();

  try {
renderClientFinderResults();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {
renderMapMarkers();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
toastDirect('Añadido a cartera: ' + b.name);
  return { ok: true };
}

export function gmapsSearchUrl(zone?: string, cat?: string): string {
  const label = cat ? typeEs(cat) : 'negocios';
  return 'https://www.google.com/maps/search/' + encodeURIComponent(label + ' en ' + zone);
}

export function addManualBizData(form?: _ManualForm): { ok: boolean; warn?: string } {
  const zone = (form && form.zone) || '';
  const name = String((form && form.name) || '').trim();
  if (!name) {
toastDirect('Escribe el nombre del negocio', 'warn');
    return { ok: false, warn: 'name' };
  }
  if ((form && form.hasWeb) === 'si') {
toastDirect('Ese negocio ya tiene web: no es un lead válido para el Radar', 'warn');
    return { ok: false, warn: 'web' };
  }
syncBizFromS();
  const biz = getBiz() || [];
  if (biz.some((b?) => b && b.name === name && b.city === zone)) {
toastDirect('Ese negocio ya está en tu Cartera', 'warn');
    return { ok: false, warn: 'dup' };
  }
  const cat = (form && form.cat) || '';
  let nb: BizItem;
  try {
nb = mkBizManualDirect(zone, {
name,
sector: cat ? typeEs(cat) : 'Comercio',
phone: String((form && form.phone) || '').trim(),
address: String((form && form.address) || '').trim(),
rating: parseFloat((form && form.rating) || '') || 0,
reviews: parseInt(((form && form.reviews) || ''), 10) || 0 }) as BizItem;
  } catch (e) {
safeCatchDirect(e, 'views-misc');
    return { ok: false, warn: String(errTextH(e)) };
  }
pushBizSlice(nb);
  try {
syncRadarFromS();
    const r= getRadar() || {};
setRadarSlice({ lastAdded: [nb.id as string].concat(r.lastAdded || []).slice(0, 20) });
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {
    const a = getAuto() || {};
setAutoSlice({ captured: (a.captured || 0) + 1 });
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {
recalcDirect();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
persistNow();

  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {
renderNavUserDirect();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {
renderRadarResults();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
toastDirect('Añadido a la Cartera: ' + name);

  return { ok: true };
}

export function toggleHasBookingData(bizId?: string, val?: boolean, view?: string): { ok: boolean } {
  const b = bizByIdDirect(bizId) as _BookingBiz | undefined;
  if (!b) return { ok: false };
b.hasBooking = !!val;
b._bookingManual = true;
  if (val) b.reservable = true;
persistNow();
toastDirect(val ? 'Marcado: tiene sistema de citas' : 'Marcado: sin sistema de citas');
  try {
    const vw = view !== undefined ? view : currentViewName();
    if (vw === 'analisis') {
renderAnalisisDirect();
    }
    if (vw === 'scanners') {
runActiveScanner();
    }
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  return { ok: true };
}

function currentViewName(): string {

  try {
    return getView() || '';
  } catch {
    return '';
  }
}

export function wonClientsData(): BizItem[] {
syncBizFromS();
  return (getBiz() || []).filter((b) => b && b.stage === 'ganado');
}

export function exitChatIAData(): void {
  try {
setChatReturnSlice(null);
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {
setBodyFlag('chat-mode', false);
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {
openHubDirect();
    return;
  } catch {
    try {
showViewDirect('connect');
showHubGateDirect(true);
    } catch (x) {
safeCatchDirect(x, 'views-misc');
    }
  }
}

export function mapCountryFilterData(v?: unknown): void {
setMapCountrySlice(v || 'ALL');
setMarketSlice('ALL');
persistNow();
  try {
renderMapMarkers();
    return;
    throw new Error('no markers');
  } catch {

    try {
recalcDirect();
renderTopbarDirect();
renderNavUserDirect();
    } catch (e2) {
safeCatchDirect(e2, 'views-misc');
    }
  }
}

export function setMarketData(m?: unknown): void {
setMarketSlice(m && m !== 'ALL' ? m : 'ALL');
persistNow();
  try {
recalcDirect();
renderTopbarDirect();
renderNavUserDirect();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
}

export function centerMarketMapData(lat?: unknown, lng?: unknown, zoom?: unknown, market?: unknown): void {
  try {
centerMapOn(lat as number | undefined, lng as number | undefined, zoom as number | undefined);
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {
setMarketDirect(market);
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
}

export function showBizData(id?: unknown, fn?: unknown): void {
  if (fn === 'web') {
goWebsForDirect(id);
  } else if (fn === 'pack') {
setPackBizSlice(id);
showViewDirect('servicios');

    try {
renderServices();
    } catch (e) {
safeCatchDirect(e, 'views-misc');
    }
  } else if (fn === 'analisis') {
setAnaSelSlice(id);
showViewDirect('analisis');
renderAnalisisDirect();
  } else {

    try {
goProposalForData(id);
    } catch (e) {
safeCatchDirect(e, 'views-misc');
    }
  }
}

export function setPanelTabData(tab?: unknown): void {
setPanelTabSlice(tab);
}

export function refreshMarketsData(): void {
  try {
recalcDirect();
renderTopbarDirect();
renderNavUserDirect();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
toastDirect('Vista actualizada');
}

export function sortedBizForSelect(): BizItem[] {
syncBizFromS();
  const list = (getBiz() || []).slice();
  try {
    return sortByRealDirect(getBiz());
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  return list.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
}

export { genDnaData, upsellRowsFor, lecturaData, moneyFmtData, agencyNameData, agentNameData, navUserChipData } from './misc-dna';

export function scanxOfferData(bizId?: string, svcId?: string): void {
  try {
setPackSlice([svcId as string]);
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {
setPackBizSlice(bizId);
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {
setPropBizSlice(bizId);
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
persistNow();
  try {
showViewDirect('propuestas');
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  try {

renderProposals();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
toastDirect('Pack listo en Propuestas');
}

export function bugReportMarkdownData(): string {
syncBugReportsFromS();
  const rows = getBugReports() || [];
  let md = '# MiaLike · Bug reports\n\n' + rows.length + ' informe(s) · generado ' + new Date().toISOString() + '\n\n---\n\n';
rows.slice().reverse().forEach((r) => {
md += '## ' + r.at + ' · ' + r.user + ' · vista: ' + r.view + '\n\n' + r.text + '\n\n---\n\n';
  });
  return md;
}

export function sendBugReportData(text?: string): { ok: boolean } {
  const t = String(text || '').trim();
  if (!t) {
toastDirect('Describe el bug primero', 'warn');
    return { ok: false };
  }
syncBugReportsFromS();
  let me = '—';
  try {
    const u = currentUserDirect() as _NavUser | null;
me = (u && u.name) || '—';
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  let view = '—';
  try {
view = getView() || '—';
  } catch {
view = '—';
  }
pushBugReportSlice({ at: new Date().toISOString(), user: me, view, text: t });
persistNow();
  try {
syncBugReportsFromS();
    const n = (getBugReports() || []).length;
toastDirect('Bug guardado en el buzón (' + n + ' en histórico). El admin puede exportar bugreport.md', 'ok');
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  return { ok: true };
}

export function clearBugReportsData(confirmed?: boolean): { ok: boolean } {
  try {
    if (!isAdminDirect()) {
toastDirect('Solo admin', 'warn');
      return { ok: false };
    }
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
  if (!confirmed) {
    try {
      if (typeof confirm === 'function') {
syncBugReportsFromS();
        const n = (getBugReports() || []).length;
        if (!confirm('¿Vaciar el buzón de bugs (' + n + ' informes)?')) return { ok: false };
      }
    } catch (e) {
safeCatchDirect(e, 'views-misc');
    }
  }
  try {
setBugReportsSlice([]);
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
persistNow();
  try {
renderAdminDirect();
  } catch (e) {
safeCatchDirect(e, 'views-misc');
  }
toastDirect('Buzón de bugs vaciado', 'ok');
  return { ok: true };
}

export function calcROICompute(closesRaw?: string, packKey?: string, table?: Record<string, (string | number | null)[]>): { closes: number; month1: string; mrr6: string; year: string } {
  const clampV = (v: number, lo: number, hi: number): number => {
    try {
      return clampDirect(v, lo, hi);
    } catch (e) {
safeCatchDirect(e, 'views-misc');
    }
    return Math.min(hi, Math.max(lo, v));
  };
  const closes = clampV(parseInt(closesRaw || '', 10) || 8, 1, 30);

  const rp = (table || ROI)[packKey as string] || (table || ROI).pro || [0, 0];
  const setup = Number(rp[0]) || 0;
  const mrr = Number(rp[1]) || 0;
  return {
closes,
month1: eurFmt(closes * (setup + mrr)),
mrr6: eurFmt(closes * 6 * mrr) + '/mes',
year: eurFmt(closes * 12 * (setup + mrr * 12)) };
}
