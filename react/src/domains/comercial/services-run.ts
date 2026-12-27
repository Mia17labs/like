import type { ActName } from '../../lib/actNames';
import { getAdmin, type AdminState } from '../../store/slices/admin';
import { getPack, setPackSlice, type Pack } from '../../store/slices/pack';
import { getBiz, syncBizFromS, type BizItem } from '../../store/slices/biz';
import { getServ, setServSlice, type ServState } from '../../store/slices/serv';
import { getSvcFilter, setSvcFilterSlice, syncSvcFilterFromS } from '../../store/slices/commerce';

import { setPackBizSlice } from '../../store/slices/packBiz';
import { getPropBiz, setPropBizSlice } from '../../store/slices/propBiz';
import { getAuto } from '../../store/slices/auto';

import { getView } from '../../store/slices/view';
import { SERVICES, svcById, svcMrr } from './svcatalog';
import { suggest, type SuggestBiz } from '../intel/suggest';

function _suggestOf(b: BizItem): string[][] {
  const sb: SuggestBiz = { website: b.website, sector: b.sector, reviews: b.reviews ?? undefined, rating: b.rating ?? undefined };
  return suggest(sb);
}

import { dispatchLead } from '../sistema/auto-run';

function cmFn(name: ActName) {
  return resolveAct(name);
}
function renderServices(...a: unknown[]): void {
  const f = cmFn('renderServices');
  if (f) f(...a);
}
function renderProposals(...a: unknown[]): void {
  const f = cmFn('renderProposals');
  if (f) f(...a);
}

import { toast as toastDirect, eur as eurDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { sleep as sleepDirect, clamp as clampDirect } from '../../lib/dom';
import { bizById as bizByIdDirect, recalc as recalcDirect, visible as visibleDirect } from '../intel/domain';
import { sortByReal as sortByRealDirect } from '../sistema/bizpred';

import { resolveAct } from '../../lib/events';
function deepAnalyzeDirect(...a: unknown[]): unknown {
  try {
    const f = resolveAct('deepAnalyze');
    if (f) return f(...a);
  } catch { /* */ }
  return undefined;
}

function miFn(name: ActName) {
  return resolveAct(name);
}
function genDnaForDirect(...a: unknown[]): unknown {
  const f = miFn('genDnaFor');
  return f ? f(...a) : undefined;
}
function renderNavUserDirect(): void {
  try {
renderNavUserData();
  } catch { /* sin misc: noop */ }
}

function teamFn(name: ActName) {
  return resolveAct(name);
}
function servLogDirect(...a: unknown[]): void {
  const f = teamFn('servLog');
  if (f) f(...a);
}
function renderServResultsDirect(...a: unknown[]): void {
  const f = teamFn('renderServResults');
  if (f) f(...a);
}
function renderServicioDirect(...a: unknown[]): void {
  const f = teamFn('renderServicio');
  if (f) f(...a);
}

import { showView as showViewData } from '../sistema/hub-run';
import { canWrite as canWriteData } from '../sistema/auth-run';
import { renderNavUser as renderNavUserData } from '../sistema/misc';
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

function canWriteDirect(): boolean {
  try {
    return !!canWriteData();
  } catch { /* sin auth: denegar */ }
  return false;
}

function tallerEnterMotorDirect(...a: unknown[]): void {
  try {
    const f = resolveAct('tallerEnterMotor');
    if (f) f(...a);
  } catch { /* sin vista: noop */ }
}

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

function eurFmt(n: unknown): string {
  try {
    return eurDirect(n as number);
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  return String(n);
}

export const CAT_ORDER = ['One-shot', 'Web', 'Ads', 'Recurrente', 'SMM', 'Extra'];
export const CAT_META: Record<string, { title: string; sub: string }> = {
'One-shot': { title: 'One-shot · cierre rápido', sub: 'Un solo pago · primer ticket' },
Web: { title: 'Webs y landings', sub: 'Setup + mantenimiento opcional' },
Ads: { title: 'Publicidad / Performance', sub: 'Google, Meta, TikTok, remarketing' },
Recurrente: { title: 'Recurrentes mensuales', sub: 'MRR · retención y upselling' },
SMM: { title: 'Social / SMM', sub: 'Boost y packs de redes' },
Extra: { title: 'Extras y producción', sub: 'Marca, vídeo, copy, formación' } };

export function serviceEnabledData(id?: string): boolean {
  try {
    const adm: AdminState = getAdmin() || {};
    return (adm.catalog || {})[id as string] !== false;
  } catch (e) {
safeCatchDirect(e, 'services');
    return true;
  }
}

export function enabledServicesData() {
  return SERVICES.filter((s) => serviceEnabledData(String(s[0] ?? '')));
}

export function mondayUsePackData(id?: unknown): void {
  try {
setPackSlice([id as string]);
  } catch (e) {
safeCatchDirect(e, 'services');
  }
persistNow();
  try {
showViewDirect('servicios');
  } catch (e) {
safeCatchDirect(e, 'services');
  }
toastDirect('Pack listo en Servicios');
}

import { tallerPackData } from '../genera/tallerpacks';
export { tallerPackData };

export function tallerSetPackData(id?: unknown): void {
  try {
tallerEnterMotorDirect(id);
  } catch (e) {
safeCatchDirect(e, 'services');
  }
}

export function svcSetCatData(c?: unknown): void {
syncSvcFilterFromS();
  const cur = getSvcFilter() || { cat: 'all', type: 'all', q: '' };
setSvcFilterSlice({ cat: (c as string) || 'all', type: cur.type || 'all', q: cur.q || '' });

  try {
renderServices();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
}

export function svcSetTypeData(t?: unknown): void {
syncSvcFilterFromS();
  const cur = getSvcFilter() || { cat: 'all', type: 'all', q: '' };
setSvcFilterSlice({ cat: cur.cat || 'all', type: (t as string) || 'all', q: cur.q || '' });

  try {
renderServices();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
}

export function svcSetQData(q?: unknown): void {
syncSvcFilterFromS();
  const cur = getSvcFilter() || { cat: 'all', type: 'all', q: '' };
setSvcFilterSlice({ cat: cur.cat || 'all', type: cur.type || 'all', q: (q as string) || '' });

  try {
renderServices();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
}

export function svcClearFiltersData(): void {
setSvcFilterSlice({ cat: 'all', type: 'all', q: '' });

  try {
renderServices();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
}

export function toggleServiceData(id?: unknown): { ok: boolean } {
  try {
    if (!canWriteDirect()) {
toastDirect('Tu rol es solo lectura', 'warn');
      return { ok: false };
    }
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  const pack = getPack() || [];
  if (!serviceEnabledData(id as string) && pack.indexOf(id as string) < 0) {
toastDirect('Este servicio está desactivado por el admin', 'warn');
    return { ok: false };
  }
  const next = pack.slice();
  const i = next.indexOf(id as string);
  if (i >= 0) next.splice(i, 1);
  else next.push(id as string);
setPackSlice(next);
persistNow();

  try {
renderServices();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  try {
    const vw = currentViewName();
    if (vw === 'propuestas') {

renderProposals();
    }
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  return { ok: true };
}

function currentViewName(): string {

  try {
    return getView() || '';
  } catch {
    return '';
  }
}

export function packRowsData(): { rows: Array<{ id: string; name: string; price: string }>; setup: string; mrr: string; year: string } {
  const pack = getPack() || [];
  const rows = pack.map((id) => {
    const sv = svcById(id);
    if (!sv) return null;
    return { id, name: sv[1], price: eurFmt(sv[4]) + '/mes' };
  }).filter(Boolean) as Array<{ id: string; name: string; price: string }>;
  const setup = pack.reduce((a: number, id: string) => {
    const s = svcById(id);
    return a + Number((s && s[3]) ?? 0);
  }, 0);
  const mrr = pack.reduce((a: number, id: string) => a + svcMrr(id), 0);
  return { rows, setup: eurFmt(setup), mrr: eurFmt(mrr) + '/mes', year: eurFmt(setup + mrr * 12) };
}

export function clearPackData(confirmed?: boolean): { ok: boolean } {
  if (!confirmed) {
    try {
      if (typeof confirm === 'function' && !confirm('¿Vaciar el pack de servicios actual?')) return { ok: false };
    } catch (e) {
safeCatchDirect(e, 'services');
    }
  }
setPackSlice([]);
  try {
setPackBizSlice(null);
  } catch (e) {
safeCatchDirect(e, 'services');
  }
persistNow();

  try {
renderServices();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
toastDirect('Pack vaciado');
  return { ok: true };
}

export function applyAnaPackData(anaSelId?: unknown): { ok: boolean } {
  const b = bizByIdGuard(anaSelId);
  if (!b || !b.deep) {
toastDirect('Lanza primero el análisis 360', 'warn');
    return { ok: false };
  }
setPackSlice(((b.deep.services as Array<{ id?: string }> | undefined) || []).map((s) => s.id) as Pack);
persistNow();
  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  const pack = getPack() || [];
  let eurS = '';
  try {
eurS = eurDirect(b.deep.mrr as number);
  } catch (e) {
safeCatchDirect(e, 'services');
  }
toastDirect('Pack recomendado aplicado · ' + pack.length + ' servicios · ' + eurS + '/mes');
  return { ok: true };
}

function bizByIdGuard(id?: unknown): BizItem | null {
  try {
    return bizByIdDirect(id as string) || null;
  } catch (e) {
safeCatchDirect(e, 'services');
  }
syncBizFromS();
  return (getBiz() || []).find((b) => b && String(b.id) === String(id)) || null;
}

export interface ServRunProgress {
done: number;
total: number;
stats: { ana: number; web: number; pack: number; prop: number };
}

export async function runServiceBatch(onProg?: (p: ServRunProgress) => void, shouldStop?: () => boolean): Promise<{ ok: boolean; warn?: string; stats?: { ana: number; web: number; pack: number; prop: number } }> {
  let sc: Partial<ServState> = {};
  try {
sc = getServ() || {};
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  if (sc.running) return { ok: false };
  let list: BizItem[] = [];
  try {
    const base = visibleDirect();
list = sortByRealDirect(base);
  } catch (e) {
safeCatchDirect(e, 'services');
    try {
list = (getBiz() || []).slice().sort((a: BizItem, b: BizItem) => (b.reviews || 0) - (a.reviews || 0));
    } catch {
      /* noop */
    }
  }
  if (sc.scope === 'pais') list = list.filter((b) => (b.country || '') === (sc.country || ''));
  else if (sc.scope === 'calientes') list = list.filter((b) => (b.reviews || 0) >= (sc.threshold || 0));
  const lim = clampDirect(sc.limit as number, 1, 200);
list = list.slice(0, lim);
  if (!list.length) {
toastDirect('No hay negocios para ese alcance', 'warn');
    return { ok: false, warn: 'empty' };
  }
  try {
setServSlice({ running: true, stop: false, lastRun: [] });
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  const stats = { ana: 0, web: 0, pack: 0, prop: 0 };
  const total = list.length;
  try {
    if (onProg) onProg({ done: 0, total, stats: { ...stats } });
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  let prevPack: string[] = [];
  let prevPropBiz = null;
  try {
prevPack = (getPack() || []).slice();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  try {
prevPropBiz = getPropBiz();
  } catch (e) {
safeCatchDirect(e, 'services');
  }

  const autoDispatchLead = dispatchLead;
  const slog = (m: string, k?: string): void => {
    try {
servLogDirect(m, k);
    } catch (e) {
safeCatchDirect(e, 'services');
    }
  };
  try {
slog('Pipeline iniciado · alcance «' + sc.scope + '» · ' + total + ' negocios · pasos: ' + Object.keys(sc.steps || {}).filter((k: string) => (sc.steps || {})[k]).join(', '), 'hi');
    for (let i = 0; i < total; i++) {
      let stop = false;
      try {
stop = (shouldStop && shouldStop()) || !!(getServ() || {}).stop;
      } catch (e) {
safeCatchDirect(e, 'services');
      }
      if (stop) {
slog('Detenido por el usuario en ' + (i + 1) + '/' + total, 'warn');
        break;
      }
      const b = list[i];
      let packIds: string[] = [];
      if (sc.steps && sc.steps.analizar) {
b.deep = deepAnalyzeDirect(b) as BizItem['deep'];
stats.ana++;
      }
      if (sc.steps && sc.steps.web && !b.dna) {
genDnaForDirect(b);
stats.web++;
      }
      if (sc.steps && sc.steps.pack) {
        try {
packIds = (b.deep ? ((b.deep.services as Array<{ id?: string }> | undefined) || []).map((s) => s.id as string) : _suggestOf(b).map((s) => s[0])).slice(0, 4);
        } catch (e) {
safeCatchDirect(e, 'services');
        }
        (b as BizItem & { recPack?: string[] }).recPack = packIds;
stats.pack++;
      }
      if (sc.steps && sc.steps.propuesta) {
        try {
setPackSlice(packIds.length ? packIds.slice() : getPack());
        } catch (e) {
safeCatchDirect(e, 'services');
        }
        try {
setPropBizSlice(b.id);
        } catch (e) {
safeCatchDirect(e, 'services');
        }
      }
      let estado = 'Preparado';
      if (sc.steps && sc.steps.enviar) {
        try {
          const r = autoDispatchLead ? await autoDispatchLead(b, { packIds, channel: sc.channel || (getAutoChannel()) }) : null;
          if (r && r.ok) stats.prop++;
estado = r ? r.via + ' · ' + r.status + (r.comercial ? ' · ' + r.comercial.name : '') : estado;
        } catch (e) {
safeCatchDirect(e, 'services');
        }
      }
      try {
        const cur = getServ() || {};
setServSlice({
lastRun: [...(cur.lastRun || []), {
name: b.name, city: b.city, score: null, pack: packIds.length,
mrr: (b.deep ? b.deep.packCost as number : 0) || 0, estado }] });
      } catch (e) {
safeCatchDirect(e, 'services');
      }
slog((i + 1) + '/' + total + ' · ' + b.name + ' → ' + (b.deep ? '360 ok · ' + (((b.deep.services as unknown[]) || []).length) + ' servicios sugeridos' : '—') + (packIds.length ? ' · pack ' + packIds.length : '') + (sc.steps && sc.steps.enviar ? ' · ' + estado : ''), 'ok');
      try {
        if (onProg) onProg({ done: i + 1, total, stats: { ...stats } });
      } catch (e) {
safeCatchDirect(e, 'services');
      }
      try {
setServSlice({ lastStats: { ...stats } });
      } catch (e) {
safeCatchDirect(e, 'services');
      }
      try {
renderServResultsDirect();
      } catch (e) {
safeCatchDirect(e, 'services');
      }
      try {
        await sleepDirect(clampDirect(sc.delay as number, 100, 5000));
      } catch (e) {
safeCatchDirect(e, 'services');
      }
    }
  } finally {
    try {
setServSlice({ running: false, lastStats: { ...stats } });
    } catch (e) {
safeCatchDirect(e, 'services');
    }
    try {
setPackSlice(prevPack);
    } catch (e) {
safeCatchDirect(e, 'services');
    }
    try {
setPropBizSlice(prevPropBiz);
    } catch (e) {
safeCatchDirect(e, 'services');
    }
  }
  try {
recalcDirect();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
persistNow();

  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  try {
renderNavUserDirect();
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  try {
    const vw = currentViewName();
    if (vw === 'servicio') {
renderServicioDirect();
    }
  } catch (e) {
safeCatchDirect(e, 'services');
  }
slog('Pipeline completado · ' + stats.ana + ' análisis · ' + stats.web + ' webs · ' + stats.pack + ' packs · ' + stats.prop + ' propuestas', 'hi');
  let mrrSum = 0;
  try {
    const cur = getServ() || {};
mrrSum = (cur.lastRun || []).reduce<number>((a, r) => a + (r.mrr || 0), 0);
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  let eurS = '';
  try {
eurS = eurDirect(mrrSum);
  } catch (e) {
safeCatchDirect(e, 'services');
  }
toastDirect('Auto-Servicio completado · ' + stats.prop + ' propuestas en cola · ' + eurS + '/mes de MRR potencial');
  return { ok: true, stats };
}

function getAutoChannel(): string {
  try {
    const a = getAuto() || {};
    if (a.channel) return a.channel;
  } catch (e) {
safeCatchDirect(e, 'services');
  }
  return 'wa';
}

export function stopServiceData(): void {
  try {
setServSlice({ stop: true });
  } catch (e) {
safeCatchDirect(e, 'services');
  }
toastDirect('Deteniendo el pipeline al finalizar el negocio actual…', 'warn');
}
