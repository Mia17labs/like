import { describe, expect, it, vi } from 'vitest';

const net = vi.hoisted(() => ({
  ready: true,
  rpcImpl: null as null | ((fn: string, args: unknown) => Promise<{ data: unknown; error: unknown }>),
}));

vi.mock('../../lib/supabase', () => ({
  supabaseReady: () => net.ready,
  supabaseCfg: () => ({ url: 'https://x.supabase.co', key: 'k' }),
  supabase: () => ({
    rpc: (fn: string, args: unknown) => (net.rpcImpl ? net.rpcImpl(fn, args) : Promise.resolve({ data: null, error: null })),
  }),
  __resetSupabaseForTests: () => {},
}));

import { consumeBackupGrant, requestBackupGrant } from '../backup-grant';

describe('grants', () => {
  it('emite grant: pide request_backup_grant con purpose+hash y devuelve hash', async () => {
    let seen: unknown = null;
    net.ready = true;
    net.rpcImpl = async (fn, args) => {
      seen = { fn, args };
      return { data: '2026-10-13T00:00:00Z', error: null };
    };
    const g = await requestBackupGrant('export');
    expect(g.ok).toBe(true);
    const s = seen as { fn: string; args: { p_purpose: string; p_token_hash: string } };
    expect(s.fn).toBe('request_backup_grant');
    expect(s.args.p_purpose).toBe('export');
    expect(String(s.args.p_token_hash).length).toBeGreaterThanOrEqual(32);
    if (g.ok) expect(g.hash).toBe(s.args.p_token_hash);
  });
  it('no-admin: la DB deniega (solo admin) y el front no emite nada', async () => {
    net.ready = true;
    net.rpcImpl = async () => ({ data: null, error: { message: 'solo admin' } });
    const g = await requestBackupGrant('import');
    expect(g).toEqual({ ok: false, code: 'solo-admin' });
  });
  it('sesión vieja: reauth_required → el front pide re-login', async () => {
    net.ready = true;
    net.rpcImpl = async () => ({ data: null, error: { message: 'reauth_required' } });
    const g = await requestBackupGrant('export');
    expect(g).toEqual({ ok: false, code: 'reauth' });
  });
  it('sin sesión: la DB deniega', async () => {
    net.ready = true;
    net.rpcImpl = async () => ({ data: null, error: { message: 'sin sesión' } });
    const g = await requestBackupGrant('export');
    expect(g).toEqual({ ok: false, code: 'sin-sesion' });
  });
  it('modo local (sin SB): no hay servidor que autorice → legacy', async () => {
    net.ready = false;
    const g = await requestBackupGrant('export');
    expect(g).toEqual({ ok: false, code: 'no-sb' });
  });
  it('consume: true marca usado; error jamás lanza', async () => {
    net.ready = true;
    net.rpcImpl = async (fn) => ({ data: fn === 'consume_backup_grant', error: null });
    expect(await consumeBackupGrant('h', 'export')).toBe(true);
    net.rpcImpl = async () => {
      throw new Error('red caída');
    };
    expect(await consumeBackupGrant('h', 'export')).toBe(false);
  });
});
