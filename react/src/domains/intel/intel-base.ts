import type { ActName } from '../../lib/actNames';
import { mpFn } from '../genera/win98menu';
import type { BizItem } from '../../store/slices/biz';
import type { AipRow } from '../../store/types';
import { setClfLastResultsSlice as _setClfLastResultsSlice, setScoreDistViewSlice as _setScoreDistViewSlice, setScoreTableViewSlice as _setScoreTableViewSlice, setScoreAgentViewSlice as _setScoreAgentViewSlice, getScoreAgentView as _getScoreAgentView, setScoreCascViewSlice as _setScoreCascViewSlice, getScoreCascView as _getScoreCascView, setAnaResultsViewSlice as _setAnaResultsViewSlice, setAnaReportViewSlice as _setAnaReportViewSlice, setAnaMultiViewSlice as _setAnaMultiViewSlice, useAnaReportView as _useAnaReportView, useAnaMultiView as _useAnaMultiView, setEmailViewSlice as _setEmailViewSlice, setDnsViewSlice as _setDnsViewSlice, setBizProfileViewSlice as _setBizProfileViewSlice, setDossierViewSlice as _setDossierViewSlice, setCompetenciaViewSlice as _setCompetenciaViewSlice } from '../../store/slices/misc';
import { toast as _toastDirect, slug as _slugDirect } from '../../lib/dom';
import { persist as _persistDirect, persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as _safeCatchDirect, isoTLD as _isoTLDDirect } from '../../lib/utils';
import { bizById as _bizByIdDirect, recalc as _recalcDirect } from './domain';
import { fillBizSelect as _fillBizSelect, renderNavUser as _renderNavUserData } from '../sistema/misc';
import { crmOpenDetail as _crmOpenDetailData } from '../comercial/comercial';
import { resolveAct } from '../../lib/events';
export interface DossierBiz extends BizItem { google?: GoogleG; photoUrl?: string; pagespeed?: { score?: number | null; lcp?: string; fcp?: string }; presence?: { links?: Array<{ title?: string }> }; addressQuality?: { formatted?: string; complete?: boolean }; youtube?: { title?: string; subs?: number; videos?: number }; openmart?: { email?: string; phone?: string; ownerName?: string }; yelp?: { reviewsText?: BizReview[] }; vision?: { logos?: unknown[]; texts?: unknown[] }; streetViewUrl?: string }

export interface CascRanked { p: AipRow; lvl?: number | null }

export interface DnsAnswer { ok: boolean; status: number; answers: unknown[] }

export interface CrtEntry { id?: unknown; name_value?: unknown; issuer_name?: unknown; not_before?: unknown }

export interface HunterAcct { data?: { calls?: { available?: unknown }; plan_name?: unknown } }

export interface AnymailAcct { credits_left?: unknown }

export interface IpLoggerResp { status?: unknown }

export interface GoogleEnrichOpts { addrVal?: boolean; pagespeed?: boolean; presence?: boolean }

export interface PlacesDetails { rating?: unknown; userRatingCount?: unknown; websiteUri?: string; nationalPhoneNumber?: string; editorialSummary?: { text?: string }; regularOpeningHours?: { weekdayDescriptions?: string[] }; reviews?: Array<{ authorAttribution?: { displayName?: string }; rating?: number | null; text?: { text?: string }; relativePublishTimeDescription?: string }>; photos?: Array<{ name?: string }> }

export interface AnaDeep { channels?: AnaChannel[]; brandDossier?: { phone?: unknown; domain?: unknown }; packCost?: number; domain?: string; social?: Record<string, boolean>; services?: AnaService[]; multi?: MultiResult[] | null; unifiedReport?: unknown }

export function _showMpickShell(...a: unknown[]): void {
  const f = mpFn('showMpickShell');
  if (f) f(...a);
}
export function _showMpickSlots(...a: unknown[]): void {
  const f = mpFn('showMpickSlots');
  if (f) f(...a);
}
export function _resolveMpickShell(...a: unknown[]): unknown {
  const f = mpFn('resolveMpickShell');
  return f ? f(...a) : undefined;
}
export function _onModelPick(...a: unknown[]): void {
  const f = mpFn('onModelPick');
  if (f) f(...a);
}
export function _bindModelPickersOnce(): void {
  const f = mpFn('bindModelPickersOnce');
  if (f) f();
}
export function _closeAllMpick(): void {
  const f = mpFn('closeAllMpick');
  if (f) f();
}
export function _syncApiGateUI(...a: unknown[]): void {
  const f = mpFn('syncApiGateUI');
  if (f) f(...a);
}
export function _qs(sel: string): HTMLElement | null {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) : null;
  } catch {
    return null;
  }
}
export function _renderWebs(...a: unknown[]): void {
  const f = vwFn('renderWebs');
  if (f) f(...a);
}
export function _crmOpenDetail(id?: string): void {
  try {
_crmOpenDetailData(id);
  } catch { /* sin comercial: noop */ }
}
export function _webGenLogDirect(...a: unknown[]): void {
  const f = vwFn('webGenLog');
  if (f) f(...a);
}
export function _renderProtosDirect(...a: unknown[]): void {
  const f = vwFn('renderProtos');
  if (f) f(...a);
}
export function _toast(msg?: string, type?: string, id?: string): void {
  try {
_toastDirect(msg, type, id);
  } catch {
    /* noop */
  }
}
export function _persist(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}
export function _refreshAfterEnrich(): void {
  try {
_recalcDirect();
  } catch (e) {
_safe(e, 'intel');
  }
  try {
_renderTopbarDirect();
  } catch (e) {
_safe(e, 'intel');
  }
  try {
_renderNavUserDirect();
  } catch (e) {
_safe(e, 'intel');
  }
}
export function _safe(e?: unknown, ctx = 'intel'): void {
  try {
_safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}
export function _showScoreDist(list: ScoreBiz[]): void {
_setScoreDistViewSlice({ list: Array.isArray(list) ? list.filter((b) => !!b && typeof b === 'object') : [] });
}
export function _showScoreTable(list: ScoreBiz[]): void {
_setScoreTableViewSlice({ list: Array.isArray(list) ? list.filter((b) => !!b && typeof b === 'object') : [] });
}
export function _showScoreAgentLoading(): void {

  const cur = _getScoreAgentView() as Record<string, unknown> | null;
_setScoreAgentViewSlice({ ...(cur && typeof cur === 'object' ? cur : {}), kind: 'loading' });
}
export function _showScoreConsensus(brand?: BrandData | null, consensus?: number | null, results?: AgentResult[]): void {

  const cur = _getScoreAgentView() as Record<string, unknown> | null;
_setScoreAgentViewSlice({ ...(cur && typeof cur === 'object' ? cur : {}), kind: 'consensus', brand: brand || null, consensus: consensus ?? null, results: Array.isArray(results) ? results.filter((r) => !!r && typeof r === 'object') : [] });
}
export function _showScoreCasc(slot: string | number, brands?: ScoreCascBrand[], rows?: ScoreCascRow[] | null): void {
  const cur = _getScoreCascView() as { slots?: Record<string, { brands: ScoreCascBrand[]; rows: ScoreCascRow[] | null }> } | null;
  const slots = { ...((cur && cur.slots) || {}) };
slots[String(slot)] = { brands: Array.isArray(brands) ? brands.filter((b) => !!b && typeof b === 'object') : [], rows: rows || null };
_setScoreCascViewSlice({ slots });
}
export function _showAnalisisEmpty(kind: 'none' | 'legacy'): void {
_setAnaReportViewSlice(null);
_setAnaMultiViewSlice(null);
_setAnaResultsViewSlice({ kind: 'empty', empty: kind });
}
export function _showAnalisisResults(deep: AnaDeep, services: AnaService[], reportB?: (BizItem & { deep?: DeepData }) | null): void {
_setAnaReportViewSlice(null);
_setAnaMultiViewSlice(null);
_setAnaResultsViewSlice({ kind: 'results', deep, services: Array.isArray(services) ? services : [], reportB: reportB || null });
}
export function _showAnalisisGenerating(model: string): void {
_setAnaReportViewSlice({ kind: 'generating', model });
}
export function _showLocalReport(b?: BizItem | null): void {
_setAnaReportViewSlice({ kind: 'local', b: b || null });
}
export function _showAiReport(node: Element | null, title: string, bodyHtml: string): void {
  if (!node) return;
  const id = (node as HTMLElement).id || '';

  if (id === 'anaMultiReport') {
_setAnaMultiViewSlice({ title, bodyHtml });
    return;
  }
  if (id === 'anaReport') {
_setAnaReportViewSlice({ kind: 'ai', title, bodyHtml });
  }
}
export function _showEmailResults(state: EmailState): void {
_setEmailViewSlice(state);
}
export function _showDnsResult(state: DnsState): void {
_setDnsViewSlice(state);
}
export function _showBizProfile(rec: unknown): void {
_setBizProfileViewSlice({ rec: rec !== undefined ? rec : null });
}
export function _showDossier(b: unknown): void {

_setDossierViewSlice({ kind: 'intel', b: b !== undefined ? b : null });
}
export function _showDossierAnalisis(b: unknown): void {
_setAnaReportViewSlice(null);
_setAnaMultiViewSlice(null);
_setAnaResultsViewSlice({ kind: 'dossier', b: b !== undefined ? b : null });
}
export function _showCompetencia(c: { count: number; zone: string; radiusM: number; minRating: number }): void {
_setCompetenciaViewSlice(c);
}
export interface BizReview { texto?: string; autor?: string; rating?: number | null }

export interface GoogleG { hours?: string[]; reviews?: BizReview[]; source?: string; enrichedAt?: string; editorial?: string; photoName?: string }

export interface ScoreBiz {
name?: string;
city?: string;
country?: string;
reviews?: number | null;
dist?: number | null;
stage?: string;
prob?: number | null;

id?: string;
rating?: number | null;
score?: unknown;
scoreSource?: unknown;
}
export interface AgentResult {
model: string;
label: string;
ok: boolean;
score: number | null;
text: string;
}
export interface BrandData {
b: BizItem;
logoUrl: string;
host: string;
site: string;
}
export interface DeepData {
v?: unknown;
channels?: AnaChannel[];
social?: Record<string, boolean>;
socialVerified?: boolean;
domain?: string;
packCost?: number;
}
export interface AnaService {
name: string;
reason: string;
mrr: number;
id: string;
inPack: boolean;
}
export interface AnaChannel {
key?: string;
label: string;
status: string;
value?: unknown;
detail?: string;
}
export interface MultiResult {
ok?: boolean;
jsonOk?: boolean;
model?: string;
text?: string;
}
export type EmailState =
  | { kind: 'empty'; errors: string[] }
  | { kind: 'error'; message: string }
  | { kind: 'results'; provider: string; organization: string; pattern: string; emails: FoundEmail[] };
export type DnsState =
  | { kind: 'checking'; text: string }
  | { kind: 'single'; domain: string; taken: boolean }
  | { kind: 'multi'; rows: { d: string; taken: boolean }[] };
export interface ScoreCascBrand {
b: string;
on: boolean;
logo: string;
fg: string;
label: string;
slot?: string | number;
}
export interface ScoreCascRow {
id: string | number;
on: boolean;
argsJson: string;
name: string;
meta: string | number;
fg: string;
bg: string;
rank: number;
}
function _renderTopbarDirect(): void {
  try {

    const f = resolveAct('renderTopbar');
    if (f) f();
  } catch { /* sin vista: noop */ }
}
function vwFn(name: ActName) {
  return resolveAct(name);
}
function _renderNavUserDirect(): void {
  try {
_renderNavUserData();
  } catch { /* sin misc: noop */ }
}
export interface FoundEmail {
email?: string;
name?: string;
position?: string;
confidence?: number | string;
}
