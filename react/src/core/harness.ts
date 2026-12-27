export type MountViewFn = (name?: unknown) => Promise<boolean>;

export function mountViewFn(): MountViewFn | null {

  try {
    const f = miaHarness()?.mountView;
    if (typeof f === 'function') return f;
  } catch {
    /* noop */
  }
  return null;
}

import type { AipRow } from '../store/types';

import type { AppStateShape } from '../store/types';
export interface MiaHarness {

agendaAction?: (id: string, stage: string) => unknown;
weekBump?: (stage: string) => unknown;
outboxAdd?: (b: unknown, label: string, channel: string, status: string) => unknown;
inboxAdd?: (b: unknown, ...rest: string[]) => unknown;
cityPickerSet?: (kind: string, city: string) => unknown;
renderClientFinderResults?: (results: unknown, extra: unknown) => unknown;
renderRadarResults?: () => unknown;
setRadarZone?: (zone: string) => unknown;
doLogin?: () => unknown;
doLogout?: () => unknown;
toggleGeoSource?: (id?: unknown, on?: unknown) => unknown;
geoSourceOn?: (id?: unknown) => unknown;
openMapConnections?: () => unknown;

openPreview?: (opts: { title: string; plain: string }) => unknown;
termNewChat?: () => unknown;
termLoadChat?: () => unknown;
termDownloadArtifact?: () => unknown;
termSend?: () => unknown;
termSetEffort?: () => unknown;
renderTerm?: () => unknown;
termStop?: () => unknown;

approvePipeMove?: (reqId?: string) => unknown;

snapState?: () => AppStateShape | null;
patchState?: (patch: Partial<AppStateShape>) => void;
addUser?: (...a: unknown[]) => unknown;
toggleUserActive?: (...a: unknown[]) => unknown;
renderAdmin?: (...a: unknown[]) => unknown;
bkPickPlat?: (id: string, btn: Element | null) => unknown;
MiaChatEngine?: unknown;
toggleOtrosProviders?: () => unknown;
enterHub?: (mode?: string) => unknown;
scheduleFollow?: (id: string, n: number, label: string) => unknown;
completeFollow?: (bizId?: string) => void;
openDiagnosis?: (id: string) => unknown;
tallerBiz?: () => unknown;
renderTopbar?: () => unknown;

renderCurrentView?: () => unknown;

showView?: (v?: string) => unknown;

persist?: () => unknown;
toast?: (msg?: unknown, type?: string, extra?: unknown) => unknown;
renderSMM?: (...a: unknown[]) => unknown;
anyAiProviderReady?: () => unknown;
termOpenCodeSend?: (...a: unknown[]) => unknown;
modelTier?: (p?: string | AipRow | null) => string;
saveAws?: () => unknown;
setRouting?: (task: string, model: string) => unknown;
pickTranslateModel?: () => unknown;
aiTranslateText?: (text: string, lang: string) => unknown;
botsNew?: (...a: unknown[]) => unknown;
botsTestSend?: (...a: unknown[]) => unknown;
saveMpickPrefsFromRoot?: (root?: HTMLElement | null) => void;
setMediaMode?: (mode?: string) => void;
onMapCountryFilter?: (v?: string) => void;
setMarket?: (scope: string) => unknown;
showBiz?: (id: string, view?: string) => unknown;
tallerLoadHist?: (...a: unknown[]) => unknown;
goWebsFor?: (id: string) => unknown;

seedAip?: (rows: AipRow[]) => unknown;

mountView?(name?: unknown): Promise<boolean>;
}

export function miaHarness(): MiaHarness | null {
  try {
    const g = globalThis as Record<string, unknown>;
    const h = g.__miaHarness;
    if (typeof h === 'object' && h !== null) return h as MiaHarness;
  } catch {
    /* noop */
  }
  return null;
}

export function publishHarness(part: Partial<MiaHarness>): void {
  try {
    const g = globalThis as Record<string, unknown>;
    const prev = (typeof g.__miaHarness === 'object' && g.__miaHarness !== null
? g.__miaHarness
: {}) as Record<string, unknown>;
g.__miaHarness = { ...prev, ...part };
  } catch {
    /* noop */
  }
}
