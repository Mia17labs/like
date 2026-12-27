import { webSkillName, buildWebGenContextBlockData, webMktBizContextData } from './webs-protos';
import { ScoreResultView, WEB_GEN_MAX_TOKENS, WebDnaView, aipList, bizByIdGuard, callAiGuard, persistNow, renderProtosDirect, renderWebMultiSlotsDirect, renderWebsDirect, safe, showWchatStateDirect, showWebChatPreviewDirect, sleepGuard, toast, wchatAddMsgDirect, webMktRenderAttachDirect, webMultiLogDirect, webMultiNow, webSkillNow } from './webs-base';
import { wc } from './webs-base';
import { jobDone as jobDoneDirect, jobFail as jobFailDirect, jobProgress as jobProgressDirect, jobStart as jobStartDirect } from '../../lib/jobs';
import { errText as errTextH } from '../../lib/utils';
import { getAdmin, syncAdminFromS } from '../../store/slices/admin';
import { setProtoSelSlice } from '../../store/slices/protoSel';
import { getRouting, syncRoutingFromS } from '../../store/slices/routing';
import type { RoutingMap } from '../../store/slices/routing';
import { getScore, syncScoreFromS } from '../../store/slices/score';
import type { ScoreState } from '../../store/slices/score';
import { getTerm, setTermSlice, syncTermFromS } from '../../store/slices/term';
import { setWebGenAbortSlice, setWebGenModeSlice } from '../../store/slices/websGen';
import { showView as showViewDirect } from '../sistema/hub-run';
import { genDnaFor as genDnaForDirect } from '../sistema/misc';
import { api as MiaChatEngineApi } from './chatengine';
import { extractHtmlFromResponse } from './webparse';

import { firstReadyModelIdData } from './ai-base';
export interface WebChatHooks {
setStep?: (n: number) => void;
setBusy?: (busy: boolean) => void;
}

export async function runWebChatData(
prompt?: string,
opts?: { bizId?: string | null; modelId?: string | null },
hooks?: WebChatHooks,
): Promise<{ ok: boolean }> {
  const text = String(prompt || '').trim();
  if (!text) {
toast('Escribe un prompt primero', 'warn');
    return { ok: false };
  }
  const W = wc();
  const biz = opts && opts.bizId ? bizByIdGuard(opts.bizId) : null;
  try {
syncTermFromS();
  } catch (e) {
safe(e);
  }
setTermSlice({ mode: 'agency' });
setTermSlice({ project: 'webs' });
  let termModel = '';
  let routingMap: RoutingMap = {};
  try {
termModel = (getTerm() || {}).model || '';
  } catch (e) {
safe(e);
  }
  try {
syncRoutingFromS();
routingMap = getRouting() || {};
  } catch (e) {
safe(e);
  }
  const modelId = firstReadyModelIdData((opts && opts.modelId) || termModel || (routingMap && routingMap['Prototipos web']) || 'puter-auto');
W.modelId = modelId;
setTermSlice({ model: W.modelId });
  try {
    const b0 = bizByIdGuard(opts?.bizId ?? undefined);
webMktBizContextData(b0);
  } catch (e0) {
safe(e0);
  }
W.lastPrompt = text;
  const mp = aipList().find((p) => p[0] === W.modelId) || aipList()[0] || ['', '', '', W.modelId];
  const modelLabel = (mp[2] || '') + ' · ' + (mp[3] || W.modelId);

  const countryName = (biz && biz.country) || '—';
  const bizDna = (biz && biz.dna ? biz.dna : null) as WebDnaView | null;
  const bizCtx = biz
? 'Negocio: "' + biz.name + '", sector: ' + biz.sector + ', ciudad: ' + biz.city + ', país: ' + countryName +
', valoración: ' + (biz.rating || 0) + '★ (' + biz.reviews + ' reseñas).' +
      (bizDna
? ' Paleta: ' + bizDna.colors!.join(', ') + '. Tipografía: ' + bizDna.font + '. Claim: ' + bizDna.tagline + '.'
: '')
: 'Sin negocio seleccionado. Crea una web genérica de ejemplo.';
  void bizCtx;
  let agencyName = 'MiaLike';
  try {
syncAdminFromS();
agencyName = (getAdmin() && getAdmin().agencyName) || 'MiaLike';
  } catch (e) {
safe(e);
  }
    let eng = null;
    try {
eng = MiaChatEngineApi;
    } catch (e) {
safe(e);
  }
  let clientCtx = '';
  try {
clientCtx = webMktBizContextData(biz);
  } catch (eC) {
safe(eC);
  }
  let systemPrompt;
  if (eng && eng.buildSystemPrompt) {
    let termSkills: string[] = [];
    try {
termSkills = (getTerm() && getTerm().skills) || [];
    } catch (e) {
safe(e);
    }
systemPrompt =
eng.buildSystemPrompt({
mode: 'agency',
project: 'webs',
skills: termSkills,
agencyName,
clientContext: clientCtx,
learningHint: '',
      }) +
'\n\nCuando el usuario pida una web/landing, responde con HTML5 completo autocontenido (<!DOCTYPE html>…</html>), CSS en <style>, mobile-first, sin markdown.';
  } else {
systemPrompt =
'Eres ' + agencyName + ' Chat · Marketing (agency). Proyecto webs.\nContexto:\n' + clientCtx +
'\nSi piden web: SOLO HTML5 completo autocontenido.';
  }
  const addMsg = wchatAddMsgDirect;
  if (addMsg) addMsg('user', text);
  let userContent = text;
  if (W.pendingFiles && W.pendingFiles.length) {
userContent = text + (text ? '\n' : '') + '[Adjuntos: ' + W.pendingFiles.length + ' imagen(es)]';
  }
W.history.push({ role: 'user', content: userContent });
  const histForAi = W.history;
W.pendingFiles = [];
  try {
webMktRenderAttachDirect();
  } catch (eA) {
safe(eA);
  }
  const stepsDiv = addMsg ? addMsg('ai', '', false) : null;
  if (stepsDiv) {
showWchatStateDirect(stepsDiv, { kind: 'steps', model: modelLabel, step: 1 });
  }

  const setStep = (n: number) => {
    try {
      if (hooks && hooks.setStep) hooks.setStep(n);
      if (stepsDiv) showWchatStateDirect(stepsDiv, { kind: 'steps', model: modelLabel, step: n });
    } catch (e) {
safe(e);
    }
  };
  const setBusy = (v: boolean) => {
    try {
      if (hooks && hooks.setBusy) hooks.setBusy(v);
    } catch (e) {
safe(e);
    }
  };
setBusy(true);
  try {
setStep(1);
    await sleepGuard(280);
setStep(2);
    await sleepGuard(320);
setStep(3);
    const responseText = await callAiGuard(W.modelId, systemPrompt, histForAi || W.history);
W.history.push({ role: 'assistant', content: responseText });
setStep(4);
    await sleepGuard(180);
    let htmlCode = null;
    try {
htmlCode = extractHtmlFromResponse(responseText);
    } catch {
htmlCode = null;
    }
    if (stepsDiv) {
      const st1 = showWchatStateDirect;
      if (htmlCode) {
        if (st1) st1(stepsDiv, { kind: 'generated', model: modelLabel });
        const pv = showWebChatPreviewDirect;
        if (pv) pv(htmlCode, modelLabel);
toast('Web generada con ' + mp[3]);
      } else {
        if (st1) st1(stepsDiv, { kind: 'text', model: modelLabel });
        if (addMsg) addMsg('ai', String(responseText).slice(0, 800) + (String(responseText).length > 800 ? '…' : ''));
toast('La IA respondió en texto. Pide que genere el HTML completo.', 'warn');
      }
    }
  } catch (err: unknown) {
safe(err);
    const em = err instanceof Error ? err.message : String(err);
    if (stepsDiv) {
      const stE = showWchatStateDirect;
      if (stE) stE(stepsDiv, { kind: 'error', model: modelLabel, message: em });
    }
toast('Error al generar: ' + em, 'err');
  } finally {
setBusy(false);
  }
  return { ok: true };
}

export function wchatUsePropData(bizId?: string | null): { ok: boolean } {
  const W = wc();
  if (!W.lastHtml) {
toast('Genera primero una web', 'warn');
    return { ok: false };
  }
  const biz = bizByIdGuard(bizId ?? undefined);
  if (!biz) {
toast('Selecciona un negocio para asignarle la web', 'warn');
    return { ok: false };
  }
  if (!biz.dna)
biz.dna = {
colors: ['#0a84ff', '#64d2ff', '#101425'],
font: 'Instrument Sans',
tone: 'Cercano · directo y local',
tagline: 'Tu negocio, ahora también en internet',
model: 'Chat',
company: 'MiaLike',
skill: webSkillName(),
    };
biz.dna.chatHtml = W.lastHtml;
biz.dna.hasChatWeb = true;
persistNow();
toast('Web del chat asignada a ' + biz.name + ' · ya aparecerá en la propuesta');
  const sv = showViewDirect;
  if (sv) sv('propuestas');
  return { ok: true };
}

export function importScoreToWebData(bizId?: string | null): { ok: boolean; score?: number } {
  const b = bizByIdGuard(bizId ?? undefined);
  if (!b) {
toast('Elige un negocio en Webs', 'warn');
    return { ok: false };
  }
  let brief = '';
  let colors = null;
  let sc: ScoreState | null = null;
  try {
syncScoreFromS();
sc = getScore() || null;
  } catch (e) {
safe(e);
  }
  if (sc && sc.last) {
    const last = sc.last;
brief = 'Consenso ' + (last.consensus != null ? last.consensus : '—') + '/100. Contexto: ' + (last.ctx || '');
    if (last.results && last.results.length) {
      const results = last.results as ScoreResultView[];
brief +=
' | Agentes: ' +
results
          .filter((r) => r.ok)
          .map((r) => (r.score != null ? r.score : '?') + ' (' + String(r.text || '').replace(/\s+/g, ' ').slice(0, 80) + ')')
          .join(' · ');
    }

    if (last.consensus != null) {
      const consensus = last.consensus as number;
      if (consensus >= 75) colors = ['#0a84ff', '#64d2ff', '#0B1220'];
      else if (consensus >= 50) colors = ['#7C3AED', '#F9A8D4', '#160c22'];
      else colors = ['#F97316', '#FDE68A', '#1c1206'];
    }
  }
  const scoreDetail = b.scoreDetail as { score?: number }[] | undefined;
  if (scoreDetail && scoreDetail.length) {
brief += (brief ? ' | ' : '') + 'Score de la cartera: ' + scoreDetail.map((r) => (r.score != null ? r.score : '—')).join(',');
  }
  if (!brief && b.score == null) {
toast('No hay análisis Score. Ejecuta Score multi-modelo y aplica el consenso, o lanza el agente.', 'warn');
    return { ok: false };
  }
b.webBriefFromScore = brief || 'Score ' + (b.score || '—') + '/100';
b.dna = b.dna || {};
  if (colors) {
b.dna.colors = colors;
b.dna.colorsFromScore = true;
b.brandColors = colors;
  }
genDnaForDirect(b);
  if (brief) b.dna.briefFromScore = brief;
persistNow();
  try {
renderWebsDirect();
  } catch (e) {
safe(e);
  }
toast('Score importado → ADN y brief listos para generar');
  try {
b.scoreImportedAt = Date.now();
  } catch (eB) {
safe(eB);
  }
  return { ok: true, score: b.score as number | undefined };
}

export function setWebGenModeData(mode?: string, bizId?: string): string {
  const m = mode === 'pro' ? 'pro' : 'standard';
setWebGenModeSlice(m);

  if (m === 'pro') {
    try {
      const rs = renderWebMultiSlotsDirect;
      if (rs) rs();
    } catch (e) {
safe(e);
    }
  }
  try {
    if (bizId) {
      const b = bizByIdGuard(bizId);
      if (b) {
        const rp = renderProtosDirect;
        if (rp) rp(b);
      }
    }
  } catch (eR) {
safe(eR);
  }
persistNow();
  return m;
}

export function goWebsForData(id?: string): void {
  try {
setProtoSelSlice(id);
  } catch (e) {
safe(e);
  }
  try {
showViewDirect('webs');
renderWebsDirect();
  } catch (e) {
safe(e);
  }
}

export async function webProBackupModelData(slotIdx?: string | number, opts?: { bizId?: string }): Promise<{ ok: boolean }> {
slotIdx = parseInt(String(slotIdx), 10);
  if (isNaN(slotIdx)) return { ok: false };
  const wm = webMultiNow();
  const models = ((wm.models || []) as string[]).filter(Boolean);
  const mid = models[slotIdx];
  if (!mid) {
toast('Asigna un modelo en el slot ' + (slotIdx + 1) + ' y reintenta', 'warn');
    return { ok: false };
  }
  const b = bizByIdGuard(opts && opts.bizId);
  if (!b) {
toast('Elige un negocio', 'warn');
    return { ok: false };
  }
  const mlog = webMultiLogDirect;
  if (mlog) mlog('refuerzo slot ' + (slotIdx + 1) + ' → ' + mid, 'info');
  const jobStart = jobStartDirect;
  const job = jobStart ? jobStart('Web PRO refuerzo', { view: 'webs' }) : null;
  try {
setWebGenAbortSlice(false);
    const mp = aipList().find((p) => p[0] === mid) || [mid, '', '', mid];
    const draftSys =
buildWebGenContextBlockData(b) +
'Eres diseñador web senior. Devuelve SOLO HTML5 completo autocontenido. Prohibido explicar.\n';
    let user = 'Genera landing HTML5 completa para ' + (b.name || 'negocio') + '. Solo documento HTML.';
    try {
      const ws = webSkillNow();
      const ub = ws && ws.brief ? String(ws.brief).trim() : '';
      if (ub) user = 'OBEDECE EL BRIEF:\n' + ub + '\n\n' + user;
    } catch (e0) {
safe(e0);
    }
    if (job) jobProgressDirect(job, 40, mid);
    const reply = await callAiGuard(mid, draftSys, [{ role: 'user', content: user }], {
maxTokens: WEB_GEN_MAX_TOKENS,
temperature: 0.55,
    });
    let html: string | null = reply;
    try {
html = extractHtmlFromResponse(reply);
    } catch {
html = reply;
    }
    if (!html || html.length < 120) throw new Error('HTML vacío del refuerzo');
b.webProtosPro = b.webProtosPro || [];
b.webProtosPro.push({ name: 'Refuerzo ' + (slotIdx + 1), html: String(html), model: mp[3] || mid, at: Date.now(), draft: true });
persistNow();
    try {
renderProtosDirect(b);
    } catch (eR) {
safe(eR);
    }
    if (mlog) mlog('✓ refuerzo OK · ' + Math.round(html.length / 1024) + ' KB · ' + (mp[3] || mid), 'ok');
toast('Refuerzo generado');
    if (job) jobDoneDirect(job, 'OK');
    return { ok: true };
  } catch (e) {
    if (mlog) mlog('API ERROR refuerzo · ' + (errTextH(e)), 'err');
toast('Refuerzo falló: ' + (errTextH(e)), 'err');
    const jf = jobFailDirect;
    if (job && jf) jf(job, String(errTextH(e)));
    return { ok: false };
  }
}

export function isValidProtoHtmlData(h?: string): boolean {
  if (!h || typeof h !== 'string') return false;
  if (h.length < 400) return false;
  const low = h.toLowerCase();
  const hasStruct =
low.indexOf('<html') >= 0 || low.indexOf('<!doctype') >= 0 || (low.indexOf('<body') >= 0 && low.indexOf('<style') >= 0);
  const hasContent =
low.indexOf('<section') >= 0 || low.indexOf('<header') >= 0 || low.indexOf('<main') >= 0 || low.indexOf('class=') >= 0;
  return !!(hasStruct || (hasContent && h.length > 1500));
}
