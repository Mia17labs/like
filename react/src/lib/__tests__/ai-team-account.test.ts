import { describe, expect, it, vi } from 'vitest';
import { renameUserData, changeOwnPasswordData } from '../../lib/ai-team';

const seen = vi.hoisted(() => ({ updated: [] as Array<{ table: string; row: unknown; id: string }>, pass: '' as string }));

vi.mock('../../lib/supabase', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
    supabaseReady: () => true,
    supabase: () => ({
      from: (table: string) => ({
        update: (row: unknown) => ({
          eq: async (_col: string, id: string) => {
            seen.updated.push({ table, row, id });
            return { error: null };
          },
        }),
      }),
      auth: {
        updateUser: async (args: { password?: string }) => {
          seen.pass = String((args && args.password) || '');
          return { error: null };
        },
      },
    }),
  };
});

describe('camino feliz (Supabase simulado)', () => {
it('rename recorta a 80 y actualiza profiles', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
seen.updated.length = 0;
    const long = 'N' + 'o'.repeat(100);
    await expect(renameUserData('u2', long, { id: 'a1', admin: true })).resolves.toMatchObject({ ok: true });
expect(seen.updated).toEqual([{ table: 'profiles', row: { display: long.slice(0, 80) }, id: 'u2' }]);
  });
it('password llega a updateUser', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
seen.pass = '';
    await expect(changeOwnPasswordData('nueva-clave-1')).resolves.toMatchObject({ ok: true });
expect(seen.pass).toBe('nueva-clave-1');
  });
});
