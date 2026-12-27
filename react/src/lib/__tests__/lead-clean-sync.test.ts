import { beforeEach, describe, expect, it, vi } from 'vitest';

const sbx = vi.hoisted(() => ({
  row: null as { data?: unknown; updated_at?: string } | null,
  error: null as { message?: string } | null,
  pushError: null as { message?: string } | null,
  rpcError: null as { code?: string; message?: string } | null,
  rpcHang: false,
  pushes: [] as unknown[],
  rpcs: [] as { fn: string; patch: Record<string, unknown> }[],
  hydrated: [] as unknown[],
  toasts: [] as string[],
}));

vi.mock('../supabase', () => ({
  supabaseReady: () => true,
  supabaseCfg: () => ({ url: 'https://x.supabase.co', key: 'k' }),
  supabase: () => ({
    auth: { getSession: async () => ({ data: { session: { access_token: 'TOK', user: { id: 'U1' } } }, error: null }) },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: sbx.row, error: sbx.error }),
        }),
      }),
      upsert: async (payload: unknown) => {
        if (sbx.pushError) return { error: sbx.pushError };
        sbx.pushes.push(payload);
        return { error: null };
      },
    }),
    rpc: async (fn: string, args: { p_patch: Record<string, unknown> }) => {
      sbx.rpcs.push({ fn, patch: args.p_patch });
      if (sbx.rpcHang) {
        await new Promise((r) => setTimeout(r, 50));
      }
      if (sbx.rpcError) return { data: null, error: sbx.rpcError };
      return { data: null, error: null };
    },
  }),
  __resetSupabaseForTests: () => {},
}));

vi.mock('../dom', async (importOriginal) => {
  const m = await importOriginal<Record<string, unknown>>();
  return {
    ...m,
    toast: (msg: string) => {
      sbx.toasts.push(String(msg));
    },
  };
});

vi.mock('../persist', async (importOriginal) => {
  const m = await importOriginal<Record<string, unknown>>();
  return {
    ...m,
    hydrateSnapshot: (d: unknown) => {
      sbx.hydrated.push(d);
      const real = m.hydrateSnapshot as (x: unknown) => void;
      real(d);
    },
  };
});

import { pullAppState, pushAppState, __resetSupabaseSyncForTests } from '../supabase-sync';
import { snapState } from '../../core/state';
import { getBiz } from '../../store/slices/biz';
import { cleanLeads } from '../../domains/intel/lead-clean';

const FIVE = [
  { id: 'b1', name: 'A', stage: 'nuevo', phone: '1' },
  { id: 'b2', name: 'B', stage: 'propuesta' },
  { id: 'b3', name: 'C', stage: 'propuesta' },
  { id: 'b4', name: 'D', stage: 'propuesta' },
  { id: 'b5', name: 'E', stage: 'perdido' },
];

describe('el borrado viaja al servidor (modo Supabase)', () => {
  beforeEach(() => {
    __resetSupabaseSyncForTests();
    sbx.row = { data: { schemaVersion: 9, biz: FIVE.map((b) => ({ ...b })), outbox: [], inbox: [] }, updated_at: '2026-10-22T00:00:00.000Z' };
    sbx.rpcs = [];
    sbx.toasts = [];
    (globalThis as { confirm?: () => boolean }).confirm = () => true;
  });

  it('cleanLeads("lost") deja 4 en S y el parche lleva el bloque biz', async () => {
    expect(await pullAppState()).toBe('server');
    expect(snapState()?.biz?.length).toBe(5);
    expect(cleanLeads('lost')).toBe(1);
    expect(getBiz().length).toBe(4);
    expect(snapState()?.biz?.length).toBe(4);
    await new Promise((r) => setTimeout(r, 400));
    expect(await pushAppState()).toBe(true);
    const withBiz = sbx.rpcs.filter((r) => Array.isArray(r.patch.biz));
    expect(withBiz.length).toBeGreaterThan(0);
    expect((withBiz[withBiz.length - 1].patch.biz as unknown[]).length).toBe(4);
  });

  it('con la descarga del servidor aún pendiente no borra (el pull lo pisaría) y lo dice', async () => {
    
    const { hydrateSnapshot } = await import('../persist');
    hydrateSnapshot({ schemaVersion: 9, biz: FIVE.map((b) => ({ ...b })), outbox: [], inbox: [] });
    expect(cleanLeads('lost')).toBe(0);
    expect(getBiz().length).toBe(5);
    expect(snapState()?.biz?.length).toBe(5);
    expect(sbx.toasts.join(' ')).toMatch(/descargando/i);
    expect(sbx.toasts.join(' ')).not.toMatch(/quitados/);
  });

  it('el borrado se guarda ya (sin debounce) y el aviso confirma el servidor', async () => {
    expect(await pullAppState()).toBe('server');
    expect(cleanLeads('uncontacted')).toBe(1);
    await new Promise((r) => setTimeout(r, 1300));
    const last = [...sbx.rpcs].reverse().find((r) => Array.isArray(r.patch.biz));
    expect((last?.patch.biz as unknown[]).length).toBe(4);
    expect(sbx.toasts.join(' ')).toContain('1 leads quitados y guardados');
  });
});
