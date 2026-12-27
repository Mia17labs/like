import { getBiz, syncBizFromS } from '../../store/slices/biz';

import type { BizItem } from '../../store/slices/biz';
import { getAna, setAnaSlice, syncAnaFromS } from '../../store/slices/appstate';
import { getAnaSel, setAnaSelSlice, syncAnaSelFromS } from '../../store/slices/anaSel';

import { AIP as AIP_CATALOG } from '../../core/catalog';

const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
import { setProtoSelSlice } from '../../store/slices/protoSel';
import { setWebGenModeSlice } from '../../store/slices/websGen';
import { getRouting, setRoutingTask, syncRoutingFromS } from '../../store/slices/routing';

import { genDnaData as genDnaDataDirect } from '../sistema/misc-run';

import { getPack } from '../../store/slices/pack';
import { svcById } from '../comercial/svcatalog';

import { toast as toastDirect, slug as slugDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, isoTLD as isoTLDDirect, errText as errTextH } from '../../lib/utils';
import { eur as eurDirect } from '../../lib/dom';
import { getDomainFavicon as getDomainFaviconDirect } from '../sistema/brands';
import { bizById as bizByIdDirect } from './domain';
import { callAIData as callAIDirect, isProviderReadyData as isProviderReadyDirect, firstReadyModelIdData as firstReadyModelIdDirect } from '../genera/ai-run';
import type { AipRow } from '../genera/ai-run';
import { jobStart as jobStartDirect, jobProgress as jobProgressDirect, jobDone as jobDoneDirect, jobFail as jobFailDirect } from '../../lib/jobs';
import { webGenLogDirect, generateRealWebProtosDirect } from '../genera/webs-run';
import { logAppActivity as logActivityDirect } from '../sistema/admin-run';



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



interface _Channel { key: string; label: string; status: string; value: string | null; detail: string }
interface _BrandDossier { name: string; sector: string; city: string; country: string; phone: string; email: string; address: string; website: string; domain: string; logoUrl: string; logoHint: string; rating?: number | null; reviews?: number | null; hours: string; lat: number | null; lon: number | null; placeId: string; signals: Record<string, unknown>; nap: string; visualNotes: string[] }
interface _Deep { v: number; channels: _Channel[]; social: Record<string, string | null>; socialVerified: boolean; services: AnalisisServiceRow[]; packCost: number; domain: string; brandDossier: _BrandDossier; ts: number; multi?: _Reply[]; unifiedReport?: string; [k: string]: unknown }
interface _Reply { model: string; ok: boolean; text: string; jsonOk?: boolean; parsed?: unknown; jsonErr?: string }
interface _AnaRow extends AnalisisServiceRow { inPack: boolean; name: string; reason: string; mrr: number; id: string }

export interface AnalisisBizExtra {
place_id?: string;
social?: { [k: string]: string | null };
hours?: string;
opening_hours?: string;
latitude?: number;
longitude?: number;
lon?: number;
tel?: string;
addr?: string;
webProtos?: unknown[];
}
export interface AnalisisServiceRow {
id?: string;
name?: string;
reason?: string;
mrr?: number;
}

function slugGuard(s?: string): string {
  try {
    return slugDirect(s);
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function eurFmt(n?: number): string {
  try {
    return eurDirect(n);
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  return String(n);
}

export function deepAnalyzeData(b: BizItem & AnalisisBizExtra): _Deep;
export function deepAnalyzeData(b?: (BizItem & AnalisisBizExtra) | null): _Deep | null;
export function deepAnalyzeData(b?: (BizItem & AnalisisBizExtra) | null): _Deep | null {
  if (!b) return null;
  const site = b.website || b.web || '';
  let domainHost = '';
  try {
domainHost = site ? String(site).replace(/^https?:\/\//i, '').split('/')[0] : '';
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  const hasWeb = !!domainHost;
  const placeId = b.placeId || b.place_id || '';
  const gbpCompleteness = b.signals && typeof b.signals.ficha === 'number' ? b.signals.ficha : null;
  const srcSocial = b.social || {};
  const social: Record<string, string | null> = {
instagram: srcSocial.instagram || null,
tiktok: srcSocial.tiktok || null,
facebook: srcSocial.facebook || null,
youtube: srcSocial.youtube || null };
  const socialVerified = Object.keys(social).some((k: string) => !!social[k]);
  const channels = [
    {
key: 'web', label: 'Web propia',
status: hasWeb ? 'presente' : 'no-detectada',
value: hasWeb ? domainHost : null,
detail: hasWeb ? 'Web detectada: ' + domainHost : 'Sin web en las fuentes consultadas (OSM/APIs/usuario).' },
    {
key: 'gbp', label: 'Ficha Google',
status: placeId ? (gbpCompleteness != null ? 'ficha ' + gbpCompleteness + '/5 campos' : 'detectada') : 'no-verificada',
value: placeId || null,
detail: !placeId ? 'Ficha Google no verificada por ninguna herramienta.' : (gbpCompleteness != null ? 'Campos detectados en la ficha: ' + gbpCompleteness + ' de 5 (horarios, fotos, teléfono, dirección, valoración).' : 'Ficha detectada; campos no contados por la fuente.') },
    {
key: 'reputacion', label: 'Reputación',
status: (b.reviews || 0) > 0 ? 'con-datos' : 'sin-reseñas',
value: (b.reviews || 0) > 0 ? (Number(b.rating) || 0).toFixed(1) + '★ · ' + b.reviews + ' reseñas' : null,
detail: (b.reviews || 0) > 0 ? 'Datos de reseñas observados en las fuentes.' : 'Sin reseñas registradas en las fuentes consultadas.' },
    {
key: 'social', label: 'Redes sociales',
status: socialVerified ? 'verificado-parcial' : 'no-verificado',
value: null,
detail: ['Instagram', 'TikTok', 'Facebook', 'YouTube'].map((n2: string) => {
        const k2 = n2.toLowerCase();
        return n2 + ': ' + (social[k2] ? 'perfil detectado' : 'no verificado');
      }).join(' · ') + '.' },
    { key: 'seo', label: 'SEO local', status: 'n/d', value: null, detail: 'Sin herramienta de medición de búsqueda conectada.' },
    { key: 'competencia', label: 'Competencia', status: 'n/d', value: null, detail: 'Sin medición de competencia en la zona.' },
  ];
  let tld = '.com';
  try {
tld = isoTLDDirect(b.country);
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  const dom = slugGuard(b.name) + tld;
  const recs: Array<[string, string]> = [];
  if (!hasWeb) recs.push(['web-pro', 'Hecho: sin web en las fuentes consultadas. Setup ' + eurFmt(1190) + ' + ' + eurFmt(49) + '/mes.']);
  if (placeId && gbpCompleteness != null && gbpCompleteness <= 3) recs.push(['gbp', 'Hecho: ficha con ' + gbpCompleteness + '/5 campos detectados. Optimización mensual recomendada.']);
  if (!placeId) recs.push(['gbp', 'Ficha Google sin verificar: verificar y optimizar.']);
  if ((b.reviews || 0) > 0) recs.push(['repu', 'Hecho: ' + b.reviews + ' reseñas observadas — gestión y respuesta sistemática.']);
  else recs.push(['repu', 'Hecho: sin reseñas registradas — sistema de captura desde el primer día.']);
  if ((Number(b.rating) || 0) >= 4.4) recs.push(['seo-local', 'Hecho: valoración media ' + (Number(b.rating) || 0).toFixed(1) + '★ — capitalizar reputación con SEO local.']);
  const services = recs.slice(0, 5).map((r) => {
    const s = svcById(r[0]);
    return { id: r[0], name: String((s && s[1]) ?? r[0] ?? ''), reason: r[1], mrr: Number((s && s[4]) ?? 0) };
  });
  const mrr = services.reduce((a: number, s: { mrr: number }) => a + s.mrr, 0);
  let logoUrl = '';
  if (domainHost) {
    try {
logoUrl = getDomainFaviconDirect(domainHost, { size: 128 });
    } catch (e) {
safeCatchDirect(e, 'analisis');
    }
  }
  const brandDossier = {
name: b.name || '',
sector: b.sector || b.category || '',
city: b.city || '',
country: b.country || '',
phone: b.phone || b.tel || '',
email: b.email || '',
address: b.address || b.addr || '',
website: site,
domain: domainHost,
logoUrl,
logoHint: domainHost ? 'Usar favicon/logo de ' + domainHost + ' como referencia de marca' : 'Crear monograma con iniciales de ' + (b.name || 'negocio'),
rating: b.rating,
reviews: b.reviews,
hours: b.hours || b.opening_hours || '',
lat: b.lat || b.latitude || null,
lon: b.lon || b.lng || b.longitude || null,
placeId,
signals: {},
nap: [b.name, b.address || b.addr, b.city, b.phone || b.tel].filter(Boolean).join(' · '),
visualNotes: [
'Mantener coherencia de marca local',
domainHost ? 'Referencia visual: ' + domainHost : 'Sin web previa: proponer identidad limpia',
b.rating != null && b.rating >= 4.5 ? 'Alta reputación: hero con prueba social fuerte' : 'Reforzar confianza con reseñas y CTAs claros',
    ] };
  return {
v: 2, channels, social, socialVerified, services,
packCost: mrr, domain: dom, brandDossier, ts: Date.now() };
}

export function analisisResultRows(b?: (BizItem & AnalisisBizExtra) | null): { empty: 'none' | 'legacy' | null; rows: _AnaRow[] } {
  if (!b || !b.deep) return { empty: 'none', rows: [] };
  const d = b.deep;
  if (!d.v) return { empty: 'legacy', rows: [] };
  let pack: string[] = [];
  try {
    const p = getPack() || [];
pack = Array.isArray(p) ? p : [];
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  return {
empty: null,
rows: (Array.isArray(d.services) ? d.services : []).map((sv: AnalisisServiceRow) => ({ name: sv.name ?? '', reason: sv.reason ?? '', mrr: sv.mrr ?? 0, id: sv.id ?? '', inPack: pack.indexOf(sv.id ?? '') >= 0 })) };
}

export function setAnaModelCountData(raw?: string): { n: number } {
  let n = parseInt(raw ?? '', 10);
  if (isNaN(n) || n < 1) n = 1;
n = Math.max(1, Math.min(5, n));
syncAnaFromS();
  const a = getAna() || {};
  const models: string[] = Array.isArray(a.models) ? a.models.slice() : [];
  while (models.length < n) models.push('');
  try {
setAnaSlice({ modelCount: n, models: models.slice(0, n) });
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
persistNow();
  return { n };
}

export function toggleAnaUnifyData(on?: boolean): void {
syncAnaFromS();
  try {
setAnaSlice({ unify: !!on });
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
persistNow();
}

export function anaSlotsData(countOverride?: number): { n: number; models: string[] } | { hidden: true } {
syncAnaFromS();
  const a = getAna() || {};
  let n = parseInt(String(a.modelCount ?? 1), 10) || 1;
  if (countOverride != null && !isNaN(countOverride) && countOverride >= 1) {
n = countOverride;
    try {
setAnaSlice({ modelCount: n });
    } catch (e) {
safeCatchDirect(e, 'analisis');
    }
  }
  if (n <= 1) return { hidden: true };
  const cur = (getAna()) || {};
  let models: string[] = Array.isArray(cur.models) ? cur.models.slice() : [];
  while (models.length < n) models.push('');
models = models.slice(0, n);
  try {
setAnaSlice({ models });
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  return { n, models };
}

export async function runAnalisisCore(params?: { bizId?: string; singleModel?: string }): Promise<{ ok: boolean; warn?: string }> {
syncBizFromS();
  let id = (params && params.bizId) || '';
  if (!id) id = anaSelCurrent();
  const b = bizByIdGuard(id);
  if (!b) {
toastDirect('Elige un negocio', 'warn');
    return { ok: false, warn: 'biz' };
  }
  try {
setAnaSelSlice(b.id);
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  const job = jobStartDirect('Análisis 360 · ' + (b.name || ''), { view: 'analisis' });
syncAnaFromS();
  const ana = getAna() || {};
  const n = parseInt(String(ana.modelCount ?? 1), 10) || 1;
  let models: string[] = [];
  if (n <= 1) {
    const routing = getRoutingGuard();
models = [firstReadyModelIdDirect((params && params.singleModel) || routing['Análisis de identidad'] || 'puter-auto')];
  } else {
models = (ana.models || []).filter(Boolean).slice(0, n);
    if (models.length < n) {
toastDirect('Elige ' + n + ' modelos en los slots', 'warn');
      try {
        if (job) jobFailDirect(job, 'faltan modelos');
      } catch (e) {
safeCatchDirect(e, 'analisis');
      }
      return { ok: false, warn: 'models' };
    }
  }
b.deep = deepAnalyzeData(b);
  try {
    if (job) jobProgressDirect(job, 20, models.length + ' modelos');
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  const dossier = JSON.stringify((b.deep && b.deep.brandDossier) || { name: b.name, city: b.city, sector: b.sector }, null, 0);
  const system = 'Eres analista digital senior. Razona EXCLUSIVAMENTE sobre los datos del Dossier: PROHIBIDO inventar ratings, reseñas, competidores, teléfonos, horarios o métricas. Un dato ausente en el dossier se informa como "sin datos". Devuelve SOLO JSON con keys: brandNotes, digitalGaps(array), commercialTicket, nextActions(array of 3 strings).';
  const user = 'Negocio: ' + (b.name || '') + ' | ' + (b.sector || '') + ' | ' + (b.city || '') + '\nDossier: ' + dossier;
  const replies: _Reply[] = [];
  for (let i = 0; i < models.length; i++) {
    try {
      if (job) {
        try {
jobProgressDirect(job, 20 + Math.round((i / models.length) * 50), models[i]);
        } catch (e) {
safeCatchDirect(e, 'analisis');
        }
      }
      const txt = await callAIDirect(models[i], system, [{ role: 'user', content: user }], { temperature: 0.3, maxTokens: 700 });
      let parsed = null;
      let perr = '';
      try {
parsed = JSON.parse(txt);
      } catch (pe) {
perr = String(errTextH(pe));
      }
replies.push({ model: models[i], ok: true, jsonOk: !!parsed, parsed, jsonErr: perr, text: txt });
    } catch (e) {
replies.push({ model: models[i], ok: false, text: String(((e as { message?: unknown } | null | undefined)?.message) || e) });
    }
  }
b.deep.multi = replies;
  let unify = false;
  try {
    const a0 = getAna() || {};
unify = !!a0.unify;
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  if (unify && replies.filter((r) => r.ok).length >= 2) {
    try {
      if (job) {
        try {
jobProgressDirect(job, 80, 'unificando');
        } catch (e) {
safeCatchDirect(e, 'analisis');
        }
      }
      const uni = await callAIDirect(models[0], 'Unifica varios análisis en uno. HTML breve con <b><p><ul>.', [{ role: 'user', content: replies.filter((r) => r.ok).map((r) => r.text).join('\n---\n') }], { temperature: 0.3, maxTokens: 900 });
b.deep.unifiedReport = uni;
    } catch {
b.deep.unifiedReport = '';
    }
  }
persistNow();
  try {
    if (job) jobDoneDirect(job, models.length + ' modelo(s)');
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
toastDirect('Análisis 360 · ' + b.name + ' · ' + models.length + ' modelo(s)');
  return { ok: true };
}

function anaSelCurrent(): string {
  try {
    const prev = getAnaSel();
syncAnaSelFromS();
    const cur = getAnaSel();
    if (prev && !cur) {
      try {
setAnaSelSlice(prev);
      } catch { /* noop */ }
      return prev || '';
    }
    return cur || '';
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  try {
    return getAnaSel() || '';
  } catch (e) {
safeCatchDirect(e, 'analisis');
    return '';
  }
}

function bizByIdGuard(id?: string): (BizItem & AnalisisBizExtra) | null {
  try {
    return bizByIdDirect(id ?? '') || null;
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
syncBizFromS();
  return (getBiz() || []).find((b) => b && b.id === id) || null;
}

function getRoutingGuard(): Record<string, string> {
  try {
syncRoutingFromS();
    return getRouting() || {};
  } catch (e) {
safeCatchDirect(e, 'analisis');
    return {};
  }
}

export function anaReportPrep(modelId?: string): { model: string; mp: AipRow } {
syncRoutingFromS();
  const routing = getRoutingGuard();
  const model = firstReadyModelIdDirect(modelId || routing['Análisis de identidad'] || 'puter-auto');
  try {
setRoutingTask('Análisis de identidad', model);
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
persistNow();

  const mp = AIP.find((p) => p && p[0] === model) || AIP[0] || [model, model, model, model];
  return { model, mp };
}

export async function anaAIReportCore(prep?: { model: string; mp: AipRow }): Promise<{ ok: boolean; title?: string; body?: string; mp3?: string; biz?: unknown; warn?: string }> {
syncBizFromS();
  const anaSel = anaSelCurrent();
  const b = bizByIdGuard(anaSel);
  if (!b || !b.deep) {
toastDirect('Lanza primero el análisis 360', 'warn');
    return { ok: false, warn: 'nodeep' };
  }

  const deep = b.deep as _Deep;
  const model = firstReadyModelIdDirect((prep && prep.model) || 'puter-auto');
  const mp = (prep && prep.mp) || [model, model, model, model];
  try {

    const countryName = b.country || '';
    const txt = await callAIDirect(model, 'Eres consultor senior de marketing local internacional. Razona EXCLUSIVAMENTE sobre los datos aportados: PROHIBIDO inventar ratings, reseñas, competidores, teléfonos o métricas; dato ausente → "sin datos". Si usas búsqueda web (grounding), cita la fuente de cada dato externo entre paréntesis. Responde SOLO con un informe breve en HTML (usa <b>, <p>, <ul>) sin markdown ni explicaciones externas.', [{
role: 'user',
content: 'Analiza en profundidad la huella digital de este negocio y recomienda estrategia de servicios. Datos: ' + JSON.stringify({
nombre: b.name,
sector: b.sector,
ciudad: b.city,
pais: countryName,
rating: b.rating,
resenas: b.reviews,
telefono: b.phone,
web: b.website || '',
canales: (deep.channels || []).map((c: { label: string; status: string }) => c.label + ': ' + c.status),
redesVerificadas: Object.keys(deep.social || {}).filter((k: string) => deep.social[k]),
dominio: deep.domain,
serviciosRecomendados: (deep.services || []).map((s: { name?: string }) => s.name) }) }], { grounding: true });
    return { ok: true, title: 'Informe IA · ' + (mp[2] + ' · ' + mp[3]), body: txt, mp3: mp[3] as string, biz: b };
  } catch (e) {
    return { ok: false, warn: String(((e as { message?: unknown } | null | undefined)?.message) || e), biz: b };
  }
}

export async function analyzeWebCore(params?: { bizId?: string; modelId?: string }): Promise<{ ok: boolean; warn?: string }> {
  const b = bizByIdGuard(params && params.bizId);
  if (!b) {
toastDirect('Elige un negocio', 'warn');
    return { ok: false, warn: 'biz' };
  }
  try {
setProtoSelSlice(b.id);
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  try {
setWebGenModeSlice('standard');
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  let modelId = String((params && params.modelId) || '').trim();
  if (!modelId) {
    const routing = getRoutingGuard();
modelId = firstReadyModelIdDirect(routing['Prototipos web'] || 'puter-auto');
  }
  try {
setRoutingTask('Prototipos web', modelId);
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }

  const candidates: AipRow[] = AIP.filter((p) => p && (p[0] === modelId || p[3] === modelId));
  const mp = candidates.find((p) => {
    try {
      return isProviderReadyDirect(p[1]);
    } catch (e) {
safeCatchDirect(e, 'analisis');
      return false;
    }
  }) || candidates[0] || AIP.find((p) => p && p[0] === modelId) || AIP[0];
  if (mp && mp[0]) modelId = mp[0] as string;
  if (mp && !isProviderReadyDirect(mp[1])) {
    try {
toastDirect('Conecta la API de ' + (mp[2] || mp[1]) + ' en Connections antes de generar', 'warn');
    } catch (e) {
safeCatchDirect(e, 'analisis');
    }
    return { ok: false, warn: 'provider' };
  }
  try {
webGenLogDirect('provider resuelto: ' + ((mp && mp[1]) || '?') + ' · modelo ' + ((mp && mp[3]) || modelId) + ' (' + modelId + ')', 'info');
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
  try {
genDnaDataDirect(b);
  } catch (e) {
safeCatchDirect(e, 'analisis');
  }
toastDirect('Generando 3 prototipos HTML reales con ' + ((mp && mp[3]) || modelId) + '…');
  try {
    await generateRealWebProtosDirect(b, modelId, mp);
persistNow();
    try {
webGenLogDirect('UI refresh · rendering iframes', 'info');
    } catch (e) {
safeCatchDirect(e, 'analisis');
    }
    try {
logActivityDirect('Análisis + web · ' + (b.name || ''), 'webs');
    } catch (e) {
safeCatchDirect(e, 'analisis');
    }
    const n = (b.webProtos && b.webProtos.length) || 0;
toastDirect(n ? n + ' prototipos listos · ' + b.name : 'Sin HTML del modelo · revisa API / prueba otro modelo', n ? 'ok' : 'warn');
  } catch (e) {
    try {
webGenLogDirect('ERROR: ' + ((((e as { message?: unknown } | null | undefined)?.message) || e) as string), 'err');
    } catch (e2) {
safeCatchDirect(e2, 'analisis');
    }
persistNow();
toastDirect('Error generando prototipos: ' + ((((e as { message?: unknown } | null | undefined)?.message) || e) as string), 'err');
    return { ok: false, warn: String((((e as { message?: unknown } | null | undefined)?.message) || e) as string) };
  }
  return { ok: true };
}
