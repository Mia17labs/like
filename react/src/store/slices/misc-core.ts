import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';

const KEYS = [
'_propTemplate',
'_taskToastShown',
'_pipeShown',
'_clfGen',
'_clfLastResults',
'_lastDiag',
'_bcPayNote',
'_bcHash',
'_radarToolRows',
'_viewHist',
'_viewHistIdx',
'_viewHistSkip',
'_chatReturn',
'_connUserExpanded',
'_connCollapseInit',
'_preview',
'clfResults',
'googleEnrich',
'mapCity',
'mpickVista',
'puterModels',
'puterModelsAt',
'competencia',
'smm',
'propIncludeWeb',
'propAiModel',
'radarTool',
'awsModels',

'clfView',
'radarClfView',

'clfStatus',
'radarClfStatus',

'osintOut',

'placesView',

'extProvidersView',

'diagView',

'ovView',

'webIdentityView',
'webPreviewView',
'webProtosView',

'wchatMsgsView',
'wchatFilesView',
'webSkillsView',
'webMultiSlotsView',

'dsChipView',
'bizOptionsView',
'upsellView',
'lecturaView',
'navUserView',
'mediaIcoView',
'tallerIcoView',
'jobsView',

'scoreDistView',
'scoreTableView',
'scoreAgentView',
'scoreCascView',

'anaResultsView',
'anaReportView',
'anaMultiView',

'emailView',
'dnsView',
'bizProfileView',
'dossierView',
'competenciaView',

'tallerPreviewView',
'tallerBizView',
'tallerCardView',
'tallerFormView',
'tallerToolsView',
'tallerQrView',

'mpickListView',
'mpickBrandsView',
'mpickChipsView',

'orcaView',
'geminiView',

'zoneSideView',
'zoneBoxView',
'keyHintsView',

'bkActsView',
'bkFbView',
'helpTipView',
'termArtView',

'shopMockView',
'shopFbView',
'shopProdsView',

'campPlanView',

'cityBtnView',
'cityShellView',
'cityGeoView',
'cityAddView',
'cityListView',

'smsLogView',
'radarLogView',
'wgTermView',
'wgMultiView',
] as const;

type Key = (typeof KEYS)[number];

export interface PropTemplate { body?: unknown; wa?: unknown; lang?: unknown; bizId?: unknown; ai?: unknown; model?: unknown; }
export interface GoogleEnrich { busy: boolean; stop: boolean; }
export interface MapCity { name?: string; lat?: number | null; lon?: number | null; cc?: string; }
export interface Competencia { zone?: string; radiusM?: number; minRating?: number; count?: number; at?: number; }
export interface SmmState { providers?: unknown[]; services?: unknown[]; servicesFrom?: string; platFilter?: string; retail?: Record<string, unknown>; url?: string; key?: string; [k: string]: unknown }

export interface ClfRow { inPortfolio?: boolean; id?: unknown; city?: string; source?: string; raw?: unknown; placeId?: string; name?: string; phone?: string; website?: string; industry?: string; primaryType?: string; rating?: number; reviews?: number; domain?: string; linkedin?: string; }

export interface PreviewState { title?: string; html?: string; plain?: string; downloadName?: string; mode?: string; }

function defaultFor(k: Key) {
  if (k === '_viewHist' || k === 'clfResults' || k === 'puterModels' || k === 'wchatMsgsView' || k === 'smsLogView' || k === 'radarLogView' || k === 'wgTermView' || k === 'wgMultiView') return [];
  if (k === 'puterModelsAt') return 0;
  if (k === 'mpickVista') return '';
  if (k === 'googleEnrich') return { busy: false, stop: false };
  if (k === 'smm') return {};
  if (k === '_viewHistIdx') return -1;
  if (k === '_clfGen') return 0;
  if (
k === '_viewHistSkip' ||
k === '_connUserExpanded' ||
k === '_connCollapseInit' ||
k === '_taskToastShown'
  )
    return false;
  if (k === '_chatReturn' || k === '_lastDiag') return null;

  if (k === 'clfView' || k === 'radarClfView') return null;

  if (k === 'clfStatus' || k === 'radarClfStatus') return null;

  if (k === 'osintOut') return {};

  if (k === 'placesView') return null;

  if (k === 'extProvidersView') return null;

  if (k === 'diagView') return null;

  if (k === 'ovView') return null;

  if (k === 'webIdentityView' || k === 'webPreviewView' || k === 'webProtosView') return null;

  if (k === 'wchatFilesView' || k === 'webSkillsView' || k === 'webMultiSlotsView') return null;

  if (k === 'dsChipView' || k === 'bizOptionsView' || k === 'upsellView' || k === 'lecturaView' || k === 'navUserView' || k === 'mediaIcoView' || k === 'tallerIcoView' || k === 'jobsView') return null;

  if (k === 'scoreDistView' || k === 'scoreTableView' || k === 'scoreAgentView' || k === 'scoreCascView') return null;

  if (k === 'anaResultsView' || k === 'anaReportView' || k === 'anaMultiView') return null;

  if (k === 'emailView' || k === 'dnsView' || k === 'bizProfileView' || k === 'dossierView' || k === 'competenciaView') return null;

  if (k === 'tallerPreviewView' || k === 'tallerBizView' || k === 'tallerCardView' || k === 'tallerFormView' || k === 'tallerToolsView' || k === 'tallerQrView') return null;

  if (k === 'mpickListView' || k === 'mpickBrandsView' || k === 'mpickChipsView' || k === 'orcaView' || k === 'geminiView') return null;

  if (k === 'zoneSideView' || k === 'zoneBoxView' || k === 'keyHintsView') return null;

  if (k === 'bkActsView' || k === 'bkFbView' || k === 'helpTipView' || k === 'termArtView') return null;

  if (k === 'shopMockView' || k === 'shopProdsView') return null;
  if (k === 'shopFbView') return false;

  if (k === 'campPlanView') return null;

  if (k === 'cityBtnView' || k === 'cityShellView' || k === 'cityGeoView' || k === 'cityAddView' || k === 'cityListView') return null;
  return undefined;
}

function norm(k: Key, v: unknown): unknown {
  if (v === undefined) return defaultFor(k);
  if (k === '_viewHist' || k === 'clfResults' || k === 'puterModels' || k === 'awsModels' || k === 'wchatMsgsView' || k === 'smsLogView' || k === 'radarLogView' || k === 'wgTermView' || k === 'wgMultiView') return Array.isArray(v) ? v.slice() : [];
  if (k === 'puterModelsAt') return typeof v === 'number' ? v : 0;
  if (k === 'mpickVista') return typeof v === 'string' ? v : '';
  if (k === 'propIncludeWeb') return v === true;
  if (k === 'propAiModel' || k === 'radarTool') return typeof v === 'string' && v ? v : null;

  if (k === 'clfView' || k === 'radarClfView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'placesView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'extProvidersView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'diagView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...(v as Record<string, unknown>) } : null;

  if (k === 'ovView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'webIdentityView' || k === 'webPreviewView' || k === 'webProtosView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'wchatFilesView' || k === 'webSkillsView' || k === 'webMultiSlotsView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'dsChipView' || k === 'bizOptionsView' || k === 'upsellView' || k === 'lecturaView' || k === 'navUserView' || k === 'mediaIcoView' || k === 'tallerIcoView' || k === 'jobsView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'scoreDistView' || k === 'scoreTableView' || k === 'scoreAgentView' || k === 'scoreCascView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'anaResultsView' || k === 'anaReportView' || k === 'anaMultiView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'emailView' || k === 'dnsView' || k === 'bizProfileView' || k === 'dossierView' || k === 'competenciaView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'tallerPreviewView' || k === 'tallerBizView' || k === 'tallerCardView' || k === 'tallerFormView' || k === 'tallerToolsView' || k === 'tallerQrView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'mpickListView' || k === 'mpickBrandsView' || k === 'mpickChipsView' || k === 'orcaView' || k === 'geminiView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'zoneSideView' || k === 'zoneBoxView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'osintOut') return v && typeof v === 'object' && !Array.isArray(v) ? { ...(v as Record<string, unknown>) } : {};
  if (k === 'keyHintsView') return Array.isArray(v) ? v.slice() : null;

  if (k === 'bkActsView' || k === 'bkFbView' || k === 'helpTipView' || k === 'termArtView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'shopMockView' || k === 'shopProdsView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;
  if (k === 'shopFbView') return v === true;

  if (k === 'campPlanView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;

  if (k === 'cityBtnView' || k === 'cityShellView' || k === 'cityGeoView' || k === 'cityAddView' || k === 'cityListView') return v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : null;
  if (k === '_viewHistIdx' || k === '_clfGen')
    return typeof v === 'number' ? v : defaultFor(k);
  if (
k === '_viewHistSkip' ||
k === '_connUserExpanded' ||
k === '_connCollapseInit' ||
k === '_taskToastShown'
  )
    return v === true;
  if (v && typeof v === 'object') return Array.isArray(v) ? v.slice() : { ...v };
  if (k === 'smm') return {};
  return v;
}

function readInitial(k: Key) {
  try {
    const s = mirrorS();
    if (s && s[k] !== undefined) return norm(k, s[k]);
  } catch {
    /* noop */
  }
  return defaultFor(k);
}

const values = {} as Record<Key, unknown>;
const listeners = {} as Record<Key, Set<() => void>>;
KEYS.forEach((k) => {
values[k] = readInitial(k);
listeners[k] = new Set();
});

function mirror(k: Key): void {
  try {
    const s = mirrorS();
    if (!s) return;
    const v = values[k];
s[k] = Array.isArray(v) ? v.slice() : v && typeof v === 'object' ? { ...v } : v;
  } catch {
    /* noop */
  }
}

function notify(k: Key): void {
listeners[k].forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function get(k: Key): unknown {
  const v = values[k];
  if (Array.isArray(v)) return v.slice();
  return v && typeof v === 'object' ? { ...v } : v;
}

export function set(k: Key, next: unknown): unknown {

  const base = values[k];
  const merged = next && typeof next === 'object' && !Array.isArray(next) && base && typeof base === 'object' && !Array.isArray(base)
? { ...base, ...next }
: next;
  const v = norm(k, merged);
  if (same(v, values[k])) {
mirror(k);
    return get(k);
  }
values[k] = v;
mirror(k);
notify(k);
  return get(k);
}

export function sync(k: Key): unknown {
  try {
    const s = mirrorS();
    if (s && s[k] !== undefined) {
      const cur = norm(k, s[k]);
      if (!same(cur, values[k])) {
values[k] = cur;
notify(k);
      }
      return get(k);
    }
    if (s && s[k] === undefined) {
mirror(k);
      return get(k);
    }
  } catch {
    /* noop */
  }
  return get(k);
}

function subscribe(k: Key, fn: () => void): () => void {
listeners[k].add(fn);
  return () => {
listeners[k].delete(fn);
  };
}

const snapCache = {} as Record<Key, { v: unknown; s: unknown }>;
export function useKey(k: Key): unknown {
  const sub = (fn: () => void) => subscribe(k, fn);
  const snap = () => {
    const cur = (values)[k];
    const c = snapCache[k];
    if (!c || c.v !== cur) {
      const cp = Array.isArray(cur) ? cur.slice() : cur && typeof cur === 'object' ? { ...cur } : cur;
snapCache[k] = { v: cur, s: cp };
      return cp;
    }
    return c.s;
  };
  return useSyncExternalStore(sub, snap, snap);
}

export function getPropTemplate(): PropTemplate | undefined {
  return get('_propTemplate') as PropTemplate | undefined;
}
export function setPropTemplateSlice(v: PropTemplate) {
  return set('_propTemplate', v);
}
export function syncPropTemplateFromS(): PropTemplate | undefined {
  return sync('_propTemplate') as PropTemplate | undefined;
}
export function usePropTemplate(): PropTemplate | undefined {
  return useKey('_propTemplate') as PropTemplate | undefined;
}
export function getTaskToastShown(): boolean {
  return get('_taskToastShown') as boolean;
}
export function setTaskToastShownSlice(v: boolean) {
  return set('_taskToastShown', v);
}
export function syncTaskToastShownFromS(): boolean {
  return sync('_taskToastShown') as boolean;
}
export function useTaskToastShown(): boolean {
  return useKey('_taskToastShown') as boolean;
}
export function getPipeShown(): Record<string, number> | undefined {
  return get('_pipeShown') as Record<string, number> | undefined;
}
export function setPipeShownSlice(v: Record<string, number>) {
  return set('_pipeShown', v);
}
export function syncPipeShownFromS(): Record<string, number> | undefined {
  return sync('_pipeShown') as Record<string, number> | undefined;
}
export function usePipeShown(): Record<string, number> | undefined {
  return useKey('_pipeShown') as Record<string, number> | undefined;
}
export function getClfGen(): number {
  return get('_clfGen') as number;
}
export function setClfGenSlice(v: number) {
  return set('_clfGen', v);
}
export function syncClfGenFromS(): number {
  return sync('_clfGen') as number;
}
export function useClfGen(): number {
  return useKey('_clfGen') as number;
}
export function getClfLastResults(): unknown[] | undefined {
  return get('_clfLastResults') as unknown[] | undefined;
}
export function setClfLastResultsSlice(v: unknown) {
  return set('_clfLastResults', v);
}
export function syncClfLastResultsFromS(): unknown[] | undefined {
  return sync('_clfLastResults') as unknown[] | undefined;
}
export function useClfLastResults(): unknown[] | undefined {
  return useKey('_clfLastResults') as unknown[] | undefined;
}
export function getLastDiag(): unknown {
  return get('_lastDiag');
}
export function setLastDiagSlice(v: unknown) {
  return set('_lastDiag', v);
}
export function syncLastDiagFromS(): unknown {
  return sync('_lastDiag');
}
export function useLastDiag(): unknown {
  return useKey('_lastDiag');
}
export function getBcPayNote(): string | undefined {
  return get('_bcPayNote') as string | undefined;
}
export function setBcPayNoteSlice(v: string) {
  return set('_bcPayNote', v);
}
export function syncBcPayNoteFromS(): string | undefined {
  return sync('_bcPayNote') as string | undefined;
}
export function useBcPayNote(): string | undefined {
  return useKey('_bcPayNote') as string | undefined;
}
export function getBcHash(): string | undefined {
  return get('_bcHash') as string | undefined;
}
export function setBcHashSlice(v: string) {
  return set('_bcHash', v);
}
export function syncBcHashFromS(): string | undefined {
  return sync('_bcHash') as string | undefined;
}
export function useBcHash(): string | undefined {
  return useKey('_bcHash') as string | undefined;
}
export function getRadarToolRows(): unknown[] | undefined {
  return get('_radarToolRows') as unknown[] | undefined;
}
export function setRadarToolRowsSlice(v: unknown) {
  return set('_radarToolRows', v);
}
export function syncRadarToolRowsFromS(): unknown[] | undefined {
  return sync('_radarToolRows') as unknown[] | undefined;
}
export function useRadarToolRows(): unknown[] | undefined {
  return useKey('_radarToolRows') as unknown[] | undefined;
}
export function setViewHistSlice(v: unknown): unknown[] {
  return set('_viewHist', v) as unknown[];
}
export function syncViewHistFromS(): unknown[] {
  return sync('_viewHist') as unknown[];
}
export function useViewHist(): unknown[] {
  return useKey('_viewHist') as unknown[];
}
export function getViewHistIdx(): number {
  return get('_viewHistIdx') as number;
}
export function setViewHistIdxSlice(v: number) {
  return set('_viewHistIdx', v);
}
export function syncViewHistIdxFromS(): number {
  return sync('_viewHistIdx') as number;
}
export function useViewHistIdx(): number {
  return useKey('_viewHistIdx') as number;
}
export function getViewHistSkip(): boolean {
  return get('_viewHistSkip') as boolean;
}
export function setViewHistSkipSlice(v: boolean) {
  return set('_viewHistSkip', v);
}
export function syncViewHistSkipFromS(): boolean {
  return sync('_viewHistSkip') as boolean;
}
export function useViewHistSkip(): boolean {
  return useKey('_viewHistSkip') as boolean;
}
export function getChatReturn(): unknown {
  return get('_chatReturn');
}
export function setChatReturnSlice(v: unknown) {
  return set('_chatReturn', v);
}
export function syncChatReturnFromS(): unknown {
  return sync('_chatReturn');
}
export function useChatReturn(): unknown {
  return useKey('_chatReturn');
}
export function getConnUserExpanded(): boolean {
  return get('_connUserExpanded') as boolean;
}
export function setConnUserExpandedSlice(v: boolean) {
  return set('_connUserExpanded', v);
}
export function syncConnUserExpandedFromS(): boolean {
  return sync('_connUserExpanded') as boolean;
}
export function useConnUserExpanded(): boolean {
  return useKey('_connUserExpanded') as boolean;
}
export function getConnCollapseInit(): boolean {
  return get('_connCollapseInit') as boolean;
}
export function setConnCollapseInitSlice(v: boolean) {
  return set('_connCollapseInit', v);
}
export function syncConnCollapseInitFromS(): boolean {
  return sync('_connCollapseInit') as boolean;
}
export function useConnCollapseInit(): boolean {
  return useKey('_connCollapseInit') as boolean;
}
export function getPreview(): PreviewState | undefined {
  return get('_preview') as PreviewState | undefined;
}
export function setPreviewSlice(v: PreviewState) {
  return set('_preview', v);
}
export function syncPreviewFromS(): PreviewState | undefined {
  return sync('_preview') as PreviewState | undefined;
}
export function usePreview(): PreviewState | undefined {
  return useKey('_preview') as PreviewState | undefined;
}

export function getGoogleEnrich(): GoogleEnrich {
  return get('googleEnrich') as GoogleEnrich;
}
export function setGoogleEnrichSlice(v: GoogleEnrich) {
  return set('googleEnrich', v);
}
export function syncGoogleEnrichFromS(): GoogleEnrich {
  return sync('googleEnrich') as GoogleEnrich;
}
export function useGoogleEnrich(): GoogleEnrich {
  return useKey('googleEnrich') as GoogleEnrich;
}
export function getMapCity(): MapCity | undefined {
  return get('mapCity') as MapCity | undefined;
}
export function setMapCitySlice(v: MapCity) {
  return set('mapCity', v);
}
export function syncMapCityFromS(): MapCity | undefined {
  return sync('mapCity') as MapCity | undefined;
}
export function useMapCity(): MapCity | undefined {
  return useKey('mapCity') as MapCity | undefined;
}
export function getMpickVista(): string {
  return get('mpickVista') as string;
}
export function setMpickVistaSlice(v: string) {
  return set('mpickVista', v);
}
export function syncMpickVistaFromS(): string {
  return sync('mpickVista') as string;
}
export function useMpickVista(): string {
  return useKey('mpickVista') as string;
}
export function getPuterModels(): unknown[] {
  return get('puterModels') as unknown[];
}
export function setPuterModelsSlice(v: unknown): unknown[] {
  return set('puterModels', v) as unknown[];
}
export function syncPuterModelsFromS(): unknown[] {
  return sync('puterModels') as unknown[];
}
export function usePuterModels(): unknown[] {
  return useKey('puterModels') as unknown[];
}
export function getPuterModelsAt(): number {
  return get('puterModelsAt') as number;
}
export function setPuterModelsAtSlice(v: number) {
  return set('puterModelsAt', v);
}
export function syncPuterModelsAtFromS(): number {
  return sync('puterModelsAt') as number;
}
export function usePuterModelsAt(): number {
  return useKey('puterModelsAt') as number;
}
export function getCompetencia(): Competencia | undefined {
  return get('competencia') as Competencia | undefined;
}
export function setCompetenciaSlice(v: Competencia) {
  return set('competencia', v);
}
export function syncCompetenciaFromS(): Competencia | undefined {
  return sync('competencia') as Competencia | undefined;
}
export function useCompetencia(): Competencia | undefined {
  return useKey('competencia') as Competencia | undefined;
}

export function getSmm(): SmmState {
  return get('smm') as SmmState;
}
export function setSmmSlice(v: SmmState) {
  return set('smm', v);
}
export function syncSmmFromS(): SmmState {
  return sync('smm') as SmmState;
}
export function useSmm(): SmmState {
  return useKey('smm') as SmmState;
}
export function getPropIncludeWeb(): boolean {
  return get('propIncludeWeb') as boolean;
}
export function setPropIncludeWebSlice(v: boolean) {
  return set('propIncludeWeb', v);
}
export function syncPropIncludeWebFromS(): boolean {
  return sync('propIncludeWeb') as boolean;
}
export function usePropIncludeWeb(): boolean {
  return useKey('propIncludeWeb') as boolean;
}
export function getPropAiModel(): string | null {
  return get('propAiModel') as string | null;
}
export function setPropAiModelSlice(v: string | null) {
  return set('propAiModel', v);
}
export function syncPropAiModelFromS(): string | null {
  return sync('propAiModel') as string | null;
}
export function usePropAiModel(): string | null {
  return useKey('propAiModel') as string | null;
}
export function getRadarTool(): string | null {
  return get('radarTool') as string | null;
}

export function getClfView(): unknown {
  return get('clfView');
}
export function setClfViewSlice(v: unknown) {
  return set('clfView', v);
}
export function useClfView(): unknown {
  return useKey('clfView');
}
export function getRadarClfView(): unknown {
  return get('radarClfView');
}

export function getPlacesView(): unknown {
  return get('placesView');
}
export function setPlacesViewSlice(v: unknown) {
  return set('placesView', v);
}
export function usePlacesView(): unknown {
  return useKey('placesView');
}

export function getExtProvidersView(): unknown {
  return get('extProvidersView');
}
export function setExtProvidersViewSlice(v: unknown) {
  return set('extProvidersView', v);
}
export function useExtProvidersView(): unknown {
  return useKey('extProvidersView');
}

export function getDiagView(): unknown {
  return get('diagView');
}
export function setDiagViewSlice(v: unknown) {
  return set('diagView', v);
}
export function useDiagView(): unknown {
  return useKey('diagView');
}

export function setOvViewSlice(v: unknown) {
  return set('ovView', v);
}
export function useOvView(): unknown {
  return useKey('ovView');
}

export function setWebIdentityViewSlice(v: unknown) {
  return set('webIdentityView', v);
}
export function useWebIdentityView(): unknown {
  return useKey('webIdentityView');
}

export function setWebPreviewViewSlice(v: unknown) {
  return set('webPreviewView', v);
}
export function useWebPreviewView(): unknown {
  return useKey('webPreviewView');
}

export function setWebProtosViewSlice(v: unknown) {
  return set('webProtosView', v);
}
export function useWebProtosView(): unknown {
  return useKey('webProtosView');
}

export function getWchatMsgsView(): unknown[] {
  return get('wchatMsgsView') as unknown[];
}
export function setWchatMsgsViewSlice(v: unknown): unknown[] {
  return set('wchatMsgsView', v) as unknown[];
}
export function useWchatMsgsView(): unknown[] {
  return useKey('wchatMsgsView') as unknown[];
}

export function __resetMiscForTests(seed?: Partial<Record<Key, unknown>>): void {
KEYS.forEach((k) => {
values[k] = seed && seed[k] !== undefined ? norm(k, seed[k]) : defaultFor(k);
listeners[k].clear();
mirror(k);
  });
}
