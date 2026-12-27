import { getScore, setScoreSlice, syncScoreFromS } from '../../store/slices/score';
import type { ChatMsg } from '../../store/slices/term';

import { getBiz, syncBizFromS, touchBizSlice } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { setProtoSelSlice } from '../../store/slices/protoSel';
import { scoreParseReply } from './scoreparse';
import { resolveScoreCasc } from './scorecasc';
import type { ScoreCascRow } from './scorecasc';
import type { AipRow } from '../genera/ai-run';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';

import { isProviderReadyData as isProviderReadyDirect, callAIData as callAIDataDirect } from '../genera/ai-run';
function callAIDirect(modelId?: string, system?: string, messages?: { role: string; content: string }[], opts?: { temperature?: number; maxTokens?: number }): Promise<string> {
  return callAIDataDirect(modelId, system, messages as ChatMsg[] | undefined, opts);
}
import { scoreAnalysisRank as scoreAnalysisRankDirect } from './scorerank';
import { sortByReal as sortByRealDirect } from '../sistema/bizpred';
import { getDomainFavicon as getDomainFaviconDirect } from '../sistema/brands';
import { jobStart as jobStartDirect, jobProgress as jobProgressDirect, jobDone as jobDoneDirect } from '../../lib/jobs';
import { importScoreToWeb as _importScoreToWebOwner } from '../genera/webs-lab';

function importScoreToWebDirect(...a: unknown[]): void {
  try {
    (_importScoreToWebOwner as (...args: unknown[]) => void)(...a);
  } catch { /* sin vista: noop */ }
}

import { resolveAct } from '../../lib/events';
function renderScoreDirect(...a: unknown[]): void {
  try {

    const f = resolveAct('renderScore');
    if (typeof f === 'function') f(...a);
  } catch { /* sin vista: noop */ }
}



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



interface _ScoredRow { model: string; ok: boolean; score: number | null; text: string }

import { AIP as AIP_CATALOG } from '../../core/catalog';

const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
function aipList(): AipRow[] {
  return AIP;
}

export function readyModels(): AipRow[] {
  return aipList().filter((p) => {
    try {
      return isProviderReadyDirect(p[1]);
    } catch (e) {
safeCatchDirect(e, 'score');
      return false;
    }
  }).slice(0, 80);
}

export function rankedModels(): Array<ScoreCascRow> {
  return readyModels().slice().map((p) => {
    let lvl = 0;
    try {
lvl = scoreAnalysisRankDirect(p);
    } catch (e) {
safeCatchDirect(e, 'score');
    }
    return { p, lvl };
  }).sort((a, b) => b.lvl - a.lvl || String(a.p[3]).localeCompare(String(b.p[3])));
}

export function modelCount(): number {
syncScoreFromS();
  let n: number = Number(getScore().nModels ?? 5);
  if (!(n >= 2 && n <= 5)) n = 5;
  return n;
}

export function setModelCountData(n: string | number): { n: number; models: string[] } {
  let count = parseInt(String(n), 10);
  if (!(count >= 2 && count <= 5)) count = 5;
syncScoreFromS();
  const ranked = rankedModels();
  const cur = getScore() || {};
  const models: string[] = Array.isArray(cur.models) ? cur.models.slice() : [];
  while (models.length < count) models.push(((ranked[models.length] && ranked[models.length].p[0]) || '') as string);
  const out = { n: count, models: models.slice(0, count) };
  try {
setScoreSlice({ nModels: count, models: out.models });
  } catch (e) {
safeCatchDirect(e, 'score');
  }
persistNow();
  return out;
}

export function scoreLists(): { dist: BizItem[]; table: BizItem[] } {
syncBizFromS();
  const biz = getBiz() || [];
  let table: BizItem[] = [];
  try {
table = sortByRealDirect(biz);
  } catch (e) {
safeCatchDirect(e, 'score');
table = biz.slice();
  }
  return { dist: biz.slice(), table };
}

export function modelSlotsData(): { n: number; models: string[]; ranked: Array<ScoreCascRow> } {
syncScoreFromS();
  const ranked = rankedModels();
  const n = modelCount();
  const cur = getScore() || {};
  let models: string[] | null = Array.isArray(cur.models) && cur.models.length === n
? cur.models.slice()
: null;
  if (!models) {
    const prev: string[] = Array.isArray(cur.models) ? cur.models.slice() : [];
models = [];
    for (let j = 0; j < n; j++) models[j] = (prev[j] || (ranked[j] && ranked[j].p[0]) || '') as string;
    try {
setScoreSlice({ models });
    } catch (e) {
safeCatchDirect(e, 'score');
    }
  }
  return { n, models, ranked };
}

export function cascSlotData(slot?: string | number): { ranked: Array<ScoreCascRow>; cur: string } {
syncScoreFromS();
  const cur = getScore() || {};
  const models = (cur.models || []);
  return { ranked: rankedModels(), cur: models[slot as number] || '' };
}

export function cascView(slot?: string | number, brand?: string | null) {
  const { ranked, cur } = cascSlotData(slot);
  return resolveScoreCasc(slot, ranked, cur, brand || null, brand || null);
}

export function setModelData(i: string | number, v: string): void {
syncScoreFromS();
  const cur = getScore() || {};
  const arr: string[] = Array.isArray(cur.models) ? cur.models.slice() : ['', '', '', '', ''];
arr[i as number] = v;
  try {
setScoreSlice({ models: arr });
  } catch (e) {
safeCatchDirect(e, 'score');
  }
persistNow();
}

export function bizContextText(i: number): string | null {
syncBizFromS();
  const biz = getBiz() || [];
  if (isNaN(i) || !biz[i]) return null;
  const b = biz[i];
  const site = b.web || b.website || b.url || b.websiteUri || '';
  const bits = [
b.name || b.n,
b.city || b.locality || '',
b.country || b.cc || '',
b.category || b.type || b.sector || '',
b.rating != null ? b.rating + '★' : '',
b.reviews != null ? b.reviews + ' reseñas' : '',
b.phone || b.nationalPhoneNumber || '',
site,
b.address || b.formattedAddress || '',
b.source ? 'fuente ' + b.source : '',
b.score != null ? 'score ' + String(b.score) : '',
  ].filter(Boolean);
  return bits.join(' · ');
}

export interface BizDossier {
name?: string;
sector?: string;
category?: string;
city?: string;
phone?: string;
tel?: string;
rating?: number | null;
reviews?: number | null;
website?: string;
url?: string;
web?: string;
address?: string;
addr?: string;
}
export function agentDossier(b: BizDossier | null): { dossier: string; site: string; host: string; logoUrl: string } {
  const site = (b && (b.web || b.website || b.url)) || '';
  let host = '';
  try {
    if (site) host = String(site).replace(/^https?:\/\//i, '').split('/')[0];
  } catch (e) {
safeCatchDirect(e, 'score');
  }
  let logoUrl = '';
  try {
logoUrl = host ? getDomainFaviconDirect(host, { size: 128 }) : '';
  } catch (e) {
safeCatchDirect(e, 'score');
  }
  const dossier = [
'Nombre: ' + (b && b.name || ''),
'Sector: ' + (b && (b.sector || b.category || '') || ''),
'Ciudad: ' + (b && b.city || ''),
'Tel: ' + (b && (b.phone || b.tel) || ''),
'Web: ' + site,
'Rating: ' + (b && b.rating != null ? b.rating : '—') + ' · reseñas ' + (b && b.reviews || 0),
'Dirección: ' + (b && (b.address || b.addr) || ''),
'Logo ref: ' + logoUrl,
  ].filter(Boolean).join('\n');
  return { dossier, site, host, logoUrl };
}

export function agentSystemPrompt(): string {
  return 'You are a senior B2B intelligence analyst (agency sales). Do a deep read of the business dossier.\n' +
'First line MUST be: score: NN (0-100) = your assessment of purchase likelihood based ONLY on the dossier data provided (no external assumptions).\n' +
'Then structured bullets:\n' +
'- Brand: visual cues, logo notes, positioning\n' +
'- Digital: web quality (if unknown write [completar]), gaps (booking, SEO, social)\n' +
'- Commercial: ticket (if unknown write [completar]), urgency signals\n' +
'- Next actions: 3 concrete agency offers\n' +
'REGLAS: no inventes teléfonos/emails/estadísticas/ROI. Dato que falte → [completar]. Nunca presentes estimaciones como mediciones reales. Usa solo los datos aportados + inferencia razonada.';
}

export function agentInput(ctx?: string, bizIdx?: number): { ok: boolean; warn?: string; models?: string[]; need?: number; ctx?: string; bizIdx?: number } {
syncScoreFromS();
  const st0 = getScore() || {};
  const all = ((st0.models || []).filter(Boolean)).slice();
  const need0 = modelCount();
  if (all.length < 2) return { ok: false, warn: 'Selecciona al menos 2 modelos' };
  if (all.length < need0) return { ok: false, warn: 'Selecciona ' + need0 + ' modelos (o baja el Nº de modelos)' };
  const c = String(ctx || '').trim();
  if (!c) return { ok: false, warn: 'Elige un negocio o pega un contexto' };
  return { ok: true, models: all.slice(0, need0), need: need0, ctx: c, bizIdx };
}

export async function runAgentCore(params?: { ctx?: string; bizIdx?: number; onProg?: (pct: number, lab: string) => void }): Promise<{ ok: boolean; warn?: string; consensus?: number | null; results?: _ScoredRow[]; brand?: { b: BizItem | null; logoUrl: string; host: string; site: string } }> {
  const inp = agentInput(params && params.ctx, params && params.bizIdx);
  if (!inp.ok) {
toastDirect(inp.warn || '', 'warn');
    return { ok: false, warn: 'input' };
  }
  const use = inp.models as string[];
  const ctx = inp.ctx as string;
  const idx = inp.bizIdx;
  const prog = (pct: number, lab: string): void => {
    try {
      if (params && params.onProg) params.onProg(pct, lab);
    } catch (e) {
safeCatchDirect(e, 'score');
    }
  };
prog(5, 'Recopilando ficha y señales…');
  const job = jobStartDirect('Score multi-modelo', { view: 'score' });
syncBizFromS();
  const biz = getBiz() || [];
  const b = idx != null && !isNaN(idx) && biz[idx] ? biz[idx] : null;
  const { dossier, site, host, logoUrl } = agentDossier(b);
  const system = agentSystemPrompt();
  const user = 'DOSSIER:\n' + dossier + '\n\nCONTEXT:\n' + ctx + '\n\nReturn score: NN and the structured analysis.';
prog(15, 'Logo/favicon' + (host ? ' · ' + host : '') + '…');
  try {
    if (job) jobProgressDirect(job, 15, host || 'sin web');
  } catch (e) {
safeCatchDirect(e, 'score');
  }
prog(25, 'Consultando ' + use.length + ' modelos…');
  try {
    if (job) jobProgressDirect(job, 25, use.length + ' modelos');
  } catch (e) {
safeCatchDirect(e, 'score');
  }
  let done = 0;
  const results: _ScoredRow[] = await Promise.all(use.map(async (mid) => {
    try {
      const reply = await callAIDirect(mid, system, [{ role: 'user', content: user }], { temperature: 0.35, maxTokens: 900 });
      const parsed = scoreParseReply(reply);
done++;
prog(25 + Math.round((done / use.length) * 55), 'Modelo ' + done + '/' + use.length + '…');
      try {
        if (job) jobProgressDirect(job, 25 + Math.round((done / use.length) * 55), mid);
      } catch (e) {
safeCatchDirect(e, 'score');
      }
      return { model: mid, ok: true, score: parsed.score, text: reply };
    } catch (e) {
done++;
prog(25 + Math.round((done / use.length) * 55), 'Error en modelo…');
      return { model: mid, ok: false, score: null, text: String(((e as { message?: unknown } | null | undefined)?.message) || e) };
    }
  }));
  const okScores = results.filter((r) => r.ok && r.score != null).map((r) => r.score as number);
  const consensus = okScores.length ? Math.round(okScores.reduce((a, x) => a + x, 0) / okScores.length) : null;
  try {
setScoreSlice({ last: { ctx, results, consensus, at: Date.now(), bizIndex: idx } });
  } catch (e) {
safeCatchDirect(e, 'score');
  }
persistNow();
  try {
    if (job) jobDoneDirect(job, consensus != null ? 'Consenso ' + consensus : 'con errores');
  } catch (e) {
safeCatchDirect(e, 'score');
  }
toastDirect(consensus != null ? 'Consenso de los agentes: ' + consensus : 'Agentes terminados con errores', consensus != null ? 'ok' : 'warn');
  return { ok: true, consensus, results, brand: { b, logoUrl, host, site } };
}

export interface ConsensusRow {
model: string;
label: string;
ok: boolean;
score: number | null;
text: string;
}
export function consensusLabels(results?: _ScoredRow[], _models?: string[]): Array<{ model: string; label: string; ok: boolean; score: number | null; text: string }> {
  const list = aipList();
  return (results || []).map((r) => {
    let label = r.model;
    try {
      const found = list.find((p) => p && p[0] === r.model);
label = String((found || [])[3] || r.model);
    } catch (e) {
safeCatchDirect(e, 'score');
    }
    return { model: r.model, label, ok: r.ok, score: r.score, text: r.text };
  });
}

export function importToWebsData(): { ok: boolean; consensus?: unknown } {
syncScoreFromS();
  const st = getScore() || {};
  const last = st.last;
  if (!last || last.consensus == null) {
toastDirect('Lanza primero el análisis', 'warn');
    return { ok: false };
  }
syncBizFromS();
  const biz = getBiz() || [];
  const idx = last.bizIndex;
  const b = !isNaN(idx ?? NaN) && biz[idx ?? -1] ? biz[idx ?? -1] : null;
  if (b) {
b.score = last.consensus;
b.scoreSource = 'multi-agent';
b.scoreDetail = last.results;
    try {
setProtoSelSlice(b.id);
    } catch (e) {
safeCatchDirect(e, 'score');
    }
  }
persistNow();
  try {
importScoreToWebDirect();
  } catch (e) {
safeCatchDirect(e, 'score');
  }
  return { ok: true, consensus: last.consensus };
}

export function applyConsensusData(): { ok: boolean } {
syncScoreFromS();
  const st = getScore() || {};
  const last = st.last;
  if (!last || last.consensus == null) {
toastDirect('Lanza primero el análisis', 'warn');
    return { ok: false };
  }
syncBizFromS();
  const biz = getBiz() || [];
  const idx = last.bizIndex;
  if (isNaN(idx ?? NaN) || !biz[idx ?? -1]) {
toastDirect('Elige un negocio de la cartera para aplicar', 'warn');
    return { ok: false };
  }
biz[idx ?? -1].score = last.consensus;
biz[idx ?? -1].scoreSource = 'multi-agent';
biz[idx ?? -1].scoreDetail = last.results;
  try {
touchBizSlice();
  } catch (e) {
safeCatchDirect(e, 'score');
  }
persistNow();
  try {
renderScoreDirect();
  } catch (e) {
safeCatchDirect(e, 'score');
  }
toastDirect('Applied ' + String(last.consensus) + '% to ' + (biz[idx ?? -1].name || 'lead'));
  return { ok: true };
}
