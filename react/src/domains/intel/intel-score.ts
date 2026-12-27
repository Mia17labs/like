import { _bindModelPickersOnce, _closeAllMpick, _onModelPick, _persist, _qs, _renderWebs, _resolveMpickShell, _safe, _showAiReport, _showAnalisisGenerating, _showLocalReport, _showMpickShell, _showMpickSlots, _showScoreAgentLoading, _showScoreCasc, _showScoreConsensus, _showScoreDist, _showScoreTable, _toast } from './intel-base';
import type { CascRanked } from './intel-base';
import type { BizItem } from '../../store/slices/biz';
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
import {
readyModels as _readyModels,
rankedModels as _rankedModels,
modelCount as _modelCount,
setModelCountData as _setModelCountData,
scoreLists as _scoreLists,
modelSlotsData as _modelSlotsData,
cascView as _cascView,
setModelData as _setModelData,
bizContextText as _bizContextText,
agentInput as _agentInput,
runAgentCore as _runAgentCore,
consensusLabels as _consensusLabels,
importToWebsData as _importToWebsData,
applyConsensusData as _applyConsensusData,
} from './score-run';
import { scoreRankColor as _scoreRankColor } from './scorecolor';
import { setWebGenUiSlice } from '../../store/slices/webgenUi';
import { getScoreAgentView as _getScoreAgentView, setScoreAgentViewSlice as _setScoreAgentViewSlice } from '../../store/slices/misc-keys';
import { getScore as _getScore, setScoreSlice as _setScoreSlice, syncScoreFromS as _syncScoreFromS } from '../../store/slices/score';

import { safeCatch as _safeCatchDirect, isoTLD as _isoTLDDirect } from '../../lib/utils';
import { esc as _escDirect } from '../../lib/dom';
import { cleanModelTitle as _cleanModelTitleDirect } from '../genera/models';
import { showView as _showViewDirect } from '../sistema/hub-run';
export async function anaAIReport(): Promise<void> {
  const modelId = (_qs('#anaAiModel') as HTMLInputElement | null)?.value ?? '';
  const rep = _qs('#anaReport');
  if (!rep) return;
  const prep = _anaReportPrep(modelId || undefined);
_showAnalisisGenerating(String(prep.mp[3]));
  const r = await _anaAIReportCore(prep);
  if (!r.ok) {
    if (r.warn !== 'nodeep') {
_showLocalReport(r.biz as BizItem | null);
_toast('IA no disponible (' + r.warn + '): informe local generado', 'warn');
    }
    return;
  }
_showAiReport(rep, r.title || '', r.body || '');
_toast('Informe IA generado con ' + r.mp3);
}

export function renderScoreDistAndTable(): void {
  const l = _scoreLists();
_showScoreDist(l.dist);
_showScoreTable(l.table);

}
export function scoreReadyModels() {
  return _readyModels();
}
export function scoreRankedModels() {
  return _rankedModels();
}
export function scoreModelCount() {
  return _modelCount();
}
export function scoreSetModelCount(): void {
  const el = _qs('#scoreModelCount') as HTMLInputElement | null;
_setModelCountData(el ? el.value : 5);
scoreFillModelSlots();

}
export function scoreFillModelSlots(): void {
  const box = _qs('#scoreModelSlots');
  if (!box) return;
  const d = _modelSlotsData();
  const ranked = d.ranked;
  void ranked;
  const n = d.n;
  const sel = _qs('#scoreModelCount') as HTMLInputElement | null;
  if (sel) sel.value = String(n);

  try {
_closeAllMpick();
  } catch (e) {
_safe(e, 'score');
  }
box.replaceChildren();
  for (let i = 0; i < n; i++) {
    (function (slot: number) {
      let cur = '';
      try {
cur = (_getScore().models || [])[slot] || '';
      } catch {
cur = '';
      }
      const uid = 'scoreM' + slot;
      const wrap = (() => {
        try {
          return document.createElement('div');
        } catch {
          return null;
        }
      })();
      if (!wrap) return;
wrap.className = 'score-pick score-pick-mpick';
box.appendChild(wrap);
_showMpickSlots(wrap, 'scoreSlot:' + uid, null, [{ wrapCls: null, labelCls: 'score-pick-label', labelTag: 'div', label: 'Model ' + (slot + 1), uid: uid, cur: '' }]);
      
      mountSlotShell(uid, slot, cur, 0);
    })(i);
  }
_bindModelPickersOnce();
}

function mountSlotShell(uid: string, slot: number, cur: string, attempt: number): void {
  try {
    const host = _qs('#' + uid + 'Wrap');
    if (host) {
_showMpickShell(host, _resolveMpickShell(uid, cur, true, { compact: true }));
      const hid = _qs('#' + uid) as HTMLInputElement | null;
      if (hid && cur) hid.value = cur;
_onModelPick(uid, function (id: string) {
_syncScoreFromS();
        let pm: string[] = [];
        try {
pm = (_getScore().models || []).slice();
        } catch {
pm = [];
        }
pm[slot] = id || '';
_setScoreSlice({ models: pm });
        const h = _qs('#' + uid) as HTMLInputElement | null;
        if (h) h.value = id || '';
_persist();
      });
      return;
    }
  } catch (e) {
_safe(e, 'score');
  }
  if (attempt > 0) return;
  try {
    const later = function (): void {
      mountSlotShell(uid, slot, cur, attempt + 1);
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { later(); });
    else setTimeout(later, 0);
  } catch (e) {
_safe(e, 'score');
  }
}

export function scoreToggleCasc(slot?: unknown, ev?: unknown): void {

  const e = ev as Event | undefined;
  if (e) {
e.preventDefault();
e.stopPropagation();
  }

scoreRenderCasc(slot as string | number);
}
export function scoreRenderCasc(slot: string | number): void {

  const st = _cascView(slot, null);
_showScoreCasc(slot, st.brands, st.rows.length ? st.rows : null);
}
export function scoreCascListHtml(slot?: string | number, ranked?: CascRanked[], cur?: string | number, brandFilter?: string): string {
  const list = ranked || [];
  const escFn = _escDirect;
  const cmt = _cleanModelTitleDirect;
  return (
list
      .filter(function (x: CascRanked) {
        return !brandFilter || (x.p[2] || 'Other') === brandFilter;
      })
      .map(function (x: CascRanked, i: number) {
        const col = _scoreRankColor(x.lvl ?? null);
        const id = x.p[0];
        const on = id === cur ? ' on' : '';
        return (
'<button type="button" class="score-casc-item' + on + '" data-act="scorePickCasc" data-args=\'[' + slot + ',' + JSON.stringify(String(id)) + ']\'>' +
'<span class="score-casc-row">' +
'<span class="score-casc-name">' + escFn(cmt(x.p[3] || id)) + '</span>' +
'<span class="score-casc-meta">' + escFn(x.p[2] || '') + '</span>' +
'<span class="score-casc-badge" data-dyn="color:' + col.fg + ';background:' + col.bg + '">#' + (i + 1) + '</span>' +
'</span></button>'
        );
      })
      .join('') || '<p class="empty">Sin modelos disponibles</p>'
  );
}
export function scoreCascShowBrand(slot?: unknown, btn?: unknown): void {
  const brand = (btn as Element | null)?.getAttribute('data-brand');
  const sl = slot as string | number;
  const st = _cascView(sl, brand);
_showScoreCasc(sl, st.brands, st.rows.length ? st.rows : null);
}
export function scorePickCasc(slot?: unknown, id?: unknown): void {
scoreSetModel(slot as string | number, id as string);

scoreFillModelSlots();
}
export function scoreSetModel(i: string | number, v: string): void {
_setModelData(i, v);
}
export function scoreFillBizSelect(): void {
  /* */
}
export function scoreFilterBiz(): void {
  /* */
}
export function scorePickBiz(): void {
  /* */
}
export function scoreFillFromBiz(): void {
  const sel = _qs('#scoreBizSel') as HTMLInputElement | null;
  const inp = _qs('#scoreBizCtx') as HTMLInputElement | null;
  if (!sel || !inp) return;
  const t = _bizContextText(parseInt(sel.value, 10));
  if (t == null) return;
inp.value = t;
}

function _patchAgentRun(patch: Record<string, unknown>): void {
  const cur = _getScoreAgentView() as Record<string, unknown> | null;
_setScoreAgentViewSlice({ ...(cur && typeof cur === 'object' ? cur : {}), ...patch });
}
export async function scoreRunAgent(): Promise<void> {
  const ctx = (((_qs('#scoreBizCtx') as HTMLInputElement | null)?.value) || '').trim();
  const bizIdx = parseInt(((_qs('#scoreBizSel') as HTMLInputElement | null)?.value) || '', 10);
  const pre = _agentInput(ctx, bizIdx);
  if (!pre.ok) {
_toast(pre.warn, 'warn');
    return;
  }
_patchAgentRun({ busy: true, progOn: false, progPct: 0, progLab: '' });
_showScoreAgentLoading();
  try {
_patchAgentRun({ status: 'Barrido multi-model…' });
    const r = await _runAgentCore({ ctx: ctx, bizIdx: bizIdx, onProg: function (pct: number, lab: string) { _patchAgentRun({ progOn: true, progPct: Math.round(pct), progLab: lab || '' }); } });
    if (!r.ok) return;
    const results = r.results || [];
_patchAgentRun({
status: r.consensus != null
? 'Consenso ' + r.consensus + '/100 · ' + results.filter(function (x: { ok?: unknown; score?: unknown }) { return x.ok && x.score != null; }).length + '/' + results.length + ' modelos'
: 'Fallido · ' + results.filter(function (x: { ok?: unknown }) { return !x.ok; }).length + ' errores',
    });
_showScoreConsensus({ b: r.brand?.b as BizItem, logoUrl: r.brand?.logoUrl || '', host: r.brand?.host || '', site: r.brand?.site || '' }, r.consensus, _consensusLabels(results));
_patchAgentRun({ progOn: true, progPct: 100, progLab: r.consensus != null ? 'Consenso ' + r.consensus + '/100' : 'Completado con errores' });
  } finally {
_patchAgentRun({ busy: false });
  }
}
export function scoreImportToWebs(): void {
  const r = _importToWebsData();
  if (!r.ok) return;
_showViewDirect('webs');
  try {
_renderWebs();
  } catch (e2) {
_safe(e2, 'score');
  }
_toast('Score ' + r.consensus + ' importado → Webs');

setWebGenUiSlice({ scoreBadge: 'Score ' + r.consensus + ' importado' });
}
export function scoreApplyConsensus(): void {
_applyConsensusData();
}
export function renderScore(): void {
  try {
scoreFillBizSelect();
scoreFillModelSlots();
  } catch (e) {
_safe(e, 'score');
  }
renderScoreDistAndTable();
}
