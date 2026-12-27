import { afterEach, describe, expect, it, vi } from 'vitest';
import { __resetSupabaseForTests } from '../supabase';
import {
  __resetAiEdgeForTests,
  chatViaEdge,
  deleteServerKey,
  hasServerKey,
  isServerProvider,
  refreshServerKeys,
  saveServerKey,
} from '../ai-edge';

afterEach(() => {
  vi.unstubAllEnvs();
  __resetSupabaseForTests();
  __resetAiEdgeForTests();
});

describe('ai-edge (SB3b)', () => {
it('sin env no hay claves ni red', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    expect(hasServerKey('openrouter')).toBe(false);
    await expect(refreshServerKeys(true)).resolves.toEqual({});
    await expect(saveServerKey('openrouter', 'sk-or-v1-xxx12345')).resolves.toMatchObject({ ok: false });
    await expect(deleteServerKey('openrouter')).resolves.toMatchObject({ ok: false });
    await expect(chatViaEdge('openrouter', 'm', 's', [], 10, 0.5)).rejects.toThrow();
  });
it('rechaza proveedor fuera de lista y clave corta sin red', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_test');
    await expect(saveServerKey('nope', 'sk-12345678')).resolves.toMatchObject({ ok: false });
    await expect(saveServerKey('openrouter', 'corta')).resolves.toMatchObject({ ok: false });
  });
it('isServerProvider distingue Vault de local', () => {
    expect(isServerProvider('openrouter')).toBe(true);
    expect(isServerProvider('google')).toBe(true);
    expect(isServerProvider('gemini')).toBe(true);
    expect(isServerProvider('places')).toBe(false);
    expect(isServerProvider('orcarouter')).toBe(false);
    expect(isServerProvider('')).toBe(false);
  });
});
