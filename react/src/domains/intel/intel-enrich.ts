import { _bindModelPickersOnce, _onModelPick, _persist, _qs, _renderProtosDirect, _renderWebs, _resolveMpickShell, _safe, _showAiReport, _showAnalisisEmpty, _showAnalisisResults, _showBizProfile, _showMpickShell, _showMpickSlots, _toast, _webGenLogDirect } from './intel-base';
import type { AnaDeep } from './intel-base';
import type { BizItem } from '../../store/slices/biz';
import type { DiscoverOpts, EnrichOpts } from './bizintel-run';
import type { _Canon } from './bizintel';
import type { AnalisisBizExtra } from './analisis-run';
import {
discoverBusinessesData as _discoverBusinessesData,
enrichBusinessesData as _enrichBusinessesData,
enrichPool as _enrichPool,
} from './bizintel-run';
import { setClfLastResultsSlice as _setClfLastResultsSlice, setClfStatusSlice as _setClfStatus, setScoreDistViewSlice as _setScoreDistViewSlice, setScoreTableViewSlice as _setScoreTableViewSlice, setScoreAgentViewSlice as _setScoreAgentViewSlice, setScoreCascViewSlice as _setScoreCascViewSlice, getScoreCascView as _getScoreCascView, setAnaResultsViewSlice as _setAnaResultsViewSlice, setAnaReportViewSlice as _setAnaReportViewSlice, setAnaMultiViewSlice as _setAnaMultiViewSlice, useAnaReportView as _useAnaReportView, useAnaMultiView as _useAnaMultiView, setEmailViewSlice as _setEmailViewSlice, setDnsViewSlice as _setDnsViewSlice, setBizProfileViewSlice as _setBizProfileViewSlice, setDossierViewSlice as _setDossierViewSlice, setCompetenciaViewSlice as _setCompetenciaViewSlice } from '../../store/slices/misc';
import { renderClientFinderResults as _renderClientFinderResults } from '../captura/finder';
import {
deepAnalyzeData as _deepAnalyzeData,
analisisResultRows as _analisisResultRows,
setAnaModelCountData as _setAnaModelCountData,
toggleAnaUnifyData as _toggleAnaUnifyData,
anaSlotsData as _anaSlotsData,
runAnalisisCore as _runAnalisisCore,
anaReportPrep as _anaReportPrep,
anaAIReportCore as _anaAIReportCore,
analyzeWebCore as _analyzeWebCore,
} from './analisis-run';
import { getAnaSel as _getAnaSel, syncAnaSelFromS as _syncAnaSelFromS, setAnaSelSlice as _setAnaSelSlice } from '../../store/slices/anaSel';
import { setWebGenUiSlice } from '../../store/slices/webgenUi';
import { getRouting as _getRouting, syncRoutingFromS as _syncRoutingFromS } from '../../store/slices/routing';
import { getAna as _getAna, syncAnaFromS as _syncAnaFromS, setAnaSlice as _setAnaSlice } from '../../store/slices/appstate';
import { setRoutingTask as _setRoutingTask } from '../../store/slices/routing';

import { safeCatch as _safeCatchDirect, isoTLD as _isoTLDDirect, errText as errTextH } from '../../lib/utils';
import { bizById as _bizByIdDirect, recalc as _recalcDirect } from './domain';
import { fillBizSelect as _fillBizSelect, renderNavUser as _renderNavUserData } from '../sistema/misc';
export async function discoverBusinesses(opts?: DiscoverOpts): Promise<{ results: _Canon[]; report: unknown; totalRaw: number; totalUnique: number }> {
  return await _discoverBusinessesData(opts);
}
export async function enrichBusinesses(list?: BizItem[], opts?: EnrichOpts): Promise<{ results: _Canon[]; errors: unknown[] }> {
  return await _enrichBusinessesData(list, opts);
}
export async function runEnrichSelected(): Promise<void> {
  const modeRep = !!(_qs('#enrichOptRep') as HTMLInputElement | null)?.checked;
  const modeCo = !!(_qs('#enrichOptCompany') as HTMLInputElement | null)?.checked;
  const modeCt = !!(_qs('#enrichOptContacts') as HTMLInputElement | null)?.checked;
  const modeBr = !!(_qs('#enrichOptBrand') as HTMLInputElement | null)?.checked;
  if (!modeRep && !modeCo && !modeCt && !modeBr) {
_toast('Elige al menos una capa de enrich', 'warn');
    return;
  }
  const maxN = parseInt(((_qs('#enrichMaxN') as HTMLInputElement | null)?.value) || '10', 10);
  const pl = _enrichPool(maxN);
  if (!pl.pool.length) return;
  const pool = pl.pool;

_setClfStatus('Enriqueciendo ' + pool.length + '…');
  try {
    const res = await enrichBusinesses(pool, {
reputation: modeRep, yelp: modeRep, tripadvisor: modeRep, company: modeCo, apollo: modeCo,
clearbit: modeCo, brand: modeBr, brandfetch: modeBr, contacts: modeCt, hunter: modeCt,
    });
_setClfLastResultsSlice(res.results);
_renderClientFinderResults(res.results, res.errors);
    if (res.results[0]) renderBizIntelProfile(res.results[0]);
_setClfStatus(res.results.length + ' enriquecidos' + (res.errors && res.errors.length ? ' · avisos: ' + res.errors.slice(0, 3).join(' · ') : ''));
_toast('Enrich OK · ' + res.results.length);
  } catch (e) {
_toast('Enrich: ' + errTextH(e), 'err');
  }
}
export function renderBizIntelProfile(rec?: unknown): void {
  const box = _qs('#bizIntelProfile');
  if (!box) return;
_showBizProfile(rec);
}

export async function analyzeWeb(): Promise<void> {
  const id = (_qs('#webBiz') as HTMLInputElement | null)?.value ?? '';
  const modelId = ((_qs('#webAiModel') as HTMLInputElement | null)?.value) || '';

setWebGenUiSlice({ analyzeBusy: true });
  try {
    const r = await _analyzeWebCore({ bizId: id, modelId: modelId });
    if (!r.ok) return;
    try {
_renderWebs();
    } catch (eR) {
_safe(eR, 'analisis');
    }
    try {
      const bb = _bizByIdDirect(id);
_renderProtosDirect(bb);
    } catch (eR2) {
_safe(eR2, 'analisis');
    }
  } catch (e) {
    try {
_webGenLogDirect('ERROR: ' + (errTextH(e)), 'err');
    } catch (e2) {
_safe(e2, 'analisis');
    }
_toast('Error generando prototipos: ' + (errTextH(e)), 'err');
_persist();
    try {
_renderWebs();
    } catch {
      /* noop */
    }
  } finally {
setWebGenUiSlice({ analyzeBusy: false });
  }
}
export function deepAnalyze(b?: BizItem | null) {
  return _deepAnalyzeData(b);
}
export function renderAnalisis(): void {
_fillBizSelect(_qs('#anaBiz'));
_syncAnaSelFromS();
  const anaBizEl = _qs('#anaBiz') as HTMLInputElement | null;
  if (_getAnaSel() && anaBizEl) anaBizEl.value = _getAnaSel() || '';
_syncRoutingFromS();
  const curModel = _getRouting()['Análisis de identidad'] || 'puter-auto';
  const hid = _qs('#anaAiModel') as HTMLInputElement | null;
  if (hid) hid.value = curModel;
  const wrap = _qs('#anaAiModelWrap');
  if (wrap) {
_showMpickShell(wrap, _resolveMpickShell('anaAi', curModel, true, { compact: true }));
_onModelPick('anaAi', function (id: string) {
_setRoutingTask('Análisis de identidad', id);
      if (hid) hid.value = id;
_persist();
    });
_bindModelPickersOnce();
  }
  try {
    const cnt = _qs('#anaModelCount') as HTMLInputElement | null;
_syncAnaFromS();
    if (cnt && (_getAna() || {}).modelCount) cnt.value = String((_getAna() || {}).modelCount);
    const uni = _qs('#anaUnify') as HTMLInputElement | null;
    if (uni && (_getAna() || {})) uni.checked = !!(_getAna() || {}).unify;
renderAnaMultiSlots();
  } catch (eA) {
_safe(eA, 'analisis');
  }
  const b = _bizByIdDirect(_getAnaSel() ?? '');
renderAnalisisResults(b);
}
export function renderAnalisisResults(b?: unknown): void {
  const wrap = _qs('#anaResults');
  if (!wrap) return;
  const biz = (b || null) as (BizItem & AnalisisBizExtra) | null;
  if (!biz) {
_showAnalisisEmpty('none');
    return;
  }
  const deep = biz.deep as unknown as AnaDeep;
  const r = _analisisResultRows(biz);
  if (r.empty) {
_showAnalisisEmpty(r.empty);
    return;
  }
_showAnalisisResults(deep, r.rows, biz);
  if (deep.unifiedReport) {
    try {
_showAiReport(_qs('#anaMultiReport'), 'Consenso multi-modelo · ESCENARIO de síntesis', deep.unifiedReport as string);
    } catch (eMR) {
_safe(eMR, 'analisis');
    }
  }
}
export function setAnaModelCount(arg?: unknown): void {
  const a = arg as { target?: { value?: unknown } | null; nodeType?: number; value?: unknown } | string | number | null | undefined;
  let raw: unknown = null;
  let el: { value?: unknown } | null = null;
  if (a && typeof a === 'object' && a.target) el = a.target;
  else if (a && typeof a === 'object' && a.nodeType === 1) el = a as { value?: unknown };
  else if (a != null && typeof a !== 'object') {
el = _qs('#anaModelCount') as HTMLInputElement | null;
    if (el) el.value = String(a);
raw = a;
  } else {
el = _qs('#anaModelCount') as HTMLInputElement | null;
  }
  if (raw == null) raw = el && el.value;
_setAnaModelCountData(typeof raw === 'string' ? raw : String(raw ?? ''));
renderAnaMultiSlots();
}
export function toggleAnaUnify(arg?: unknown): void {
  const a = arg as { target?: { checked?: unknown } | null } | null | undefined;
  const el = (a && a.target) || (_qs('#anaUnify') as HTMLInputElement | null);
_toggleAnaUnifyData(!!(el && el.checked));
}
export function renderAnaMultiSlots(): void {
  const box = _qs('#anaMultiSlots');
  if (!box) return;
  const cntEl = _qs('#anaModelCount') as HTMLInputElement | null;
  const lag = cntEl ? parseInt(cntEl.value, 10) : NaN;
  const d = _anaSlotsData(!isNaN(lag) && lag >= 1 ? lag : undefined) as { hidden?: boolean; n?: number; models?: string[] };
  if ((d).hidden) {
box.hidden = true;

    return;
  }
  const n = d.n || 0;
box.hidden = false;
  const slots = [];
  for (let si = 0; si < n; si++) {
    const uid = 'anaMulti' + si;
    const cur = (d.models && d.models[si]) || '';
slots.push({ wrapCls: 'prop-field ana-slot', labelCls: null, labelTag: 'label', label: 'Modelo ' + (si + 1), uid: uid, cur: cur });
  }
_showMpickSlots(box, 'anaSlots', 'score-models-grid ana-slots-grid', slots);
  for (let i = 0; i < n; i++) {
    (function (idx: number) {
      const uid = 'anaMulti' + idx;
      const wrap = _qs('#' + uid + 'Wrap');
      let cur = '';
      try {
cur = (((_getAna() || {}).models) || [])[idx] || '';
      } catch {
cur = '';
      }
      if (wrap) {
_showMpickShell(wrap, _resolveMpickShell(uid, cur, true, { compact: true }));
_onModelPick(uid, function (id: string) {
          try {
            const a = _getAna() || {};
            const models = (a.models || []).slice();
models[idx] = id;
_setAnaSlice({ models: models });
          } catch {
            /* noop */
          }
          const hid = _qs('#' + uid) as HTMLInputElement | null;
          if (hid) hid.value = id;
_persist();
        });
      }
    })(i);
  }
_bindModelPickersOnce();
}
export async function runAnalisis(): Promise<void> {
  const id = (_qs('#anaBiz') as HTMLInputElement | null)?.value ?? '';
  const single = ((_qs('#anaAiModel') as HTMLInputElement | null)?.value) || '';
  const r = await _runAnalisisCore({ bizId: id, singleModel: single || undefined });
  if (!r.ok) return;
renderAnalisis();
}
