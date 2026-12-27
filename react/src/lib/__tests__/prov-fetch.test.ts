import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const net = vi.hoisted(() => ({
  calls: [] as Array<{ action?: unknown; provider?: unknown; path?: unknown }>,
  urls: [] as string[],
  mode: 'ok' as 'ok' | 'sin-clave' | 'vieja',
}));

vi.mock('../../lib/supabase', () => ({
  supabaseReady: () => true,
  supabaseCfg: () => ({ url: 'https://x.supabase.co', key: 'k' }),
  supabase: () => ({
    auth: { getSession: async () => ({ data: { session: { access_token: 'TOK' } }, error: null }) },
  }),
  __resetSupabaseForTests: () => {},
}));

vi.mock('../models-base', async (importOriginal) => {
  const m = await importOriginal() as Record<string, unknown>;
  return { ...m, toast: vi.fn() };
});

function fakeFetch() {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url: unknown, opts: unknown) => {
    const body = JSON.parse(String((opts as { body?: unknown }).body || '{}')) as { action?: unknown; provider?: unknown; path?: unknown };
    net.calls.push(body);
    net.urls.push(String(url || ''));
    if (net.mode === 'sin-clave') return new Response(JSON.stringify({ ok: false, error: 'sin-clave' }), { status: 404 });
    if (net.mode === 'vieja') return new Response(JSON.stringify({ ok: false, error: 'acción' }), { status: 400 });
    if (body.action === 'prov-fetch') {
      return new Response(JSON.stringify({ ok: true, status: 200, data: { data: [{ id: 'm/a', name: 'A', pricing: { prompt: '0', completion: '0' } }] } }), { status: 200 });
    }
    return new Response(JSON.stringify({ ok: false, error: 'acción' }), { status: 400 });
  });
}

import { __resetAiEdgeForTests } from '../ai-edge';
import { chatViaProv, listModelsServer, parseOpenAIChat, provFetch, provJson, sbOn } from '../prov-fetch';

beforeEach(() => {
  vi.clearAllMocks();
  __resetAiEdgeForTests();
  net.calls = [];
  net.mode = 'ok';
  fakeFetch();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('proxy genérico en SB', () => {
  it('sbOn true con supabase listo', () => {
    expect(sbOn()).toBe(true);
  });
  it('provFetch manda action+provider+path y devuelve data', async () => {
    const r = await provFetch({ provider: 'foursquare', path: '/v3/places/search', query: { q: 'x' } });
    expect(r.status).toBe(200);
    expect(net.calls[0]).toMatchObject({ action: 'prov-fetch', provider: 'foursquare', path: '/v3/places/search' });
  });
  it('prov-fetch va a ai-proxy (nunca a ai-chat)', async () => {
    net.urls = [];
    await provFetch({ provider: 'foursquare', path: '/v3/places/search', query: { q: 'x' } });
    expect(net.urls.length).toBeGreaterThan(0);
    for (const u of net.urls) expect(u).toMatch(/\/functions\/v1\/ai-proxy$/);
  });
  it('sin-clave viaja como Error honesto', async () => {
    net.mode = 'sin-clave';
    await expect(provFetch({ provider: 'yelp', path: '/v3/x' })).rejects.toThrow('sin-clave');
  });
  it('Edge vieja avisa actualizar', async () => {
    net.mode = 'vieja';
    await expect(provJson({ provider: 'yelp', path: '/v3/x' })).rejects.toThrow('edge-vieja');
  });
  it('listModelsServer extrae data/models', async () => {
    const l = await listModelsServer('orcarouter', '/v1/models');
    expect(l.length).toBe(1);
  });
  it('parseOpenAIChat extrae choices', () => {
    expect(parseOpenAIChat({ choices: [{ message: { content: 'hola' } }] })).toBe('hola');
    expect(parseOpenAIChat({})).toBe('');
  });
  it('chatViaProv falla honesto sin texto', async () => {
    net.mode = 'sin-clave';
    await expect(chatViaProv('qwen', '/p', {}, parseOpenAIChat)).rejects.toThrow('sin-clave');
  });
});
