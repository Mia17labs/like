import type { ActName } from '../../lib/actNames';
import { getPack, setPackSlice, type Pack } from '../../store/slices/pack';
import { getPropBiz, setPropBizSlice, syncPropBizFromS } from '../../store/slices/propBiz';
import { getPackBiz } from '../../store/slices/packBiz';
import { getRouting, type RoutingMap } from '../../store/slices/routing';
import { getBiz, syncBizFromS, type BizItem } from '../../store/slices/biz';
import { noteBizMove } from '../../lib/team-leads';
import { getUsers, syncUsersFromS, type UserItem } from '../../store/slices/users';

import { getTasks, syncTasksFromS, type TaskItem } from '../../store/slices/tasks';
import {
getPipeShown, setPipeShownSlice, setTaskToastShownSlice,
getTaskToastShown, getPropIncludeWeb, getPropAiModel, setPropAiModelSlice,
syncPipeShownFromS } from '../../store/slices/misc';
import { setPipeFilterSlice } from '../../store/slices/sysstate';
import { suggest, type SuggestBiz } from '../intel/suggest';

function cmFn(name: ActName) {
  return resolveAct(name);
}
function renderProposals(...a: unknown[]): void {
  const f = cmFn('renderProposals');
  if (f) f(...a);
}
function renderPipeline(...a: unknown[]): void {
  const f = cmFn('renderPipeline');
  if (f) f(...a);
}

import { outboxAddData } from './mensajeria-run';
import { scheduleOnProposal as scheduleOnProposalData } from '../sistema/auto-run';
import { showView as showViewData } from '../sistema/hub-run';
import { buildSubjects } from './subjects';

import { svcById, svcMrr } from './svcatalog';
import { bizLang, langLabel } from '../sistema/lang';

import { toast as toastDirect, esc as escDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { leadKeyOf as leadKeyOfDirect, pushBizToServer as pushBizToServerDirect, setLeadOwner as setLeadOwnerDirect } from '../../lib/team-leads';

import { resolveAct } from '../../lib/events';
function miFn(name: ActName) {
  return resolveAct(name);
}
function moneyFmtDirect(...a: unknown[]): unknown {
  const f = miFn('moneyFmt');
  return f ? f(...a) : undefined;
}
function agencyNameDirect(...a: unknown[]): unknown {
  const f = miFn('agencyName');
  return f ? f(...a) : undefined;
}
function agentNameDirect(...a: unknown[]): unknown {
  const f = miFn('agentName');
  return f ? f(...a) : undefined;
}
function renderNavUserDirect(): void {
  const f = miFn('renderNavUser');
  if (f) f();
}
import { bizById as bizByIdDirect, recalc as recalcDirect } from '../intel/domain';

function showViewDirect(v?: string): void {
  try {
showViewData(v);
  } catch { /* sin hub: noop */ }
}

function renderTopbarDirect(): void {
  try {
    const f = resolveAct('renderTopbar');
    if (f) f();
  } catch { /* sin vista: noop */ }
}
import { logAppActivity as logActivityDirect } from '../sistema/admin-run';
import { currentUser as currentUserDirect } from '../sistema/auth-run';
import { aiTranslateTextData as aiTranslateTextDirect, modelDisplayNameData as modelDisplayNameDirect, callAIData as callAIDirect, pickTranslateModelData as pickTranslateModelDirect } from '../genera/ai-run';
import { cleanModelTitle as cleanModelTitleDirect } from '../genera/models';

function scheduleFollowDirect(...a: unknown[]): void {
  try {
    const f = resolveAct('scheduleFollow');
    if (f) f(...a);
  } catch { /* sin ops: noop */ }
}
import { jobStart as jobStartDirect, jobDone as jobDoneDirect, jobFail as jobFailDirect } from '../../lib/jobs';

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

function moneyFmtGuard(n?: unknown, b?: unknown): string {
  try {
    return moneyFmtDirect(n, b) as string;
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  return String(n);
}

function agencyGuard(): string {
  try {
    return (agencyNameDirect() || 'MiaLike') as string;
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  return 'MiaLike';
}

function agentGuard(): string {
  try {
    return (agentNameDirect() || 'Equipo') as string;
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  return 'Equipo';
}

function bizByIdGuard(id?: unknown): BizItem | null {
  try {
    return bizByIdDirect(id as string) || null;
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
syncBizFromS();
  return (getBiz() || []).find((b) => b && String(b.id) === String(id)) || null;
}

function _suggestIds(b: BizItem): string[] {
  const sb: SuggestBiz = { website: b.website, sector: b.sector, reviews: b.reviews ?? undefined, rating: b.rating ?? undefined };
  return suggest(sb).map((s) => s[0]);
}

export function proposalTemplate(b?: BizItem | null, packIds?: string[]): { body: string; wa: string; lang: string; setup: number; mrr: number; svcNames: string } | null {
  if (!b) return null;
  const pack = (packIds && packIds.length ? packIds : _suggestIds(b)) as string[];
  const setup = pack.reduce((a, id2) => {
    const s = svcById(id2);
    return a + Number((s && s[3]) ?? 0);
  }, 0);
  const mrr = pack.reduce((a, id2) => a + svcMrr(id2), 0);
  let L = 'es';
  try {
L = (bizLang && bizLang(b)) || 'es';
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  const ag = agencyGuard();
  const agt = agentGuard();
  const svcNames = pack.map((id2) => {
    const s = svcById(id2);
    return s ? s[1] : '';
  }).filter(Boolean).join(', ');
  let includeWeb = false;
  try {
includeWeb = !!(b.dna && getPropIncludeWeb());
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  const setupStr = moneyFmtGuard(setup, b);
  const mrrStr = moneyFmtGuard(mrr, b);
  const rev = b.reviews || 0;
  const rating = b.rating || 0;
  const escN = escDirect(b.name);
  const webLine = ({
es: includeWeb ? '<p>Os adjuntamos el prototipo real de vuestra futura web, con identidad visual de ' + escN + '.</p>' : '',
it: includeWeb ? '<p>In allegato il prototipo reale del vostro futuro sito, con identità visiva di ' + escN + '.</p>' : '',
pt: includeWeb ? '<p>Anexamos o protótipo real do vosso futuro site, com identidade visual de ' + escN + '.</p>' : '',
en: includeWeb ? '<p>We also attach a real prototype of your future site, with visual identity for ' + escN + '.</p>' : '' })[L] || '';
  const bodyMap: Record<string, string> = {
es: '<p>Hola ' + escN + ',</p><p>He visto que aún no aparece con web en Google, con ' + escDirect(rev) + ' reseñas' + (rating ? ' (' + escDirect(rating) + '★)' : '') + '. Os preparamos una propuesta a medida: <b>' + escDirect(svcNames) + '</b>.</p>' + webLine + '<p>Inversión: ' + setupStr + ' de puesta en marcha' + (mrr ? ' + ' + mrrStr + '/mes' : '') + '.</p><p>¿Os lo envío por WhatsApp o preferís email?</p><p>Un saludo,<br>' + escDirect(agt) + ' · ' + escDirect(ag) + '</p>',
it: '<p>Gentile ' + escN + ',</p><p>Ho notato che non avete ancora un sito su Google, con ' + escDirect(rev) + ' recensioni' + (rating ? ' (' + escDirect(rating) + '★)' : '') + '. Vi proponiamo: <b>' + escDirect(svcNames) + '</b>.</p>' + webLine + '<p>Investimento: ' + setupStr + ' di setup' + (mrr ? ' + ' + mrrStr + '/mese' : '') + '.</p><p>Preferite WhatsApp o email?</p><p>Un saluto,<br>' + escDirect(agt) + ' · ' + escDirect(ag) + '</p>',
pt: '<p>Olá ' + escN + ',</p><p>Vi que ainda não têm site no Google, com ' + escDirect(rev) + ' avaliações' + (rating ? ' (' + escDirect(rating) + '★)' : '') + '. Preparámos uma proposta: <b>' + escDirect(svcNames) + '</b>.</p>' + webLine + '<p>Investimento: ' + setupStr + ' de arranque' + (mrr ? (' + ' + mrrStr + '/mês') : '') + '.</p><p>Envio por WhatsApp ou email?</p><p>Cumprimentos,<br>' + escDirect(agt) + ' · ' + escDirect(ag) + '</p>',
en: '<p>Hi ' + escN + ',</p><p>I noticed you still do not have a website on Google, with ' + escDirect(rev) + ' reviews' + (rating ? ' (' + escDirect(rating) + '★)' : '') + '. Here is a tailored proposal: <b>' + escDirect(svcNames) + '</b>.</p>' + webLine + '<p>Investment: ' + setupStr + ' setup' + (mrr ? ' + ' + mrrStr + '/mo' : '') + '.</p><p>Shall I send this on WhatsApp or email?</p><p>Best,<br>' + escDirect(agt) + ' · ' + escDirect(ag) + '</p>' };
  const body = bodyMap[L] || bodyMap.es;
  const waWeb = ({
es: includeWeb ? ' Te mando también el prototipo de la web.' : '',
it: includeWeb ? ' Ti mando anche il prototipo del sito.' : '',
pt: includeWeb ? ' Envio também o protótipo do site.' : '',
en: includeWeb ? ' I can also send the site prototype.' : '' })[L] || '';
  const waMap: Record<string, string> = {
es: 'Hola ' + b.name + '! Soy ' + agt + ' de ' + ag + '. He visto que aún no tenéis web pese a ' + rev + ' reseñas. Os he preparado una propuesta (' + svcNames + '). ¿Os la enseño?' + waWeb,
it: 'Ciao ' + b.name + '! Sono ' + agt + ' di ' + ag + '. Ho visto che non avete ancora un sito nonostante ' + rev + ' recensioni. Vi ho preparato una proposta (' + svcNames + '). Ve la mando?' + waWeb,
pt: 'Olá ' + b.name + '! Sou ' + agt + ' da ' + ag + '. Vi que ainda não têm site apesar de ' + rev + ' avaliações. Preparei uma proposta (' + svcNames + '). Posso enviar?' + waWeb,
en: 'Hi ' + b.name + '! This is ' + agt + ' from ' + ag + '. I saw you still have no website despite ' + rev + ' reviews. I put together a proposal (' + svcNames + '). Can I show you?' + waWeb };
  return { body, wa: waMap[L] || waMap.es, lang: L, setup, mrr, svcNames };
}

export function proposalsData(selValue?: unknown): { bizId: string | null; tpl: ReturnType<typeof proposalTemplate>; empty: boolean } {
  const propBiz = currentPropBiz();
  const id = selValue || propBiz;
  const b = id ? bizByIdGuard(id) : null;
  if (!b) return { bizId: null, tpl: null, empty: true };
  try {
setPropBizSlice(b.id);
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  const pack = currentPack(b);
  return { bizId: b.id ?? null, tpl: proposalTemplate(b, pack), empty: false };
}

function currentPropBiz(): string | null {
  try {
syncPropBizFromS();
    return getPropBiz();
  } catch (e) {
safeCatchDirect(e, 'proposals');
    return null;
  }
}

function currentPack(b?: BizItem | null): string[] {
  try {
    const p = getPack() || [];
    if (p.length) return p;
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  try {
    if (!b) return [];
    return _suggestIds(b);
  } catch (e) {
safeCatchDirect(e, 'proposals');
    return [];
  }
}

export function packToProposalsData(packBizSel?: unknown): { ok: boolean } {
  const p = getPack() || [];
  if (!p.length) {
toastDirect('Añade servicios al pack primero', 'warn');
    return { ok: false };
  }
  const id = packBizSel || currentPackBiz();
  if (!id) {
toastDirect('Elige un negocio para el pack', 'warn');
    return { ok: false };
  }
  try {
setPropBizSlice(id);
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  try {
showViewDirect('propuestas');
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }

  try {
renderProposals();
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  return { ok: true };
}

function currentPackBiz(): string | null {
  try {
    return getPackBiz();
  } catch (e) {
safeCatchDirect(e, 'proposals');
    return null;
  }
}

export async function aiTranslateProposalData(b?: BizItem | null, templateBodyHtml?: string, templateWa?: string, L?: string): Promise<{ body: string | undefined; wa: string | undefined; model: string }> {
  const model = pickTranslateModelDirect() || 'puter-auto';
  const system = 'You translate local-business sales proposals. Target language: ' + langLabel(L as string) + '. Return STRICT JSON with keys body_html and wa_text. body_html is HTML paragraphs like the source. wa_text is a short WhatsApp message (plain text, max 500 chars). Keep company names, prices and structure. No markdown fences.';
  const user = 'Business: ' + (b?.name || '') + ' | City: ' + (b?.city || '') + ' | Country: ' + (b?.country || '') + '\n\nEMAIL HTML:\n' + templateBodyHtml + '\n\nWHATSAPP:\n' + templateWa;
  const raw = await callAIDirect(model, system, [{ role: 'user', content: user }], { maxTokens: 1800, temperature: 0.25 });
  let body = templateBodyHtml;
  let wa = templateWa;
  try {
    const m= String(raw).match(/\{[\s\S]*\}/);
    const j = JSON.parse(m ? m[0] : raw);
    if (j.body_html) body = j.body_html;
    if (j.wa_text) wa = j.wa_text;
  } catch {
    try {
      const plain= String(templateBodyHtml || '').replace(/<[^>]+>/g, ' ');
body = '<p>' + escDirect(await aiTranslateTextDirect(plain, L, { model })) + '</p>';
wa = await aiTranslateTextDirect(templateWa, L, { model });
    } catch (e2) {
safeCatchDirect(e2, 'proposals');
    }
  }
  return { body, wa, model };
}

export async function translateProposalData(params?: { bizId?: string; body?: string; wa?: string; lang?: string; force?: boolean }): Promise<{ ok: boolean; body?: string; wa?: string; subject?: string; model?: string; statusText?: string; toastText?: string }> {
  const p = params || {};
  const b = bizByIdGuard(p.bizId);
  if (!b) {
toastDirect('Elige un negocio', 'warn');
    return { ok: false };
  }
  let L: string = (typeof p.lang === 'string' && p.lang) || '';
  if (!L) {
    try {
L = (bizLang && bizLang(b)) || 'es';
    } catch (e) {
safeCatchDirect(e, 'proposals');
L = 'es';
    }
  }
  if (L === 'es' && !p.force) {
toastDirect('Mercado ES: marca «Forzar» para reescribir con IA.', 'warn');
    return { ok: false };
  }
  try {
    const res = await aiTranslateProposalData(b, p.body, p.wa, L);
    let subject = '';
    try {
      const subs = buildSubjects(b);
      if (subs[0]) subject = await aiTranslateTextDirect(subs[0], L, { model: res.model });
    } catch (e) {
safeCatchDirect(e, 'proposals');
    }
    let modelLbl = res.model;
    try {
      const disp = modelDisplayNameDirect(res.model) || res.model;
modelLbl = cleanModelTitleDirect(disp || res.model) || disp || res.model;
    } catch (e) {
safeCatchDirect(e, 'proposals');
    }
    let langLbl = L;
    try {
langLbl = langLabel(L);
    } catch (e) {
safeCatchDirect(e, 'proposals');
    }
    return {
ok: true, body: res.body, wa: res.wa, subject, model: res.model,
statusText: 'Traducido con IA · ' + modelLbl + ' · ' + L.toUpperCase(),
toastText: 'Propuesta traducida al ' + langLbl };
  } catch {
    return { ok: false };
  }
}

export function scheduleSequenceData(bizId?: unknown): { ok: boolean } {
  const b = bizByIdGuard(bizId);
  if (!b) {
toastDirect('Elige un negocio', 'warn');
    return { ok: false };
  }
  let subjects: string[] = [];
  try {
subjects = buildSubjects(b) || [];
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }

  try {
outboxAddData(b, subjects[0] + ' · Toque 1', 'WhatsApp', 'En cola');
outboxAddData(b, 'Seguimiento · Toque 2 (+48h)', 'WhatsApp', 'Programado');
outboxAddData(b, 'Cierre · Toque 3 (+6 días)', 'Email', 'Programado');
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  if (b.stage === 'nuevo' || b.stage === 'contactado') b.stage = 'propuesta';
noteBizMove(b);
  try {

scheduleOnProposalData(b);
scheduleFollowDirect(b.id, 2, 'Toque 2 secuencia');
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
persistNow();

  try {
recalcDirect();
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  try {
renderNavUserDirect();
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  try {
renderProposals();
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  try {
logActivityDirect('Secuencia propuesta · ' + b.name, 'proposals');
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
toastDirect('Secuencia de 3 contactos programada para ' + b.name);
  return { ok: true };
}

import { goProposalForData } from './propuesta-nav';
export { goProposalForData };

export function anaToProposalData(anaSelId?: unknown): { ok: boolean } {
  const b = bizByIdGuard(anaSelId);
  if (!b || !b.deep) {
toastDirect('Lanza primero el análisis 360', 'warn');
    return { ok: false };
  }
  try {
setPackSlice(((b.deep.services as Array<{ id?: string }> | undefined) || []).map((s) => s.id) as Pack);
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
goProposalForData(b.id);
  return { ok: true };
}

export function setPipeFilterData(mode?: unknown): void {
  try {
    
    const s = String(mode === undefined || mode === null ? '' : mode);
    const okSvr = s.length === 4 + 36 && s.startsWith('svr:') && /^[0-9a-f-]{36}$/.test(s.slice(4));
    setPipeFilterSlice(s === 'mine' || s === 'foundMe' || s === 'noOwner' || okSvr ? s : 'all');
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
persistNow();

  try {
renderPipeline();
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
}

export function assignBizOwnerData(bizId?: unknown, userId?: unknown): { ok: boolean } {
  const b = bizByIdGuard(bizId);
  if (!b) return { ok: false };
  const uid = String(userId || '').trim();
  if (!uid) {
b.ownerId = '';
b.ownerName = '';
  } else {
syncUsersFromS();
    let ou: UserItem | null | undefined = null;
    try {
ou = (getUsers() || []).find((x) => String(x.id) === uid);
    } catch (e) {
safeCatchDirect(e, 'proposals');
    }
b.ownerId = uid;
b.ownerName = ou ? ou.name || ou.email || '' : '';
  }
b.updated = Date.now();
persistNow();
toastDirect(uid ? 'Asignado · ' + (b.ownerName || uid) : 'Sin dueño');
  
  try {
    void pushBizToServerDirect([b]).catch(function () { /* noop */ });
    void setLeadOwnerDirect(leadKeyOfDirect(b), uid, b.ownerName || '').catch(function () { /* noop */ });
  } catch (eSrv) {
safeCatchDirect(eSrv, 'proposals:leads');
  }

  try {
renderPipeline();
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  return { ok: true };
}

export function myTasksData(): { n: number; toastOnce: boolean } {
syncTasksFromS();
  let uid = '';
  try {
    const u = currentUserDirect();
uid = u ? String(u.id || '') : '';
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  let tasks: TaskItem[] = [];
  try {
tasks = getTasks() || [];
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  const n = tasks.filter((t) => t && t.status !== 'done' && String(t.toUserId || '') === uid).length;
  let toastOnce = false;
  if (n) {
    try {
      if (!getTaskToastShown()) {
setTaskToastShownSlice(true);
toastOnce = true;
      }
    } catch (e) {
safeCatchDirect(e, 'proposals');
    }
  }
  return { n, toastOnce };
}

export function genAiMsgData(bizId?: unknown): Promise<{ ok: boolean; wa?: string; subject?: string; body?: string; model?: string; lang?: string; fatal?: string }> {
  return genAiMsgInner(bizId);
}

async function genAiMsgInner(bizId?: unknown): Promise<{ ok: boolean; wa?: string; subject?: string; body?: string; model?: string; lang?: string; fatal?: string }> {
  const b = bizByIdGuard(bizId);
  if (!b) {
toastDirect('Selecciona un negocio en Propuestas', 'warn');
    return { ok: false, fatal: 'biz' };
  }
  let propAiModel = '';
  try {
propAiModel = getPropAiModel() || '';
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  let routing: RoutingMap = {};
  try {
routing = getRouting() || {};
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }

  const mid = propAiModel || routing['Copy de emails'] || routing['Copy de emails ES/IT'] || 'puter-auto';
  const pack = getPack() || [];
  const svcNames = pack.map((id2) => {
    const s = svcById(id2);
    return s ? s[1] || (s).name || id2 : id2;
  }).filter(Boolean).join(', ');
  let L = 'es';
  try {
L = (bizLang && bizLang(b)) || 'es';
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
  const ag = agencyGuard();
  const agt = agentGuard();
  const sys = 'Eres comercial de agencia local. Escribe mensajes de prospección cortos y naturales (WhatsApp y email). Idioma: ' + L + '. Sin markdown. Sin inventar datos del negocio.';
  const user = 'Negocio: ' + (b.name || '') + '\nCiudad: ' + (b.city || '') + '\nSector: ' + (b.sector || '') + '\nReseñas: ' + (b.reviews || 0) + ' · Rating: ' + (b.rating || '—') + '\nTel: ' + (b.phone || '—') + '\nPack: ' + (svcNames || 'propuesta digital') + '\nAgente: ' + agt + ' · Agencia: ' + ag + '\n\nDevuelve DOS bloques:\nWA:\n<mensaje whatsapp 2-4 líneas>\n\nEMAIL:\n<asunto>\n<body 4-6 líneas>';
  const job = jobStartDirect('Propuesta IA · ' + (b.name || ''), { view: 'propuestas' });
  try {
    const reply = await callAIDirect(mid, sys, [{ role: 'user', content: user }], { maxTokens: 900, temperature: 0.7 });
    const text= String(reply || '');
    const waM = text.match(/WA:\s*([\s\S]*?)(?=\n\s*EMAIL:|$)/i);
    const emM = text.match(/EMAIL:\s*([\s\S]*)$/i);
    const wa = waM ? waM[1].trim() : text.trim();
    const emailBlock = emM ? emM[1].trim() : '';
    let subject = '';
    let body = emailBlock;
    const lines = emailBlock.split(/\n/);
    if (lines.length > 1 && lines[0].length < 120) {
subject = lines[0].replace(/^asunto:\s*/i, '').trim();
body = lines.slice(1).join('\n').trim();
    }
    try {
      if (job) jobDoneDirect(job, 'OK');
    } catch (e) {
safeCatchDirect(e, 'proposals');
    }
    return { ok: true, wa, subject, body, model: mid, lang: L };
  } catch (e) {
    try {
      if (job) jobFailDirect(job, String((e as { message?: unknown })?.message || e));
    } catch (e2) {
safeCatchDirect(e2, 'proposals');
    }
    return { ok: false, fatal: String((e as { message?: unknown })?.message || e) };
  }
}

export function setPropAiModelData(id?: unknown): void {
  try {
setPropAiModelSlice(id as string | null);
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
persistNow();
}

export function showMorePipelineData(stage?: unknown): void {
  try {
syncPipeShownFromS();
    const cur = (getPipeShown() || {})[stage as string] || 40;
setPipeShownSlice(Object.assign({}, getPipeShown(), { [stage as string]: cur + 40 }));
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }

  try {
renderPipeline();
  } catch (e) {
safeCatchDirect(e, 'proposals');
  }
}
