import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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

import { pullAppState, pushAppState, serverStateLoaded, syncState, __resetSupabaseSyncForTests } from '../supabase-sync';
import { pushOutboxMsgSlice, getOutbox, __resetOutboxForTests } from '../../store/slices/outbox';

function resetAll() {
  __resetSupabaseSyncForTests();
  __resetOutboxForTests();
  sbx.row = null;
  sbx.error = null;
  sbx.pushError = null;
  sbx.rpcError = null;
  sbx.rpcHang = false;
  sbx.pushes = [];
  sbx.rpcs = [];
  sbx.hydrated = [];
  sbx.toasts = [];
}

const SERVER_ROW = { data: { schemaVersion: 9, biz: [], outbox: [], inbox: [] }, updated_at: '2020-01-01T00:00:00.000Z' };

describe('en Supabase manda el servidor', () => {
  beforeEach(() => {
    resetAll();
  });
  afterEach(() => {
    resetAll();
  });

  it('con copia en el servidor: hidrata SIEMPRE (aunque el local sea más nuevo)', async () => {
    const serverData = { schemaVersion: 9, biz: [{ id: 'b-del-servidor' }], exportedAt: '2020-01-01T00:00:00.000Z' };
    sbx.row = { data: serverData, updated_at: '2020-01-01T00:00:00.000Z' };
    const r = await pullAppState();
    expect(r).toBe('server');
    expect(sbx.hydrated.length).toBe(1);
    expect(sbx.hydrated[0]).toBe(serverData);
    expect(serverStateLoaded()).toBe(true);
    expect(syncState()).toBe('ready');
  });

  it('sin fila en el servidor (usuario nuevo): sube el estado una vez y sigue el servidor', async () => {
    sbx.row = null;
    const r = await pullAppState();
    expect(r).toBe('local');
    expect(sbx.rpcs.length + sbx.pushes.length).toBe(1);
    expect(serverStateLoaded()).toBe(true);
  });

  it('NO sube nada antes de hidratar (no pisa la copia buena del servidor)', async () => {
    const ok = await pushAppState();
    expect(ok).toBe(false);
    expect(sbx.rpcs.length).toBe(0);
    expect(sbx.pushes.length).toBe(0);
  });

  it('pull fallido: no hidrata y no sube nada (queda bloqueado, no destructive)', async () => {
    sbx.error = { message: 'red' };
    const r = await pullAppState();
    expect(r).toBe('none');
    expect(sbx.hydrated.length).toBe(0);
    expect(syncState()).toBe('error');
    const ok = await pushAppState();
    expect(ok).toBe(false);
    expect(sbx.rpcs.length).toBe(0);
    expect(sbx.pushes.length).toBe(0);
  });
});

describe('la salida registrada no se pierde', () => {
  beforeEach(() => {
    resetAll();
  });
  afterEach(() => {
    resetAll();
  });

  it('lo registrado en la sesión sobrevive a la descarga del servidor', async () => {
    pushOutboxMsgSlice({ id: 'o-nuevo', ts: Date.now(), biz: 'Bar Luz', bizId: 'b9', label: 'Diagnóstico por WhatsApp', channel: 'WhatsApp', status: 'Abierto' });
    sbx.row = {
      data: { schemaVersion: 9, biz: [], outbox: [{ id: 'o-viejo', ts: 1, biz: 'Café Luz', bizId: 'b1' }] },
      updated_at: '2020-01-01T00:00:00.000Z',
    };
    const r = await pullAppState();
    expect(r).toBe('server');
    const ids = getOutbox().map((m) => String(m.id));
    expect(ids).toContain('o-nuevo');
    expect(ids).toContain('o-viejo');
  });
});

describe('se envía solo lo que cambia', () => {
  beforeEach(() => {
    resetAll();
  });
  afterEach(() => {
    resetAll();
  });

  it('el parche lleva solo los bloques modificados (no el estado entero)', async () => {
    sbx.row = SERVER_ROW;
    await pullAppState();
    await pushAppState();
    sbx.rpcs = [];
    pushOutboxMsgSlice({ id: 'o-1', ts: 1, biz: 'X', bizId: 'b1' });
    const ok = await pushAppState();
    expect(ok).toBe(true);
    expect(sbx.rpcs.length).toBe(1);
    expect(sbx.rpcs[0].fn).toBe('app_state_patch');
    const keys = Object.keys(sbx.rpcs[0].patch);
    expect(keys).toContain('outbox');
    expect(keys).not.toContain('biz');
  });

  it('si el RPC no está (schema sin aplicar), guarda el estado completo', async () => {
    sbx.row = SERVER_ROW;
    sbx.rpcError = { code: 'PGRST202', message: 'función no encontrada' };
    await pullAppState();
    const ok = await pushAppState();
    expect(ok).toBe(true);
    expect(sbx.rpcs.length).toBe(1);
    expect(sbx.pushes.length).toBe(1);
  });

  it('subida fallida: avisa UNA vez por episodio (nunca en bucle)', async () => {
    sbx.row = SERVER_ROW;
    await pullAppState();
    pushOutboxMsgSlice({ id: 'o-x', ts: 2, biz: 'X', bizId: 'b1' });
    sbx.rpcError = { code: '57014', message: 'canceling statement due to statement timeout' };
    const ok1 = await pushAppState();
    expect(ok1).toBe(false);
    expect(sbx.toasts.length).toBe(1);
    expect(sbx.toasts[0]).toContain('No se pudo guardar en el servidor');
    const ok2 = await pushAppState();
    expect(ok2).toBe(false);
    
    expect(sbx.toasts.length).toBe(1);
  });

  it('una escritura a la vez: la segunda no se solapa (marca pendiente)', async () => {
    sbx.row = SERVER_ROW;
    await pullAppState();
    pushOutboxMsgSlice({ id: 'o-y', ts: 3, biz: 'Y', bizId: 'b2' });
    sbx.rpcHang = true;
    const p1 = pushAppState();
    const p2 = pushAppState();
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1).toBe(true);
    expect(r2).toBe(false);
    expect(sbx.rpcs.length).toBe(1);
  });
});
