import { resolveAct } from './lib/events';
import { dedupeCartera } from './domains/intel/domain';
import { showView } from './domains/sistema/hub-run';
import { onPostMount } from './core/viewmount';
import { importGoogleDatos, enrichWeakLeads, toggleAuto, runAutoCycle } from './domains/sistema/auto';
import { applyAutoInterval } from './domains/sistema/topbarview';
import { scanZone, stopRadar, renderRadarView } from './domains/captura/radarbox';
import { setRadarZone } from './domains/captura/zonefan';
import { centerMap, renderMapMarkersSoon } from './domains/captura/mapviews';
import { exportCSV, copyWA } from './domains/io/io';
import type { ActName } from './lib/actNames';
import { verifyDomain, verifyBizDomains, renderAnalisis } from './domains/intel/intel';
import { setMarket, refreshMarkets, openGmapsSearch, addManualBiz, renderUpsellList } from './domains/sistema/misc';
import { renderSmmCalc, saveSmmConn, testSmmConn } from './domains/genera/smmview';
import { setMapQuerySlice } from './store/slices/mapQuery';
import { setLeadsMoSlice } from './store/slices/leadsMo';
import { setProtoSelSlice } from './store/slices/protoSel';
import { setRoutingTask } from './store/slices/routing';
import { setPackBizSlice } from './store/slices/packBiz';
import { setPropBizSlice } from './store/slices/propBiz';
import { setRadarSlice } from './store/slices/radar';
import { setAnaSelSlice } from './store/slices/anaSel';
import { setAutoSlice } from './store/slices/auto';
import { getServ, setServSlice } from './store/slices/serv';
import { persistDebounced } from './lib/persist';
import { toast, $, $$, clamp } from './lib/dom';
import { S as state } from './core/state';
import { packToProposals, clearPack, renderProposals, sendEmailNow, sendTelegramNow, scheduleSequence, runService, stopService } from './domains/comercial/comercial';
import { sendWhatsAppNow, fillWaBizForm } from './domains/comercial/propuestasview';
import { buildKanbanDnD } from './domains/sistema/team';

export function renderWebs(...a: unknown[]): void {
  try {
    const f = _lkGc('renderWebs');
    if (typeof f === 'function') f(...a);
  } catch { /* sin vista: noop */ }
}

export function fillWaBizFormBoot(): void {
fillWaBizForm();
}
export function initWebChatboxEvents(...a: unknown[]): void {
  try {
    const f = _lkGc('initWebChatboxEvents');
    if (typeof f === 'function') f(...a);
  } catch { /* sin vista: noop */ }
}
export function renderAI(...a: unknown[]): void {
  try {
    const f = _lkGc('renderAI');
    if (typeof f === 'function') f(...a);
  } catch { /* sin vista: noop */ }
}
export function renderAICost(...a: unknown[]): void {
  try {
    const f = _lkGc('renderAICost');
    if (typeof f === 'function') f(...a);
  } catch { /* sin vista: noop */ }
}

function _lkGc(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* sin vista: noop */ }
  return null;
}

export function renderTerm(...a: unknown[]): void { const f = _lkGc('renderTerm'); if (f) f(...a); }
export function renderMedia(...a: unknown[]): void { const f = _lkGc('renderMedia'); if (f) f(...a); }
export function renderTaller(...a: unknown[]): void { const f = _lkGc('renderTaller'); if (f) f(...a); }
export function renderBots(...a: unknown[]): void { const f = _lkGc('renderBots'); if (f) f(...a); }
export function renderShops(...a: unknown[]): void { const f = _lkGc('renderShops'); if (f) f(...a); }

const __beSeen = new WeakSet<object>();
function __on(el: Element | null, ev: string, fn: (e: Event) => unknown): void {
    try {
        if (!el || typeof el.addEventListener !== 'function') return;
        if (__beSeen.has(el)) return;
__beSeen.add(el);
el.addEventListener(ev, fn);
    } catch {
        /* noop */
    }
}
export function bindEvents() {
$$('.nav-item').forEach((n: Element) => __on(n, 'click', function (_ev: Event) {
        if (n.getAttribute('data-act'))
            return; 
        const v = (n as HTMLElement).dataset.view;
        if (!v)
            return;
showView(v);
    }));
$$('.mchip').forEach((c: Element) => __on(c, 'click', () => setMarket((c as HTMLElement).dataset.market)));
    const br = $('#btnRefresh');
    if (br)
__on(br, 'click', refreshMarkets);
    const bs = $('#btnScan');
    if (bs)
__on(bs, 'click', scanZone);
    const brs = $('#btnRadarStop');
    if (brs)
__on(brs, 'click', stopRadar);
    const bgi = $('#btnGoogleImport');
    if (bgi)
__on(bgi, 'click', importGoogleDatos);
    const bdd = $('#btnDedupe');
    if (bdd)
__on(bdd, 'click', dedupeCartera);
    const ben = $('#btnEnrich');
    if (ben)
__on(ben, 'click', enrichWeakLeads);

    const rz = $('#radarZone');
    if (rz)
__on(rz, 'change', (e: Event) => setRadarZone((e.target as HTMLInputElement).value));
    const rs = $('#radarSource');
    if (rs)
__on(rs, 'change', (e: Event) => { setRadarSlice({ source: (e.target as HTMLInputElement).value }); persistDebounced(); renderRadarView(); });

    const bg = $('#btnOpenGmaps');
    if (bg)
__on(bg, 'click', openGmapsSearch);
    const bm = $('#btnManualAdd');
    if (bm)
__on(bm, 'click', addManualBiz);
    const ces = $('#btnCenterES');
    if (ces)
__on(ces, 'click', () => centerMap('ES'));
    const cit = $('#btnCenterIT');
    if (cit)
__on(cit, 'click', () => centerMap('IT'));
    const be = $('#btnExport');
    if (be)
__on(be, 'click', exportCSV);
    const mq = $('#mapQuery');
    if (mq)
__on(mq, 'input', (e: Event) => { setMapQuerySlice((e.target as HTMLInputElement).value); renderMapMarkersSoon(); });

    const bd = $('#btnDns');
    if (bd)
__on(bd, 'click', verifyDomain);
    const bdb = $('#btnDnsBiz');
    if (bdb)
__on(bdb, 'click', verifyBizDomains);
    const lm = $('#leadsMo');
    if (lm)
__on(lm, 'change', (e: Event) => { setLeadsMoSlice(clamp(parseInt((e.target as HTMLInputElement).value, 10) || 120, 10, 2000)); persistDebounced(); renderAICost(); });
    const wb = $('#webBiz');
    if (wb)
__on(wb, 'change', (e: Event) => setProtoSelSlice((e.target as HTMLInputElement).value));

    const wam = $('#webAiModel');
    if (wam)
__on(wam, 'change', (e: Event) => { setRoutingTask('Prototipos web', (e.target as HTMLInputElement).value); persistDebounced(); renderWebs(); });
    const scs = $('#smmCalcService');
    if (scs)
__on(scs, 'change', renderSmmCalc);
    const sq = $('#smmQty');
    if (sq)
__on(sq, 'input', renderSmmCalc);
    const sbs = $('#btnSmmSave');
    if (sbs)
__on(sbs, 'click', saveSmmConn);
    const sbt = $('#btnSmmTest');
    if (sbt)
__on(sbt, 'click', testSmmConn);
    const ub = $('#upBiz');
    if (ub)
__on(ub, 'change', renderUpsellList);
    const pt = $('#packToProp');
    if (pt)
__on(pt, 'click', packToProposals);
    const cp = $('#clearPack');
    if (cp)
__on(cp, 'click', clearPack);
    const pbs = $('#packBizSel');
    if (pbs)
__on(pbs, 'change', (e: Event) => setPackBizSlice((e.target as HTMLInputElement).value || null));

    const pbz = $('#propBiz');
    if (pbz)
__on(pbz, 'change', (e: Event) => { setPropBizSlice((e.target as HTMLInputElement).value); renderProposals(); });
    const bse = $('#btnSendEmail');
    if (bse)
__on(bse, 'click', sendEmailNow);
    const bsw = $('#btnSendWhatsApp');
    if (bsw)
__on(bsw, 'click', sendWhatsAppNow);
    const bst = $('#btnSendTelegram');
    if (bst)
__on(bst, 'click', sendTelegramNow);
    const bsq = $('#btnSchedule');
    if (bsq)
__on(bsq, 'click', scheduleSequence);
    const bcw = $('#btnCopyWa');
    if (bcw)
__on(bcw, 'click', copyWA);
    const bat = $('#btnAutoToggle');
    if (bat)
__on(bat, 'click', toggleAuto);
    const bcn = $('#btnCycleNow');
    if (bcn)
__on(bcn, 'click', () => runAutoCycle(true));
    const ai = $('#autoInterval');
    if (ai)
__on(ai, 'change', (e: Event) => {
setAutoSlice({ interval: parseInt((e.target as HTMLInputElement).value, 10) });
            if (state.auto?.on)
applyAutoInterval();
persistDebounced();
toast('Intervalo: ' + ((state.auto?.interval ?? 0) / 1000) + ' s');
        });

    const abz = $('#anaBiz');
    if (abz)
__on(abz, 'change', (e: Event) => { setAnaSelSlice((e.target as HTMLInputElement).value); renderAnalisis(); });

    const aam = $('#anaAiModel');
    if (aam)
__on(aam, 'change', (e: Event) => { setRoutingTask('Análisis de identidad', (e.target as HTMLInputElement).value); persistDebounced(); });
    const ssc = $('#servScope');
    if (ssc)
__on(ssc, 'change', (e: Event) => { setServSlice({ scope: (e.target as HTMLInputElement).value }); persistDebounced(); });
    const scc = $('#servCountry');
    if (scc)
__on(scc, 'change', (e: Event) => { setServSlice({ country: (e.target as HTMLInputElement).value }); persistDebounced(); });
    [['servAna', 'analizar'], ['servWeb', 'web'], ['servPack', 'pack'], ['servProp', 'propuesta'], ['servEnvia', 'enviar']].forEach((pair: string[]) => {
        const el = $('#' + pair[0]);
        if (el)
__on(el, 'change', (e: Event) => { const st0 = getServ().steps || {}; st0[pair[1]] = (e.target as HTMLInputElement).checked; setServSlice({ steps: st0 }); persistDebounced(); });
    });

    const slm = $('#servLimit');
    if (slm)
__on(slm, 'change', (e: Event) => { setServSlice({ limit: parseInt((e.target as HTMLInputElement).value, 10) || 10 }); persistDebounced(); });
    const sdl = $('#servDelay');
    if (sdl)
__on(sdl, 'change', (e: Event) => { setServSlice({ delay: parseInt((e.target as HTMLInputElement).value, 10) || 600 }); persistDebounced(); });
    const srn = $('#btnServRun');
    if (srn)
__on(srn, 'click', runService);
    const sst = $('#btnServStop');
    if (sst)
__on(sst, 'click', stopService);
buildKanbanDnD();
}

onPostMount(bindEvents);
