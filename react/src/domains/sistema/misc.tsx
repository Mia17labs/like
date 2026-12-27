import { esc as escDirect, hms as hmsDirect, $, openExternal, copyText } from '../../lib/dom';

import type { ActName } from '../../lib/actNames';

import { bizById } from '../intel/domain';

import { setWebIdentityViewSlice, setDsChipViewSlice, setBizOptionsViewSlice, setUpsellViewSlice, setLecturaViewSlice, setNavUserViewSlice, setMediaIcoViewSlice, setTallerIcoViewSlice, setJobsViewSlice, getRadarLogView, setRadarLogViewSlice } from '../../store/slices/misc';

import { setBugUiSlice } from '../../store/slices/bugUi';

import type { AppSnap, BizOption, ChipUser, DsData, JobRow, LecturaData, UpsellRow } from './misc-view';

import { isAdmin } from './auth-run';

import { api as MiaChatEngineApi } from '../genera/chatengine';

import type { BizItem } from '../../store/slices/biz';
import type { BugReport } from '../../store/slices/bugReports';
import type { ChainState } from '../../store/slices/appstate';

import { getChain, setChainSlice, syncChainFromS, getAppsExport } from '../../store/slices/appstate';
import type { TermState } from '../../store/slices/term';
import type { RadarState } from '../../store/slices/radar';
import type { TallerState } from '../../store/slices/taller';
import type { MediaState } from '../../store/slices/media';
import type { MediaItem } from '../../store/slices/media';
import type { AppCatalogItem } from './apps';

interface TallerPackView {
accent?: string;
icon?: string;
title?: string;
cat?: string;
out?: string;
}

export * from './misc-view';

export { ToastBody, ToastIconView, ToastHost } from './toast-body';
export type { ToastBodyData, ToastIcon } from './toast-body';

export function showDsChip(_sel: string, d: DsData): void {

setDsChipViewSlice({ d });
}

export function showBizOptions(_sel: Element | null, list: BizOption[]): void {

setBizOptionsViewSlice({ list: list.filter((b) => !!b && typeof b === 'object') });
}

export function showUpsellList(rows: UpsellRow[] | null, emptyInner: string): void {

setUpsellViewSlice({ rows: rows ? rows.filter((r) => !!r && typeof r === 'object') : null, emptyInner });
}

export function showLectura(d: LecturaData): void {

setLecturaViewSlice({ d });
}

export function showUserChip(u: ChipUser | null): void {

setNavUserViewSlice({ u });
}

export function showIco(el: Element | null, brand: string): void {

  if (!el) return;
  const id = (el as HTMLElement).id || '';
  if (id === 'mediaModelIco') setMediaIcoViewSlice({ brand });
  else setTallerIcoViewSlice({ brand });
}

export function showJobs(_panel: Element | null, rows: JobRow[] | null): void {

setJobsViewSlice({ rows: rows ? rows.filter((r) => !!r && typeof r === 'object') : null });
}

function termRenderSkillsUI(): void {
  try {
    const f = resolveAct('termRenderSkillsUI');
    if (typeof f === 'function') f();
  } catch { /* sin vista: noop */ }
}
import { setBodyFlag } from '../../store/slices/bodyFlags';
import { getTaller, setTallerSlice, syncTallerFromS } from '../../store/slices/taller';

import { tallerPackData as tallerPack } from '../genera/tallerpacks';
import { getTerm, syncTermFromS, setTermSlice } from '../../store/slices/term';

import { getRadar, syncRadarFromS } from '../../store/slices/radar';
import { getMedia, syncMediaFromS } from '../../store/slices/media';

import { getBugReports, syncBugReportsFromS } from '../../store/slices/bugReports';

function miscSnap() {
    const tm: TermState = {};
    const rz: RadarState = {};
    const t: TallerState = {};
    const md: MediaState = {} as MediaState;
    try { syncTermFromS(); Object.assign(tm, getTerm() || {}); } catch { /* noop */ }
    try { syncRadarFromS(); Object.assign(rz, getRadar() || {}); } catch { /* noop */ }
    try { syncTallerFromS(); Object.assign(t, getTaller() || {}); } catch { /* noop */ }
    try { syncMediaFromS(); Object.assign(md, getMedia() || {}); } catch { /* noop */ }
    return { tm, rz, t, md };
}

import { addClientFinderRowData, gmapsSearchUrl, addManualBizData, toggleHasBookingData, wonClientsData, exitChatIAData, mapCountryFilterData, setMarketData, centerMarketMapData, showBizData, setPanelTabData, refreshMarketsData, sortedBizForSelect, genDnaData, upsellRowsFor, lecturaData, moneyFmtData, agencyNameData, agentNameData, navUserChipData, scanxOfferData, bugReportMarkdownData, sendBugReportData, clearBugReportsData } from './misc-run';
import { APP_CATALOG } from './apps';
import { DS_ICONS } from './brands';
export function scrollToMondaySprint() {
    const el: Element | null = $('#mondaySprint');
    if (el)
el.scrollIntoView({
behavior: 'smooth',
block: 'start'
        });
}

export function applyTermChatMode() {
    const ms = miscSnap();
    const mode = MiaChatEngineApi.safeMode ? MiaChatEngineApi.safeMode(ms.tm.mode) : (ms.tm.mode === 'normal' ? 'normal' : 'agency');
setTermSlice({ mode: mode });

    const agency = mode === 'agency';
setBodyFlag('chat-mode-agency', agency);
setBodyFlag('chat-mode-normal', !agency);

    try {
termRenderSkillsUI();
    }
    catch (e) {
safeCatch(e, "views-misc");
    }

}

export function addClientFinderRow(idx?: number) {
addClientFinderRowData(idx);
}
export async function googleTextSearch(apiKey?: string, textQuery?: string, lat?: number | null, lng?: number | null, radiusM?: number | null): Promise<unknown[]> {
    const body: { textQuery?: string; maxResultCount: number; locationBias?: { circle: { center: { latitude: number; longitude: number }; radius: number } } } = {
textQuery: textQuery,
maxResultCount: 20
    };
    if (lat != null && lng != null)
body.locationBias = {
circle: {
center: {
latitude: lat,
longitude: lng
                },
radius: Math.min(radiusM || 5000, 50000)
            }
        };
    
    if (sbOnDirect()) {
        const pd = (await provJsonDirect({ provider: 'places', method: 'POST', path: '/v1/places:searchText', query: { _mask: 'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.websiteUri,places.nationalPhoneNumber,places.internationalPhoneNumber,places.primaryType,places.priceLevel,places.businessStatus,places.currentOpeningHours,places.googleMapsUri,places.photos' }, data: body })) as { places?: unknown[]; error?: { message?: unknown } };
        if (pd.error) throw new Error(String(pd.error.message || 'Places'));
        return pd.places || [];
    }
    const r: Response = await fetchWithTimeout('https://places.googleapis.com/v1/places:searchText', {
method: 'POST',
headers: {
'Content-Type': 'application/json',

            ...(apiKey ? { 'X-Goog-Api-Key': apiKey } : null),
'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.websiteUri,places.nationalPhoneNumber,places.internationalPhoneNumber,places.primaryType,places.priceLevel,places.businessStatus,places.currentOpeningHours,places.googleMapsUri,places.photos'
        },
body: JSON.stringify(body)
    });
    if (!r.ok) {
        const err: { error?: { message?: string } } | null = await r.json().catch(() => null);
        throw new Error((err && err.error && err.error.message) || ('HTTP ' + r.status));
    }
    const d: { places?: unknown[] } = await r.json();
    return d.places || [];
}

export function openGmapsSearch() {
    const zone = miscSnap().rz.zone;
    const cat = (($('#manualCat') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value);

openExternal(gmapsSearchUrl(zone, cat));
}

export function addManualBiz() {
    const r: { ok: boolean; warn?: string } = addManualBizData({
zone: miscSnap().rz.zone,
name: (($('#manName') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value).trim(),
hasWeb: (($('#manHasWeb') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value),
cat: (($('#manualCat') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value),
rating: (($('#manRating') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value),
reviews: (($('#manReviews') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value),
phone: (($('#manPhone') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value).trim(),
address: ((($('#manAddress') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value?.trim()) ?? ''),
    });
    if (!r.ok)
        return;

    try {
        const cur = (getRadarLogView() as { time: string; msg: string; cls: string }[]).filter((r) => !!r && typeof r === 'object');
cur.push({ time: hmsDirect(), msg: 'Manual · ' + escDirect(((($('#manName') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value) || '').trim()) + ' añadido a la Cartera', cls: 'log-row hi' });
        while (cur.length > 30) cur.shift();
setRadarLogViewSlice(cur);
    } catch { /* sin log: noop */ }
    (($('#manName') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value) = '';
    (($('#manPhone') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value) = '';
    (($('#manRating') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value) = '';
    (($('#manReviews') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value) = '';
}

export function toggleHasBooking(bizId?: string, val?: boolean) {
toggleHasBookingData(bizId, val);
}

export function wonClients() {
    return wonClientsData();
}
export function dsGo(step?: string | number) {

step = parseInt(String(step), 10) || 2;
syncTallerFromS();
setTallerSlice({ step: step });
    try {

        for (const n of ['tallerFillBizSel', 'tallerFillModels', 'tallerSyncLangToneUI', 'tallerBizCardHtml', 'tallerFormHtml', 'tallerRefreshToolsLive'] as Array<ActName>) {
            const f = resolveAct(n);
            if (typeof f === 'function') f();
        }
dsSyncSelected();
        for (const n of ['tallerRenderHist', 'tallerUpdateLivePreview'] as Array<ActName>) {
            const f = resolveAct(n);
            if (typeof f === 'function') f();
        }
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'sistema:dsGo');
    }
}
export function dsSyncSelected() {
    const pack = tallerPack() as TallerPackView;

    const accent = pack.accent || '#3d9bff';

    const sk = (resolveAct('tallerSkillFor') as ((p: unknown) => { name?: string; tools?: string[] } | null) | null)?.(pack) ?? null;
    const tools = (sk && sk.tools) ? sk.tools.join(' · ') : (pack.out || '');

    const a: Element | null = $('#dsSelectedPack');
    const b: Element | null = $('#dsSelectedPack3');
    if (a || b) {
showDsChip('#dsSelectedPack', { accent: accent, icon: pack.icon && DS_ICONS[pack.icon] ? pack.icon : 'doc', title: pack.title || '', cat: pack.cat || '', skillName: (sk && sk.name) || '', tools: tools });
    }
}
export function buildAppsExportSnapshot(): AppSnap | null {

    const ms = miscSnap();

    const Sapps: AppSnap | null = getAppsExport() || null;
    let snap: AppSnap | null = Sapps;
    if (ms.t && ms.t.lastPlain) {

snap = {
title: ((tallerPack() as { title?: string }).title || 'Taller') + ' · ' + (((resolveAct('tallerCtx') as (() => { name?: string }) | null)?.()?.name) || ''),
plain: ms.t.lastPlain,
html: ms.t.lastHtml || ms.t.menuHtml || '',
packId: ms.t.pack ?? undefined,
at: Date.now(),
source: 'taller'
        };
    }
    if (ms.md && ms.md.items && ms.md.items[0]) {
        const it = ms.md.items[0] as MediaItem & { at?: number };
        if (!snap || (snap.at && it.at && it.at > snap.at)) {
            /* */
        }
    }
    return snap || Sapps;
}
export function renderApps() {
    /* */
}
export function appsOpenWithExport(appId?: string) {
    const app: AppCatalogItem | undefined = (APP_CATALOG as AppCatalogItem[]).find(function (a) {
        return a.id === appId;
    });
    const snap: AppSnap | null = buildAppsExportSnapshot();
    if (snap && snap.plain) copyText(snap.plain).then(function () {
            if (app && app.open)

openExternal(app.open);
toast('Texto copiado · ' + ((app && app.name) || 'app') + ' abierta');
        }, function (e: unknown) {
safeCatch(e, 'misc:clip');
            if (app && app.open)

openExternal(app.open);
        });
    else if (app && app.open) {

openExternal(app.open);
    }
}

export function exitChatIA() {
exitChatIAData();
}
export function onMapCountryFilter(v?: string) {
mapCountryFilterData(v);
}
export function setMarket(m?: string) {
setMarketData(m);
}

export function centerMarketMap(lat?: number, lng?: number, zoom?: number, market?: string) {
centerMarketMapData(lat, lng, zoom, market);
}

export function showBiz(id?: string, fn?: string) {
showBizData(id, fn);
}

export function setPanelTab(tab?: string) {

setPanelTabData(tab);
}
export function refreshMarkets() {

refreshMarketsData();
}
export function toggleLangDd(ev?: Event) {

    if (ev)
ev.preventDefault();
}

export function fillBizSelect(sel?: HTMLElement | null) {
    if (!sel)
        return;
    const cur = (sel as HTMLSelectElement).value;
    const list: BizItem[] = sortedBizForSelect(); 
showBizOptions(sel, list.map((b) => ({ id: b.id, name: b.name, reviews: b.reviews || 0 })));
    if (list.some((b) => b.id === cur))
        (sel as HTMLSelectElement).value = cur;
}

export function genDnaFor(b?: BizItem) {
genDnaData(b);
}
export function renderIdentity(b?: { dna?: unknown }) {
    if (!b || !b.dna)
        return;

setWebIdentityViewSlice({ dna: b.dna });
}

export function renderUpsellList() {
    const list: Element | null = $('#upList');
    if (!list)
        return;
    const sel: HTMLSelectElement | null = ($('#upBiz') as HTMLSelectElement | null);
    const b = sel ? bizById(sel.value) : null;
    if (!b) {
showUpsellList(null, 'Elige un negocio para ver sugerencias.');
        return;
    }
showUpsellList(upsellRowsFor(b), '');
}

export function renderLectura() {
    const el: Element | null = $('#lecturaBody');
    if (!el)
        return;
    const d: { n: number; won: number; mrr: string; packN: number } = lecturaData();
showLectura({ n: d.n, won: d.won, mrr: d.mrr, packN: d.packN });
}

export function moneyFmt(n?: number, b?: BizItem) {
    return moneyFmtData(n, b);
}
export function agencyName() {
    return agencyNameData();
}
export function agentName() {
    return agentNameData();
}

export function renderNavUser() {
    const el: Element | null = $('#navUserChip');
    if (!el)
        return;
    const d: { name: string; logoDataUrl: string } | null = navUserChipData();
    if (!d) {
showUserChip(null);
        return;
    }
showUserChip({ name: d.name, logoDataUrl: d.logoDataUrl });
}
export function renderUsers() {
    /* */
}
export function renderBlockchain() {

    let c: ChainState | null = null;
    try { syncChainFromS(); } catch { /* noop */ }
    try { c = getChain(); } catch { /* noop */ }
    if (!c) {
c = { network: 'polygon', token: 'USDT', wallets: {}, memo: '', amount: '', client: '', log: [] };
      try { setChainSlice(c); } catch { /* noop */ }
    }
    const net: HTMLInputElement | null = ($('#bcNetwork') as HTMLInputElement | null);
    if (net)
net.value = c.network || 'polygon';
    const tok: HTMLInputElement | null = ($('#bcToken') as HTMLInputElement | null);
    if (tok)
tok.value = c.token || 'USDT';
    const w: HTMLInputElement | null = ($('#bcWallet') as HTMLInputElement | null);
    if (w)
w.value = (c.wallets && c.wallets[c.network]) || '';
    const m: HTMLInputElement | null = ($('#bcMemo') as HTMLInputElement | null);
    if (m)
m.value = c.memo || '';
    const a: HTMLInputElement | null = ($('#bcAmount') as HTMLInputElement | null);
    if (a)
a.value = c.amount || '';
    const cl: HTMLInputElement | null = ($('#bcClient') as HTMLInputElement | null);
    if (cl)
cl.value = c.client || '';

    { const f = resolveAct('bcUpdatePayPreview'); if (typeof f === 'function') f(); }

}

export function scanxOffer(bizId?: string, svcId?: string) {
scanxOfferData(bizId, svcId);
}
export function renderClientes() {
    /* */
}
export function setUserRoleFromEl(this: HTMLSelectElement, val?: string) {

    { setUserRoleDue(this.getAttribute('data-arg'), val != null ? val : this.value); }
}
export function setUserWorkModeFromEl(this: HTMLSelectElement, val?: string) {

    { setUserWorkModeDue(this.getAttribute('data-arg') ?? undefined, val != null ? val : this.value); }
}

export function openBugReport() {
setBugUiSlice({ open: true });
};
export function closeBugReport() {
setBugUiSlice({ open: false });
};

export function bugReportMarkdown() {
    return bugReportMarkdownData();
}
export function sendBugReport() {
    const ta: HTMLTextAreaElement | null = document.getElementById('bugReportText') as HTMLTextAreaElement | null;
    const text = ta ? ta.value.trim() : '';
    const r: { ok: boolean } = sendBugReportData(text);
    if (!r.ok)
        return;
    if (ta)
ta.value = '';

closeBugReport();

};
export function exportBugReports() {
    if (typeof isAdmin === 'function' && !isAdmin()) {
toast('Solo admin', 'warn');
        return;
    }

    let rows: BugReport[] = [];
    try { syncBugReportsFromS(); rows = getBugReports() || []; } catch { /* noop */ }
    if (!rows.length) {
toast('El buzón está vacío', 'warn');
        return;
    }
    try {
        downloadBlob('bugreport.md', [bugReportMarkdown()], 'text/markdown;charset=utf-8;');
toast('bugreport.md exportado · ' + rows.length + ' informe(s)', 'ok');
    }
    catch (eD) {
        if (typeof safeCatch === 'function')
safeCatch(eD, 'bugreport');
    }
};
export function clearBugReports() {
clearBugReportsData();
};

const _guiaBuilt = true; void _guiaBuilt; 
export function renderGuia() {
    /* */
}
export function guiaToggle(_id?: string) {
    /* */
}
export function guiaJump(_id?: string) {
    /* */
}

publishHarness({ onMapCountryFilter, setMarket, showBiz });

import { registerAct, resolveAct } from '../../lib/events';

import { setUserRole as setUserRoleDue, setUserWorkMode as setUserWorkModeDue } from './adminview';

import { publishHarness } from '../../core/harness';

import { fetchWithTimeout, safeCatch } from '../../lib/utils';
import { provJson as provJsonDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';

import { toast, downloadBlob } from '../../lib/dom';
registerAct('renderNavUser', renderNavUser);

registerAct('setUserRoleFromEl', function (this: unknown, ...a: unknown[]) { setUserRoleFromEl.call(this as HTMLSelectElement, a[0] as string | undefined); });
registerAct('setUserWorkModeFromEl', function (this: unknown, ...a: unknown[]) { setUserWorkModeFromEl.call(this as HTMLSelectElement, a[0] as string | undefined); });
registerAct('setMarket', (...a: unknown[]) => {
setMarket(typeof a[0] === 'string' ? a[0] : undefined);
});
registerAct('agencyName', () => agencyName());
registerAct('agentName', () => agentName());
registerAct('moneyFmt', (...a: unknown[]) => moneyFmt(typeof a[0] === 'number' ? a[0] : undefined, (a[1] ?? undefined) as BizItem | undefined));

registerAct('exportBugReports', () => { exportBugReports(); });
registerAct('clearBugReports', () => { clearBugReports(); });

registerAct('closeBugReport', () => { closeBugReport(); });
registerAct('sendBugReport', () => { sendBugReport(); });

registerAct('scrollToMondaySprint', () => { scrollToMondaySprint(); });

registerAct('renderUsers', () => { renderUsers(); });

registerAct('showBiz', (...a: unknown[]) => { showBiz(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined); });

registerAct('addClientFinderRow', (...a: unknown[]) => { addClientFinderRow(typeof a[0] === 'number' ? a[0] : Number(a[0])); });

registerAct('openBugReport', () => { openBugReport(); });
registerAct('appsOpenWithExport', (...a: unknown[]) => { appsOpenWithExport(typeof a[0] === 'string' ? a[0] : undefined); });
registerAct('scanxOffer', (...a: unknown[]) => { scanxOffer(typeof a[0] === 'string' ? a[0] : undefined, typeof a[1] === 'string' ? a[1] : undefined); });
registerAct('genDnaFor', (...a: unknown[]) => genDnaFor((a[0] ?? undefined) as BizItem | undefined));
