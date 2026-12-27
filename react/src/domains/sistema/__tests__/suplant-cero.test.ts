import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => true,
  supabaseCfg: () => ({ url: 'https://x.supabase.co', key: 'k' }),
  supabase: () => null,
  __resetSupabaseForTests: () => {},
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m = (await importOriginal()) as Record<string, unknown>;
  return { ...m, toast: vi.fn() };
});

import { switchUserTo } from '../admin-run';
import { __resetAuthForTests, getAuth, setAuthSlice } from '../../../store/slices/auth';

describe('en SB', () => {
  beforeEach(() => {
    __resetAuthForTests();
    setAuthSlice({ userId: 'a1' } as never);
  });
  it('rechaza el cambio y conserva userId', () => {
    expect(switchUserTo('c1')).toMatchObject({ ok: false });
    expect(getAuth().userId).toBe('a1');
  });
});
