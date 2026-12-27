import { describe, expect, it, vi, beforeEach } from 'vitest';

const stub = vi.hoisted(() => ({
fwt: null as null | ((...a: any[]) => any),
netErrImpl: null as null | ((...a: any[]) => any),
toastImpl: null as null | ((...a: any[]) => any),
readyImpl: null as null | ((...a: any[]) => any),
mediaGen: null as null | ((...a: any[]) => any),
geoKey: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/utils', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
fetchWithTimeout: (...a: any[]) => (stub.fwt ? stub.fwt(...a) : m.fetchWithTimeout(...a)),
netErr: (...a: any[]) => (stub.netErrImpl ? stub.netErrImpl(...a) : m.netErr(...a)),
  };
});
vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (...a: any[]) => { if (stub.toastImpl) stub.toastImpl(...a); } };
});

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));

const aip = vi.hoisted(() => ({ rows: [] as any[] }));
function setAip(rows: any[]) { aip.rows.length = 0; aip.rows.push(...rows); }
vi.mock('../../../core/catalog', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, AIP: aip.rows };
});
vi.mock('../iaview', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, isProviderReady: (...a: any[]) => (stub.readyImpl ? stub.readyImpl(...a) : m.isProviderReady(...a)) };
});
vi.mock('../../sistema/connect-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, geoPlacesKeyData: (...a: any[]) => (stub.geoKey ? stub.geoKey(...a) : m.geoPlacesKeyData(...a)) };
});
import {
keyOfData, isProviderReadyData, anyAiProviderReadyData, googleGeminiKeyData,
modelDisplayNameData, apiModelIdData, callAIData,
opencodeCfgData, opencodeReadyData, opencodeHeadersData, opencodeTestData,
opencodeChatData, termOpenCodeSendData,
mistralApiBaseData, mistralQuotaOfData, toggleMistralEuData,
mistralProbeModelData, detectMistralModelsData,
modelTierData, modelSupportsEffortData, puterReadyData, togglePuterData,
togglePollinationsData, testPollinationsData, testMediaProviderData, puterSignInData, testPuterData,
saveAwsData, detectBedrockModelsData, testGoogleKeyData, testGeminiKeyData,
geminiQuotaOfData, geminiProbeModelData, detectGeminiModelsData,
setRoutingData, saveKeyData, pickTranslateModelData, aiTranslateTextData,
saveExtKeyData, detectExtModelsData, testExtKeyData,
} from '../ai-run';
import { __resetAiKeysForTests } from '../../../store/slices/aiKeys';

import { __resetRadarForTests } from '../../../store/slices/radar';
import { __resetConnForTests } from '../../../store/slices/conn';
import { __resetTermForTests } from '../../../store/slices/term';
import { seedS } from '../../../store/testSeed';

import { registerAct } from '../../../lib/events';
import { accessKeyForData } from '../../../lib/access';

function resetAll() {
stub.fwt = null; stub.netErrImpl = null; stub.toastImpl = null;
stub.readyImpl = null; stub.mediaGen = null; stub.geoKey = null;
  for (const k of ['S', 'WC', 'toast', 'persist', 'persistKeys', 'safeCatch',
'isAdmin', 'puter', 'fetchWithTimeout', 'modFetch', 'awsSigV4', 'netErr',
'mistralApiBase', 'isVideoModel', 'isImageModel', 'isProviderReady',
'modelTier', 'mistralQuotaOf', 'geminiQuotaOf', 'renderAI', 'renderAICost',
'renderWebs', 'renderConnectView', 'renderMedia', 'renderTerm',
'renderMediaCatalog', 'renderTermModelSel', 'termRenderPlusModels',
'ensureMediaProviderModels', 'mediaGenPollinations', 'mediaTestProvider',
'refreshMediaModels', 'testPuter', 'registerBedrockModels',
'registerGeminiModels', 'syncPuterModels', 'syncApiGateUI', 'closeApiGate',
'syncOpenCodeZenModels', 'testExtKey', 'renderConnectView', 'geoPlacesKey',
'googleSearchNearby', 'detectGeminiModels', 'langLabel', 'btoa',
'GEMINI_FREE_PREF', 'CITIES', 'BEDROCK_FALLBACK', 'MIALIKE']) {
    delete (globalThis as any)[k];
  }
registerAct('mediaGenPollinations', (...a: unknown[]) => (stub.mediaGen ? stub.mediaGen(...a) : Promise.resolve(null)));
seedS({});
setAip([]);
__resetAiKeysForTests({} as any);
__resetConnForTests({} as any);
__resetTermForTests({} as any);
}

const P = (id: string, prov = 'openai', comp = 'OpenAI', label = '', tier = 'userpays') =>
  [id, prov, comp, label || id, 0, 0, 'k', tier];

beforeEach(resetAll);

describe('claves/ready', () => {
it('keyOf por slices, globalKeys legacy ignorado (1:1)', () => {
seedS({ aiKeys: { openai: 'k1' }, conn: { mistral: 'k2' }, admin: { globalKeys: { qwen: 'k3' } } });
expect(keyOfData('openai')).toBe('k1');
expect(keyOfData('mistral')).toBe('k2');
expect(keyOfData('qwen')).toBe('');
expect(keyOfData('google')).toBe('');
seedS({ aiKeys: { google: 'g' }, conn: { gemini: 'gm' } });
expect(googleGeminiKeyData()).toBe('g');
  });
it('accessKeyForData con permiso (rol) y server-aware (1:1)', () => {
seedS({ conn: { hunter: 'h' }, aiKeys: {}, admin: {}, users: [{ id: 'c1', role: 'comercial' }], auth: { userId: 'c1', role: 'comercial' } });
expect(accessKeyForData('hunter')).toBe('h');
seedS({ conn: {}, aiKeys: {}, admin: { apiRoles: { hunter: ['admin'] } }, users: [{ id: 'c1', role: 'comercial' }], auth: { userId: 'c1', role: 'comercial' } });
expect(accessKeyForData('hunter')).toBe('');
seedS({ conn: { hunter: 'h' }, aiKeys: {}, admin: { apiRoles: { hunter: ['admin'] } }, users: [{ id: 'a1', role: 'admin' }], auth: { userId: 'a1', role: 'admin' } });
expect(accessKeyForData('hunter')).toBe('h');
expect(accessKeyForData('')).toBe('');
  });
it('isProviderReady ramas (1:1)', () => {
seedS({ conn: { pollinationsEnabled: true, puterEnabled: true }, aiKeys: {} });
expect(isProviderReadyData('pollinations')).toBe(true);
expect(isProviderReadyData('puter')).toBe(false);
    (globalThis as any).puter = { ai: { chat: async () => ({}) }, auth: { isSignedIn: () => true } };
expect(isProviderReadyData('puter')).toBe(true);
seedS({ conn: {}, aiKeys: {}, admin: { apiEnabled: { openai: false } } });
expect(isProviderReadyData('openai')).toBe(false);
seedS({ conn: {}, aiKeys: { openai: 'k' }, admin: {} });
expect(isProviderReadyData('openai')).toBe(true);
expect(anyAiProviderReadyData()).toBe(true);
  });
it('displayName + apiModelId mapas (1:1)', () => {
expect(modelDisplayNameData('')).toBe('—');
setAip([P('m1', 'openai', 'OpenAI', 'Label Uno')]);
expect(modelDisplayNameData('m1')).toBe('Label Uno');
expect(modelDisplayNameData('zz')).toBe('zz');
expect(apiModelIdData(null)).toBe('puter-auto');
expect(apiModelIdData(['gemini-2-5-flash', 'google'])).toBe('gemini-3.6-flash');
expect(apiModelIdData(['gpt-5', 'openai'])).toBe('gpt-6.2-sol');
expect(apiModelIdData(['grok-4-6', 'xai'])).toBe('grok-4.6');
expect(apiModelIdData(['puter-auto', 'puter'])).toBe('gpt-6-luna');
  });
});

describe('callAI (red simulada)', () => {
it('sin proveedor lanza honesto (1:1)', async () => {
    await expect(callAIData('zzz', 'sys', [{ role: 'user', content: 'h' }])).rejects.toThrow('Sin proveedor');
  });
it('openai compone + extrae (1:1)', async () => {
setAip([P('gpt-x', 'openai', 'OpenAI')]);
seedS({ aiKeys: { openai: 'k' }, conn: {} });
    let seen: any = null;
stub.fwt = async (_url: string, opts: any) => {
seen = JSON.parse(opts.body);
      return { ok: true, json: async () => ({ choices: [{ message: { content: 'RESP' } }] }) };
    };
    const r = await callAIData('gpt-x', 'sys', [{ role: 'user', content: 'hola' }], { maxTokens: 10, temperature: 0 });
expect(r).toBe('RESP');
expect(seen.model).toBe('gpt-x');
expect(seen.messages[0]).toMatchObject({ role: 'system', content: 'sys' });
  });
it('puter doble intento + fallback texto (1:1)', async () => {
setAip([['puter-auto', 'puter', 'Puter', 'Auto', 0, 0, '—', 'free']]);
seedS({ conn: { puterEnabled: true }, aiKeys: {} });
    (globalThis as any).puter = { ai: { chat: async () => ({ message: { content: 'OKP' } }) } };
    const r = await callAIData('puter-auto', 'sys', [{ role: 'user', content: 'h' }]);
expect(r).toBe('OKP');
  });
it('error HTTP envuelto con netErr (1:1)', async () => {
setAip([P('gpt-x', 'openai', 'OpenAI')]);
seedS({ aiKeys: { openai: 'k' }, conn: {} });
stub.fwt = async () => ({ ok: false, status: 401, json: async () => ({ error: { message: 'bad key' } }) });
stub.netErrImpl = (e: any) => 'NET:' + e.message;
    await expect(callAIData('gpt-x', 's', [{ role: 'user', content: 'h' }])).rejects.toThrow('NET:bad key');
  });
it('google cae al siguiente ante 404 (1:1)', async () => {
setAip([['gemini-nope', 'google', 'Google', 'Nope', 0, 0, 'k', 'limited']]);
seedS({ aiKeys: { google: 'gk' }, conn: {} });
    const calls: string[] = [];
stub.fwt = async (url: string) => {
calls.push(url);
      if (url.includes('gemini-nope')) return { ok: false, status: 404, json: async () => ({ error: { message: 'not found' } }) };
      return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'G' }] } }] }) };
    };
    const r = await callAIData('gemini-nope', 's', [{ role: 'user', content: 'h' }]);
expect(r).toBe('G');
expect(calls.length).toBe(2);
  });
it('fallback cae en modelos vivos 2026 (nunca en 2.0 retirado)', async () => {
setAip([['gemini-dead', 'google', 'Google', 'Dead', 0, 0, 'k', 'limited']]);
seedS({ aiKeys: { google: 'gk' }, conn: {} });
    const calls: string[] = [];
stub.fwt = async (url: string) => {
calls.push(url);
      if (url.includes('gemini-3.5-flash-lite')) return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'LIVE' }] } }] }) };
      return { ok: false, status: 404, json: async () => ({ error: { message: 'not found' } }) };
    };
    const r = await callAIData('gemini-dead', 's', [{ role: 'user', content: 'h' }]);
expect(r).toBe('LIVE');
expect(calls.some((u) => u.includes('gemini-3.5-flash-lite'))).toBe(true);
expect(calls.some((u) => u.includes('gemini-2.0-flash'))).toBe(false);
  });
it('el chat openrouter aguanta modelos lentos (30s < 120s)', async () => {
vi.useFakeTimers();
    try {
setAip([['slow/m', 'openrouter', 'OR', 'Slow', 0, 0, 'k', 'paid']]);
seedS({ aiKeys: { openrouter: 'k' }, conn: {} });
      const realFetch = (globalThis as unknown as Record<string, unknown>).fetch;
      (globalThis as unknown as Record<string, unknown>).fetch = (_url: unknown, opts: { signal?: AbortSignal }) =>
        new Promise((res, rej) => {
          const t = setTimeout(() => res({ ok: true, json: async () => ({ choices: [{ message: { content: 'LENTO' } }] }) }), 30000);
          try {
opts?.signal?.addEventListener('abort', () => {
clearTimeout(t);
              const e = new Error('aborted');
              (e as unknown as Record<string, unknown>).name = 'AbortError';
rej(e);
            });
          } catch { /* sin signal: noop */ }
        });
      try {
        const pr = callAIData('slow/m', 'sys', [{ role: 'user', content: 'h' }]);
        await vi.advanceTimersByTimeAsync(31000);
        await expect(pr).resolves.toBe('LENTO');
      } finally {
        (globalThis as unknown as Record<string, unknown>).fetch = realFetch;
      }
    } finally {
vi.useRealTimers();
    }
  });
it('retry recortado ante provider-error + detalle anidado', async () => {
setAip([['qwen/qwen3-8b:free', 'openrouter', 'OR', 'Q', 0, 0, 'k', 'free']]);
seedS({ aiKeys: { openrouter: 'k' }, conn: {} });
    const seen: number[] = [];
    let n = 0;
stub.fwt = async (_url: string, opts: { body?: string }) => {
n += 1;
seen.push(JSON.parse(String(opts.body)).max_tokens);
      if (n === 1) {
        return { ok: false, status: 400, json: async () => ({ error: { message: 'Provider returned error', metadata: { raw: '{"message":"max_tokens too large"}' } } }) };
      }
      return { ok: true, json: async () => ({ choices: [{ message: { content: 'HTML' } }] }) };
    };
    const r = await callAIData('qwen/qwen3-8b:free', 'sys', [{ role: 'user', content: 'h' }], { maxTokens: 16000 });
expect(r).toBe('HTML');
expect(seen).toEqual([16000, 8000]);
  });
it('si el retry también cae, el error trae el detalle', async () => {
setAip([['qwen/qwen3-8b:free', 'openrouter', 'OR', 'Q', 0, 0, 'k', 'free']]);
seedS({ aiKeys: { openrouter: 'k' }, conn: {} });
stub.fwt = async () => ({ ok: false, status: 502, json: async () => ({ error: { message: 'Provider returned error', metadata: { raw: '{"message":"overloaded"}' } } }) });
    await expect(callAIData('qwen/qwen3-8b:free', 's', [{ role: 'user', content: 'h' }], { maxTokens: 16000 })).rejects.toThrow(/overloaded/);
  });
it('SSE compone texto y emite tokens (trozo partido incluido)', async () => {
setAip([['m1', 'openrouter', 'OR', 'M1', 0, 0, 'k', 'paid']]);
seedS({ aiKeys: { openrouter: 'k' }, conn: {} });
    const chunks = [
'data: {"choices":[{"delta":{"content":"Ho"}}]}\n\nda',
'ta: {"choices":[{"delta":{"content":"la"}}]}\n\ndata: [DONE]\n\n',
    ];
    let i = 0;
    const toks: string[] = [];
stub.fwt = async () => ({
ok: true,
body: {
getReader: () => ({
read: async () => {
            if (i >= chunks.length) return { done: true };
            const v = new TextEncoder().encode(chunks[i++]);
            return { done: false, value: v };
          },
releaseLock: () => {},
cancel: async () => {},
        }),
      },
    });
    const r = await callAIData('m1', 'sys', [{ role: 'user', content: 'h' }], { onToken: (t: string) => toks.push(t) });
expect(r).toBe('Hola');
expect(toks).toEqual(['Ho', 'la']);
  });
it('sin stream útil cae a buffer', async () => {
setAip([['m2', 'openrouter', 'OR', 'M2', 0, 0, 'k', 'paid']]);
seedS({ aiKeys: { openrouter: 'k' }, conn: {} });
    let n = 0;
stub.fwt = async () => {
n += 1;
      if (n === 1) return { ok: true, body: null };
      return { ok: true, json: async () => ({ choices: [{ message: { content: 'BUF' } }] }) };
    };
    const toks: string[] = [];
    const r = await callAIData('m2', 'sys', [{ role: 'user', content: 'h' }], { onToken: (t: string) => toks.push(t) });
expect(r).toBe('BUF');
expect(toks).toEqual([]);
  });
it.each(['custom', 'anthropic', 'google'])('STREAM-ALL: %s rechaza streaming 400 y buffer funciona sin cambiar modelo/tokens', async (provider) => {
setAip([['m1', provider, 'Synthetic', 'M1', 0, 0, 'k', 'paid']]);
seedS({ aiKeys: { [provider]: 'k' }, conn: { customBaseUrl: 'https://router.test/v1', customModel: 'm1' } });
    const seen: Array<{ url: string; body: Record<string, unknown> }> = [];
stub.fwt = async (url: string, opts: { body?: string }) => {
seen.push({ url, body: JSON.parse(String(opts.body)) });
      if (seen.length === 1) return { ok: false, status: 400, json: async () => ({ error: { message: 'stream unsupported' } }) };
      return { ok: true, json: async () => ({ choices: [{ message: { content: 'buffered' } }], content: [{ text: 'buffered' }], candidates: [{ content: { parts: [{ text: 'buffered' }] } }] }) };
    };
    const tokens: string[] = [];
    await expect(callAIData('m1', 'sys', [{ role: 'user', content: 'hello' }], { maxTokens: 8000, onToken: (t) => tokens.push(t) })).resolves.toBe('buffered');
expect(seen).toHaveLength(2);
expect(tokens).toEqual([]);
    if (provider === 'google') {
expect(seen[0].url).toContain('/m1:streamGenerateContent');
expect(seen[1].url).toContain('/m1:generateContent');
expect(seen[1].body).toEqual(seen[0].body);
    } else {
expect(seen[0].url).toBe(seen[1].url);
expect(seen[0].body).toMatchObject({ stream: true, max_tokens: 8000 });
expect(seen[1].body).toEqual({ ...seen[0].body, stream: false });
    }
  });
it('extremo a extremo contra SSE local (custom)', async () => {
    const { createServer } = await import('node:http');
    const seen: string[] = [];
    const srv = createServer((req, res) => {
      let body = '';
req.on('data', (c) => { body += String(c); });
req.on('end', () => {
seen.push(body);
res.writeHead(200, { 'Content-Type': 'text/event-stream' });
res.write('data: {"choices":[{"delta":{"content":"<b>Hola"}}]}\n\n');
res.write('data: {"choices":[{"delta":{"content":" & adiós"}}]}\n\n');
res.end('data: [DONE]\n\n');
      });
    });
    await new Promise<void>((res) => srv.listen(0, '127.0.0.1', () => res()));
    const port = (srv.address() as { port: number }).port;
    try {
setAip([['loc/m', 'custom', 'Router externo', 'Local', 0, 0, 'k', 'paid']]);
seedS({ aiKeys: { custom: 'k' }, conn: { customBaseUrl: 'http://127.0.0.1:' + port + '/v1', customModel: 'loc/m' } });
      const toks: string[] = [];
      const r = await callAIData('loc/m', 'sys', [{ role: 'user', content: 'h' }], { maxTokens: 2000, onToken: (t: string) => toks.push(t) });
expect(r).toBe('<b>Hola & adiós');
expect(toks.join('')).toBe('<b>Hola & adiós');
expect(JSON.parse(seen[0]).stream).toBe(true);
    } finally {
      await new Promise<void>((res) => srv.close(() => res()));
    }
  });
});

describe('opencode', () => {
it('cfg/ready/headers (1:1)', () => {
seedS({ conn: {} });
expect(opencodeCfgData().url).toBe('http://127.0.0.1:4096');
expect(opencodeReadyData()).toBe(false);
seedS({ conn: { opencodeOn: true, opencodePass: 'p' } });
expect(opencodeReadyData()).toBe(true);
    (globalThis as any).btoa = (s: string) => Buffer.from(s).toString('base64');
expect(opencodeHeadersData().Authorization).toMatch(/^Basic /);
    delete (globalThis as any).btoa;
  });
it('chat sin ready rechaza (1:1)', async () => {
seedS({ conn: {} });
    await expect(opencodeChatData('hola')).rejects.toThrow('Conecta OpenCode');
expect(await termOpenCodeSendData('  ')).toMatchObject({ ok: false });
  });
it('test ok (1:1)', async () => {
seedS({ conn: { opencodeOn: true } });
stub.fwt = async (url: string) => {
      if (url.endsWith('/global/health')) return { ok: true, json: async () => ({ ok: 1 }) };
      if (url.endsWith('/session')) return { ok: true, json: async () => ({ id: 's1' }) };
      return { ok: true, json: async () => ({ parts: [{ text: 'hola agente' }] }) };
    };
    await expect(opencodeTestData()).resolves.toMatchObject({ ok: 1 });
    const r = await termOpenCodeSendData('haz X');
expect(r.ok).toBe(true);
  });
});

describe('mistral', () => {
it('base/quota/toggle (1:1)', () => {
seedS({ conn: {}, mistralQuota: { 'mistral-small': 'ok' } });
expect(mistralApiBaseData()).toBe('https://api.mistral.ai/v1');
expect(mistralQuotaOfData('Mistral-Small')).toBe('ok');
expect(mistralQuotaOfData('Mistral-Small-latest')).toBe('ok');
expect(mistralQuotaOfData('otro')).toBeNull();
expect(toggleMistralEuData(true)).toBe(true);
expect(mistralApiBaseData()).toBe('https://api.eu.mistral.ai/v1');
  });
it('probe quota/fail (1:1)', async () => {
stub.fwt = async () => ({ ok: false, status: 429, json: async () => ({ message: 'rate limit' }) });
expect(await mistralProbeModelData('k', 'm')).toBe('quota');
stub.fwt = async () => { throw new Error('red'); };
expect(await mistralProbeModelData('k', 'm')).toBe('fail');
  });
it('detect reconstruye AIP (1:1)', async () => {
seedS({ conn: {}, aiKeys: {} });
setAip([P('viejo', 'mistral', 'Mistral')]);
stub.fwt = async (url: string) => {
      if (url.endsWith('/models')) return { ok: true, json: async () => ({ data: [{ id: 'mistral-small' }] }) };
      return { ok: true, json: async () => ({}) };
    };
    const r = await detectMistralModelsData('k');
expect(r.okN).toBe(1);
expect(aip.rows.map((x: any) => x[0])).toContain('mistral-small');
expect(aip.rows.map((x: any) => x[0])).not.toContain('viejo');
expect(await detectMistralModelsData('')).toMatchObject({ error: 'no-key' });
  });
});

describe('ai-ui', () => {
it('modelTier ramas (1:1)', () => {
expect(modelTierData(null)).toBe('paid');
expect(modelTierData(P('a', 'openai', 'O', 'L', 'free'))).toBe('free');
expect(modelTierData(['m', 'puter', 'P', 'X · GRATIS', 0, 0, '', ''])).toBe('free');
seedS({ geminiQuota: { 'gemini-2.0-flash': 'ok' } });
expect(modelTierData(['gemini-2.0-flash', 'google', 'G', 'L', 0, 0, '', ''])).toBe('free');
expect(modelSupportsEffortData('nope')).toBe(false);
setAip([P('gpt-x', 'openai', 'OpenAI')]);
expect(modelSupportsEffortData('gpt-x')).toBe(true);
expect(modelSupportsEffortData('dall-e-3')).toBe(false);
expect(puterReadyData()).toBe(false);
  });
it('toggles (1:1)', () => {
seedS({ conn: {} });
    const seen: string[] = [];
stub.toastImpl = (m: string) => seen.push(m);
expect(togglePuterData(true)).toBe(true);
expect(togglePollinationsData(false)).toBe(false);
expect(seen.join('|')).toContain('Puter.js conectado');
  });
it('testPuter sin SDK falla honesto (1:1)', async () => {
    const r = await testPuterData();
expect(r.ok).toBe(false);
expect(r.error).toContain('SDK Puter');
  });
it('el test resuelve el alias (nunca manda puter-auto crudo)', async () => {
seedS({ conn: { puterEnabled: true }, aiKeys: {} });
setAip([['puter-auto', 'puter', 'Puter · Recomendados', 'Puter · Auto', 0, 0, '—', 'free']]);
    const seen: Array<{ msgs: unknown; opts: unknown }> = [];
    (globalThis as unknown as Record<string, unknown>).puter = {
ai: { chat: async (msgs: unknown, opts: unknown) => { seen.push({ msgs, opts }); return 'OK'; } },
    };
    try {
      const r = await testPuterData();
expect(r.ok).toBe(true);
expect(seen.length).toBe(1);
expect(String((seen[0].opts as Record<string, unknown>).model)).toBe('gpt-6-luna');
    } finally {
      delete (globalThis as unknown as Record<string, unknown>).puter;
    }
  });
it('saveAws + saveKey + saveExtKey (1:1)', () => {
seedS({ conn: {}, aiKeys: {}, aws: {} });
expect(saveAwsData({ accessKey: 'a', secretKey: 's', region: 'us-east-1' })).toBe('us-east-1');
expect(saveKeyData('openai', ' k ')).toBe('k');
expect(saveKeyData('openai', '')).toBe('');
expect(saveExtKeyData('xai', 'kx')).toBe('kx');
  });
it('gemini probe/quota (1:1)', async () => {
stub.fwt = async () => ({ ok: true, json: async () => ({}) });
expect(await geminiProbeModelData('k', 'models/gem-x')).toMatchObject({ id: 'gem-x', status: 'ok' });
seedS({ geminiQuota: { 'gem-x': 'quota' } });
expect(geminiQuotaOfData('models/gem-x')).toBe('quota');
  });
it('gemini test sin key + detect sin key (1:1)', async () => {
seedS({ conn: {}, aiKeys: {} });
expect(await testGeminiKeyData('')).toMatchObject({ ok: false });
expect(await detectGeminiModelsData('')).toMatchObject({ error: 'no-key' });
  });
it('gemini key via header, nunca en URL (SEC keys→headers)', async () => {
    let got: any = null;
stub.fwt = async (url: any, opts: any) => {
got = { url, headers: (opts && opts.headers) || {} };
      return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] }) };
    };
seedS({ conn: {}, aiKeys: {} });
    await testGeminiKeyData('K-FAKE');
expect(got.url).not.toContain('key=');
expect(got.headers['x-goog-api-key']).toBe('K-FAKE');
  });
it('latest primero (2.x retirados no bloquean key nueva)', async () => {
    const seen: string[] = [];
stub.fwt = async (url: string) => {
seen.push(String(url));
      if (/gemini-2|gemini-1/.test(String(url))) {
        return { ok: false, status: 404, json: async () => ({ error: { message: 'This model is no longer available', status: 'NOT_FOUND' } }) };
      }
      return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] }) };
    };
seedS({ conn: {}, aiKeys: {} });
    const r = await testGeminiKeyData('K-NEW');
expect(r).toMatchObject({ ok: true, mid: 'gemini-4-neon' });
expect(seen.length).toBeLessThanOrEqual(4);
  });
it('bedrock sin claves avisa (1:1)', async () => {
seedS({ aws: {}, conn: {}, aiKeys: {} });
expect(await detectBedrockModelsData()).toMatchObject({ ok: false, error: 'no-keys' });
  });
it('translate atajos + IA simulada (1:1)', async () => {
expect(await aiTranslateTextData('', 'en')).toBe('');
expect(await aiTranslateTextData('hola', 'es')).toBe('hola');
setAip([P('puter-auto', 'puter', 'Puter')]);
seedS({ conn: { puterEnabled: true }, aiKeys: {}, term: {} });
    (globalThis as any).puter = { ai: { chat: async () => 'hello' } };
expect(await aiTranslateTextData('hola', 'en')).toBe('hello');
  });
it('pickTranslate prefiere ready (1:1)', () => {
setAip([P('puter-auto', 'puter', 'Puter')]);
stub.readyImpl = () => true;
seedS({ term: {} });
expect(pickTranslateModelData()).toBe('puter-auto');
  });
it('pollinations/media/puterSign/google/routing/detect (1:1)', async () => {
seedS({ conn: {}, aiKeys: {} });
stub.mediaGen = async () => [{ url: 'http://img/x.png' }];
expect(await testPollinationsData()).toBe(true);
expect(await testMediaProviderData('pollinations')).toBe(true);
expect(await testMediaProviderData('openai')).toBe(false);
expect(await puterSignInData()).toBe(false);
expect(await testGoogleKeyData('')).toMatchObject({ ok: false });
stub.geoKey = () => 'gk';

stub.fwt = async (url: string) =>
String(url).includes('searchText')
? { ok: true, status: 200, json: async () => ({ places: [{ id: 't1' }] }) }
: { ok: true, status: 200, json: async () => ({ places: [{}, {}] }) };
expect(await testGoogleKeyData('')).toMatchObject({ ok: true, probe: 'text' });

stub.fwt = async () => ({ ok: false, status: 403, json: async () => ({ error: { message: 'PERMISSION_DENIED: billing disabled' } }) });
expect(await testGoogleKeyData('')).toMatchObject({ ok: false, error: 'billing' });
stub.fwt = null;
__resetRadarForTests({ lastGeo: { lat: 1, lon: 2 } } as any);

    const realFetch = (globalThis as any).fetch;
    (globalThis as any).fetch = async () => ({ ok: true, status: 200, json: async () => ({ places: [{}, {}] }) });
    try {
expect(await testGoogleKeyData('')).toMatchObject({ ok: true, n: 2 });
    } finally {
      (globalThis as any).fetch = realFetch;
    }
setRoutingData('T', 'm1');
expect(await detectExtModelsData('openai')).toBe(true);
  });
it('testExtKey matrix básica (1:1)', async () => {
expect(await testExtKeyData('openai', '')).toMatchObject({ ok: false });
stub.fwt = async () => ({ ok: true, json: async () => ({}) });
expect(await testExtKeyData('openai', 'k')).toMatchObject({ ok: true });
expect(await testExtKeyData('raro', 'k')).toMatchObject({ ok: true, detail: 'Guardado (sin test disponible)' });
stub.fwt = async () => ({ ok: false, status: 401, json: async () => ({ error: { message: 'bad' } }) });
expect((await testExtKeyData('cohere', 'k')).ok).toBe(false);
  });
});
