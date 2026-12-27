import { afterEach, describe, expect, it, vi } from 'vitest';
import { __resetSupabaseForTests, supabase, supabaseCfg, supabaseReady } from '../supabase';

afterEach(() => {
  vi.unstubAllEnvs();
  __resetSupabaseForTests();
});

describe('supabase client (SB1)', () => {
it('sin env devuelve null honesto, sin crash', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    expect(supabaseCfg()).toBeNull();
    expect(supabaseReady()).toBe(false);
    expect(supabase()).toBeNull();
  });
it('con env construye singleton sin red', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_test');
    const cfg = supabaseCfg();
    expect(cfg && cfg.url).toBe('https://example.supabase.co');
    expect(supabaseReady()).toBe(true);
    const a = supabase();
    const b = supabase();
    expect(a).not.toBeNull();
    expect(b).toBe(a);
  });
});
