import { supabase, supabaseReady, supabaseCfg } from './supabase';
import { toast } from './dom';
import { serializeState } from './persist-serialize';
import { hydrateSnapshot, keysKey, registerPersistPush, storeDel } from './persist';
import { registerFlushHook } from './flush-hooks';
import { safeCatch, fetchWithTimeout } from './utils';
import { getOutbox, setOutboxSlice, syncOutboxFromS } from '../store/slices/outbox';
import { getInbox, setInboxSlice, syncInboxFromS } from '../store/slices/inbox';
import type { QueueMsg } from '../store/slices/outbox';
import type { QueueMsg as InboxMsg } from '../store/slices/inbox';

interface _Session { uid: string; token: string; }
let _session: _Session | null = null;

async function readSession(): Promise<_Session | null> {
  try {
    const sb = supabase();
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    const s = data && data.session;
    const uid = s && s.user ? String(s.user.id || '') : '';
    const token = s ? String(s.access_token || '') : '';
    if (!uid) return null;
    _session = { uid, token };
    return _session;
  } catch {
    return null;
  }
}

async function sessionUserId(): Promise<string | null> {
  const s = await readSession();
  return s ? s.uid : null;
}

let _serverStateLoaded = false;

export type SyncState = 'idle' | 'loading' | 'ready' | 'error';
let _syncState: SyncState = 'idle';

export function serverStateLoaded(): boolean {
  return _serverStateLoaded;
}

export function syncState(): SyncState {
  return _syncState;
}

export function __resetSupabaseSyncForTests(): void {
  _serverStateLoaded = false;
  _syncState = 'idle';
  _lastPullAttempt = 0;
  _failStreak = 0;
  _warned = false;
  _sentStr = {};
  _rpcUnavailable = false;
  _pushInFlight = false;
  _pushDirty = false;
  _lastPushAt = 0;
  cancelPendingPush();
}

function errorText(e: unknown): string {
  try {
    if (e && typeof e === 'object' && 'message' in e) {
      const m = (e as { message?: unknown }).message;
      if (typeof m === 'string' && m) return m.slice(0, 60);
    }
    return String(e === undefined || e === null ? 'error' : e).slice(0, 60);
  } catch {
    return 'error';
  }
}

let _sentStr: Record<string, string> = {};

function jsonOf(v: unknown): string {
  try {
    return JSON.stringify(v === undefined ? null : v);
  } catch {
    return 'null';
  }
}

function diffPayload(next: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  try {
    for (const k of Object.keys(next)) {
      if (_sentStr[k] !== jsonOf(next[k])) out[k] = next[k];
    }
  } catch (e) {
    safeCatch(e, 'sb-sync:diff', { forceLog: false });
    return next;
  }
  return out;
}

function markSent(patch: Record<string, unknown>): void {
  try {
    for (const k of Object.keys(patch)) _sentStr[k] = jsonOf(patch[k]);
  } catch { /* noop */ }
}

let _failStreak = 0;
let _warned = false;
const PUSH_BACKOFF_MS = [10000, 30000, 120000];

function notifyPushFailed(reason: string): void {
  const quiet = _failStreak % 3 !== 0;
  if (!_warned || !quiet) {
    _warned = true;
    try {
      toast(
        quiet
          ? 'No se pudo guardar en el servidor (' + reason + '). Reintento automático…'
          : 'Sigue sin poder guardarse en el servidor (' + reason + '). Reintento automático…',
        'warn',
      );
    } catch { /* noop */ }
  }
}

let _pushTimer: ReturnType<typeof setTimeout> | null = null;
let _pushInFlight = false;
let _pushDirty = false;
let _lastPushAt = 0;
let _rpcUnavailable = false;
let _waiters: ((ok: boolean) => void)[] = [];

const PUSH_DEBOUNCE_MS = 4000;

function settleWaiters(ok: boolean): void {
  const ws = _waiters;
  _waiters = [];
  ws.forEach((w) => {
    try { w(ok); } catch { /* noop */ }
  });
}

function cancelPendingPush(): void {
  try {
    if (_pushTimer) {
      clearTimeout(_pushTimer);
      _pushTimer = null;
    }
  } catch { /* noop */ }
}

const PUSH_MIN_GAP_MS = 1200;

function armPush(delayMs: number): void {
  if (!supabaseReady()) return;
  try {
    cancelPendingPush();
    const since = Date.now() - _lastPushAt;
    const wait = Math.max(delayMs, PUSH_MIN_GAP_MS - since);
    _pushTimer = setTimeout(function () {
      _pushTimer = null;
      void runPush();
    }, wait > 0 ? wait : 0);
  } catch { /* noop */ }
}

try {
  registerPersistPush(function () {
    if (supabaseReady()) pushAppStateDebounced();
  });
} catch { /* */ }

export function pushAppStateDebounced(ms?: number): void {
  try {
    if (!supabaseReady()) return;
    armPush(typeof ms === 'number' && ms >= 0 ? ms : PUSH_DEBOUNCE_MS);
  } catch { /* noop */ }
}

export function flushAppState(): Promise<boolean> {
  if (!supabaseReady()) return Promise.resolve(false);
  return new Promise<boolean>((resolve) => {
    _waiters.push(resolve);
    armPush(0);
  });
}

async function writeState(): Promise<{ ok: boolean; reason: string }> {
  const sb = supabase();
  const sess = await readSession();
  if (!sb || !sess) return { ok: false, reason: 'sin sesión' };
  const payload = serializeState({ withSecrets: false, forPersist: true }) as Record<string, unknown> | null;
  if (!payload) return { ok: false, reason: 'estado no listo' };
  const patch = diffPayload(payload);
  if (!Object.keys(patch).length) return { ok: true, reason: '' };
  if (!_rpcUnavailable) {
    try {
      const r = await sb.rpc('app_state_patch', { p_patch: patch });
      if (!r.error) {
        markSent(patch);
        return { ok: true, reason: '' };
      }
      const code = String((r.error as { code?: unknown } | null)?.code || '');
      if (code !== 'PGRST202' && code !== '42883' && code !== '42P01') {
        safeCatch(r.error, 'sb-sync:patch', { forceLog: false });
        return { ok: false, reason: errorText(r.error) };
      }
      
      _rpcUnavailable = true;
    } catch (e) {
      safeCatch(e, 'sb-sync:patch', { forceLog: false });
      return { ok: false, reason: errorText(e) };
    }
  }
  const { error } = await sb.from('app_state').upsert(
    { user_id: sess.uid, data: payload, updated_at: new Date().toISOString() },
    { onConflict: 'user_id' },
  );
  if (error) {
    safeCatch(error, 'sb-sync:push', { forceLog: false });
    return { ok: false, reason: errorText(error) };
  }
  markSent(patch);
  return { ok: true, reason: '' };
}

async function runPush(): Promise<boolean> {
  if (!supabaseReady()) {
    settleWaiters(false);
    return false;
  }
  if (_pushInFlight) {
    
    _pushDirty = true;
    settleWaiters(false);
    return false;
  }
  if (!_serverStateLoaded) {
    retryPull();
    settleWaiters(false);
    return false;
  }
  _pushInFlight = true;
  let ok = false;
  try {
    const r = await writeState();
    ok = r.ok;
    if (ok) {
      _lastPushAt = Date.now();
      _failStreak = 0;
      _warned = false;
    } else {
      _failStreak++;
      _pushDirty = false;
      notifyPushFailed(r.reason);
      const delay = PUSH_BACKOFF_MS[Math.min(_failStreak - 1, PUSH_BACKOFF_MS.length - 1)];
      armPush(delay);
    }
  } catch (e) {
    safeCatch(e, 'sb-sync:push', { forceLog: false });
    _failStreak++;
    _pushDirty = false;
    notifyPushFailed(errorText(e));
    armPush(PUSH_BACKOFF_MS[Math.min(_failStreak - 1, PUSH_BACKOFF_MS.length - 1)]);
  } finally {
    _pushInFlight = false;
    settleWaiters(ok);
    if (_pushDirty) {
      _pushDirty = false;
      armPush(0);
    }
  }
  return ok;
}

export async function pushAppState(): Promise<boolean> {
  return runPush();
}

async function flushOnExit(): Promise<void> {
  try {
    if (!supabaseReady()) return;
    if (!_serverStateLoaded) return;
    const payload = serializeState({ withSecrets: false, forPersist: true }) as Record<string, unknown> | null;
    if (!payload) return;
    const patch = diffPayload(payload);
    if (!Object.keys(patch).length) return;
    const body = JSON.stringify({ p_patch: patch });
    if (body.length > 60000) return;
    const cfg = supabaseCfg();
    const sess = _session || (await readSession());
    if (!cfg || !sess || !sess.token) return;
    await fetchWithTimeout(
      cfg.url + '/rest/v1/rpc/app_state_patch',
      {
        method: 'POST',
        headers: {
          apikey: cfg.key,
          Authorization: 'Bearer ' + sess.token,
          'Content-Type': 'application/json',
        },
        body,
        keepalive: true,
      },
      8000,
    );
  } catch { /* noop */ }
}

try {
  registerFlushHook(function () {
    void flushOnExit();
  });
} catch { /* */ }

export type PullResult = 'server' | 'local' | 'none';

let _lastPullAttempt = 0;
const PULL_RETRY_MIN_MS = 8000;

function retryPull(): void {
  const now = Date.now();
  if (now - _lastPullAttempt < PULL_RETRY_MIN_MS) return;
  _lastPullAttempt = now;
  void pullAppState();
}

function safeOutbox(): QueueMsg[] {
  try {
    syncOutboxFromS();
    return getOutbox();
  } catch {
    return [];
  }
}

function safeInbox(): InboxMsg[] {
  try {
    syncInboxFromS();
    return getInbox();
  } catch {
    return [];
  }
}

function mergeQueues(localOut: QueueMsg[], localIn: InboxMsg[]): void {
  try {
    const srvOut = safeOutbox();
    const seenOut = new Set(srvOut.map((m) => String(m && m.id || '')));
    const extraOut = localOut.filter((m) => m && m.id && !seenOut.has(String(m.id)));
    if (extraOut.length) setOutboxSlice(srvOut.concat(extraOut));
  } catch (e) {
    safeCatch(e, 'sb-sync:merge', { forceLog: false });
  }
  try {
    const srvIn = safeInbox();
    const seenIn = new Set(srvIn.map((m) => String(m && m.id || '')));
    const extraIn = localIn.filter((m) => m && m.id && !seenIn.has(String(m.id)));
    if (extraIn.length) setInboxSlice(srvIn.concat(extraIn));
  } catch (e) {
    safeCatch(e, 'sb-sync:merge', { forceLog: false });
  }
}

export async function pullAppState(): Promise<PullResult> {
  try {
    if (!supabaseReady()) return 'none';
    _syncState = 'loading';
    const sb = supabase();
    const uid = await sessionUserId();
    if (!sb || !uid) {
      _syncState = 'error';
      return 'none';
    }
    const { data, error } = await sb.from('app_state').select('data,updated_at').eq('user_id', uid).maybeSingle();
    if (error) {
      safeCatch(error, 'sb-sync:pull', { forceLog: false });
      _syncState = 'error';
      
      try { toast('No se pudo descargar tu copia del servidor: no se está guardando nada. Reintento automático.', 'warn'); } catch { /* noop */ }
      return 'none';
    }
    const row = data as { data?: unknown; updated_at?: unknown } | null;
    if (!row || !row.data) {
      
      _serverStateLoaded = true;
      _syncState = 'ready';
      await runPush();
      return 'local';
    }
    
    const localOut = safeOutbox();
    const localIn = safeInbox();
    try {
      hydrateSnapshot(row.data);
    } catch (e) {
      safeCatch(e, 'sb-sync:hydrate', { forceLog: false });
      _syncState = 'error';
      try { toast('La copia del servidor llegó rota; conservo tu local', 'warn'); } catch { /* noop */ }
      return 'none';
    }
    mergeQueues(localOut, localIn);
    _serverStateLoaded = true;
    _syncState = 'ready';
    
    const serverData = row.data as Record<string, unknown>;
    _sentStr = {};
    for (const k of Object.keys(serverData)) _sentStr[k] = jsonOf(serverData[k]);
    return 'server';
  } catch (e) {
    safeCatch(e, 'sb-sync:pull', { forceLog: false });
    _syncState = 'error';
    try { toast('No se pudo descargar tu copia del servidor: no se está guardando nada. Reintento automático.', 'warn'); } catch { /* noop */ }
    return 'none';
  }
}

export function wipeSupabaseLocal(): void {
  try {
    if (!supabaseReady()) return;
    try { storeDel('mialike.state.v7'); } catch { /* noop */ }
    try { storeDel(keysKey()); } catch { /* noop */ }
  } catch { /* noop */ }
}
