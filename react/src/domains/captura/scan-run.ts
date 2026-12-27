import { getScanners, setScannersSlice, syncScannersFromS } from '../../store/slices/scanners';
import type { ScanRow } from '../../store/slices/scanners';
import { getBiz } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { syncConnFromS } from '../../store/slices/conn';
import { accessKeyForData as accessKeyForDataDirect } from '../../lib/access';
import { getMapCountry } from '../../store/slices/mapCountry';
import { getMarket } from '../../store/slices/market';
import { isHotBiz } from '../sistema/bizpred';
import { bizDomain, bizLang } from '../sistema/lang';
import { runScannerOnList } from './scan';
import type { ScanGap } from './scan';

import { resolveAct } from '../../lib/events';

function apiWappalyzerLookupFn(domain: string, key: string): Promise<string[] | null> {
  const f = resolveAct('apiWappalyzerLookup');
  if (f) return f(domain, key) as Promise<string[] | null>;
  return Promise.resolve(null);
}
function apiBuiltWithDomainFn(domain: string, key: string): Promise<string[] | null> {
  const f = resolveAct('apiBuiltWithDomain');
  if (f) return f(domain, key) as Promise<string[] | null>;
  return Promise.resolve(null);
}
function apiClearbitCompanyFn(domain: string, key: string): Promise<_FirmInfo | null> {
  const f = resolveAct('apiClearbitCompany');
  if (f) return f(domain, key) as Promise<_FirmInfo | null>;
  return Promise.resolve(null);
}
function apiApolloOrgFn(domain: string, key: string): Promise<(_FirmInfo & _OrgInfo) | null> {
  const f = resolveAct('apiApolloOrg');
  if (f) return f(domain, key) as Promise<(_FirmInfo & _OrgInfo) | null>;
  return Promise.resolve(null);
}

import { toast as toastDirect, sleep as sleepDirect } from '../../lib/dom';
import { persistDebounced } from '../../lib/persist';
import { safeCatch as safeCatchDirect, errText as errTextH } from '../../lib/utils';
import { hunterDomainSearch as hunterDomainSearchDirect } from '../intel/enrich-run';

interface _ScanApiRow extends ScanRow { apiMeta?: string; domain?: string }
interface _FirmInfo { name?: string; industry?: string; employees?: string | number; description?: string }
interface _OrgInfo { name?: string; employees?: string | number; linkedin?: string; phone?: string | number }



function persist(): void {
  try {
persistDebounced();
  } catch {
    /* noop */
  }
}

export function scanVisibleList(biz: BizItem[], mapCountry: string, market: string): BizItem[] {
  const m = mapCountry && mapCountry !== 'ALL' ? mapCountry : market && market !== 'ALL' ? market : 'ALL';
  return m === 'ALL' ? biz.slice() : biz.filter((b) => b && b.country === m);
}

export function scanPool(scope?: string): BizItem[] {
  const sc = scope || getScanners().scope || 'visible';
  const biz = getBiz() || [];
  const mc = getMapCountry();
  const mk = getMarket();
  if (sc === 'all') return biz.slice();
  const vis = scanVisibleList(biz, mc, mk);
  if (sc === 'hot') return vis.filter((b) => isHotBiz(b)); 
  return vis;
}

function setStatus(status: string): void {
setScannersSlice({ status });
}

function countCrit(results: ScanRow[]): number {
  return results.filter((r) => (r.gaps || []).some((g) => g.sev === 'high')).length;
}

export function runActiveScan(): void {
syncScannersFromS();
  if (getScanners().busy) {
toastDirect('Escáner en curso… espera a que termine', 'warn');
    return;
  }
  const tab = getScanners().tab || 'gbp';
  const list = scanPool();
  if (!list.length) {
toastDirect('No hay negocios en el alcance. Lanza el Radar antes.', 'warn');
    return;
  }
  if (['tech', 'firm', 'people', 'email'].indexOf(tab) >= 0) {
    void runApiScan(tab, list);
    return;
  }
setScannersSlice({ busy: true });
setStatus('Analizando ' + list.length + ' comercios…');
setScannersSlice({ results: runScannerOnList(tab, list), busy: false });

  const st = getScanners();
  const crit = countCrit(st.results);
setStatus(st.results.length + ' · ' + crit + ' con hueco crítico');
persist();
toastDirect('Escáner listo · ' + crit + ' con hueco crítico');
}

export async function runApiScan(tab: string, list: BizItem[]): Promise<void> {
syncConnFromS();
setScannersSlice({ busy: true });
  const tab0 = getScanners().tab;
  let stale = false;
  const max = 8;
  const pool = (list || []).filter((b) => bizDomain && !!bizDomain(b)).slice(0, max);
  if (!pool.length) {
setScannersSlice({ busy: false });
toastDirect('Ningún negocio del alcance tiene web/dominio', 'warn');
setStatus('Sin dominios');
    return;
  }
setStatus('API ' + tab + ' · ' + pool.length + ' dominios…');
  const results: _ScanApiRow[] = [];
  try {
    for (let i = 0; i < pool.length; i++) {
      if (getScanners().tab !== tab0) {
stale = true;
        break;
      } 
      const b = pool[i];
      const domain = bizDomain ? bizDomain(b) : '';
      let gaps: ScanGap[] = [];
      let meta = '';
      try {
        if (tab === 'tech') {
          const r = await runTechGaps(domain);
gaps = r.gaps;
meta = r.meta;
        } else if (tab === 'firm') {
          const r = await runFirmGaps(domain);
gaps = r.gaps;
meta = r.meta;
        } else if (tab === 'people') {
          const r = await runPeopleGaps(domain);
gaps = r.gaps;
meta = r.meta;
        } else if (tab === 'email') {
          const r = await runEmailGaps(domain);
gaps = r.gaps;
meta = r.meta;
        }
      } catch (e) {
        try {
safeCatchDirect(e, 'scanners');
        } catch {
          /* noop */
        }
gaps.push({
id: 'api_fail',
sev: 'high',
title: 'Fallo API',
why: String(errTextH(e)),
pitch: 'Revisa clave / CORS / créditos',
packs: [],
        });
      }
results.push({
id: b.id,
name: b.name,
city: b.city,
country: b.country,
sector: b.sector,
prob: null, 
phone: b.phone,
rating: b.rating,
reviews: b.reviews,
lang: bizLang ? bizLang(b) : 'es',
gaps: gaps.slice(0, 5),
packs: [],
topPitch: gaps[0] ? gaps[0].pitch : '',
apiMeta: meta,
domain,
      });
setStatus('API ' + tab + ' · ' + (i + 1) + '/' + pool.length);
      if (i < pool.length - 1) await sleepMs(350); 
    }
    if (getScanners().tab !== tab0) stale = true; 
    if (!stale) {

setScannersSlice({
results: results.sort((a, b) => {
          const ga = (a.gaps || []).length, gb = (b.gaps || []).length;
          if (gb !== ga) return gb - ga;
          return (b.reviews || 0) - (a.reviews || 0);
        }),
      });
    }
  } finally {
setScannersSlice({ busy: false });
  }
  if (stale) {
toastDirect('Scan «' + tab + '» terminado · cambiaste de pestaña: resultados descartados', 'warn');
    return;
  }
  const crit = countCrit(results);
setStatus(results.length + ' · API ' + tab + (crit ? ' · ' + crit + ' con hueco crítico' : ''));
persist();
toastDirect('Escáner API · ' + results.length + ' dominios');
}

function sleepMs(ms: number): Promise<void> {
  try {
    return sleepDirect(ms) as Promise<void>;
  } catch {
    /* noop */
  }
  return new Promise((r) => setTimeout(r, ms));
}

async function runTechGaps(domain: string): Promise<{ gaps: ScanGap[]; meta: string }> {
  const gaps: ScanGap[] = [];
  let meta = '';
  const apiWappalyzerLookup = apiWappalyzerLookupFn;
  const apiBuiltWithDomain = apiBuiltWithDomainFn;
  {
    let techs: string[] = [];
    let src = '';

    const wKey = accessKeyForDataDirect('wappalyzer');
    const bwKey = accessKeyForDataDirect('builtwith');
    if ((wKey).trim()) {
      try {
        if (!apiWappalyzerLookup) throw new Error('API no disponible');
techs = (await apiWappalyzerLookup(domain, wKey.trim())) || [];
src = 'Wappalyzer';
      } catch (e) {
techErr(gaps, 'wapp_err', 'Wappalyzer', e);
      }
    }
    if (!techs.length && (bwKey).trim()) {
      try {
        if (!apiBuiltWithDomain) throw new Error('API no disponible');
techs = (await apiBuiltWithDomain(domain, bwKey.trim())) || [];
src = src || 'BuiltWith';
      } catch (e) {
techErr(gaps, 'bw_err', 'BuiltWith', e);
      }
    }
    if (!accessKeyForDataDirect('wappalyzer') && !accessKeyForDataDirect('builtwith')) {
gaps.push({
id: 'no_tech_key', sev: 'high', title: 'Sin API de stack',
why: 'Guarda Wappalyzer o BuiltWith en Conectar.', pitch: 'Conectar APIs de inteligencia', packs: [],
      });
    } else if (techs.length) {
meta = techs.slice(0, 8).join(', ');
      const hasCMS = /wordpress|shopify|wix|squarespace|joomla|drupal/i.test(meta);
      const hasWA = /whatsapp|tidio|intercom|crisp|zendesk/i.test(meta);
      const hasAnalytics = /google analytics|gtag|ga4|tag manager/i.test(meta);
      if (!hasCMS)
gaps.push({ id: 'no_cms', sev: 'low', title: 'Sin CMS detectado (o custom)', why: meta || 'Stack desconocido', pitch: 'Web / landing gestionable', packs: ['web-es', 'landing-wa'] });
      if (!hasWA)
gaps.push({ id: 'no_chat', sev: 'med', title: 'Sin chat/WhatsApp widget', why: 'No aparece herramienta de chat en el stack.', pitch: 'WhatsApp que convierte', packs: ['wa-click', 'contact-30s'] });
      if (!hasAnalytics)
gaps.push({ id: 'no_ga', sev: 'low', title: 'Analytics poco visible', why: 'Oportunidad de medición.', pitch: 'Setup tracking básico', packs: ['gbp-fix'] });
      if (!gaps.length)
gaps.push({ id: 'stack_ok', sev: 'low', title: 'Stack leído (' + src + ')', why: meta, pitch: 'Oferta de mejora digital', packs: ['web-es'] });
    } else {
gaps.push({ id: 'no_tech', sev: 'med', title: 'Sin tecnologías devueltas', why: 'API respondió vacío o dominio sin datos.', pitch: 'Auditar web manualmente', packs: ['web-es'] });
    }
  }
  return { gaps, meta };
}

function techErr(gaps: ScanGap[], id: string, title: string, e: unknown): void {
  try {
safeCatchDirect(e, 'scanners');
  } catch {
    /* noop */
  }
gaps.push({ id, sev: 'med', title, why: String(((e as { message?: unknown } | null | undefined)?.message) || e), pitch: 'Revisa clave o CORS', packs: id === 'wapp_err' ? ['web-es'] : [] });
}

async function runFirmGaps(domain: string): Promise<{ gaps: ScanGap[]; meta: string }> {
  const gaps: ScanGap[] = [];
  let meta = '';
  const apiClearbitCompany = apiClearbitCompanyFn;
  const apiApolloOrg = apiApolloOrgFn;
  if (!accessKeyForDataDirect('clearbit') && !accessKeyForDataDirect('apollo')) {
gaps.push({ id: 'no_firm_key', sev: 'high', title: 'Sin Clearbit ni Apollo', why: 'Guarda una API en Conectar → Datos.', pitch: 'Conectar firmographics', packs: [] });
  } else {
    let info: _FirmInfo | null = null;
    let src = '';

    const cbKey = accessKeyForDataDirect('clearbit');
    const apKey = accessKeyForDataDirect('apollo');
    if ((cbKey).trim() && apiClearbitCompany) {
      try {
info = await apiClearbitCompany(domain, cbKey.trim());
src = 'Clearbit';
      } catch (e) {
firmErr(gaps, 'cb_err', 'Clearbit', e);
      }
    }
    if (!info && (apKey).trim() && apiApolloOrg) {
      try {
info = await apiApolloOrg(domain, apKey.trim());
src = 'Apollo';
      } catch (e) {
firmErr(gaps, 'ap_err', 'Apollo', e);
      }
    }
    if (info) {
meta = [info.name, info.industry, info.employees].filter(Boolean).join(' · ');
      if (!info.industry)
gaps.push({ id: 'no_ind', sev: 'low', title: 'Sin industria clara', why: meta || domain, pitch: 'Segmentar oferta por sector', packs: ['comp-report'] });
gaps.push({ id: 'firm_ok', sev: 'low', title: 'Empresa enriquecida (' + src + ')', why: meta || info.description || domain, pitch: 'Propuesta 1 página personalizada', packs: ['ficha-vende'] });
    } else if (!gaps.length) {
gaps.push({ id: 'no_firm', sev: 'med', title: 'Sin datos de empresa', why: domain, pitch: 'Enriquecer ficha comercial', packs: ['comp-report'] });
    }
  }
  return { gaps, meta };
}

function firmErr(gaps: ScanGap[], id: string, title: string, e: unknown): void {
  try {
safeCatchDirect(e, 'scanners');
  } catch {
    /* noop */
  }
gaps.push({ id, sev: 'med', title, why: String(((e as { message?: unknown } | null | undefined)?.message) || e), pitch: 'Clave / CORS', packs: [] });
}

async function runPeopleGaps(domain: string): Promise<{ gaps: ScanGap[]; meta: string }> {
  const gaps: ScanGap[] = [];
  let meta = '';
  const apiApolloOrg = apiApolloOrgFn;

  const apKey = accessKeyForDataDirect('apollo');
  if (!(apKey).trim()) {
gaps.push({ id: 'no_apollo', sev: 'high', title: 'Falta Apollo.io', why: 'Personas / org enrich requiere Apollo en Conectar.', pitch: 'Conectar Apollo', packs: [] });
  } else if (apiApolloOrg) {
    try {

      const org: _OrgInfo = (await apiApolloOrg(domain, apKey.trim())) as _OrgInfo;
meta = [org.name, org.employees, org.linkedin].filter(Boolean).join(' · ');
gaps.push({ id: 'people_org', sev: 'low', title: 'Org Apollo', why: meta || domain, pitch: 'Buscar decisor y contactar', packs: ['contact-30s'] });
      if (org.phone)
gaps.push({ id: 'corp_phone', sev: 'low', title: 'Tel. corporativo', why: String(org.phone), pitch: 'Llamada o WA comercial', packs: ['click-call'] });
    } catch (e) {
      try {
safeCatchDirect(e, 'scanners');
      } catch {
        /* noop */
      }
gaps.push({ id: 'ap_people_err', sev: 'med', title: 'Apollo error', why: String(errTextH(e)), pitch: 'Revisa API key', packs: [] });
    }
  }
  return { gaps, meta };
}

async function runEmailGaps(domain: string): Promise<{ gaps: ScanGap[]; meta: string }> {
  const gaps: ScanGap[] = [];
  let meta = '';

  const hKey = accessKeyForDataDirect('hunter');
  const amKey = accessKeyForDataDirect('anymail');
  if (!(hKey).trim() && !(amKey).trim()) {
gaps.push({ id: 'no_email_api', sev: 'high', title: 'Sin Hunter / Anymail', why: 'Guarda una API de email en Conectar.', pitch: 'Conectar email finder', packs: [] });
  } else if ((hKey).trim()) {
    try {
      const found = await hunterDomainSearchDirect(domain, hKey.trim());
      const emails = ((found && found.emails) || []).map((e: { email?: string }) => e.email).filter(Boolean);
meta = emails.slice(0, 5).join(', ');
      if (emails.length) {
gaps.push({ id: 'emails_found', sev: 'low', title: emails.length + ' emails (Hunter)', why: meta, pitch: 'Secuencia email / propuesta', packs: ['contact-30s'] });
      } else {
gaps.push({ id: 'no_emails', sev: 'med', title: 'Sin emails públicos', why: domain, pitch: 'Probar Anymail con nombre', packs: ['contact-30s'] });
      }
    } catch (e) {
      try {
safeCatchDirect(e, 'scanners');
      } catch {
        /* noop */
      }
gaps.push({ id: 'hunter_err', sev: 'med', title: 'Hunter error', why: String(errTextH(e)), pitch: 'Clave o CORS', packs: [] });
    }
  } else {
gaps.push({ id: 'need_name', sev: 'med', title: 'Anymail sin nombre', why: 'En cartera masiva usa Hunter por dominio, o el buscador manual con nombre.', pitch: 'Buscador en Conectar', packs: [] });
  }
  return { gaps, meta };
}
