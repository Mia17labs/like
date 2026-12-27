import { showView, restoreSidebarPref } from './domains/sistema/hub-run';
import { miaHarness, publishHarness } from './core/harness';
import { resolveAct, registerAct } from './lib/events';
import { safeCatch } from './lib/utils';
import { syncViewFromS, getView } from './store/slices/view';
import { renderMondaySprint, renderHero, renderInsights, renderPanel, renderTopbar } from './domains/sistema/panelview';
import { renderAgenda, agendaAction, weekBump } from './domains/sistema/agenda';
import { renderRadarView, renderOverpassResults, renderRadarResults } from './domains/captura/radarbox';
import { renderClfSources } from './domains/captura/finder';
import { setRadarZone } from './domains/captura/zonefan';
import { cityPickerSet } from './domains/captura/city-parts';
import { renderClientFinderResults } from './domains/captura/finder';
import { renderSMM } from './domains/genera/smmview';
import { renderWebbook } from './domains/genera/webbookview';
import { buildKanbanDnD, renderServicio } from './domains/sistema/team';
import { renderTools } from './domains/sistema/toolsview';
import { renderAI, renderTerm, renderMedia, renderWebs, initWebChatboxEvents, renderShops, renderTaller, renderBots } from './boot-events';
import { renderScore, renderAnalisis, renderOsintView } from './domains/intel/intel';
import { wonClients as _wonClients, renderClientes, renderBlockchain, renderApps, renderUsers, renderNavUser } from './domains/sistema/misc';
import { renderMapMarkers } from './domains/captura/mapviews';
import { seedAip } from './core/catalog';
import { doLogin, doLogout } from './domains/sistema/logingateview';
import { persist } from './lib/persist';
import { toast } from './lib/dom';
import { getDeliveryBiz, setDeliveryBizSlice, syncDeliveryBizFromS } from './store/slices/deliveryBiz';
import { recalc } from './domains/intel/domain';
import { renderPropuestas, renderPipeline, renderCampanas, bindCampanasOnce, renderSmspool, bindSmspoolOnce, outboxAdd, inboxAdd, renderServices } from './domains/comercial/comercial';
import { renderAuto } from './domains/sistema/auto';

{
  const mh: Record<string, unknown> = {};
  if (typeof agendaAction === 'function') mh.agendaAction = agendaAction;
  if (typeof weekBump === 'function') mh.weekBump = weekBump;
  if (typeof outboxAdd === 'function') mh.outboxAdd = outboxAdd;
  if (typeof inboxAdd === 'function') mh.inboxAdd = inboxAdd;
  if (typeof cityPickerSet === 'function') mh.cityPickerSet = cityPickerSet;
  if (typeof renderClientFinderResults === 'function') mh.renderClientFinderResults = renderClientFinderResults;
  if (typeof renderRadarResults === 'function') mh.renderRadarResults = renderRadarResults;
  if (typeof setRadarZone === 'function') mh.setRadarZone = setRadarZone;
  if (typeof doLogin === 'function') mh.doLogin = doLogin;
  if (typeof doLogout === 'function') mh.doLogout = doLogout;

  if (typeof renderCurrentView === 'function') mh.renderCurrentView = renderCurrentView;

  if (typeof showView === 'function') mh.showView = showView;

  if (typeof persist === 'function') mh.persist = persist;
  if (typeof toast === 'function') mh.toast = toast;

  if (typeof seedAip === 'function') mh.seedAip = seedAip;
publishHarness(mh);
}

export function renderCurrentView() {
    try {
        if (typeof restoreSidebarPref === "function")
restoreSidebarPref();
    }
    catch (eSb) {
        if (typeof safeCatch === "function")
safeCatch(eSb, "main-sidebar");
    }

syncViewFromS();
    const v = getView();
    if (v === 'guia')
        return;
    if (v === 'connect') {

        try {
            const f = resolveAct('renderConnectView');
            if (f) f();
        } catch (e) {
safeCatch(e, "main");
        }
    }
    else if (v === 'panel') {
        try {
renderMondaySprint();
        }
        catch (e) {
safeCatch(e, "main");
        }
renderHero();
renderInsights();
renderPanel();
    }
    else if (v === 'agenda')
renderAgenda();
    else if (v === 'radar')
renderRadarView();
    else if (v === 'mapa')
renderMapMarkers();
    else if (v === 'score')
renderScore();
    else if (v === 'datos') {
renderOverpassResults();
        try {
            if (typeof renderClfSources === 'function')
renderClfSources();
        }
        catch (eCF) {
safeCatch(eCF, "main");
        }
    }
    else if (v === 'ia')
renderAI();
    else if (v === 'term')
renderTerm();
    else if (v === 'media')
renderMedia();
    else if (v === 'webs') {
renderWebs();
setTimeout(initWebChatboxEvents, 50);
    }
    else if (v === 'clientes')
renderClientes();
    else if (v === 'webbook')
renderWebbook();
    else if (v === 'shops')
renderShops();
    else if (v === 'smm')
renderSMM();
    else if (v === 'blockchain')
renderBlockchain();
    else if (v === 'servicios')
renderServices();
    else if (v === 'taller')
renderTaller();
    else if (v === 'propuestas')
renderPropuestas();
    else if (v === 'pipeline') {
renderPipeline();

        try {
            if (typeof buildKanbanDnD === 'function')
buildKanbanDnD();
        }
        catch (eK) {
safeCatch(eK, "main");
        }
    }

    else if (v === 'bots')
renderBots();
    else if (v === 'osint')
renderOsintView();
    else if (v === 'auto')
renderAuto();
    else if (v === 'analisis')
renderAnalisis();
    else if (v === 'servicio')
renderServicio();
    else if (v === 'campanas') {
renderCampanas();
        try {
bindCampanasOnce();
        }
        catch (e) {
safeCatch(e, "main");
        }
    }
    else if (v === 'smspool') {
renderSmspool();
        try {
bindSmspoolOnce();
        }
        catch (e) {
safeCatch(e, "main");
        }
    }
    else if (v === 'apps')
renderApps();
    else if (v === 'users')
renderUsers();
    else if (v === 'tools') {
        try {
renderTools();
        }
        catch (eT) {
safeCatch(eT, "main");
        }
    }
    else if (v === 'admin') {

        try {
miaHarness()?.renderAdmin?.();
        }
        catch (eA) {
safeCatch(eA, "main-admin");
        }
    }
    else if (v === 'entrega') {

        const w = _wonClients();

syncDeliveryBizFromS();
        const sel = getDeliveryBiz() || (w[0] && w[0].id);
setDeliveryBizSlice(sel);
    }
}
registerAct('renderCurrentView', renderCurrentView);

registerAct('showView', function (v?: unknown) { showView(typeof v === 'string' ? v : undefined); });
export function renderAll() { recalc(); renderTopbar(); renderNavUser(); renderCurrentView(); }

registerAct('renderAll', renderAll);
