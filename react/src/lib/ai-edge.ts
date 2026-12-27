import { supabase, supabaseCfg, supabaseReady } from './supabase';
import { fetchWithTimeout, safeCatch } from './utils';
import { setBodyFlag } from '../store/slices/bodyFlags';

export const SES_CADUCADA_FLAG = 'sesion-caducada';
export const SES_CADUCADA_TXT = 'Sesión caducada: sal y entra de nuevo.';

export function markSesCaducada(): boolean {
  return setBodyFlag(SES_CADUCADA_FLAG, true);
}

export function clearSesCaducada(): boolean {
  return setBodyFlag(SES_CADUCADA_FLAG, false);
}

export function isSesionCaducadaError(e?: unknown): boolean {
  const s = String(e || '');
  if (!s) return false;
  if (s === 'sesión inválida' || /^HTTP 401\b/.test(s)) return true;
  if (/invalid\s+(jwt|claim)|sesión inválida/i.test(s)) return true;
  return false;
}

export const EDGE_PROVIDERS = ['openrouter', 'google'];

const KEY_PROBE_PROVIDERS = EDGE_PROVIDERS.concat(['places']);

export function isServerProvider(prov?: unknown): boolean {
  const p = String(prov || '').toLowerCase();
  return p === 'gemini' || EDGE_PROVIDERS.indexOf(p) >= 0;
}

let _serverKeys: Record<string, boolean> = {};
let _serverKeysAt = 0;
const SERVER_KEYS_TTL = 120000;

let _keysRefresh: Promise<Record<string, boolean>> | null = null;

const _keyListeners = new Set<() => void>();

function notifyServerKeys(): void {
  _keyListeners.forEach(function (fn) {
    try {
      fn();
    } catch {
      /* noop */
    }
  });
}

export function subscribeServerKeys(fn: () => void): () => void {
  _keyListeners.add(fn);
  return function () {
    _keyListeners.delete(fn);
  };
}

export function getServerKeySnapshot(prov?: string): boolean {
  const p = String(prov || '');
  if (p && Date.now() - _serverKeysAt > SERVER_KEYS_TTL) {
    void refreshServerKeys();
  }
  return !!_serverKeys[p];
}

function edgeUrl(): string | null {
  try {
    const cfg = supabaseCfg();
    if (!cfg) return null;
    return cfg.url.replace(/\/$/, '') + '/functions/v1/ai-chat';
  } catch {
    return null;
  }
}

function proxyUrl(): string | null {
  try {
    const cfg = supabaseCfg();
    if (!cfg) return null;
    return cfg.url.replace(/\/$/, '') + '/functions/v1/ai-proxy';
  } catch {
    return null;
  }
}

async function edgePost(url: string | null, body: Record<string, unknown>): Promise<{ ok?: unknown; [k: string]: unknown }> {
  const sb = supabase();
  if (!url || !sb) throw new Error('Supabase no configurado');
  const { data } = await sb.auth.getSession();
  const token = data && data.session && data.session.access_token;
  if (!token) throw new Error('Sin sesión');
  const r = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify(body),
  }, 60000);
  const j = (await r.json().catch(() => ({}))) as { ok?: unknown; [k: string]: unknown };
  if (!r.ok && j.ok === undefined) {
    
    if (r.status === 401) {
      try { markSesCaducada(); } catch { /* noop */ }
    }
    throw new Error('HTTP ' + r.status);
  }
  
  if (!r.ok && (r.status === 401 || isSesionCaducadaError((j as { error?: unknown }).error) || isSesionCaducadaError(j))) {
    try { markSesCaducada(); } catch { /* noop */ }
  }
  return j;
}

export async function edgeCall(body: Record<string, unknown>): Promise<{ ok?: unknown; [k: string]: unknown }> {
  return edgePost(edgeUrl(), body);
}

export async function proxyCall(body: Record<string, unknown>): Promise<{ ok?: unknown; [k: string]: unknown }> {
  return edgePost(proxyUrl(), body);
}

export function refreshServerKeys(force?: boolean): Promise<Record<string, boolean>> {
  
  if (_keysRefresh) return _keysRefresh;
  _keysRefresh = refreshServerKeysRun(force).finally(function () {
    _keysRefresh = null;
  });
  return _keysRefresh;
}

async function refreshServerKeysRun(force?: boolean): Promise<Record<string, boolean>> {
  try {
    if (!supabaseReady()) {
      _serverKeys = {};
      _serverKeysAt = Date.now();
      return _serverKeys;
    }
    if (!force && Date.now() - _serverKeysAt < SERVER_KEYS_TTL) return _serverKeys;
    const next: Record<string, boolean> = {};
    for (const p of KEY_PROBE_PROVIDERS) {
      try {
        const j = await edgeCall({ action: 'has-key', provider: p });
        next[p] = j && j.ok === true && (j as { has?: unknown }).has === true;
      } catch {
        next[p] = false;
      }
    }
    
    try {
      const inv = await listServerKeys();
      for (const p of inv) next[p] = true;
    } catch {
      /* sin inventario: quedan los EDGE */
    }
    _serverKeys = next;
    _serverKeysAt = Date.now();
    notifyServerKeys();
    return _serverKeys;
  } catch (e) {
    safeCatch(e, 'ai-edge:keys', { forceLog: false });
    return _serverKeys;
  }
}

export function hasServerKey(prov?: string): boolean {
  try {
    if (!prov || !supabaseReady()) return false;
    if (Date.now() - _serverKeysAt > SERVER_KEYS_TTL) {
      void refreshServerKeys();
    }
    return !!_serverKeys[prov];
  } catch {
    return false;
  }
}

export async function saveServerKey(prov: string, key: string): Promise<{ ok: boolean; error?: string }> {
  try {
    if (!/^[a-z0-9_-]{2,32}$/.test(String(prov || ''))) return { ok: false, error: 'proveedor inválido' };
    if (!key || key.length < 8) return { ok: false, error: 'clave demasiado corta' };
    const j = await edgeCall({ action: 'set-key', provider: prov, key });
    if (j && j.ok === true) {
      _serverKeys[prov] = true;
      _serverKeysAt = Date.now();
      notifyServerKeys();
      return { ok: true };
    }
    return { ok: false, error: String((j && j.error) || 'error') };
  } catch (e) {
    safeCatch(e, 'ai-edge:save', { forceLog: false });
    return { ok: false, error: 'red' };
  }
}

export async function deleteServerKey(prov: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const j = await edgeCall({ action: 'delete-key', provider: prov });
    if (j && j.ok === true) {
      _serverKeys[prov] = false;
      _serverKeysAt = Date.now();
      notifyServerKeys();
      return { ok: true };
    }
    return { ok: false, error: String((j && j.error) || 'error') };
  } catch (e) {
    safeCatch(e, 'ai-edge:del', { forceLog: false });
    return { ok: false, error: 'red' };
  }
}

export async function listServerKeys(): Promise<string[]> {
  try {
    const j = await edgeCall({ action: 'list-keys' });
    const arr = j && Array.isArray(j.providers) ? (j.providers as unknown[]) : [];
    return arr.map((p) => String(p || '')).filter((p) => /^[a-z0-9_-]{2,32}$/.test(p));
  } catch (e) {
    safeCatch(e, 'ai-edge:list', { forceLog: false });
    return [];
  }
}

export async function chatViaEdge(
  prov: string,
  model: string,
  system: string | undefined,
  messages: Array<{ role?: string; content?: unknown }>,
  maxTokens: number,
  temperature: number,
  signal?: AbortSignal,
): Promise<string> {
  void signal;
  const j = await edgeCall({ action: 'chat', provider: prov, model, system: system || '', messages, maxTokens, temperature });
  if (j && j.ok === true) return String((j as { text?: unknown }).text || '');
  throw new Error(String((j && j.error) || 'Edge error'));
}

export interface OrServerModel {
  id: string;
  name: string;
  pricing: { prompt: unknown; completion: unknown };
  architecture: { modality: string };
}

export interface OrServerCredit {
  limit: unknown;
  usage: unknown;
  limit_remaining: unknown;
}

export async function listOrModelsServer(): Promise<{ models: OrServerModel[]; credit: OrServerCredit | null }> {
  const j = await edgeCall({ action: 'or-models' });
  if (!j || j.ok !== true) {
    const code = String((j && j.error) || 'Edge error');
    if (/^acci.n$/.test(code)) throw new Error('edge-vieja');
    throw new Error(code);
  }
  const raw = Array.isArray(j.models) ? (j.models as unknown[]) : [];
  const models: OrServerModel[] = [];
  for (const m of raw) {
    const r = (m || {}) as { id?: unknown; name?: unknown; pricing?: unknown; architecture?: unknown };
    const id = String(r.id || '');
    if (!id) continue;
    const pr = (r.pricing || {}) as { prompt?: unknown; completion?: unknown };
    const ar = (r.architecture || {}) as { modality?: unknown };
    models.push({
      id,
      name: String(r.name || ''),
      pricing: { prompt: pr.prompt ?? null, completion: pr.completion ?? null },
      architecture: { modality: typeof ar.modality === 'string' ? ar.modality : '' },
    });
  }
  const cr = (j.credit || null) as { limit?: unknown; usage?: unknown; limit_remaining?: unknown } | null;
  const credit: OrServerCredit | null = cr && typeof cr === 'object'
    ? { limit: cr.limit ?? null, usage: cr.usage ?? null, limit_remaining: cr.limit_remaining ?? null }
    : null;
  return { models, credit };
}

export function __resetAiEdgeForTests(): void {
  _serverKeys = {};
  _serverKeysAt = 0;
  _keysRefresh = null;
}
