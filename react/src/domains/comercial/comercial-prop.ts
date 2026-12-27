import { _qs, _toast } from './comercial-base';
import { _lastPropHtml, setLastPropHtml, _showPropAiBody, _showPropBody } from './comercial-crm';
import { openExternal } from '../../lib/dom';
import type { BizItem } from '../../store/slices/biz';
import { registerAct, resolveAct } from '../../lib/events';
import { safeCatch as _safeCatchDirect, errText as errTextH } from '../../lib/utils';
import { bizById as _bizByIdDirect, recalc as _recalcDirect } from '../intel/domain';
import { showView as _showViewDirect } from '../sistema/hub-run';
import {
proposalTemplate as _proposalTemplate,
proposalsData as _proposalsData,
packToProposalsData as _packToProposalsData,
aiTranslateProposalData as _aiTranslateProposalData,
translateProposalData as _translateProposalData,
scheduleSequenceData as _scheduleSequenceData,
goProposalForData as _goProposalForData,
anaToProposalData as _anaToProposalData,
setPipeFilterData as _setPipeFilterData,
assignBizOwnerData as _assignBizOwnerData,
myTasksData as _myTasksData,
genAiMsgData as _genAiMsgData,
setPropAiModelData as _setPropAiModelData,
showMorePipelineData as _showMorePipelineData,
} from './propuestas-run';
import { setVariantSlice as _setVariantSlice } from '../../store/slices/variant';
import { setPackBizSlice as _setPackBizSlice, getPackBiz as _getPackBiz, syncPackBizFromS as _syncPackBizFromS } from '../../store/slices/packBiz';
import { getPropBiz as _getPropBiz, setPropBizSlice as _setPropBizSlice, syncPropBizFromS as _syncPropBizFromS } from '../../store/slices/propBiz';
import { setPropTemplateSlice as _setPropTemplateSlice, getPropTemplate as _getPropTemplate, getPropAiModel as _getPropAiModel, setDossierViewSlice as _setDossierViewSlice, setCampPlanViewSlice as _setCampPlanViewSlice } from '../../store/slices/misc';
import { setPropUiSlice } from '../../store/slices/propUi';
import { getRouting as _getRouting, syncRoutingFromS as _syncRoutingFromS } from '../../store/slices/routing';
import { getAnaSel as _getAnaSel, syncAnaSelFromS as _syncAnaSelFromS } from '../../store/slices/anaSel';
import {
campCreateData as _campCreateData,
campGenerateAIData as _campGenerateAIData,
campSetStatusData as _campSetStatusData,
campDeleteData as _campDeleteData,
campPlatformTarget as _campPlatformTarget,
} from './campanas-run';
import { CAMP_TYPES as _CAMP_TYPES, campTypeById as _campTypeById } from './camptypes';
import { getCampaigns as _getCampaigns, syncCampaignsFromS as _syncCampaignsFromS } from '../../store/slices/campaigns';
import { setCampFilterSlice as _setCampFilterSlice } from '../../store/slices/campFilter';
import type { ActName } from '../../lib/actNames';
function _mpickFn(name: ActName) {
  return resolveAct(name);
}
function _showMpickShell(...a: unknown[]): void { const f = _mpickFn('showMpickShell'); if (f) f(...a); }
function _resolveMpickShell(...a: unknown[]): unknown { const f = _mpickFn('resolveMpickShell'); return f ? f(...a) : null; }
function _onModelPick(...a: unknown[]): void { const f = _mpickFn('onModelPick'); if (f) f(...a); }
function _bindModelPickersOnce(...a: unknown[]): void { const f = _mpickFn('bindModelPickersOnce'); if (f) f(...a); }
export function renderOutbox(): void {
  /* */
}
export function renderPropFollowup(): void {
  /* */
}
export function propMsgStyle(style?: unknown): void {
  const ta = (() => {
    try {
      return document.getElementById('waText') as HTMLTextAreaElement | null;
    } catch {
      return null;
    }
  })();
  if (!ta) return;
  const text= String(ta.value || '');
style = String(style || 'clear');
ta.classList.remove('prop-style-short', 'prop-style-emoji', 'prop-style-formal', 'prop-style-bold');

  if (style === 'clear') {
    if (ta.dataset.raw) ta.value = ta.dataset.raw;
    return;
  }
  if (!ta.dataset.raw) ta.dataset.raw = text;
  const base = ta.dataset.raw || text;
  if (style === 'short') {
    const lines = base.split(/\n+/).filter(Boolean);
ta.value = lines.slice(0, Math.min(4, lines.length)).join('\n');
ta.classList.add('prop-style-short');
  } else if (style === 'emoji') {
ta.value = '👋 ' + base.replace(/\n{3 }/g, '\n\n');
    if (!/✅|👉|✨/.test(ta.value)) ta.value = ta.value + '\n\n👉 ¿Te va bien una demo de 10 min?';
ta.classList.add('prop-style-emoji');
  } else if (style === 'formal') {
ta.value = base.replace(/^Hola[,!]?\s*/i, 'Buenos días,\n\n').replace(/[!]+/g, '.');
ta.classList.add('prop-style-formal');
  } else if (style === 'bold') {
    const L = base.split('\n');
    if (L[0] && L[0].indexOf('*') < 0) L[0] = '*' + L[0].replace(/^\*|\*$/g, '') + '*';
ta.value = L.join('\n');
ta.classList.add('prop-style-bold');
  }
  try {
ta.dispatchEvent(new Event('input', { bubbles: true }));
  } catch (e) {
_safeCatchDirect(e, 'proposals');
  }
}
export function renderProposals(): void {
  try {
    const box = (() => {
      try {
        return document.getElementById('propAiModelPick');
      } catch {
        return null;
      }
    })();
    if (box) {
_syncRoutingFromS();
      const routing = _getRouting() || {};

      const cur = _getPropAiModel() || routing['Copy de emails'] || routing['Copy de emails ES/IT'] || 'puter-auto';
_showMpickShell(box, _resolveMpickShell('propAi', cur, true, { compact: true }));
_onModelPick('propAi', function (id: string) {
setPropAiModel(id);
      });
_bindModelPickersOnce();
    }
  } catch (eP) {
_safeCatchDirect(eP, 'prop-ai-pick');
  }
_syncPropBizFromS();
  if (_getPropBiz()) {
    const sel = _qs('#propBiz') as HTMLInputElement | null;
    if (sel) sel.value = _getPropBiz() || '';
  }
  const id = ((_qs('#propBiz') as HTMLInputElement | null)?.value) || _getPropBiz() || '';
  const d = _proposalsData(id);
  if (d.empty) {

setPropUiSlice({ aiSubject: '' });
    const pb = _qs('#propBody');
    if (pb) _showPropBody(pb, '');
    const wa = _qs('#waText') as HTMLTextAreaElement | null;
    
    if (wa && !wa.value) wa.value = '';
    const pw = _qs('#propWebBlock');
    if (pw) _showPropBody(pw, '');

renderOutbox();
    return;
  }
  const b: BizItem | null = _bizByIdDirect(d.bizId ?? '');
  if (!b) return;
  const t = d.tpl;
  if (!t) return;
  const pb = _qs('#propBody');
  if (pb) _showPropBody(pb, t.body);
  const wat = _qs('#waText') as HTMLTextAreaElement | null;
  if (wat) wat.value = t.wa;
_setPropTemplateSlice({ body: t.body, wa: t.wa, lang: t.lang, bizId: b.id });

setPropUiSlice({ trBusy: false, trStatus: '', aiSubject: '' });
renderOutbox();

}
export function packToProposals(): void {
_syncPackBizFromS();
  const id = ((_qs('#packBizSel') as HTMLInputElement | null)?.value) || _getPackBiz() || '';
_packToProposalsData(id);
}
export async function aiTranslateProposal(b?: BizItem, templateBodyHtml?: string, templateWa?: string, L?: string) {
  return await _aiTranslateProposalData(b, templateBodyHtml, templateWa, L);
}
export async function propTranslateAI(force?: boolean): Promise<void> {
  if (force == null) {
    const c = _qs('#propAiForce') as HTMLInputElement | null;
force = !!(c && c.checked);
  }
_syncPropBizFromS();
  const id = ((_qs('#propBiz') as HTMLInputElement | null)?.value) || _getPropBiz() || '';
  const tpl = _getPropTemplate() || {};

  const body = (tpl.body as string | undefined) || _lastPropHtml || '';
  const wa = (tpl.wa as string | undefined) || ((_qs('#waText') as HTMLTextAreaElement | null)?.value) || '';

setPropUiSlice({ trBusy: true, trStatus: 'Traduciendo con IA…' });
  try {
    const b: BizItem | null = _bizByIdDirect(id);
    const r = await _translateProposalData({ bizId: id, body: body, wa: wa, lang: b ? undefined : 'es', force: force });
    if (!r.ok) return;
    const pb = _qs('#propBody');
    if (pb) {
      const bodyTxt= String(r.body || '').slice(0, 50000);

setLastPropHtml(bodyTxt);

pb.replaceChildren(document.createTextNode(bodyTxt));
    }
    const wat = _qs('#waText') as HTMLTextAreaElement | null;
    if (wat) wat.value = r.wa || '';

    if (r.subject) setPropUiSlice({ aiSubject: r.subject });
setPropUiSlice({ trStatus: r.statusText || '' });
_toast(r.toastText);
  } catch (e) {
setPropUiSlice({ trStatus: 'Error IA · se mantiene plantilla' });
_toast('Traducción IA: ' + errTextH(e), 'err');
  } finally {
setPropUiSlice({ trBusy: false });
  }
}
export function propTranslateAIFromForce() {
  const el = _qs('#propAiForce') as HTMLInputElement | null;
  return propTranslateAI(!!(el && el.checked));
}

registerAct('propTranslateAIFromForce', () => { void propTranslateAIFromForce(); });
export function renderPropuestas(): void {
renderProposals();
}
export function setVariant(v?: string): void {
_setVariantSlice(v);
renderProposals();
}
export function scheduleSequence(): void {
_syncPropBizFromS();
  const id = ((_qs('#propBiz') as HTMLInputElement | null)?.value) || _getPropBiz() || '';
_scheduleSequenceData(id);
}
export function goProposalFor(id?: unknown): void {
_goProposalForData(id);
}
export function anaToProposal(): void {
_syncAnaSelFromS();
  const b: BizItem | null = _bizByIdDirect(_getAnaSel() ?? '');
_anaToProposalData(b?.id);
}
export function setPipeFilter(mode?: string): void {
_setPipeFilterData(mode);
}

export function pipeOwnerFilterUser(this: Element | undefined, value?: unknown): void {
  const el = (this || null) as Element | null;
  let uid = '';
  try {
    const v = el && typeof el.getAttribute === 'function' ? (el as HTMLSelectElement).value : String(value || '');
    uid = String(v || '').trim();
  } catch {
    uid = '';
  }
  setPipeFilter(uid ? 'svr:' + uid : 'all');
}
export function assignBizOwner(this: Element | undefined, evOrBizId?: unknown, maybeUserId?: unknown): void {
  const t = evOrBizId as { target?: Element | null } | null | undefined;
  let el: Element | null = null;
  let bizId = '';
  let userId = '';
  if (t && t.target) {
    const tg = t.target;
el = (typeof tg.closest === 'function' ? tg.closest('[data-change-act]') || tg : tg);
  } else {
el = this as Element | null;
  }
  if (el && el.getAttribute) {
bizId = el.getAttribute('data-arg') || '';
userId = (el as HTMLSelectElement).value || '';
  } else {
bizId = String(evOrBizId || '');
userId = String(maybeUserId || '');
  }
_assignBizOwnerData(bizId, userId);
}
export function renderPipeline(): void {
  const r = _myTasksData();
  if (r.toastOnce) {
    try {
_toast('Tienes ' + r.n + ' tarea(s) pendiente(s) en Pipeline', 'warn');
    } catch (eT) {
_safeCatchDirect(eT, 'proposals');
    }
  }

}
export async function propGenerateAiMsg(): Promise<void> {
_syncPropBizFromS();
  let b = null;
  if (_getPropBiz()) {
b = _bizByIdDirect(_getPropBiz() ?? '');
  }
  if (!b) {
_toast('Selecciona un negocio en Propuestas', 'warn');
    return;
  }

setPropUiSlice({ genBusy: true });
  try {
    const r = await _genAiMsgData(b.id);
    if (!r.ok) {
_toast('IA propuesta: ' + (r.fatal || 'error'), 'err');
      return;
    }
    const wat = (() => {
      try {
        return document.getElementById('waText') as HTMLTextAreaElement | null;
      } catch {
        return null;
      }
    })();
    if (wat) wat.value = r.wa || '';
    if (r.subject) setPropUiSlice({ aiSubject: r.subject });
    const pb = (() => {
      try {
        return document.getElementById('propBody');
      } catch {
        return null;
      }
    })();
    if (pb && r.body) _showPropAiBody(pb, String(r.body));
_setPropTemplateSlice({ body: r.body, wa: r.wa, lang: r.lang, bizId: b.id, ai: true, model: r.model });
_toast('Mensajes generados con IA');
  } catch (e) {
_toast('IA propuesta: ' + (errTextH(e)), 'err');
  } finally {
setPropUiSlice({ genBusy: false });
  }
}
export function setPropAiModel(id?: string): void {
_setPropAiModelData(id);
}
export function showMorePipeline(stage?: unknown): void {
_showMorePipelineData(stage);
}

export function renderCampCatalog(): void {
  /* */
}
export function fillCampTypeSelect(): void {
  return;
}
export function renderCampList(): void {
  /* */
}
export function renderCampanas(): void {
_syncCampaignsFromS();
renderCampCatalog();
renderCampList();
}
export function campCreate(withAi?: boolean) {
  const r = _campCreateData({
typeId: (_qs('#campType') as HTMLInputElement | null)?.value ?? _CAMP_TYPES[0].id,
bizId: (_qs('#campBiz') as HTMLInputElement | null)?.value ?? '',
budget: (_qs('#campBudget') as HTMLInputElement | null)?.value,
days: (_qs('#campDays') as HTMLInputElement | null)?.value,
channel: (_qs('#campChannel') as HTMLInputElement | null)?.value ?? 'google',
notes: (_qs('#campNotes') as HTMLInputElement | null)?.value?.trim() ?? '',
  });
  if (!r.ok || !r.entry) return null;
      if (withAi) void campGenerateAI(r.entry.id);
  return r.entry;
}
export async function campGenerateAI(campId?: string): Promise<void> {
  const out = _qs('#campAiOut');
  if (out) {
out.hidden = false;
_setCampPlanViewSlice({ kind: 'loading' });
  }
  const r = await _campGenerateAIData(campId);
  if (!r.ok) {
    if (r.error && out) _setCampPlanViewSlice({ kind: 'error', message: r.error });
    return;
  }
_syncCampaignsFromS();
  const c = (_getCampaigns() || []).find(function (x?) {
    return x && x.id === r.id;
  });
  if (!c) return;
  if (out) _setCampPlanViewSlice({ kind: 'plan', plan: c.plan || '' });
renderCampList();
}
export function campSetStatus(id?: string, st?: string): void {
_campSetStatusData(id, st);
}
export function campDelete(id?: string): void {
_campDeleteData(id);
}
export function campOpenPlatform(id: string): void {
  const r = _campPlatformTarget(id);
  if (r.view === 'term') {
_showViewDirect('term');
    return;
  }
  try {

    if (r.url) openExternal(r.url);
  } catch {
    /* noop */
  }
}
export function campPickType(id?: string): void {
  const sel = _qs('#campType') as HTMLInputElement | null;
  if (sel) sel.value = id || '';
  const t = _campTypeById(id || '');
  if (t) {
    const ch = _qs('#campChannel') as HTMLInputElement | null;
    if (ch) {
      if (/Google/i.test(t.platform)) ch.value = 'google';
      else if (/Meta/i.test(t.platform)) ch.value = 'meta';
      else if (/TikTok/i.test(t.platform)) ch.value = 'tiktok';
      else if (/WhatsApp/i.test(t.platform)) ch.value = 'wa';
      else if (/Email/i.test(t.platform)) ch.value = 'email';
      else if (/SEO|Orgánico/i.test(t.platform)) ch.value = 'seo';
      else if (/GBP/i.test(t.platform)) ch.value = 'gbp';
    }
_toast('Tipo: ' + t.name);
  }
}

let __campBound = 0;
export function bindCampanasOnce(): void {

  try {
    if (__campBound) return;
__campBound = 1;
  } catch {
    return;
  }
  try {
document.addEventListener('click', function (e: Event) {
      const cat = (e.target as HTMLElement | null)?.closest('[data-camp-cat]');
      if (cat) {
        try {
_setCampFilterSlice(cat.getAttribute('data-camp-cat') || 'all');
        } catch {
          /* noop */
        }
renderCampanas();
      }
    });
  } catch {
    /* noop */
  }
}
