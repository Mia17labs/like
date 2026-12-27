import { afterEach, describe, expect, it, vi } from 'vitest';
import { __resetSupabaseForTests } from '../../../lib/supabase';
import { loginSupabase, sbClassifySignIn, sbRoleOf } from '../auth-sb';

afterEach(() => {
  vi.unstubAllEnvs();
  __resetSupabaseForTests();
});

describe('auth-sb (SB2)', () => {
it('sbRoleOf solo acepta roles conocidos', () => {
    expect(sbRoleOf('admin')).toBe('admin');
    expect(sbRoleOf('jefe')).toBe('jefe');
    expect(sbRoleOf('viewer')).toBe('viewer');
    expect(sbRoleOf('root')).toBe('comercial');
    expect(sbRoleOf('')).toBe('comercial');
  });
it('sin env devuelve noenv honesto', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    await expect(loginSupabase('a@b.com', 'x')).resolves.toMatchObject({ ok: false, error: 'noenv' });
  });
it('vacío devuelve empty sin red', async () => {
    await expect(loginSupabase('', '')).resolves.toMatchObject({ ok: false, error: 'empty' });
  });
it('clasifica email sin confirmar', () => {
    expect(sbClassifySignIn('Email not confirmed')).toBe('unconfirmed');
    expect(sbClassifySignIn('Invalid login credentials')).toBe('bad');
  });
it('SESCAD · clasifica límite de intentos y registro cerrado', () => {
    expect(sbClassifySignIn('Request rate limit reached')).toBe('rate');
    expect(sbClassifySignIn('You can only request this after 60 seconds')).toBe('rate');
    expect(sbClassifySignIn('Too many requests')).toBe('rate');
    expect(sbClassifySignIn('Signups not allowed for this instance')).toBe('closed');
    expect(sbClassifySignIn('Signups are disabled for this instance')).toBe('closed');
  });
});
