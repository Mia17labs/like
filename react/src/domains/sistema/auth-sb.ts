import { addUserSlice, deleteUserSlice, getUsers, patchUserSlice, syncUsersFromS } from '../../store/slices/users';
import type { UserItem } from '../../store/slices/users';
import { setAiKeysSlice } from '../../store/slices/aiKeys';
import { setAuthSlice } from '../../store/slices/auth';
import { getConn, setConnSlice } from '../../store/slices/conn';
import { getAws, setAwsSlice } from '../../store/slices/aws';
import { getSmspool, setSmspoolSlice } from '../../store/slices/smspool';
import { getSmm, setSmmSlice } from '../../store/slices/misc-core';
import { redactAws as redactAwsDirect, redactConn as redactConnDirect, redactSmm as redactSmmDirect } from '../io/redact';
import { keysKey as keysKeyDirect } from '../../lib/persist';
import { setWorkModeSlice } from '../../store/slices/workMode';
import { supabase, supabaseReady } from '../../lib/supabase';
import { pullAppState } from '../../lib/supabase-sync';
import { refreshServerKeys } from '../../lib/ai-edge';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { auditServerFire as auditServerFireDirect } from '../../lib/audit-log';
import { refreshSelfRoleData as refreshSelfRoleDataDirect } from '../../lib/ai-team';
import { effectiveWorkModeData, ensureUserWorkModesData } from './auth-run';
import { autoConnectPlacesData } from './connect-places-auto';
import { setGateUiSlice as setGateUiSliceDirect } from '../../store/slices/gateUi';
import { resolveAct } from '../../lib/events';
import { toast as toastDirect } from '../../lib/dom';

export type SbLoginError = 'empty' | 'noready' | 'bad' | 'noenv' | 'unconfirmed' | 'timeout' | 'rate' | 'closed';

export interface SbLoginResult {
ok: boolean;
userId?: string;
error?: SbLoginError;
}

const SB_ROLES = ['admin', 'jefe', 'comercial', 'agent', 'viewer'];

const LAST_EMAIL_KEY = 'mialike.lastEmail';
const RESTORE_TIMEOUT_MS = 8000;
const FINALIZE_TIMEOUT_MS = 15000;
let _loginTimeoutMs = 25000;

export function __setLoginTimeoutForTests(ms: number): void {
  _loginTimeoutMs = ms;
}

export function rememberEmail(email?: unknown): void {
  try {
    const v = String(email || '').trim();
    if (!v) return;
    localStorage.setItem(LAST_EMAIL_KEY, v);
  } catch {
    /* sin storage: noop */
  }
}

export function lastEmail(): string {
  try {
    return String(localStorage.getItem(LAST_EMAIL_KEY) || '').trim();
  } catch {
    return '';
  }
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let t = 0 as unknown as ReturnType<typeof setTimeout>;
  return new Promise<T>((resolve, reject) => {
    t = setTimeout(() => reject(new Error('timeout')), ms);
    p.then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); },
    );
  });
}

export function sbRoleOf(raw?: unknown): string {
  const r = String(raw || '').trim();
  return SB_ROLES.indexOf(r) >= 0 ? r : 'comercial';
}

export function sbClassifySignIn(msg?: unknown): 'bad' | 'unconfirmed' | 'rate' | 'closed' {
  const m = String(msg || '');
  if (/confirm/i.test(m)) return 'unconfirmed';
  if (/rate.?limit|too many|over_request|only request this after/i.test(m)) return 'rate';
  if (/signup/i.test(m) && /not allowed|disable/i.test(m)) return 'closed';
  return 'bad';
}

function logActivityDirect(...a: unknown[]): void {
  try {
    const f = resolveAct('logActivity');
    if (typeof f === 'function') f(...a);
  } catch { /* sin admin: noop */ }
}

export async function loginSupabase(u: string, p: string, onPhase?: (s: string) => void): Promise<SbLoginResult> {
  const email = String(u || '').trim();
  const pass = String(p || '');
  if (!email || !pass) return { ok: false, error: 'empty' };
  if (!supabaseReady()) return { ok: false, error: 'noenv' };
  const sb = supabase();
  if (!sb) return { ok: false, error: 'noenv' };
  let userId = '';
  try {
    if (onPhase) { try { onPhase('Conectando…'); } catch { /* noop */ } }
    const { data, error } = await withTimeout(sb.auth.signInWithPassword({ email, password: pass }), _loginTimeoutMs);
    if (error || !data || !data.user) {
      const msg = (error && (error as { message?: unknown }).message) || '';
      return { ok: false, error: sbClassifySignIn(msg) };
    }
    userId = data.user.id;
  } catch (e) {
    if (e instanceof Error && e.message === 'timeout') return { ok: false, error: 'timeout' };
    return { ok: false, error: 'bad' };
  }
  let role = 'comercial';
  let display = email;
  try {
    let prof: { role: string; display: string } | null = null;
    try {
      prof = await withTimeout(readProfile(sb, userId), _loginTimeoutMs);
    } catch (e) {
      try { await sb.auth.signOut(); } catch { /* noop */ }
      if (e instanceof Error && e.message === 'timeout') return { ok: false, error: 'timeout' };
      return { ok: false, error: 'noready' };
    }
    if (!prof) {
      try { await sb.auth.signOut(); } catch { /* noop */ }
      return { ok: false, error: 'bad' };
    }
    role = prof.role;
    if (prof.display) display = prof.display;
  } catch {
    return { ok: false, error: 'bad' };
  }
  const done = await finalizeSbLogin(userId, email, role, display, onPhase);
  if (!done) return { ok: false, error: 'noready' };
  return { ok: true, userId };
}

export async function restoreSupabaseSession(): Promise<boolean> {
  try {
    if (!supabaseReady()) return false;
    const sb = supabase();
    if (!sb) return false;
    
    try {
      setGateUiSliceDirect({ restoring: true, phase: 'session' });
    } catch { /* noop */ }
    let userId = '';
    let email = '';
    try {
      const { data } = await withTimeout(sb.auth.getSession(), RESTORE_TIMEOUT_MS);
      const sess = data && data.session;
      if (!sess || !sess.user) return false;
      userId = sess.user.id;
      email = String((sess.user as { email?: unknown }).email || '');
    } catch (e) {
      safeCatchDirect(e, 'auth:restore');
      return false;
    }
    if (!userId) return false;
    let prof: { role: string; display: string } | null = null;
    try {
      prof = await withTimeout(readProfile(sb, userId), RESTORE_TIMEOUT_MS);
    } catch (e) {
      safeCatchDirect(e, 'auth:restore');
      try { await sb.auth.signOut(); } catch { /* noop */ }
      return false;
    }
    if (!prof) {
      try { await sb.auth.signOut(); } catch { /* noop */ }
      return false;
    }
    const ok = await finalizeSbLogin(userId, email, prof.role, prof.display || email);
    
    if (ok) {
      try {
        void refreshSelfRoleDataDirect();
      } catch { /* noop */ }
    }
    return ok;
  } catch (e) {
    safeCatchDirect(e, 'auth:restore');
    return false;
  }
}

let _watching = false;
let _inExternalSignOut = false;

export function watchSupabaseSession(onSignedOut: () => void): () => void {
  try {
    if (!supabaseReady()) return () => {};
    const sb = supabase();
    if (!sb || !sb.auth || typeof sb.auth.onAuthStateChange !== 'function') return () => {};
    if (_watching) return () => {};
    _watching = true;
    let unsub = () => {};
    let roleTimer: ReturnType<typeof setInterval> | null = null;
    const stopTimer = (): void => {
      try {
        if (roleTimer) clearInterval(roleTimer);
      } catch { /* noop */ }
      roleTimer = null;
    };
    try {
      const sub = sb.auth.onAuthStateChange((event: string) => {
        
        if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          try {
            void refreshSelfRoleDataDirect();
          } catch { /* noop */ }
          return;
        }
        if (event !== 'SIGNED_OUT') return;
        if (_inExternalSignOut) return;
        _inExternalSignOut = true;
        try {
          onSignedOut();
        } catch (e) {
          safeCatchDirect(e, 'auth:watch');
        } finally {
          _inExternalSignOut = false;
        }
      });
      const s = sub as { data?: { subscription?: { unsubscribe?: () => void } }; subscription?: { unsubscribe?: () => void } };
      const u = (s && s.data && s.data.subscription && s.data.subscription.unsubscribe) || (s && s.subscription && s.subscription.unsubscribe);
      if (typeof u === 'function') {
        const rawUnsub = (): void => { try { u(); } catch { /* noop */ } _watching = false; };
        unsub = () => { stopTimer(); rawUnsub(); };
      }
      
      try {
        roleTimer = setInterval(() => {
          try {
            void refreshSelfRoleDataDirect();
          } catch { /* noop */ }
        }, 900000);
      } catch { /* noop */ }
    } catch (e) {
      safeCatchDirect(e, 'auth:watch');
      _watching = false;
    }
    return unsub;
  } catch {
    return () => {};
  }
}

export function __resetSessionWatchForTests(): void {
  _watching = false;
  _inExternalSignOut = false;
}
async function finalizeSbLogin(userId: string, email: string, role: string, display: string, onPhase?: (s: string) => void): Promise<boolean> {
  try {
    syncUsersFromS();
    const users = getUsers() || [];
    const row = users.find((x) => x && x.id === userId);
    const patch: UserItem = { id: userId, name: display, email, role, active: true, login: email };
    if (!row) addUserSlice(patch);
    else patchUserSlice(userId, { name: display, email, role, active: true, login: email });
  } catch {
    return false;
  }
  try {
    logActivityDirect('Login', 'auth');
  } catch (e) {
    safeCatchDirect(e, 'auth');
  }
  try {
    setAuthSlice({ loggedIn: true, userId });
  } catch {
    return false;
  }
  
  try {
    auditServerFireDirect('auth', 'Sesión iniciada');
  } catch { /* noop */ }
  rememberEmail(email);
  
  if (onPhase) { try { onPhase('Descargando datos…'); } catch { /* noop */ } }
  
  try { setGateUiSliceDirect({ phase: 'data' }); } catch { /* noop */ }
  const pullP = (async () => {
      try {
        
        await withTimeout(pullAppState(), FINALIZE_TIMEOUT_MS);
      } catch (e) {
        safeCatchDirect(e, 'auth:pull');
        
        try { toastDirect('Tus datos tardan en descargarse: hasta que terminen no se guarda nada en el servidor. Reintento automático.', 'warn'); } catch { /* noop */ }
      }
    })();
  const refreshP = refreshServerKeys(true);
  await Promise.allSettled([
    pullP,
    (async () => {
      try {
        await withTimeout(refreshP, FINALIZE_TIMEOUT_MS);
      } catch (e) {
        safeCatchDirect(e, 'auth:srvkeys');
      }
    })(),
  ]);
  
  try {
    setAuthSlice({ loggedIn: true, userId });
  } catch { /* noop */ }
  try {
    syncUsersFromS();
    
    if (userId !== 'u-admin') {
      try { deleteUserSlice('u-admin'); } catch { /* noop */ }
    }
    if ((getUsers() || []).some((x) => x && x.id === userId)) {
      patchUserSlice(userId, { name: display, email, role, active: true, login: email });
    } else {
      addUserSlice({ id: userId, name: display, email, role, active: true, login: email });
    }
  } catch { /* noop: la identidad ya quedó asentada arriba */ }
  
  void (async () => {
    try {
      await pullP;
    } catch {
      /* noop */
    }
    try {
      await refreshP;
    } catch {
      /* noop */
    }
    try {
      autoConnectPlacesData();
    } catch (e) {
      safeCatchDirect(e, 'auth:places-auto');
    }
  })();
  try {
    ensureUserWorkModesData();
    setWorkModeSlice(effectiveWorkModeData());
  } catch {
    try { setWorkModeSlice('full'); } catch { /* noop */ }
  }
  
  try {
    purgeLocalSecretsData();
  } catch (e) {
    safeCatchDirect(e, 'auth:purge');
  }
  try {
    persistDebouncedDirect();
  } catch { /* noop */ }
  
  try { setGateUiSliceDirect({ phase: 'ready' }); } catch { /* noop */ }
  return true;
}

export function purgeLocalSecretsData(): void {
  try {
    setAiKeysSlice({});
  } catch { /* noop */ }
  try {
    setConnSlice(redactConnDirect(getConn()));
  } catch { /* noop */ }
  try {
    setAwsSlice(redactAwsDirect(getAws()));
  } catch { /* noop */ }
  try {
    const sp = getSmspool() || {};
    setSmspoolSlice(Object.assign({}, sp, { key: '' }));
  } catch { /* noop */ }
  
  try {
    setSmmSlice(redactSmmDirect(getSmm()));
  } catch { /* noop */ }
  try {
    localStorage.removeItem(keysKeyDirect());
  } catch { /* noop */ }
  try {
    localStorage.removeItem('mialike.rememberPw');
  } catch { /* noop */ }
  try {
    localStorage.removeItem('mialike.savedPw');
  } catch { /* noop */ }
}

async function readProfile(sb: NonNullable<ReturnType<typeof supabase>>, userId: string): Promise<{ role: string; display: string } | null> {
  const { data: prof, error: profErr } = await sb.from('profiles').select('role,display,active').eq('id', userId).maybeSingle();
  if (profErr) {
    safeCatchDirect(profErr, 'auth:profile');
    throw new Error('profile-error');
  }
  const row = prof as { role?: unknown; display?: unknown; active?: unknown } | null;
  if (!row || row.active === false) return null;
  const display = typeof row.display === 'string' && row.display ? row.display : '';
  return { role: sbRoleOf(row.role), display };
}

export async function logoutSupabase(): Promise<boolean> {
  
  try {
    auditServerFireDirect('auth', 'Sesión cerrada');
  } catch { /* noop */ }
  try {
    const sb = supabase();
    if (!sb) return true;
    const { error } = await sb.auth.signOut();
    if (error) {
      safeCatchDirect(error, 'auth');
      return false;
    }
    return true;
  } catch (e) {
    safeCatchDirect(e, 'auth');
    return false;
  }
}
