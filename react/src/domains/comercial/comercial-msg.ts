import { _persist, _qs, _qsa, _toast } from './comercial-base';
import { setServRunUiSlice } from '../../store/slices/servRunUi';
import { _lastPropHtml } from './comercial-crm';
import { renderProposals } from './comercial-prop';
import { openExternal } from '../../lib/dom';
import type { BizItem } from '../../store/slices/biz';
import type { ServRunProgress } from './services-run';
import { resolveAct } from '../../lib/events';
import { toast as _toastDirect, copyText as _copyTextDirect } from '../../lib/dom';
import { noteBizMove } from '../../lib/team-leads';
import { safeCatch as _safeCatchDirect } from '../../lib/utils';
import { bizById as _bizByIdDirect, recalc as _recalcDirect } from '../intel/domain';
import { renderNavUser as _renderNavUserDirect, fillBizSelect as _fillBizSelect, renderUpsellList as _renderUpsellList, renderLectura as _renderLectura } from '../sistema/misc';
import { getPropBiz as _getPropBiz, setPropBizSlice as _setPropBizSlice, syncPropBizFromS as _syncPropBizFromS } from '../../store/slices/propBiz';
import {
serviceEnabledData as _serviceEnabledData,
enabledServicesData as _enabledServicesData,
mondayUsePackData as _mondayUsePackData,
tallerPackData as _tallerPackData,
tallerSetPackData as _tallerSetPackData,
svcSetCatData as _svcSetCatData,
svcSetTypeData as _svcSetTypeData,
svcSetQData as _svcSetQData,
svcClearFiltersData as _svcClearFiltersData,
toggleServiceData as _toggleServiceData,
clearPackData as _clearPackData,
applyAnaPackData as _applyAnaPackData,
runServiceBatch as _runServiceBatch,
stopServiceData as _stopServiceData,
} from './services-run';
import { setPackBizSlice as _setPackBizSlice2, getPackBiz as _getPackBiz2, syncPackBizFromS as _syncPackBizFromS2 } from '../../store/slices/packBiz';
import { syncSvcFilterFromS as _syncSvcFilterFromS } from '../../store/slices/commerce';
import {
sendTeamChatData as _sendTeamChatData,
isEmailSending as _isEmailSendingData,
outboxAddData as _outboxAddData,
inboxAddData as _inboxAddData,
inboxUpdateData as _inboxUpdateData,
outboxUpdateData as _outboxUpdateData,
registerLeadReplyData as _registerLeadReplyData,
markPropSentData as _markPropSentData,
sendTelegramNowData as _sendTelegramNowData,
buildAutoWaTextData as _buildAutoWaTextData,
type OutExtra,
} from './mensajeria-run';
import { OBJECTIONS as _OBJECTIONS } from './objections';
import { openMailCompose as _openMailCompose } from './mail-send';

function _renderTopbarDirect(): void {
  try {
    const f = resolveAct('renderTopbar');
    if (f) f();
  } catch { /* sin vista: noop */ }
}
function _refreshAfterSend(): void {
  try {
_recalcDirect();
  } catch {
    /* noop */
  }
  try {
_renderTopbarDirect();
  } catch {
    /* noop */
  }
  try {
_renderNavUserDirect();
  } catch {
    /* noop */
  }
  try {
renderProposals();
  } catch {
    /* noop */
  }
}
export function serviceEnabled(id?: string) {
  return _serviceEnabledData(id);
}
export function enabledServices() {
  return _enabledServicesData();
}
export function mondayUsePack(id?: string): void {
_mondayUsePackData(id);
}
export function tallerPack() {
  return _tallerPackData();
}
export function tallerFocusPacks(): void {
  const nav = (() => {
    try {
      return document.querySelector('.ds-studio-packs');
    } catch {
      return null;
    }
  })();
  if (nav) nav.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
export function tallerSetPack(id?: string): void {
_tallerSetPackData(id);
}
export function renderServices(): void {
_syncSvcFilterFromS();
_fillBizSelect(_qs('#upBiz'));
_fillBizSelect(_qs('#packBizSel'));
_syncPackBizFromS2();
  if (_getPackBiz2()) {
    const el = _qs('#packBizSel') as HTMLInputElement | null;
    if (el) el.value = _getPackBiz2() || '';
  }
_renderUpsellList();
_renderLectura();
  
}
export function svcSetCat(c?: string): void {
_svcSetCatData(c);
}
export function svcSetType(t?: string): void {
_svcSetTypeData(t);
}
export function svcSetQ(q?: string): void {
_svcSetQData(q);
}
export function svcClearFilters(): void {
_svcClearFiltersData();
  const s = _qs('#svcSearch') as HTMLInputElement | null;
  if (s) s.value = '';
renderServices();
}

let __svcFiltBound = false;

let __callScriptLines: string[] = [];
export function setCallScriptLines(lines: string[]): void {
__callScriptLines = lines || [];
}
export function bindSvcFiltersOnce(): void {
  if (__svcFiltBound) return;
__svcFiltBound = true;
  try {
document.addEventListener('click', function (e: Event) {
      const catBtn = (e.target as HTMLElement | null)?.closest('[data-svc-cat]');
      if (catBtn) {
e.preventDefault();
svcSetCat(catBtn.getAttribute('data-svc-cat') || '');
        return;
      }
      const typeBtn = (e.target as HTMLElement | null)?.closest('[data-svc-type]');
      if (typeBtn) {
e.preventDefault();
svcSetType(typeBtn.getAttribute('data-svc-type') || '');
      }
    });
  } catch {
    /* noop */
  }
  const search = _qs('#svcSearch') as HTMLInputElement | null;
  if (search && !search.dataset.bound) {
search.dataset.bound = '1';
    let t: ReturnType<typeof setTimeout> | undefined = undefined;
search.addEventListener('input', function () {
      if (t) clearTimeout(t);
t = setTimeout(function () {
svcSetQ(search.value);
      }, 180);
    });
  }
}
export function toggleService(id?: string): void {
_toggleServiceData(id);
}

export function renderPack(): void {
  return;
}
export function clearPack(): void {
_clearPackData();
}
export function applyAnaPack(): void {
_applyAnaPackData();
}
export async function runService(): Promise<void> {
  const btn = _qs('#btnServRun') as HTMLButtonElement | null;
  if (btn) btn.disabled = true;

  const r = await _runServiceBatch(function (pg: ServRunProgress) {
setServRunUiSlice({ done: pg.done, total: pg.total });
  });
  if (!r.ok) {
    if (btn) btn.disabled = false;
    return;
  }
  if (btn) btn.disabled = false;
}
export function stopService(): void {
_stopServiceData();
}

export function sendTeamChat(): void {
  const r = _sendTeamChatData({
text: (((_qs('#teamChatInput') as HTMLInputElement | null)?.value) || '').trim(),
fromId: (((_qs('#teamChatFrom') as HTMLInputElement | null)?.value) || ''),
  });
  if (!r.ok) return;
  const teamChatInput = _qs('#teamChatInput') as HTMLInputElement | null;
  if (teamChatInput) teamChatInput.value = '';
}
export function outboxAdd(b?: BizItem, label?: string, channel?: string, status?: string, extra?: OutExtra) {
  return _outboxAddData(b, label, channel, status, extra);
}
export function inboxAdd(b?: BizItem, label?: string, channel?: string, status?: string, note?: string) {
  return _inboxAddData(b, label, channel, status, note);
}
export function inboxUpdate(id?: unknown, status?: unknown): void {
_inboxUpdateData(id, status);
}
export function renderInbox(): void {
  /* */
}
export function registerLeadReply(): void {
_syncPropBizFromS();
  const id = (((_qs('#propBiz') as HTMLInputElement | null)?.value) || _getPropBiz() || '');
  let note = '';
  try {
note = prompt('Nota de la respuesta (opcional)', '') || '';
  } catch {
note = '';
  }
_registerLeadReplyData(id, note);
}
export function copyPropChannel(ch?: unknown): void {
  let text = '';
  if (ch === 'wa') {
    const wa = (() => {
      try {
        return document.getElementById('waText') as HTMLTextAreaElement | null;
      } catch {
        return null;
      }
    })();
text = wa ? wa.value : '';
  } else {
    const body = (() => {
      try {
        return document.getElementById('propBody');
      } catch {
        return null;
      }
    })();
text = body ? body.innerText || body.textContent || '' : '';
  }
  if (!text) {
_toast('Nada que copiar', 'warn');
    return;
  }
  _copyTextDirect(text).then(
      function () {
_toast('Copiado');
      },
      function () {
_toast('No se pudo copiar', 'warn');
      },
    );
}
export function markPropSent(ch?: unknown): void {
_syncPropBizFromS();
  const id = (((_qs('#propBiz') as HTMLInputElement | null)?.value) || _getPropBiz() || '');
  const subjEl = (() => {
    try {
      return document.getElementById('propSubject');
    } catch {
      return null;
    }
  })();
  const subj = (subjEl && subjEl.textContent) || 'Propuesta';
  const wa = _qs('#waText') as HTMLTextAreaElement | null;
_markPropSentData(id, ch, subj, (wa && wa.value) || '');
}
export function inboxMarkRead(id?: unknown): void {
inboxUpdate(id, 'Leído');
}
export function outboxUpdate(id?: unknown, status?: unknown): void {
_outboxUpdateData(id, status);
}

export async function sendEmailNow(): Promise<void> {
  if (_isEmailSendingData()) {
_toast('Ya hay un envío en curso', 'warn');
    return;
  }
_syncPropBizFromS();
  const id = ((_qs('#propBiz') as HTMLInputElement | null)?.value) || _getPropBiz() || '';
  const b = _bizByIdDirect(id);
  if (!b) {
_toast('Elige un negocio', 'warn');
    return;
  }
  const subject = (_qs('#propSubject')?.textContent || '').trim();
  const pb = _qs('#propBody') as HTMLElement | null;
  const textBody = ((pb && (pb.innerText || pb.textContent)) || '').trim();
_openMailCompose(b, 'prop', { subject: subject, body: textBody, html: _lastPropHtml || '' });
}
export async function sendTelegramNow(): Promise<void> {
_syncPropBizFromS();
  const id = ((_qs('#propBiz') as HTMLInputElement | null)?.value) || _getPropBiz() || '';
  const waText = ((_qs('#waText') as HTMLTextAreaElement | null)?.value) || '';
  const r = await _sendTelegramNowData({ bizId: id, waText: waText });
  if (r.ok || r.mode !== 'share') return;
  try {
    _copyTextDirect(waText).catch((e) => { try { _safeCatchDirect(e, 'telegram:clipboard', { forceLog: false }); } catch { /* intencional */ } });
  } catch {
    /* noop */
  }
  try {

    if (r.url) openExternal(r.url);
  } catch {
    /* noop */
  }
  const b = _bizByIdDirect(id);
  if (!b) return;
outboxAdd(b, 'Telegram abierto (sin bot)', 'Telegram', 'Abierto', { body: waText, via: 't.me' });
  if (b.stage === 'nuevo' || b.stage === 'contactado') b.stage = 'propuesta';
noteBizMove(b);
_persist();
_refreshAfterSend();
_toast('Telegram abierto · configura Bot Token en Conexiones para envío directo');
}
export function buildAutoWaText(b?: BizItem, packIds?: string[]) {
  return _buildAutoWaTextData(b, packIds);
}
export function copyCallLine(i?: unknown): void {

  const line = (__callScriptLines || [])[Number(i)];
  if (!line) return;
  _copyTextDirect(line).then(
      function () {
_toast('Línea copiada');
      },
      function () {
_toast('No se pudo copiar', 'warn');
      },
    );
}
export function copyObjText(idx?: unknown): void {
  const o = (_OBJECTIONS || [])[Number(idx)];
  if (!o) return;
  const t = o[0] + '\n' + o[1];
  _copyTextDirect(t).then(
      function () {
_toast('Objeción copiada');
      },
      function () {
_toast('No se pudo copiar', 'err');
      },
    );
}

export function propToggleAllObj(on?: unknown): void {
  const open = String(on) === '1' || on === 1 || on === true;
_qsa('#objections details.obj-item').forEach(function (d: HTMLElement) {
    (d as HTMLDetailsElement).open = open;
  });
}
