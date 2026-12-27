import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
getMpickVistaData, applyMpickVistaData, toggleMpickVistaData,
readyModelsByCompanyData, bestFreeAgentModelData, getMpickPrefsData,
saveMpickPrefsData, mpickDispatchData, registerMpickHandlerData, modelMatchesFiltersData,
resolveProviderCardData, companiesOfData, resolveMpickShellData,
mpickItemOfData, resolveFamGroupsData, mpickActiveChipsData,
mpickBrandCountsData, mpickFilterRowsData, mpickRecData, mpickTreeData,
mpickProvKeysData, rebuildAipFromListData, syncPuterModelsData,
testOrcaRouterData, syncOrcaRouterModelsData, testOpenRouterData,
syncOpenRouterModelsData, syncOpenCodeGoModelsData, syncCustomModelsData,
registerBedrockModelsData, registerGeminiModelsData,
} from '../models-run';
import { __resetMpickPrefsForTests } from '../../../store/slices/mpickPrefs';
import { __resetAiKeysForTests } from '../../../store/slices/aiKeys';
import { __resetConnForTests } from '../../../store/slices/conn';
import { modelWorkScoreAny, workFilterHas } from '../models';
import { seedS } from '../../../store/testSeed';
import { mirrorS } from '../../../lib/utils';

const seen = vi.hoisted(() => ({
toasts: [] as string[],
readyImpl: null as null | ((...a: any[]) => any),
tierImpl: null as null | ((...a: any[]) => any),
dispImpl: null as null | ((...a: any[]) => any),
fwtImpl: null as null | ((...a: any[]) => any),
gemTextImpl: null as null | ((...a: any[]) => any),
gemNameImpl: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});

const aip = vi.hoisted(() => ({ rows: [] as any[] }));
function setAip(rows: any[]) { aip.rows.length = 0; aip.rows.push(...rows); }
vi.mock('../../../core/catalog', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, AIP: aip.rows };
});
vi.mock('../iaview', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
isProviderReady: (...a: any[]) => (seen.readyImpl ? seen.readyImpl(...a) : true),
modelTier: (...a: any[]) => (seen.tierImpl ? seen.tierImpl(...a) : 'userpays'),
modelDisplayName: (...a: any[]) => (seen.dispImpl ? seen.dispImpl(...a) : m.modelDisplayName(...a)),
  };
});

vi.mock('../ai-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
isProviderReadyData: (...a: any[]) => (seen.readyImpl ? seen.readyImpl(...a) : true),
modelTierData: (...a: any[]) => (seen.tierImpl ? seen.tierImpl(...a) : 'userpays'),
modelDisplayNameData: (...a: any[]) => (seen.dispImpl ? seen.dispImpl(...a) : m.modelDisplayNameData(...a)),
  };
});
vi.mock('../../../lib/utils', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, fetchWithTimeout: (...a: any[]) => (seen.fwtImpl ? seen.fwtImpl(...a) : m.fetchWithTimeout(...a)) };
});

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));
vi.mock('../gemini', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
geminiIsTextChatModel: (...a: any[]) => (seen.gemTextImpl ? seen.gemTextImpl(...a) : m.geminiIsTextChatModel(...a)),
geminiDisplayName: (...a: any[]) => (seen.gemNameImpl ? seen.gemNameImpl(...a) : m.geminiDisplayName(...a)),
  };
});

function resetAll() {
  for (const k of ['S', 'WC']) {
    delete (globalThis as any)[k];
  }
seen.toasts = [];
seen.readyImpl = null;
seen.tierImpl = null;
seen.dispImpl = null;
seen.fwtImpl = null;
seen.gemTextImpl = null;
seen.gemNameImpl = null;
seedS({});
setAip([]);
__resetMpickPrefsForTests({ work: 'all', tier: 'all', brand: '', defaults: {} } as any);
__resetAiKeysForTests({} as any);
__resetConnForTests({} as any);
}

const P = (id: string, prov = 'openai', comp = 'OpenAI', label = '', tier = 'userpays') =>
  [id, prov, comp, label || id, 0, 0, 'k', tier];

beforeEach(resetAll);

describe('vista/prefs', () => {
it('get/apply/toggle vista (1:1)', () => {
expect(getMpickVistaData()).toBe('modern');
seedS({ mpickVista: 'win98' });
expect(getMpickVistaData()).toBe('win98');
expect(applyMpickVistaData('win98')).toBe('win98');
expect(toggleMpickVistaData()).toBe('modern');
  });
it('prefs get/save (1:1)', () => {
seedS({ mpickPrefs: { work: 'code', tier: 'free', brand: 'OpenAI', defaults: {} } });
expect(getMpickPrefsData()).toMatchObject({ work: 'code', tier: 'free' });
saveMpickPrefsData({ uid: 'term', modelId: 'm1', work: 'all', tier: 'all', brand: '' });
expect((mirrorS()?.mpickPrefs as Record<string, unknown> | undefined)?.defaults).toMatchObject({ term: 'm1' });
expect((mirrorS()?.term as Record<string, unknown> | undefined)?.model).toBe('m1');
expect(seen.toasts.join('|')).toContain('Preferencias');
  });
it('dispatch llama handler registrado (1:1)', () => {
    const got: any[] = [];

registerMpickHandlerData('u1', (id: any) => got.push(id));
expect(mpickDispatchData('u1', 'mx')).toBe(true);
expect(got).toEqual(['mx']);
expect(mpickDispatchData('zz', 'mx')).toBe(false);
  });
});

describe('filtros', () => {
it('readyModelsByCompany agrupa+ordena (1:1)', () => {
setAip([P('b', 'openai', 'OpenAI'), P('a', 'openai', 'OpenAI')]);
seen.readyImpl = () => true;
seen.tierImpl = () => 'userpays';
    const r = readyModelsByCompanyData(true, 'all');
expect(Object.keys(r)).toEqual(['OpenAI']);
expect(r.OpenAI.map((p: any) => p[0])).toEqual(['a', 'b']);
  });
it('bestFreeAgentModel prefs + fallback (1:1)', () => {
seen.readyImpl = () => true;
seen.tierImpl = () => 'userpays';
setAip([P('zzz')]);
expect(bestFreeAgentModelData()).toBe('zzz');
setAip([P('puter-auto', 'puter', 'Puter')]);
expect(bestFreeAgentModelData()).toBe('puter-auto');
  });
it('modelMatchesFilters tier/brand/work (1:1)', () => {
seen.readyImpl = () => true;
seen.tierImpl = () => 'free';
    const p = P('m1', 'openai', 'OpenAI');
expect(modelMatchesFiltersData(p, true, 'free', '', 'all')).toBe(true);
expect(modelMatchesFiltersData(p, true, 'limited', '', 'all')).toBe(true);
expect(modelMatchesFiltersData(p, true, 'puter', '', 'all')).toBe(false);
  });
it('mpickFilterRows filtra por query + ordena (1:1)', () => {
setAip([P('claude-x', 'anthropic', 'Anthropic'), P('gpt-z', 'openai', 'OpenAI')]);
seen.readyImpl = () => true;
seen.tierImpl = () => 'userpays';
    const r = mpickFilterRowsData({ q: 'claude', workFilter: 'all' });
expect(r.map((x: any) => x[0])).toEqual(['claude-x']);
  });
it('mpickBrandCounts cuenta por marca (1:1)', () => {
setAip([P('a', 'openai', 'OpenAI'), P('b', 'openai', 'OpenAI'), P('c', 'google', 'Google')]);
seen.readyImpl = () => true;
seen.tierImpl = () => 'userpays';
    const d = mpickBrandCountsData({});
expect(d.total).toBe(3);
expect(d.brands).toMatchObject({ OpenAI: 2, 'Google AI': 1 });
  });
it('chips activos etiquetan (1:1)', () => {

    const c = mpickActiveChipsData({ works: ['code'], tiers: ['free'], brands: ['O'] });
expect(c.map((x: any) => x.label).join('|')).toContain('Uso: Code ×');
expect(c.map((x: any) => x.label).join('|')).toContain('Coste: Free ×');
  });
it('filtro work combinado puntúa por mejor componente (no 0)', () => {
    const p = P('claude-sonnet-x', 'anthropic', 'Anthropic');
expect(workFilterHas('biz,web', 'biz')).toBe(true);
expect(workFilterHas('web', 'biz')).toBe(false);
expect(modelWorkScoreAny(p, 'biz,web')).toBeGreaterThanOrEqual(12);
expect(modelWorkScoreAny(p, 'all')).toBe(0);
expect(modelWorkScoreAny(p, '')).toBe(0);
  });
it('rec con filtro combinado no queda vacío (unión biz|score)', () => {
seen.readyImpl = () => true;
seen.tierImpl = () => 'userpays';

    const rows = [P('claude-sonnet-x', 'anthropic', 'Anthropic'), P('zzz-plain', 'openai', 'OpenAI')];
    const rec = mpickRecData(rows, 'biz,web', 'all', '');
expect(rec.map((x: any) => x.id)).toContain('claude-sonnet-x');
    const item = mpickItemOfData(P('claude-sonnet-x', 'anthropic', 'Anthropic'), '', 'biz,web');
expect(item.rec).toBe(true);
  });
it('orden con filtro combinado usa mejor score (no arbitrario)', () => {
seen.readyImpl = () => true;
seen.tierImpl = () => 'userpays';
setAip([P('zzz-plain', 'openai', 'OpenAI'), P('claude-sonnet-x', 'anthropic', 'Anthropic')]);
    const r = mpickFilterRowsData({ workFilter: 'biz,web' });
expect(r.map((x: any) => x[0])[0]).toBe('claude-sonnet-x');
  });
it('cheap es solo free|limited (userpays fuera)', () => {
seen.readyImpl = () => true;
seen.tierImpl = () => 'userpays';
    const p = P('m1', 'openai', 'OpenAI');
expect(modelMatchesFiltersData(p, true, 'cheap', '', 'all')).toBe(false);
seen.tierImpl = () => 'free';
expect(modelMatchesFiltersData(p, true, 'cheap', '', 'all')).toBe(true);
seen.tierImpl = () => 'limited';
expect(modelMatchesFiltersData(p, true, 'cheap', '', 'all')).toBe(true);
  });
});

describe('resolve', () => {
it('shell/item/grupos puros (1:1)', () => {

seen.dispImpl = (id: any) => 'D' + id;
    const s = resolveMpickShellData('u1', 'm1', true, {});
expect(s).toMatchObject({ uid: 'u1', selected: 'm1', onlyReady: true });
expect(s.label).toContain('Dm1');
seen.tierImpl = () => 'free';
    const it = mpickItemOfData(P('m1'), 'm1', 'all');
expect(it).toMatchObject({ id: 'm1', on: true });
    const g = resolveFamGroupsData({ General: [P('m1'), P('m2')] }, '', 'all');
expect(g.count).toBe(2);
expect(g.groups[0].items.length).toBe(2);
  });
it('rec/tree/provkeys (1:1)', () => {
seen.tierImpl = (p: any) => (p[0] === 'free1' ? 'free' : 'userpays');
    const rows = [P('free1'), P('paid1')];
expect(mpickRecData(rows, 'all', 'free', '').map((x: any) => x.id)).toEqual(['free1']);
expect(mpickRecData(rows, 'all', 'all', '')).toEqual([]);
    const t = mpickTreeData(rows);
expect(Object.keys(t)).toEqual(['OpenAI']);
expect(mpickProvKeysData(t)).toEqual(['OpenAI']);
  });
it('resolveProviderCard variantes (1:1)', () => {
setAip([P('m1', 'openai', 'OpenAI')]);
seen.readyImpl = () => true;
seedS({ aiKeys: {}, conn: {}, prefs: {} });
    const d = resolveProviderCardData({ keyId: 'openai', company: 'OpenAI' }, {});
expect(d).toMatchObject({ variant: 'default', modelsN: 1, statusOk: true });
    const w = resolveProviderCardData({ keyId: 'openai', company: 'OpenAI' }, { withTest: true });
expect(w).toMatchObject({ variant: 'withTest', connected: false });
    const p = resolveProviderCardData({ keyId: 'puter', company: 'Puter' }, {});
expect(p).toMatchObject({ variant: 'puter', on: false });
  });
it('companiesOf ordena + rellena (1:1)', () => {
setAip([P('m1', 'openai', 'OpenAI')]);

    const c = companiesOfData();
    const ids = c.map((x: any) => x.keyId);
expect(ids).toContain('openai');
expect(ids).toContain('google');
expect(ids).not.toContain('bedrock');
    const companies = c.map((x: any) => String(x.company));
expect([...companies].sort((a, b) => a.localeCompare(b))).toEqual(companies);
  });
});

describe('sync (red simulada)', () => {
it('claves ausentes devuelven 0 (1:1)', async () => {
expect(await syncPuterModelsData(false)).toBe(0);
expect(await syncOrcaRouterModelsData('', true)).toMatchObject({ rows: 0 });
expect(await syncOpenRouterModelsData('', true)).toMatchObject({ rows: 0 });
expect(await syncOpenCodeGoModelsData('', true)).toBe(0);
expect(await syncCustomModelsData('', '', true)).toBe(0);
expect(await testOrcaRouterData('')).toMatchObject({ ok: false });
expect(await testOpenRouterData('')).toMatchObject({ ok: false });
  });
it('rebuild Puter prioriza + topea 400 (1:1)', () => {
    (globalThis as any).PUTER_PRIORITY = ['model-a'];
setAip([P('keep', 'openai', 'OpenAI')]);
    const n = rebuildAipFromListData([{ id: 'model-a', name: 'A' }]);
    const ids = aip.rows.map((r: any) => r[0]);
expect(ids).toContain('puter-auto');
expect(ids).toContain('model-a');
expect(ids).toContain('keep');
expect(n).toBeGreaterThanOrEqual(2);
  });
it('orca parsea + free + reemplaza provider (1:1)', async () => {
seedS({ aiKeys: { orcarouter: 'k' }, conn: {} });
seen.fwtImpl = async () => ({
ok: true,
json: async () => ({ data: [{ id: 'x/model-free', name: 'X', pricing: { prompt: '0', completion: '0' } }, { id: 'text-embedding-3', name: 'E' }] }),
    });
    const r = await syncOrcaRouterModelsData('k', true);
expect(r.rows).toBe(1);
expect(r.freeN).toBe(1);
expect(aip.rows.map((x: any) => x[0])).toContain('x/model-free');
  });
it('openrouter créditos en el toast (1:1)', async () => {
seen.fwtImpl = async (url: string) => {
      if (String(url).endsWith('/key')) return { ok: true, json: async () => ({ data: { limit_remaining: 3.5 } }) };
      return { ok: true, json: async () => ({ data: [{ id: 'a/b', name: 'AB', pricing: { prompt: 1, completion: 2 } }] }) };
    };
    const r = await syncOpenRouterModelsData('k', false);
expect(r.rows).toBe(1);
expect(r.creditMsg).toContain('3.5');
expect(seen.toasts.join('|')).toContain('OpenRouter: 1 modelos');
  });
it('cambio de key purga modelos viejos (1:1)', async () => {
setAip([['old/gone', 'openrouter', 'OR', 'Old', 0, 0, 'k', 'paid'], ['keep', 'openai', 'OpenAI', 'Keep', 0, 0, 'k', 'paid']]);
seen.fwtImpl = async (url: string) => {
      if (String(url).endsWith('/key')) return { ok: true, json: async () => ({ data: {} }) };
      return { ok: true, json: async () => ({ data: [{ id: 'new/model', name: 'New', pricing: { prompt: '0', completion: '0' } }] }) };
    };
    const r = await syncOpenRouterModelsData('k2', true);
expect(r.rows).toBe(1);
expect(r.freeN).toBe(1);
    const ids = aip.rows.map((x: any) => x[0]);
expect(ids).toContain('new/model');
expect(ids).toContain('keep');
expect(ids).not.toContain('old/gone');
  });
it('register bedrock/gemini mutan AIP (1:1)', () => {
    const n = registerBedrockModelsData([{ modelId: 'aws.x', modelName: 'X' }], 'AWS ok', true);
expect(n).toBe(1);
expect(aip.rows.map((r: any) => r[0])).toContain('aws.x');
seen.gemTextImpl = () => true;
seen.gemNameImpl = (m: any) => m.name;
    const g = registerGeminiModelsData([{ name: 'models/gem-x' }], 'G ok', {});
expect(g.added).toBe(1);
expect(g.txtN).toBe(1);
  });
});
