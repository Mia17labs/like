import type { ActName } from '../../lib/actNames';
import { getTaller, setTallerSlice, syncTallerFromS } from '../../store/slices/taller';
import { getTerm, syncTermFromS } from '../../store/slices/term';
import { getBiz, syncBizFromS } from '../../store/slices/biz';
import { setAppsExportSlice } from '../../store/slices/appstate';
import { tallerPackData } from '../comercial/services-run';

import { tallerBuildCartaHTML, safeHtmlLang } from './tallerhtml';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, errText as errTextH } from '../../lib/utils';
import { esc as escDirect } from '../../lib/dom';
import { callAIData as callAIDirect, modelDisplayNameData as modelDisplayNameDirect } from './ai-run';
import { cleanModelTitle as cleanModelTitleDirect } from './models';
import { dsSyncSelected as dsSyncSelectedDirect } from '../sistema/misc';
import type { BizItem } from '../../store/slices/biz';
import type { AipRow } from '../../store/types';

export type TallerCtx = BizItem & { b?: BizItem | null; lang?: string; tone?: string };

export interface TallerPackView { id?: string; title?: string; desc?: string; ai?: boolean; cat?: string }

interface TallerSkillView { name?: string; skill?: string }

export interface TallerHistEntry { title?: string; bizName?: string; bizId?: string | null; when?: string; html?: string; plain?: string; ai?: boolean; delivered?: boolean; pack?: string }
import { googleReviewUrl as googleReviewUrlDirect, qrImgUrl as qrImgUrlDirect } from '../sistema/urls';
import { waMeLink as waMeLinkDirect } from '../comercial/wa';

import { resolveAct } from '../../lib/events';
function tvFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* sin vista: noop */ }
  return null;
}
function tallerBizCardHtmlDirect(...a: unknown[]): unknown {
  const f = tvFn('tallerBizCardHtml');
  return f ? f(...a) : undefined;
}
function tallerFormHtmlDirect(...a: unknown[]): unknown {
  const f = tvFn('tallerFormHtml');
  return f ? f(...a) : undefined;
}
function tallerRefreshToolsLiveDirect(...a: unknown[]): void {
  const f = tvFn('tallerRefreshToolsLive');
  if (f) f(...a);
}
function tallerUpdateLivePreviewDirect(...a: unknown[]): void {
  const f = tvFn('tallerUpdateLivePreview');
  if (f) f(...a);
}
import { termModelsByProvider as termModelsByProviderDirect } from './termview';

function opsFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* */ }
  return null;
}
function tallerCtxDirect(...a: unknown[]): unknown {
  const f = opsFn('tallerCtx');
  return f ? f(...a) : undefined;
}
function tallerModelIdDirect(...a: unknown[]): unknown {
  const f = opsFn('tallerModelId');
  return f ? f(...a) : undefined;
}
function tallerOutputDirect(...a: unknown[]): unknown {
  const f = opsFn('tallerOutput');
  return f ? f(...a) : undefined;
}
function tallerSkillForDirect(...a: unknown[]): unknown {
  const f = opsFn('tallerSkillFor');
  return f ? f(...a) : undefined;
}
function tallerToolsPanelDirect(...a: unknown[]): unknown {
  const f = opsFn('tallerToolsPanel');
  return f ? f(...a) : undefined;
}
function tallerSetStatusDirect(...a: unknown[]): void {
  const f = opsFn('tallerSetStatus');
  if (f) f(...a);
}

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

function taller() {
  try {
syncTallerFromS();
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  try {
    return getTaller() || {};
  } catch (e) {
safeCatchDirect(e, 'taller');
    return {};
  }
}

function ctxOf() {
  try {
    return tallerCtxDirect() || {};
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return {};
}

function packOf() {

  try {
    return tallerPackData() || {};
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return {};
}

function statusOf(msg?: string): void {
  try {
tallerSetStatusDirect(msg);
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
}

function outputOf(html?: string, plain?: string, meta?: { label?: string }): void {
  try {
tallerOutputDirect(html, plain, meta);
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
}

export function tallerSaveHistData(entry?: TallerHistEntry): number {

  const th = (taller().hist || []).slice();

  if (entry !== undefined) th.unshift(entry);
  try {
setTallerSlice({ hist: th.slice(0, 30) });
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  try {
persistDebouncedDirect();
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return Math.min(th.length, 30);
}

export function tallerLoadHistData(i?: number) {
  const h = ((taller() && taller().hist) || [])[i as number];
  if (!h) return null;
  if (h.pack) {
    try {
setTallerSlice({ pack: h.pack });
    } catch (e) {
safeCatchDirect(e, 'taller');
    }
  }
outputOf(h.html || '', h.plain || '', { label: (h.title || '') + ' · historial' });
  try {
tallerRefreshToolsLiveDirect();
tallerUpdateLivePreviewDirect();
dsSyncSelectedDirect();
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
toastDirect('Pack cargado del historial');
  return h;
}

export function tallerSetLangData(v?: string): string {
  const lang = v || 'auto';
  try {
setTallerSlice({ lang });
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return lang;
}

export function tallerSetToneData(v?: string): string {
  const tone = v || 'profesional';
  try {
setTallerSlice({ tone });
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return tone;
}

export function tallerPickModelData(id?: string): string {
  try {
setTallerSlice({ model: id });
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
persistNow();
  let label = String(id || '');
  try {
    const disp = modelDisplayNameDirect(id) || id;
label = cleanModelTitleDirect(disp) || String(disp || '');
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
toastDirect('Modelo: ' + label);
  return String(id || '');
}

export function tallerSetBizData(id?: string): void {
  try {
setTallerSlice({ biz: id || null });
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  try {
tallerBizCardHtmlDirect();
tallerFormHtmlDirect();
tallerRefreshToolsLiveDirect();
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
}

export function tallerBizOptionsData(): { id: string; label: string }[] {
  try {
syncBizFromS();
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  let list: BizItem[] = [];
  try {
    const b = getBiz() as BizItem[] & { list?: BizItem[]; biz?: BizItem[]; items?: BizItem[] };

list = (b && (b.list || b.biz || b.items)) || (Array.isArray(b) ? b : []) || [];
    if (!Array.isArray(list)) list = [];
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return list.slice().sort(function (a, b) {
    return String(a.name || '').localeCompare(String(b.name || ''));
  }).map(function (b) {
    const tag = b.stage === 'ganado' ? ' ✓' : '';
    return { id: String(b.id), label: b.name + ' · ' + (b.city || '') + tag };
  });
}

export function tallerResolveModelData(): string {
  const t = taller();
  let by: Record<string, AipRow[]> = {};
  try {
by = termModelsByProviderDirect() || {};
  } catch (e) {
safeCatchDirect(e, 'taller');
  }

  const order: string[] = ['openrouter', 'google', 'anthropic', 'openai', 'xai', 'meta', 'qwen', 'deepseek', 'mistral', 'cohere', 'perplexity', 'together', 'bedrock', 'puter'];
  const keys: string[] = Object.keys(by).sort(function (a: string, b: string) {
    const ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia >= 0 || ib >= 0) return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    return a.localeCompare(b);
  });
  let cur = t.model || '';
  if (!cur) {
    try {
syncTermFromS();
cur = getTerm()?.model || '';
    } catch (e) {
safeCatchDirect(e, 'taller');
    }
  }
  if (!cur || !keys.some(function (k: string) {
    return (by[k] || []).some(function (p: AipRow) {
      return p && p[0] === cur;
    });
  })) {

    const nonPuter = keys.filter(function (k: string) { return k !== 'puter'; });
    if (nonPuter.length) cur = String(by[nonPuter[0]][0][0]);
    else if (by.puter && by.puter.length) cur = String(by.puter[0][0]);
    else cur = 'puter-auto';
  }
  try {
setTallerSlice({ model: cur });
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return cur;
}

export interface TallerFields {
offer?: string;
notes?: string;
menu?: string;
hours?: string;
strengths?: string;
services?: string;
reviewGoal?: string;
postThemes?: string;
photoNotes?: string;
keywords?: string;
lsaZones?: string;
slotNotes?: string;
deliverables?: string;
nap?: string;
waMsg?: string;
}

function qrLink(u?: string, size?: number): string {
  try {
    return size ? qrImgUrlDirect(u as string, size) : qrImgUrlDirect(u as string);
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return String(u || '');
}

function waLink(phone?: string, msg?: string): string {
  try {
    return waMeLinkDirect(phone ?? null, msg ?? null);
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return '';
}

export function tallerFallbackData(pack?: TallerPackView, c?: TallerCtx, f?: TallerFields): { html: string; plain: string } {
pack = pack as TallerPackView;
c = c as TallerCtx;
  const F = f || {};
  let reviewUrl = '';
  try {
reviewUrl = googleReviewUrlDirect((c && c.b) || { name: c.name, city: c.city });
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  const url: string = reviewUrl;
  const qr: string = qrLink(url);
  let html = '', plain = '';
  if (pack.id === 'pack-resenas' || pack.id === 'pack-ficha') {
html = '<div class="taller-card"><h3>' + escDirect(pack.title) + ' · ' + escDirect(c.name) + '</h3>' +
'<div class="taller-steps"><div class="taller-step"><b>1. QR reseñas</b><div class="taller-qr"><img src="' + qr + '" width="240" height="240" alt="QR"></div><p class="mono small u-breakall" >' + escDirect(url) + '</p></div>' +
'<div class="taller-step"><b>2. Texto mostrador</b><pre class="taller-pre">¿Te hemos atendido bien en ' + escDirect(c.name) + '?\n10 segundos · tu reseña en Google nos ayuda mucho</pre></div>' +
'<div class="taller-step"><b>3. WhatsApp día 0</b><pre class="taller-pre">Hola, ¿qué tal la experiencia en ' + escDirect(c.name) + '? Si te ha gustado, ¿nos dejas una reseña aquí?\n' + escDirect(url) + '\n¡Gracias!</pre></div>' +
'<div class="taller-step"><b>4. Checklist 14 días</b><ul class="taller-ul"><li>Imprimir QR en mostrador y ticket</li><li>Enviar WA a 10 clientes recientes</li><li>Responder reseñas en &lt;48 h</li><li>Publicar post agradeciendo reseñas</li></ul></div></div></div>';
plain = 'QR: ' + url + '\n\nWA: Hola, ¿qué tal la experiencia en ' + c.name + '? Reseña: ' + url;
  } else if (pack.id === 'pack-wa') {
    const msg = F.waMsg || ('Hola, escribo por ' + c.name);
    const link: string = waLink(c.phone, msg);
html = '<div class="taller-card"><h3>WhatsApp que convierte</h3><p class="mono u-breakall" ><a href="' + escDirect(link) + '" target="_blank" rel="noopener">' + escDirect(link) + '</a></p>' + (c.phone ? '<div class="taller-qr"><img src="' + qrLink(link) + '" width="220" height="220"></div>' : '') +
'<h4>Dónde ponerlo</h4><ul class="taller-ul"><li>Botón sitio web en ficha Google</li><li>Bio Instagram / Facebook</li><li>Firma de email</li><li>Cartel QR en mostrador</li></ul></div>';
plain = link;
  } else if (pack.id === 'pack-horarios') {
    const lines = F.hours || 'L-V 09:00-14:00 y 17:00-20:00\nS 10:00-14:00\nD cerrado';
html = '<div class="taller-card"><h3>Horarios · ' + escDirect(c.name) + '</h3><pre class="taller-pre">' + escDirect(lines) + '</pre><ul class="taller-ul"><li>Actualizar en Google Business</li><li>Marcar festivos especiales</li><li>Post: “Horario actualizado”</li><li>Verificar en móvil Maps</li></ul></div>';
plain = lines;
  } else if (pack.id === 'pack-posts') {
    const posts: string[] = ['Esta semana en ' + c.name + (c.city ? ' · ' + c.city : '') + ': te atendemos sin esperas. Escríbenos.', '¿Primera visita? Menciona este post y te asesoramos.', 'Horario al día. Reserva tu plaza esta semana.', 'Gracias por vuestras reseñas. Seguimos mejorando.', 'Novedad en ' + c.name + '. Pregunta sin compromiso.', 'Atención local y respuesta rápida por WhatsApp.', 'Consejo: reserva con antelación en horas punta.', '¿Te atendimos bien? Tu reseña en Google ayuda mucho.'];
html = '<div class="taller-card"><h3>8 posts GBP</h3>' + posts.map(function (p: string, i: number) {
      return '<div class="taller-post"><b>Post ' + (i + 1) + '</b><pre class="taller-pre">' + escDirect(p) + '</pre></div>';
    }).join('') + '</div>';
plain = posts.map(function (p: string, i: number) {
      return (i + 1) + '. ' + p;
    }).join('\n\n');
  } else if (pack.id === 'pack-carta') {
    const items = F.menu || '[EJEMPLO] Servicio 1 — 20€\n[EJEMPLO] Servicio 2 — 35€\n\n→ EDITAR: Reemplaza los ejemplos con tus servicios y precios reales (si los tienes). Si no, déjalo vacío y rellénalos después.';
    const title = c.name + (c.city ? ' · ' + c.city : '');
    const page = '<!DOCTYPE html><html lang="' + safeHtmlLang(c.lang) + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + String(title).replace(/[<>]/g, '') + '</title><style>body{font-family:system-ui,sans-serif;max-width:420px;margin:24px auto;padding:0 16px;background:#0b0d12;color:#f2f2f2}h1{font-size:1.25rem}li{padding:10px 0;border-bottom:1px solid #333;list-style:none}a.btn{display:block;text-align:center;background:#25d366;color:#000;text-decoration:none;padding:12px;border-radius:10px;margin-top:20px;font-weight:700}</style></head><body><h1>' + String(title).replace(/[<>]/g, '') + '</h1><ul>' + items.split('\n').filter(Boolean).map(function (l: string) {
      return '<li>' + l.replace(/[<>]/g, '') + '</li>';
    }).join('') + '</ul>' + (c.phone ? '<a class="btn" href="' + waLink(c.phone, 'Hola, vi la carta de ' + c.name) + '">WhatsApp</a>' : '') + '</body></html>';
    try {
setTallerSlice({ menuHtml: page });
    } catch (e) {
safeCatchDirect(e, 'taller');
    }
html = '<div class="taller-card"><h3>Carta digital</h3><pre class="taller-pre">' + escDirect(page.slice(0, 600)) + '…</pre><p class="dim">Usa Descargar HTML y genera un QR a la URL pública.</p></div>';
plain = items;
  } else if (pack.id === 'pack-nap') {
html = '<div class="taller-card"><h3>NAP</h3><pre class="taller-pre">' + escDirect(c.name + '\n' + (c.address || c.city) + '\n' + c.phone) + '</pre><ul class="taller-ul"><li>Google Business</li><li>Bing Places</li><li>Apple Business Connect</li><li>Facebook</li><li>Yelp</li><li>Páginas Amarillas</li><li>Foursquare</li><li>Directorio sectorial</li><li>Turismo local</li><li>Homeserving / similar</li></ul></div>';
plain = c.name + '\n' + c.city + '\n' + c.phone;
  } else {
html = '<div class="taller-card"><h3>' + escDirect(pack.title) + '</h3><p>Plantilla base para <b>' + escDirect(c.name) + '</b> (' + escDirect(c.sector) + ', ' + escDirect(c.city) + '). Usa <b>Generar con IA</b> para el pack completo personalizado.</p><ul class="taller-ul"><li>Contexto del negocio cargado</li><li>Idioma: ' + escDirect(c.lang) + '</li><li>Tono: ' + escDirect(c.tone) + '</li></ul></div>';
plain = pack.title + ' · ' + c.name;
  }
  return { html: html, plain: plain };
}

export function tallerBuildAIPromptData(pack?: TallerPackView, c?: TallerCtx, f?: TallerFields): string {
pack = pack as TallerPackView;
c = c as TallerCtx;
  const F = f || {};
  const offer = F.offer || '';
  const notes = F.notes || '';
  const menu = F.menu || '';
  const hours = F.hours || '';
  const strengths = F.strengths || '';
  const services = F.services || '';
  const reviewGoal = F.reviewGoal || '';
  const postThemes = F.postThemes || '';
  const photoNotes = F.photoNotes || '';
  const keywords = F.keywords || '';
  const lsaZones = F.lsaZones || '';
  const slotNotes = F.slotNotes || '';
  const deliverables = F.deliverables || '';
  const nap = F.nap || '';
  const waMsg = F.waMsg || '';
  const langName = ({ es: 'español', pt: 'portugués', it: 'italiano', en: 'inglés' } as Record<string, string>)[c.lang || ''] || 'español';
  const ratingLine = c.rating && c.reviews
? 'Rating Google conocido: ' + c.rating + ' · ' + c.reviews + ' reseñas (dato real; no inventes otros).\n'
: 'Sin rating confiable: no inventes valoraciones ni porcentajes.\n';
  let sk: TallerSkillView | null = null;
  try {
sk = tallerSkillForDirect(pack) as TallerSkillView | null;
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return (sk ? '### ' + sk.name + '\n' + sk.skill + '\n\n' : '') +
'CONTEXTO DEL NEGOCIO (solo hechos):\n' +
'Idioma salida: ' + langName + '. Tono: ' + c.tone + '.\n' +
'Negocio: ' + c.name + '\nSector: ' + c.sector + '\nCiudad: ' + c.city + '\nTel: ' + c.phone + '\nDirección: ' + c.address + '\n' + ratingLine +
'Pack UI: ' + pack.title + ' — ' + pack.desc + '\n' +
    (offer ? 'Oferta (precio real): ' + offer + '\n' : '') + (notes ? 'Notas: ' + notes + '\n' : '') +
    (menu ? 'Carta/precios:\n' + menu + '\n' : '') + (hours ? 'Horario:\n' + hours + '\n' : '') +
    (strengths ? 'Fortalezas:\n' + strengths + '\n' : '') + (services ? 'Servicios:\n' + services + '\n' : '') +
    (reviewGoal ? 'Objetivo reseñas: ' + reviewGoal + '\n' : '') + (postThemes ? 'Temas posts:\n' + postThemes + '\n' : '') +
    (photoNotes ? 'Notas fotos:\n' + photoNotes + '\n' : '') + (keywords ? 'Keywords:\n' + keywords + '\n' : '') +
    (lsaZones ? 'Zonas LSA: ' + lsaZones + '\n' : '') + (slotNotes ? 'Citas:\n' + slotNotes + '\n' : '') +
    (deliverables ? 'Entregables:\n' + deliverables + '\n' : '') + (nap ? 'NAP:\n' + nap + '\n' : '') + (waMsg ? 'Msg WA:\n' + waMsg + '\n' : '') +
'\nREGLAS: no inventes estadísticas ni ROI. Si falta dato → [completar]. Devuelve SOLO el entregable según la SKILL. Sin preámbulos.';
}

export function tallerAITimeoutData(p?: Promise<string>, ms?: number): Promise<string> {
  return new Promise<string>(function (res, rej) {
    const t: ReturnType<typeof setTimeout> = setTimeout(function () {
rej(new Error('La IA tardó demasiado (' + Math.round((ms as number) / 1000) + ' s). Reintenta o cambia de modelo en el selector.'));
    }, ms);
p!.then(function (v: string) {
clearTimeout(t);
res(v);
    }, function (e: unknown) {
clearTimeout(t);
rej(e);
    });
  });
}

export interface TallerGenArgs extends TallerFields {
name?: string;
city?: string;
phone?: string;
sector?: string;
}

export async function tallerGenerateData(args?: { useAI?: boolean; fields?: TallerGenArgs }): Promise<{ ok: boolean; html?: string; plain?: string; label?: string; error?: string }> {
  const useAI = !!(args && args.useAI);
  const F = (args && args.fields) || {};
  const pack: TallerPackView = packOf() as TallerPackView;
  const c: TallerCtx = { ...(ctxOf() as TallerCtx) };
  if (!c.name || c.name === 'Vuestro negocio') {
    if (F.name) c.name = F.name;
  }
  if (F.city) c.city = F.city;
  if (F.phone) c.phone = F.phone;
  if (F.sector) c.sector = F.sector;
statusOf(useAI ? 'Skill + IA…' : 'Herramientas + plantilla…');
  if (useAI) toastDirect('Generando con IA…');
  try {
    let html = '', plain = '', label = pack.title;
    let sk: TallerSkillView | null = null;
    try {
sk = tallerSkillForDirect(pack) as TallerSkillView | null;
    } catch (e) {
safeCatchDirect(e, 'taller');
    }
    let reviewUrl = '';
    try {
reviewUrl = googleReviewUrlDirect((c && c.b) || { name: c.name, city: c.city });
    } catch (e) {
safeCatchDirect(e, 'taller');
    }
    const waMsg = F.waMsg || ('Hola, escribo por ' + c.name);
    let wa = '';
    try {
wa = waMeLinkDirect(c.phone ?? null, waMsg);
    } catch (e) {
safeCatchDirect(e, 'taller');
    }
    if (useAI && pack.ai !== false) {
      let model: string | undefined = '';
      try {
model = tallerModelIdDirect() as string | undefined;
      } catch (e) {
safeCatchDirect(e, 'taller');
      }
      let system = 'Eres el motor de entrega MiaLike. Actúas SOLO con la SKILL del pack inyectada en el mensaje de usuario. ' +
'No inventes estadísticas, ROI, place IDs ni URLs. Idioma del negocio. Textos listos para copiar. ' +
'Las herramientas QR/HTML las añade el sistema; tú no inventes códigos QR en ASCII.';
      if (sk) system += ' Skill activa: ' + sk.name + '.';
      let text = await tallerAITimeoutData(callAIDirect(model, system, [{ role: 'user', content: tallerBuildAIPromptData(pack, c, F) }], { maxTokens: 4000, temperature: 0.5 }), 45000);
text = (text || '').trim();
      if (!text) throw new Error('La IA no devolvió contenido');
html = '<div class="taller-card"><div class="taller-card-head"><h3>' + escDirect(pack.title) + ' · ' + escDirect(c.name) + '</h3><span class="taller-badge">IA' + (sk ? ' · skill' : '') + '</span></div>';
      try {
html += tallerToolsPanelDirect(pack, c);
      } catch (e) {
safeCatchDirect(e, 'taller');
      }
html += '<div class="taller-ai-body"><pre class="taller-pre u-maxh-none" >' + escDirect(text) + '</pre></div></div>';
plain = text;
      if (pack.id === 'pack-ficha' || pack.id === 'pack-resenas') plain += '\n\nLink reseñas: ' + reviewUrl;
      if (pack.id === 'pack-wa' && wa) plain += '\n\nWhatsApp: ' + wa;
label = pack.title + ' · ' + (sk ? sk.name + ' · ' : '') + model;
      if (pack.id === 'pack-carta') {
        try {
setTallerSlice({ menuHtml: tallerBuildCartaHTML(c, F.menu || '', text) });
        } catch (e) {
safeCatchDirect(e, 'taller');
        }
html += '<p class="dim small u-mt10" >HTML de carta generado · usa Descargar HTML</p>';
      }
    } else {
      const fb: { html: string; plain: string } = tallerFallbackData(pack, c, F);
html = fb.html;
plain = fb.plain;
label = pack.title + ' · plantilla';
html = '<div class="taller-card"><div class="taller-card-head"><h3>' + escDirect(pack.title) + ' · ' + escDirect(c.name) + '</h3><span class="taller-badge mute">Plantilla</span></div>' + toolsPanelOf(pack, c) + '<div class="taller-ai-body">' + fb.html.replace(/^<div class="taller-card">/, '').replace(/<\/div>$/, '') + '</div></div>';
      if (pack.id === 'pack-carta') {
        try {
setTallerSlice({ menuHtml: tallerBuildCartaHTML(c, F.menu || '', '') });
        } catch (e) {
safeCatchDirect(e, 'taller');
        }
      }
    }
outputOf(html, plain, { label: label });
    try {
      const st = taller();
setAppsExportSlice({ title: pack.title + ' · ' + c.name, plain: plain, html: (st && st.menuHtml) || html, packId: pack.id, at: Date.now(), source: 'taller' });
    } catch (e) {
safeCatchDirect(e, 'taller');
    }
tallerSaveHistData({
title: pack.title,
bizName: c.name,
bizId: c.b && c.b.id,
when: histWhen(),
html: html,
plain: plain,
ai: !!useAI,
delivered: false,
pack: pack.id,
    });
statusOf('Listo · ' + label + ' · usa Previsualizar');
toastDirect(useAI ? 'Pack generado' : 'Plantilla lista');
    try {
tallerRefreshToolsLiveDirect();
tallerUpdateLivePreviewDirect();
    } catch (e) {
safeCatchDirect(e, 'taller');
    }
    return { ok: true, html, plain, label };
  } catch (err: unknown) {
safeCatchDirect(err, 'taller');
    const em = err instanceof Error ? err.message : String(err);
statusOf('Error: ' + em);
toastDirect(String(em), 'warn');
    const fb2: { html: string; plain: string } = tallerFallbackData(pack, c, F);
outputOf(fb2.html, fb2.plain, { label: pack.title + ' · fallback' });
    return { ok: false, html: fb2.html, plain: fb2.plain, label: pack.title + ' · fallback', error: String(errTextH(err)) };
  }
}

function toolsPanelOf(pack?: TallerPackView, c?: TallerCtx): string | undefined {
  try {
    return tallerToolsPanelDirect(pack, c) as string | undefined;
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
  return '';
}

function histWhen(): string {
  try {
    return new Date().toLocaleString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export async function tallerRefineData(plain?: string): Promise<{ ok: boolean; html?: string; text?: string; error?: string }> {
  const src = String(plain || '');
  if (!src) {
toastDirect('Genera un pack antes', 'warn');
    return { ok: false, error: 'empty' };
  }
  const c: TallerCtx = { ...(ctxOf() as TallerCtx) };
  const pack: TallerPackView = packOf() as TallerPackView;
statusOf('Mejorando…');
  try {
    let model: string | undefined = '';
    try {
model = tallerModelIdDirect() as string | undefined;
    } catch (e) {
safeCatchDirect(e, 'taller');
    }
    let text = await tallerAITimeoutData(callAIDirect(model, 'Eres editor de entregables de marketing local. Mejoras claridad y utilidad. Devuelve solo el texto final.', [{ role: 'user', content: 'Mejora este entregable para ' + c.name + ' (' + c.sector + ', ' + c.city + '):\n\n' + src }], { maxTokens: 3500, temperature: 0.4 }), 45000);
text = (text || '').trim();
    if (!text) throw new Error('Sin respuesta');
    const html = '<div class="taller-card"><div class="taller-card-head"><h3>' + escDirect(pack.title) + ' · ' + escDirect(c.name) + '</h3><span class="taller-badge">Refinado</span></div>' + toolsPanelOf(pack, c) + '<div class="taller-ai-body"><pre class="taller-pre u-maxh-none" >' + escDirect(text) + '</pre></div></div>';
outputOf(html, text, { label: pack.title + ' · refinado' });
tallerSaveHistData({ title: pack.title + ' (refinado)', bizName: c.name, bizId: c.b && c.b.id, when: histWhen(), html: html, plain: text, ai: true, delivered: false, pack: pack.id });
statusOf('Refinado listo');
toastDirect('Mejorado');
    return { ok: true, html, text };
  } catch (err: unknown) {
    const em = err instanceof Error ? err.message : String(err);
statusOf(String(em));
toastDirect(String(em), 'warn');
    return { ok: false, error: String(errTextH(err)) };
  }
}

export async function tallerCorrectSendData(instr?: string, plain?: string, menuItems?: string): Promise<{ ok: boolean; html?: string; text?: string; error?: string }> {
  const instruction = String(instr || '').trim();
  if (!instruction) {
toastDirect('Escribe qué quieres cambiar', 'warn');
    return { ok: false, error: 'empty-instr' };
  }
  const src = String(plain || '');
  if (!src) {
toastDirect('Genera un pack antes', 'warn');
    return { ok: false, error: 'empty' };
  }
  const pack: TallerPackView = packOf() as TallerPackView;
  const c: TallerCtx = { ...(ctxOf() as TallerCtx) };
  let model: string | undefined = '';
  try {
model = tallerModelIdDirect() as string | undefined;
  } catch (e) {
safeCatchDirect(e, 'taller');
  }
statusOf('Aplicando corrección…');
  try {
    let text = await tallerAITimeoutData(callAIDirect(model, 'Eres editor del entregable. Aplicas la corrección del usuario. Devuelve SOLO el entregable completo actualizado.', [{ role: 'user', content: 'Pack: ' + pack.title + '\nNegocio: ' + c.name + '\n\nBORRADOR:\n' + src + '\n\nCORRECCIÓN:\n' + instruction }], { maxTokens: 4000, temperature: 0.45 }), 45000);
text = (text || '').trim();
    if (!text) throw new Error('Sin respuesta');
    const html = '<div class="taller-card"><div class="taller-card-head"><h3>' + escDirect(pack.title) + ' · ' + escDirect(c.name) + '</h3><span class="taller-badge">Corregido</span></div>' + toolsPanelOf(pack, c) + '<div class="taller-ai-body"><pre class="taller-pre u-maxh-none" >' + escDirect(text) + '</pre></div></div>';
    if (pack.id === 'pack-carta') {
      try {
setTallerSlice({ menuHtml: tallerBuildCartaHTML(c, menuItems || '', text) });
      } catch (e) {
safeCatchDirect(e, 'taller');
      }
    }
outputOf(html, text, { label: pack.title + ' · corrección' });
tallerSaveHistData({ title: pack.title + ' (corrección)', bizName: c.name, bizId: c.b && c.b.id, when: histWhen(), html: html, plain: text, ai: true, delivered: false, pack: pack.id });
statusOf('Corrección aplicada');
toastDirect('Borrador actualizado');
    return { ok: true, html, text };
  } catch (err: unknown) {
    const em = err instanceof Error ? err.message : String(err);
statusOf(String(em));
toastDirect(String(em), 'err');
    return { ok: false, error: String(errTextH(err)) };
  }
}
