import { afterEach, describe, expect, it, vi } from 'vitest';
import { __resetSupabaseForTests } from '../supabase';
import { pullAppState, pushAppState, pushAppStateDebounced, wipeSupabaseLocal } from '../supabase-sync';

const seenPull = vi.hoisted(() => ({ toasts: [] as string[] }));
vi.mock('../dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seenPull.toasts.push(String(msg)); } };
});
vi.mock('../supabase', async (importOriginal) => {
  const m: any = await importOriginal();
  const fake = () => ({
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }) },
    from: () => { throw new Error('red'); },
  });
  return { ...m, supabaseReady: () => true, supabase: fake };
});

afterEach(() => {
  vi.unstubAllEnvs();
  __resetSupabaseForTests();
});

describe('supabase-sync (SB3a)', () => {
it('sin env no toca red y devuelve honesto', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    await expect(pushAppState()).resolves.toBe(false);
    await expect(pullAppState()).resolves.toBe('none');
    expect(() => pushAppStateDebounced()).not.toThrow();
    expect(() => wipeSupabaseLocal()).not.toThrow();
  });
it('error de red avisa con toast y devuelve none', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
seenPull.toasts.length = 0;
    await expect(pullAppState()).resolves.toBe('none');
expect(seenPull.toasts.join('|')).toContain('servidor');
  });
});
