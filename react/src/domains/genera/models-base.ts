import type { ActName } from '../../lib/actNames';
import { getAiKeys, syncAiKeysFromS } from '../../store/slices/aiKeys';
import { getConn, syncConnFromS } from '../../store/slices/conn';

import { mpFn } from './win98menu';
import type { AipRow } from '../../store/types';
import type { AiKeys } from '../../store/slices/aiKeys';
import type { Conn } from '../../store/slices/conn';
import { resolveAct } from '../../lib/events';
import { getView } from '../../store/slices/view';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, fetchWithTimeout as fetchWithTimeoutDirect } from '../../lib/utils';
import { modelTierData as modelTierDirect, modelDisplayNameData as modelDisplayNameDirect, isProviderReadyData as isProviderReadyDirect } from './ai-run';

export function bindModelPickersOnceDirect(): void {
  const f = mpFn('bindModelPickersOnce');
  if (f) f();
}
export function syncApiGateUIDirect(...a: unknown[]): void {
  const f = mpFn('syncApiGateUI');
  if (f) f(...a);
}

export interface ApiModel { id?: unknown; name?: unknown; model?: unknown; pricing?: { prompt?: unknown; completion?: unknown }; architecture?: { input_modalities?: unknown; modality?: unknown } }

export interface ProviderCard { keyId?: string; company?: string; placeholder?: string; hint?: string; color?: string; logo?: string }

export interface ProviderCardOpts { noChips?: boolean; withTest?: boolean }

export interface CompanyEntry { keyId: string | number; company: string; placeholder: unknown; hint: unknown; color: unknown; logo: unknown }

export interface WorkRoleRef { id?: string; hint?: string; label?: string }

export interface MpickChip { kind: 'work' | 'tier' | 'brand'; val: string; label: string }

export interface ProviderRow { id?: string; providerKey?: string; company?: string; label?: string; inputPerM?: number; outputPerM?: number; keyHint?: string; tier?: string }

export function guardFn(name: ActName): () => void {
  const f = resolveAct(name);
  return typeof f === 'function' ? (f as () => void) : function () {};
}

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

export function safe(e?: unknown, ctx = 'models'): void {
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

import { AIP as AIP_CATALOG } from '../../core/catalog';

export const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
export function aipList(): AipRow[] {
  return AIP;
}

export function keys(): { ai: AiKeys; conn: Conn } {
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
  let ai: AiKeys = {};
  let conn: Conn = {};
  try {
ai = getAiKeys() || {};
  } catch (e) {
safe(e);
  }
  try {
conn = getConn() || {};
  } catch (e) {
safe(e);
  }
  return { ai, conn };
}

export async function httpGuard(url: string, opts?: RequestInit, ms?: number): Promise<Response> {
  return fetchWithTimeoutDirect(url, opts, ms);
}

export function modelTierOf(p?: AipRow | string | null): string {
  try {
    return modelTierDirect(p);
  } catch (e) {
safe(e);
  }
  return 'userpays';
}

export function modelDisplayNameOf(id?: string | number): string {
  try {
    return modelDisplayNameDirect(id);
  } catch (e) {
safe(e);
  }
  return String(id || '');
}

export function readyOf(providerKey?: string | number): boolean {
  try {
    return !!isProviderReadyDirect(providerKey);
  } catch (e) {
safe(e);
    return false;
  }
}

export const RENDER_GUARD: Record<string, () => void> = {
renderAI: guardFn('renderAI'),
renderTermModelSel: guardFn('renderTermModelSel'),
renderTerm: guardFn('renderTerm'),
renderAnalisis: guardFn('renderAnalisis'),
renderWebChatModelSel: guardFn('renderWebChatModelSel'),
renderMedia: guardFn('renderMedia') };

export function renderGuard(name: string): void {
  try {
    const f = RENDER_GUARD[name];
    if (f) f();
  } catch (e) {
safe(e, 'models-sync');
  }
}
