// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';

const holder = vi.hoisted(() => ({
  client: null as unknown,
  authCb: null as ((event: string) => void) | null,
  signOutCalls: 0,
}));

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => true,
  supabase: () => holder.client,
  __resetSupabaseForTests: () => {},
}));

vi.mock('../../../lib/ai-edge', () => ({
  refreshServerKeys: async () => ({}),
  subscribeServerKeys: () => () => {},
}));

import {
  __resetSessionWatchForTests,
  __setLoginTimeoutForTests,
  lastEmail,
  loginSupabase,
  purgeLocalSecretsData,
  rememberEmail,
  restoreSupabaseSession,
  watchSupabaseSession,
} from '../auth-sb';
import { __resetUsersForTests, getUsers } from '../../../store/slices/users';
import { __resetAuthForTests, getAuth } from '../../../store/slices/auth';
import { __resetWorkModeForTests } from '../../../store/slices/workMode';
import { getAiKeys, setAiKeySlice } from '../../../store/slices/aiKeys';
import { getConn, setConnSlice } from '../../../store/slices/conn';
import { getAws, setAwsSlice } from '../../../store/slices/aws';
import { getSmspool, setSmspoolSlice } from '../../../store/slices/smspool';
import { getSmm, setSmmSlice } from '../../../store/slices/misc-core';
import { getBiz } from '../../../store/slices/biz';

function fakeClient(opts: {
  session: { id: string; email: string } | null;
  profile: { role: string; display: string; active: boolean } | null;
  profileError?: boolean;
  appState?: Record<string, unknown> | null;
}) {
  holder.signOutCalls = 0;
  holder.authCb = null;
  let table = '';
  const chain: Record<string, (...a: never[]) => unknown> = {};
  chain.select = () => chain;
  chain.eq = () => chain;
  chain.maybeSingle = async () => {
    if (table === 'app_state' && opts.appState != null) {
      return { data: { data: opts.appState, updated_at: new Date().toISOString() }, error: null };
    }
    return (opts.profileError
      ? { data: null, error: new Error('RLS') }
      : { data: opts.profile, error: null });
  };
  chain.upsert = async () => ({ data: null, error: null });
  holder.client = {
    auth: {
      getSession: async () => ({
        data: { session: opts.session ? { user: { id: opts.session.id, email: opts.session.email } } : null },
        error: null,
      }),
      signInWithPassword: async () => (opts.session
        ? { data: { user: { id: opts.session.id, email: opts.session.email } }, error: null }
        : { data: { user: null }, error: new Error('bad') }),
      signOut: async () => { holder.signOutCalls++; return { error: null }; },
      onAuthStateChange: (cb: (event: string) => void) => {
        holder.authCb = cb;
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
    },
    from: (t: string) => { table = t; return chain; },
  };
}

function resetAll() {
  __resetUsersForTests([]);
  __resetAuthForTests({ loggedIn: false, userId: '' });
  __resetWorkModeForTests('full');
  __resetSessionWatchForTests();
  try { localStorage.clear(); } catch { /* noop */ }
}

afterEach(resetAll);

describe('auth-sb', () => {
  it('sin sesión no restaura ni toca slices', async () => {
    resetAll();
    fakeClient({ session: null, profile: null });
    await expect(restoreSupabaseSession()).resolves.toBe(false);
    expect(getAuth().loggedIn).toBe(false);
    expect(holder.signOutCalls).toBe(0);
  });
  it('sesión válida restaura login + rol + recuerda email', async () => {
    resetAll();
    fakeClient({ session: { id: 'u1', email: 'a@x.io' }, profile: { role: 'admin', display: 'Jefa', active: true } });
    await expect(restoreSupabaseSession()).resolves.toBe(true);
    expect(getAuth()).toMatchObject({ loggedIn: true, userId: 'u1' });
    expect(getUsers().find((u) => u.id === 'u1')?.role).toBe('admin');
    expect(lastEmail()).toBe('a@x.io');
  });
  it('perfil inactivo cierra y no restaura', async () => {
    resetAll();
    fakeClient({ session: { id: 'u1', email: 'a@x.io' }, profile: { role: 'admin', display: '', active: false } });
    await expect(restoreSupabaseSession()).resolves.toBe(false);
    expect(getAuth().loggedIn).toBe(false);
    expect(holder.signOutCalls).toBe(1);
  });
  it('error de perfil (RLS) no restaura y cierra', async () => {
    resetAll();
    fakeClient({ session: { id: 'u1', email: 'a@x.io' }, profile: null, profileError: true });
    await expect(restoreSupabaseSession()).resolves.toBe(false);
    expect(getAuth().loggedIn).toBe(false);
    expect(holder.signOutCalls).toBe(1);
  });
  it('login con clave sigue recordando email (refactor intacto)', async () => {
    resetAll();
    fakeClient({ session: { id: 'u9', email: 'c@x.io' }, profile: { role: 'comercial', display: '', active: true } });
    await expect(loginSupabase('c@x.io', 's3cr3t')).resolves.toMatchObject({ ok: true, userId: 'u9' });
    expect(lastEmail()).toBe('c@x.io');
  });
  it('login con snapshot del servidor NO termina con identidad u-admin (403 team-*)', async () => {
    resetAll();
    fakeClient({
      session: { id: 'u1', email: 'a@x.io' },
      profile: { role: 'comercial', display: 'Cele', active: true },
      appState: {
        biz: [{ id: 'b1', name: 'Bar Uno' }],
        users: [
          { id: 'u-admin', name: 'Administrador', email: 'admin@mialike.local', role: 'admin', active: true },
          { id: 'u1', name: 'Cele', email: 'a@x.io', role: 'comercial', active: true },
        ],
      },
    });
    await expect(loginSupabase('a@x.io', 's3cr3t')).resolves.toMatchObject({ ok: true, userId: 'u1' });
    
    expect(getAuth()).toMatchObject({ loggedIn: true, userId: 'u1' });
    expect(getAuth().userId).not.toBe('u-admin');
    const me = getUsers().find((u) => u.id === 'u1');
    expect(me?.role).toBe('comercial');
    expect(me?.active).toBe(true);
    
    expect(getBiz().some((b) => b.id === 'b1')).toBe(true);
    
    expect(getUsers().some((u) => u.id === 'u-admin')).toBe(false);
    expect(getUsers().map((u) => u.id)).toContain('u1');
  });
  it('rememberEmail ignora vacío y lastEmail sobrevive', () => {
    resetAll();
    rememberEmail('');
    expect(lastEmail()).toBe('');
    rememberEmail('  b@y.io ');
    expect(lastEmail()).toBe('b@y.io');
  });
  it('watch: SIGNED_OUT dispara cierre una vez', async () => {
    resetAll();
    fakeClient({ session: { id: 'u1', email: 'a@x.io' }, profile: { role: 'admin', display: '', active: true } });
    let calls = 0;
    const unsub = watchSupabaseSession(() => { calls++; });
    expect(typeof holder.authCb).toBe('function');
    holder.authCb?.('SIGNED_OUT');
    expect(calls).toBe(1);
    unsub();
  });
  it('watch: segunda suscripción sin unsub se ignora', () => {
    resetAll();
    fakeClient({ session: null, profile: null });
    let calls = 0;
    watchSupabaseSession(() => { calls++; });
    const first = holder.authCb;
    watchSupabaseSession(() => { calls += 10; });
    expect(holder.authCb).toBe(first);
    holder.authCb?.('TOKEN_REFRESHED');
    expect(calls).toBe(0);
    holder.authCb?.('SIGNED_OUT');
    expect(calls).toBe(1);
  });
  it('la purga borra secretos locales y claves viejas', () => {
    resetAll();
    setAiKeySlice('openrouter', 'sk-x');
    setConnSlice({ places: 'k-places', customBaseUrl: 'https://x.com/v1' });
    setAwsSlice({ accessKey: 'AK', secretKey: 'SK', region: 'eu-south-2' });
    setSmspoolSlice({ key: 'sms-k' });
    setSmmSlice({ providers: [{ id: 'p1', url: 'https://smm.example', key: 'smm-k' }] } as never);
    localStorage.setItem('mialike.keys.v7', JSON.stringify({ openrouter: 'sk-x' }));
    localStorage.setItem('mialike.savedPw', 's3cr3t');
    localStorage.setItem('mialike.rememberPw', '1');
    purgeLocalSecretsData();
    expect(getAiKeys()).toEqual({});
    expect(getConn().places).toBe('');
    expect(getConn().customBaseUrl).toBe('https://x.com/v1');
    expect(getAws().accessKey).toBe('');
    expect(getAws().region).toBe('eu-south-2');
    expect(getSmspool().key).toBe('');
    expect(((getSmm() as { providers?: Array<{ key?: string }> }).providers || [])[0].key).toBe('');
    expect(localStorage.getItem('mialike.keys.v7')).toBeNull();
    expect(localStorage.getItem('mialike.savedPw')).toBeNull();
    expect(localStorage.getItem('mialike.rememberPw')).toBeNull();
  });
  it('signIn colgado devuelve timeout honesto', async () => {
    resetAll();
    __setLoginTimeoutForTests(30);
    try {
      holder.signOutCalls = 0;
      holder.authCb = null;
      const chain: Record<string, (...a: never[]) => unknown> = {};
      chain.select = () => chain;
      chain.eq = () => chain;
      chain.maybeSingle = async () => ({ data: null, error: null });
      chain.upsert = async () => ({ data: null, error: null });
      holder.client = {
        auth: {
          getSession: async () => ({ data: { session: null }, error: null }),
          signInWithPassword: () => new Promise(() => {}),
          signOut: async () => { holder.signOutCalls++; return { error: null }; },
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
        },
        from: () => chain,
      };
      await expect(loginSupabase('c@x.io', 's3cr3t')).resolves.toMatchObject({ ok: false, error: 'timeout' });
    } finally {
      __setLoginTimeoutForTests(25000);
    }
  });
});
