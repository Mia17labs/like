import { afterEach, describe, expect, it, vi } from 'vitest';

const net = vi.hoisted(() => ({
  token: 'TOK',
  list: [] as string[],
  calls: 0,
}));

vi.mock('../../lib/supabase', () => ({
  supabaseReady: () => true,
  supabaseCfg: () => ({ url: 'https://x.supabase.co', key: 'k' }),
  supabase: () => ({
    auth: { getSession: async () => ({ data: { session: { access_token: net.token } }, error: null }) },
  }),
  __resetSupabaseForTests: () => {},
}));

import {
  __resetAiEdgeForTests,
  hasServerKey,
  listServerKeys,
  refreshServerKeys,
} from '../ai-edge';

function fakeFetch() {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url: unknown, opts: unknown) => {
    net.calls++;
    const body = JSON.parse(String((opts as { body?: unknown }).body || '{}'));
    if (body.action === 'list-keys') return new Response(JSON.stringify({ ok: true, providers: net.list }), { status: 200 });
    if (body.action === 'get-keys') {
      return new Response(JSON.stringify({ ok: false, error: 'retirado' }), { status: 410 });
    }
    if (body.action === 'has-key') {
      const p = String(body.provider || '');
      return new Response(JSON.stringify({ ok: true, has: net.list.indexOf(p) >= 0 }), { status: 200 });
    }
    return new Response(JSON.stringify({ ok: false }), { status: 200 });
  });
}

function resetAll() {
  __resetAiEdgeForTests();
  net.list = [];
  net.calls = 0;
  vi.restoreAllMocks();
}

afterEach(resetAll);

describe('ai-edge', () => {
  it('listServerKeys filtra ids raros', async () => {
    resetAll();
    fakeFetch();
    net.list = [];
    await expect(listServerKeys()).resolves.toEqual([]);
    expect(net.calls).toBe(1);
  });
  it('presencia sin valores (get-keys retirado con 410)', async () => {
    resetAll();
    fakeFetch();
    net.list = ['places', 'hunter'];
    const m = await refreshServerKeys(true);
    expect(m.places).toBe(true);
    expect(m.hunter).toBe(true);
    expect(hasServerKey('places')).toBe(true);
    expect(hasServerKey('xxx')).toBe(false);
  });
  it('los refreshes concurrentes comparten UN vuelo (4 llamadas Edge, no N×4)', async () => {
    resetAll();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url: unknown, opts: unknown) => {
      net.calls++;
      
      await new Promise((r) => setTimeout(r, 15));
      const body = JSON.parse(String((opts as { body?: unknown }).body || '{}'));
      if (body.action === 'list-keys') return new Response(JSON.stringify({ ok: true, providers: ['places'] }), { status: 200 });
      return new Response(JSON.stringify({ ok: true, has: false }), { status: 200 });
    });
    const flights = Array.from({ length: 12 }, () => refreshServerKeys());
    const res = await Promise.all(flights);
    
    expect(net.calls).toBe(4);
    
    expect(res[0]).toBe(res[11]);
    expect(res[0].places).toBe(true);
  });
});
