import type { ActName } from '../../lib/actNames';
import { getWebSkill, syncWebSkillFromS } from '../../store/slices/websGen';

import { getWebMulti, syncWebMultiFromS } from '../../store/slices/websGen';
import { getWebGenAbort, syncWebGenAbortFromS } from '../../store/slices/websGen';
import { getWebGenMode, syncWebGenModeFromS } from '../../store/slices/websGen';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { sleep as sleepDirect } from '../../lib/dom';
import { esc as escDirect } from '../../lib/dom';
import { bizById as bizByIdDirect } from '../intel/domain';
import { callAIData as callAIDirect } from './ai-run';

import { resolveAct } from '../../lib/events';
export function wvFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* sin vista: noop */ }
  return null;
}
export function fetchRepoContextDirect(...a: unknown[]): unknown {
  const f = wvFn('fetchRepoContext');
  return f ? f(...a) : undefined;
}
export function renderProtosDirect(...a: unknown[]): unknown {
  const f = wvFn('renderProtos');
  return f ? f(...a) : undefined;
}
export function renderWebMultiSlotsDirect(...a: unknown[]): unknown {
  const f = wvFn('renderWebMultiSlots');
  return f ? f(...a) : undefined;
}
export function renderWebsDirect(...a: unknown[]): unknown {
  const f = wvFn('renderWebs');
  return f ? f(...a) : undefined;
}
export function showWchatStateDirect(...a: unknown[]): unknown {
  const f = wvFn('showWchatState');
  return f ? f(...a) : undefined;
}
export function showWebChatPreviewDirect(...a: unknown[]): unknown {
  const f = wvFn('showWebChatPreview');
  return f ? f(...a) : undefined;
}
export function toggleWebBriefDirect(...a: unknown[]): unknown {
  const f = wvFn('toggleWebBrief');
  return f ? f(...a) : undefined;
}
export function wchatAddMsgDirect(...a: unknown[]): unknown {
  const f = wvFn('wchatAddMsg');
  return f ? f(...a) : undefined;
}
export function webGenHeartbeatDirect(...a: unknown[]): unknown {
  const f = wvFn('webGenHeartbeat');
  return f ? f(...a) : undefined;
}
export function webGenHideStopDirect(...a: unknown[]): unknown {
  const f = wvFn('webGenHideStop');
  return f ? f(...a) : undefined;
}
export function webGenSetProgressDirect(...a: unknown[]): unknown {
  const f = wvFn('webGenSetProgress');
  return f ? f(...a) : undefined;
}
export function webGenShowDirect(...a: unknown[]): unknown {
  const f = wvFn('webGenShow');
  return f ? f(...a) : undefined;
}
export function webGenShowStopDirect(...a: unknown[]): unknown {
  const f = wvFn('webGenShowStop');
  return f ? f(...a) : undefined;
}
export function webMktRenderAttachDirect(...a: unknown[]): unknown {
  const f = wvFn('webMktRenderAttach');
  return f ? f(...a) : undefined;
}
export function webMultiLogDirect(...a: unknown[]): unknown {
  const f = wvFn('webMultiLog');
  return f ? f(...a) : undefined;
}
export function webMultiLogBackupBtnDirect(...a: unknown[]): unknown {
  const f = wvFn('webMultiLogBackupBtn');
  return f ? f(...a) : undefined;
}
export function webMultiProgressDirect(...a: unknown[]): unknown {
  const f = wvFn('webMultiProgress');
  return f ? f(...a) : undefined;
}
function webGenLogDirect(...a: unknown[]): unknown {
  const f = wvFn('webGenLog');
  return f ? f(...a) : undefined;
}

export { webGenLogDirect };
export function generateRealWebProtosDirect(...a: unknown[]): unknown {
  const f = wvFn('generateRealWebProtos');
  return f ? f(...a) : Promise.resolve(null);
}

export function fillWebSkillSelectsDirect(...a: unknown[]): unknown {
  const f = wvFn('fillWebSkillSelects');
  return f ? f(...a) : undefined;
}

import type { BizItem } from '../../store/slices/biz';
import type { AipRow } from '../../store/types';
import type { ChatMsg } from '../../store/slices/term';
import type { CallAIOpts } from './ai-run';

export interface WebSkillItem { id?: string; name?: string; prompt?: string }

export interface WebDnaView { colors?: string[]; tagline?: string; tone?: string; font?: string; city?: string; briefFromScore?: string; logoUrl?: string; model?: string; company?: string; skill?: string; phone?: string; website?: string; address?: string }

export interface WebProtoView { name?: string; html?: string; error?: boolean; errorMsg?: string; model?: string | number; modelId?: string; at?: number; draft?: boolean; final?: boolean; trimmed?: boolean; ensemble?: boolean; drafts?: number }

export interface WebBiz extends BizItem { webProtos?: WebProtoView[]; webProtosPro?: WebProtoView[]; webBriefFromScore?: string; brandColors?: string[]; scoreImportedAt?: number }
export interface DeepChannelView { label?: string; id?: string; score?: number }
export interface BrandDossierView { logoUrl?: string; logoHint?: string; nap?: string; website?: string; hours?: string; visualNotes?: string[] }
export interface BizDeepView { score?: number; channels?: DeepChannelView[]; services?: { name?: string }[]; brandDossier?: BrandDossierView }
export interface ScoreResultView { ok?: boolean; score?: number; text?: string }

export interface ProtoCardView { name: string; tag: string; kb: string; trimmed: boolean; final: boolean; error: boolean; errorMsg: string; model: string; srcdoc: string; bizId: string; idx: number; argsJson: string }
export type ProtosCardsState =
  | { kind: 'none' }
  | { kind: 'pending-pro' }
  | { kind: 'pending-list'; names: string[]; c1: string; c2: string }
  | { kind: 'cards'; pro: boolean; cards: ProtoCardView[] };

export const WEB_GEN_TIMEOUT_MS = 0;
export const WEB_GEN_MAX_TOKENS = 16000;
export const MAX_BRIEF = 200 * 1024;

export function toast(msg: string, type?: string): void {
  try {
toastDirect(msg, type);
  } catch {
    /* noop */
  }
}

export function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

export function safe(e: unknown, ctx = 'webs'): void {
  try {
safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

export const escH = escDirect;

import { AIP as AIP_CATALOG } from '../../core/catalog';

export const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
export function aipList(): AipRow[] {
  return AIP;
}

export interface WcState {
history: ChatMsg[];
lastHtml: string;
modelId: string;
lastPrompt: string;
pendingFiles: unknown[];
}

let _wc: Partial<WcState> | null = null;
export function wc(): WcState {
  try {
    if (!_wc || typeof _wc !== 'object') {
_wc = { history: [], lastHtml: '', modelId: 'puter-auto', lastPrompt: '', pendingFiles: [] };
    }
    if (!Array.isArray(_wc.history)) _wc.history = [];
    return _wc as WcState;
  } catch { /* */ }
  return { history: [], lastHtml: '', modelId: 'puter-auto', lastPrompt: '', pendingFiles: [] };
}

export function webSkillNow() {
  try {
syncWebSkillFromS();
  } catch (e) {
safe(e);
  }
  try {
    return getWebSkill() || {};
  } catch (e) {
safe(e);
    return {};
  }
}

export function webMultiNow() {
  try {
syncWebMultiFromS();
  } catch (e) {
safe(e);
  }
  try {
    return getWebMulti() || {};
  } catch (e) {
safe(e);
    return {};
  }
}

export function aborted(): boolean {
  try {
syncWebGenAbortFromS();
  } catch (e) {
safe(e);
  }
  try {
    return !!getWebGenAbort();
  } catch (e) {
safe(e);
    return false;
  }
}

let __webGenAC: AbortController | null = null;
export function webGenNewRun(): void {
  try {
    if (__webGenAC) __webGenAC.abort();
  } catch (e) {
safe(e);
  }
  try {
__webGenAC = typeof AbortController !== 'undefined' ? new AbortController() : null;
  } catch (e) {
safe(e);
__webGenAC = null;
  }
}
export function webGenSignal(): AbortSignal | undefined {
  try {
    return __webGenAC ? __webGenAC.signal : undefined;
  } catch (e) {
safe(e);
    return undefined;
  }
}
export function webGenAbortRun(): void {
  try {
    if (__webGenAC) __webGenAC.abort();
  } catch (e) {
safe(e);
  }
}

export function genModeNow(): string {
  try {
syncWebGenModeFromS();
  } catch (e) {
safe(e);
  }
  try {
    return getWebGenMode() === 'pro' ? 'pro' : 'standard';
  } catch (e) {
safe(e);
    return 'standard';
  }
}

export function bizByIdGuard(id?: string): WebBiz | null {
  try {
    return (bizByIdDirect(id as string) as WebBiz | null) || null;
  } catch (e) {
safe(e);
  }
  return null;
}

export function callAiGuard(modelId?: string, system?: string, messages?: ChatMsg[], opts?: CallAIOpts): Promise<string> {
  try {
    return callAIDirect(modelId, system, messages, opts);
  } catch (e) {
    return Promise.reject(e);
  }
}

export function sleepGuard(ms?: number): Promise<void> {
  try {
    return sleepDirect(ms) as Promise<void>;
  } catch (e) {
safe(e);
  }
  return new Promise((res) => setTimeout(res, ms || 0));
}
