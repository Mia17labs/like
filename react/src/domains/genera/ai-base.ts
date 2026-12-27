import type { ActName } from '../../lib/actNames';
import { getAiKeys, syncAiKeysFromS } from '../../store/slices/aiKeys';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import { getAdmin, syncAdminFromS } from '../../store/slices/admin';
import { getAws, syncAwsFromS } from '../../store/slices/aws';
import type { AiKeys } from '../../store/slices/aiKeys';
import type { Conn } from '../../store/slices/conn';
import type { AdminState } from '../../store/slices/admin';
import { getView } from '../../store/slices/view';

import { toast as toastDirect } from '../../lib/dom';
import { persistKeys as persistKeysDirect, persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, errText as errTextDirect, fetchWithTimeout as fetchWithTimeoutDirect, netErr as netErrDirect } from '../../lib/utils';

import { getPuter as getPuterSdk } from '../../lib/puter-sdk';
import { apiCanUseData } from '../../lib/access';
import { getServerKeySnapshot as getServerKeySnapshotDirect, isServerProvider as isServerProviderDirect } from '../../lib/ai-edge';
import { resolveAct } from '../../lib/events';

import { AIP as AIP_CATALOG } from '../../core/catalog';

export type AipRow = Array<string | number>;

export interface OcTurn { id?: string; q?: unknown; txt?: unknown; err?: unknown }

export interface CallAIOpts { maxTokens?: number; temperature?: number; signal?: AbortSignal; grounding?: boolean; onToken?: (t: string) => void }

export interface TranslateOpts { force?: boolean; model?: string; maxTokens?: number }

export interface MistralRaw { id?: unknown; name?: unknown }

export interface BedrockSummary { outputModalities?: string[]; inputModalities?: string[] }

export function testPuterDirect(): Promise<unknown> {
  try {

    const f = resolveAct('testPuter');
    if (f) return f() as Promise<unknown>;
  } catch { /* sin vista: noop */ }
  return Promise.resolve({ ok: false });
}

function lk(name: ActName) {
  return resolveAct(name);
}
export function mediaGenPollinationsDirect(...a: unknown[]): Promise<unknown> {
  const f = lk('mediaGenPollinations');
  return f ? f(...a) as Promise<unknown> : Promise.resolve(null);
}

export function detectGeminiModelsDirect(...a: unknown[]): Promise<unknown> {
  const f = lk('detectGeminiModels');
  return f ? f(...a) as Promise<unknown> : Promise.resolve(false);
}
export function testExtKeyDirect(...a: unknown[]): Promise<unknown> {
  const f = lk('testExtKey');
  return f ? f(...a) as Promise<unknown> : Promise.resolve({ ok: false });
}
export function closeApiGateDirect(...a: unknown[]): void {
  const f = lk('closeApiGate');
  if (f) f(...a);
}
export function registerBedrockModelsDirect(...a: unknown[]): unknown {
  const f = lk('registerBedrockModels');
  return f ? f(...a) : 0;
}
export function registerGeminiModelsDirect(...a: unknown[]): unknown {
  const f = lk('registerGeminiModels');
  return f ? f(...a) : { added: 0 };
}
export function syncOpenCodeGoModelsDirect(...a: unknown[]): Promise<unknown> {
  const f = lk('syncOpenCodeGoModels');
  return f ? f(...a) as Promise<unknown> : Promise.resolve(0);
}
export function syncApiGateUIDirect(...a: unknown[]): void {
  const f = lk('syncApiGateUI');
  if (f) f(...a);
}
export function syncPuterModelsDirect(...a: unknown[]): Promise<unknown> {
  const f = lk('syncPuterModels');
  return f ? f(...a) as Promise<unknown> : Promise.resolve(0);
}
export function renderAIDirect(): void {
  try {

    const f = resolveAct('renderAI');
    if (f) f();
  } catch { /* sin vista: noop */ }
}
export function renderAICostDirect(): void {
  try {

    const f = resolveAct('renderAICost');
    if (f) f();
  } catch { /* sin vista: noop */ }
}
export function renderTermDirect(...a: unknown[]): void {
  const f = lk('renderTerm');
  if (f) f(...a);
}
export function termRenderPlusModelsDirect(...a: unknown[]): void {
  const f = lk('termRenderPlusModels');
  if (f) f(...a);
}
export function renderWebsDirect(...a: unknown[]): void {
  const f = lk('renderWebs');
  if (f) f(...a);
}
export function renderMediaDirect(...a: unknown[]): void {
  const f = lk('renderMedia');
  if (f) f(...a);
}
export function renderMediaCatalogDirect(...a: unknown[]): void {
  const f = lk('renderMediaCatalog');
  if (f) f(...a);
}
export function ensureMediaProviderModelsDirect(...a: unknown[]): void {
  const f = lk('ensureMediaProviderModels');
  if (f) f(...a);
}
export function mediaTestProviderDirect(...a: unknown[]): Promise<unknown> {
  const f = lk('mediaTestProvider');
  return f ? f(...a) as Promise<unknown> : Promise.resolve({ ok: false });
}
export function refreshMediaModelsDirect(...a: unknown[]): unknown {
  const f = lk('refreshMediaModels');
  return f ? f(...a) : 0;
}
export function renderConnectViewDirect(...a: unknown[]): void {
  const f = lk('renderConnectView');
  if (f) f(...a);
}

interface _PuterAuth { isSignedIn?: (...a: unknown[]) => unknown; signIn?: (...a: unknown[]) => unknown; user?: unknown }
export interface _PuterUi { authenticateWithPuter?: (...a: unknown[]) => unknown }
export interface _PuterAi { chat?: (...a: unknown[]) => unknown }
export interface _Puter { ai?: _PuterAi; auth?: _PuterAuth; ui?: _PuterUi }

export function toast(msg: string, type?: string, extra?: string): void {
  try {
    if (extra === undefined) toastDirect(msg, type);
    else toastDirect(msg, type, extra);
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

export function persistKeysNow(): void {
  try {
persistKeysDirect();
  } catch {
    /* noop */
  }
}

export function safe(e?: unknown, ctx = 'ai'): void {
  try {
safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

export function viewNow(): string {

  try {
    return getView() || '';
  } catch {
    return '';
  }
}

export const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
export function aipList(): AipRow[] {
  return AIP;
}

export function keybag(): { keys: AiKeys; conn: Conn; admin: AdminState } {
  try {
syncAiKeysFromS();
  } catch (e) {
safe(e);
  }
  try {
syncConnFromS();
  } catch (e) {
safe(e);
  }
  try {
syncAdminFromS();
  } catch (e) {
safe(e);
  }
  let keys: AiKeys = {};
  let conn: Conn = {};
  let admin: AdminState = {};
  try {
keys = getAiKeys() || {};
  } catch (e) {
safe(e);
  }
  try {
conn = getConn() || {};
  } catch (e) {
safe(e);
  }
  try {
admin = getAdmin() || {};
  } catch (e) {
safe(e);
  }
  
  return { keys, conn, admin };
}

export async function httpGuard(url: string, opts?: RequestInit, ms?: number): Promise<Response> {
  return fetchWithTimeoutDirect(url, opts, ms);
}

export function netErrOf(e?: unknown, prov?: string): string {
  try {
    return netErrDirect(e, prov);
  } catch (e2) {
safe(e2);
  }
  return errTextDirect(e);
}

export function keyOfData(prov?: string | number): string {
  const { keys, conn } = keybag();
  if (prov === 'qwen') return String(keys.qwen || conn.qwen || '').trim();
  if (prov === 'mistral') return String(keys.mistral || conn.mistral || '').trim();
  if (prov === 'openrouter') return String(keys.openrouter || conn.openrouter || '').trim();
  if (prov === 'orcarouter') return String(keys.orcarouter || conn.orcarouter || '').trim();
  if (prov === 'google' || prov === 'gemini') return String(keys.google || conn.gemini || '').trim();
  return String(keys[prov || ''] || conn[prov || ''] || '').trim();
}

export function isProviderReadyData(prov?: string | number): boolean {
  const { conn } = keybag();
  try {
    
    if (prov && !apiCanUseData(String(prov))) return false;
  } catch {
    /* */
  }
  if (prov === 'pollinations') return !!(conn && conn.pollinationsEnabled);
  if (prov === 'puter') {
    if (!(conn && conn.puterEnabled === true)) return false;
    try {
      const p = getPuterSdk() as unknown as _Puter | undefined;
      if (typeof p === 'undefined' || !p || !p.ai) return false;
      try {
        if (p.auth && typeof p.auth.isSignedIn === 'function' && p.auth.isSignedIn()) return true;
        if (p.auth && p.auth.user) return true;
      } catch (e) {
safe(e);
      }
    } catch (e) {
safe(e);
      return false;
    }
    return false;
  }
  if (prov === 'bedrock') {
    try {
syncAwsFromS();
      const aws = getAws() || {};
      return !!(aws.accessKey && aws.secretKey);
    } catch (e) {
safe(e);
      return false;
    }
  }
  const p = typeof prov === 'undefined' ? undefined : String(prov);
  if (keyOfData(p)) return true;
  
  try {
    return isServerProviderDirect(p) && getServerKeySnapshotDirect(p);
  } catch (eSrv) {
safeCatchDirect(eSrv, 'ai-ready');
    return false;
  }
}

const PROVIDER_LIST_DATA = [
'puter', 'openrouter', 'orcarouter', 'google', 'mistral', 'qwen', 'openai',
'anthropic', 'deepseek', 'xai', 'meta', 'cohere', 'perplexity',
'together', 'bedrock', 'opencodego', 'custom',
];

export function anyAiProviderReadyData(): boolean {
  return PROVIDER_LIST_DATA.some(isProviderReadyData);
}

export function firstReadyModelIdData(preferred?: string | null): string {
  const pref = String(preferred || '').trim() || 'puter-auto';
  try {
    const rows = aipList();
    const provOf = (id: string): string => {
      const r = rows.find((p) => String(p[0]) === id);
      if (r) return String(r[1] || '');
      return id === 'puter-auto' ? 'puter' : '';
    };
    const pp = provOf(pref);
    if (pp && isProviderReadyData(pp)) return pref;
    for (const r of rows) {
      const id = String(r[0] || '');
      if (id && id !== pref && isProviderReadyData(String(r[1] || ''))) return id;
    }
  } catch (e) {
safe(e);
  }
  return pref;
}

export function googleGeminiKeyData(): string {
  return keyOfData('google');
}

export function modelDisplayNameData(id?: string | number): string {
  if (!id) return '—';
  try {
    const hit = aipList().find(function (p: AipRow) {
      return p && p[0] === id;
    });
    if (hit) return String(hit[3] || hit[2] || id).replace(/,\s*OpenCode Go\s*$/i, '').trim();
  } catch (e) {
safe(e);
  }
  return String(id);
}

export function apiModelIdData(mp?: AipRow | null): string {
  if (!mp) return 'puter-auto';
  const id = String(mp[0]), prov = mp[1];
  if (prov === 'google') {
    const map: Record<string, string> = {
'gemini-3-pro': 'gemini-3.1-pro-preview',
'gemini-2-5-pro': 'gemini-3.1-pro-preview',
'gemini-2-5-flash': 'gemini-3.6-flash',
'gemini-2-5-flash-lite': 'gemini-3.5-flash-lite',
'gemini-2-0-flash': 'gemini-3.8-flash',
'gemini-2-0-flash-lite': 'gemini-3.1-flash-lite',
'gemini-1-5-flash': 'gemini-3.8-flash',
'gemini-1-5-pro': 'gemini-3.1-pro-preview' };
    if (map[id]) return map[id];
    if (/^gemini-\d+\.\d/.test(id) || /^gemini-\d+-/.test(id) || /^gemma-/.test(id)) return id;
    return id.replace(/gemini-(\d)-(\d)/, 'gemini-$1.$2');
  }
  if (prov === 'openai') {
    const map: Record<string, string> = {
'gpt-luna': 'gpt-6-luna', 'gpt-sol': 'gpt-6.2-sol', 'fable-5': 'gpt-6.2-sol',
'gpt-5-1': 'gpt-6.1-terra', 'gpt-5-1-mini': 'gpt-6-luna', 'gpt-5-1-nano': 'gpt-6-luna',
'gpt-5': 'gpt-6.2-sol', 'gpt-5-mini': 'gpt-6-luna', 'gpt-5-nano': 'gpt-6-luna',
'o3': 'gpt-6.2-sol', 'o4-mini': 'gpt-6-luna' };
    return map[id] || id;
  }
  if (prov === 'anthropic') {
    const map: Record<string, string> = {
'claude-opus-5': 'claude-opus-5-6',
'claude-opus-5-5': 'claude-opus-5-6',
'claude-opus-4-8': 'claude-opus-5-6',
'claude-sonnet-4-6': 'claude-sonnet-5-6',
'claude-sonnet-5': 'claude-sonnet-5-6',
'claude-haiku-4-5': 'claude-haiku-5-5' };
    return map[id] || id;
  }
  if (prov === 'puter') {
    if (id === 'puter-auto' || id === 'auto') return 'gpt-6-luna';
    return id;
  }
  if (prov === 'openrouter') {
    if (id === 'openrouter/auto' || id === 'openrouter/free') {
      const freeOr = aipList().find(function (p: AipRow) {
        return p && p[1] === 'openrouter' && (p[7] === 'free' || /:free$/i.test(String(p[0] || '')));
      });
      return freeOr ? String(freeOr[0]) : 'openai/gpt-6.2-sol';
    }
    return id;
  }
  if (prov === 'orcarouter') {
    if (id === 'orcarouter/auto') return 'orcarouter/auto';
    if (id === 'orcarouter/free') return 'orcarouter/free';
    return id;
  }
  if (prov === 'xai') {
    const map: Record<string, string> = {
'grok-4-7': 'grok-4.7', 'grok-4-6': 'grok-4.6', 'grok-4-5': 'grok-4.5',
'grok-4-3': 'grok-4.3', 'grok-4': 'grok-4.7',
'grok-4-fast': 'grok-4.3',
'grok-3': 'grok-4.7', 'grok-3-mini': 'grok-4.3', 'grok-3-fast': 'grok-4.3' };
    return map[id] || id.replace(/^grok-(\d)-(\d)/, 'grok-$1.$2');
  }
  return id;
}
