import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
readyModels, rankedModels, modelCount, setModelCountData, scoreLists,
modelSlotsData, cascSlotData, cascView, setModelData, bizContextText,
agentDossier, agentInput, runAgentCore, consensusLabels, importToWebsData,
applyConsensusData,
} from '../score-run';
import { __resetScoreForTests, getScore, setScoreSlice } from '../../../store/slices/score';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { seedS } from '../../../store/testSeed';

const BIZ = [
  { id: 'a', name: 'B1', city: 'C1', country: 'ES', website: 'https://b1.test', rating: 4, reviews: 10, sector: 'Bar', phone: '600' },
  { id: 'b', name: 'Sin Web', city: 'Roma', country: 'IT', reviews: 1 },
];

const seen = vi.hoisted(() => ({
toasts: [] as string[],
aiImpl: null as null | ((...a: any[]) => any),
rankImpl: null as null | ((p: any) => number),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../../genera/iaview', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
callAI: (...a: any[]) => (seen.aiImpl ? seen.aiImpl(...a) : ''),
isProviderReady: () => true,
  };
});

vi.mock('../../genera/ai-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
callAIData: (...a: any[]) => (seen.aiImpl ? seen.aiImpl(...a) : ''),
isProviderReadyData: () => true,
  };
});
vi.mock('../scorerank', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, scoreAnalysisRank: (p: any) => (seen.rankImpl ? seen.rankImpl(p) : 0) };
});

const aip = vi.hoisted(() => ({ rows: [] as any[] }));
function setAip(rows: any[]) { aip.rows.length = 0; aip.rows.push(...rows); }
vi.mock('../../../core/catalog', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, AIP: aip.rows };
});

function resetAll() {
seedS({});
setAip([]);

seen.toasts = [];
seen.aiImpl = null;
seen.rankImpl = null;
__resetScoreForTests({ nModels: 5, models: [] } as any);
__resetBizForTests(BIZ as any);
}

beforeEach(resetAll);

describe('rankings', () => {
it('ready top-80 + ranked por lvl (1:1)', () => {
setAip([
      ['m1', 'p1', 'c1', 'M Uno'],
      ['m2', 'p2', 'c2', 'M Dos'],
    ]);
seen.rankImpl = (p: any) => (p[0] === 'm2' ? 9 : 1);
expect(readyModels().length).toBe(2);
expect(rankedModels().map((r: any) => r.p[0])).toEqual(['m2', 'm1']);
expect(rankedModels()[0].lvl).toBe(9);
  });
it('modelCount 2..5 default 5 (1:1)', () => {
expect(modelCount()).toBe(5);
setScoreSlice({ nModels: 3 } as any);
expect(modelCount()).toBe(3);
setScoreSlice({ nModels: 99 } as any);
expect(modelCount()).toBe(5);
  });
it('setModelCountData rellena con ranked (1:1)', () => {
setAip([['m1', 'p', 'c', 'M']]);
seen.rankImpl = () => 1;
    const r = setModelCountData('3');
expect(r).toMatchObject({ n: 3 });
expect(r.models.length).toBe(3);
expect(r.models[0]).toBe('m1');
expect((getScore() as any).nModels).toBe(3);
  });
});

describe('listas y slots', () => {
it('scoreLists dist+tabla ordenada (1:1)', () => {
    const l = scoreLists();
expect(l.dist.length).toBe(2);
expect(l.table.map((b: any) => b.id)).toEqual(['a', 'b']);
  });
it('modelSlotsData conserva previos (1:1)', () => {
setAip([['m1', 'p', 'c', 'M']]);
seen.rankImpl = () => 1;
setScoreSlice({ nModels: 2, models: ['x', ''] } as any);
    const d = modelSlotsData();
expect(d.n).toBe(2);
expect(d.models).toEqual(['x', '']);
  });
it('cascSlotData/cascView (1:1)', () => {
setAip([]);
setScoreSlice({ models: ['m1'] } as any);
expect(cascSlotData(0).cur).toBe('m1');
    const v = cascView(0, null);
expect(v).toHaveProperty('brands');
expect(v).toHaveProperty('rows');
  });
it('setModelData persiste (1:1)', () => {
setModelData(2, 'mx');
expect((getScore() as any).models[2]).toBe('mx');
  });
it('bizContextText bits o null (1:1)', () => {
    const t = bizContextText(0)!;
expect(t).toContain('B1');
expect(t).toContain('4★');
expect(bizContextText(99)).toBe(null);
  });
});

describe('agente', () => {
it('agentInput valida sin pintar (1:1)', () => {
expect(agentInput('', 0).ok).toBe(false);
setScoreSlice({ nModels: 2, models: ['m1', 'm2'] } as any);
    const r = agentInput('ctx', 0);
expect(r).toMatchObject({ ok: true, ctx: 'ctx' });
expect(r.models).toEqual(['m1', 'm2']);
  });
it('agentDossier ficha + prompts (1:1)', () => {
    const d = agentDossier(getBiz()[0]);
expect(d.site).toBe('https://b1.test');
expect(d.host).toBe('b1.test');
expect(d.dossier).toContain('Nombre: B1');
  });
it('runAgentCore consenso medio con fakes (1:1)', async () => {
seen.aiImpl = async (mid: string) => 'score: ' + (mid === 'm1' ? 80 : 60) + '\n- Brand: ok';
setScoreSlice({ nModels: 2, models: ['m1', 'm2'] } as any);
    const r = await runAgentCore({ ctx: 'ctx', bizIdx: 0 });
expect(r.ok).toBe(true);
expect(r.consensus).toBe(70);
expect(r.results!.length).toBe(2);
expect(r.brand!.b!.id).toBe('a');
expect((getScore() as any).last.consensus).toBe(70);
expect(seen.toasts.join('|')).toContain('Consenso de los agentes: 70');
expect(consensusLabels(r.results)[0].label).toBeDefined();
  });
it('runAgentCore error de modelo honesto (1:1)', async () => {
seen.aiImpl = async () => { throw new Error('down'); };
setScoreSlice({ nModels: 2, models: ['m1', 'm2'] } as any);
    const r = await runAgentCore({ ctx: 'ctx', bizIdx: 0 });
expect(r.ok).toBe(true);
expect(r.consensus).toBe(null);
  });
});

describe('import/apply', () => {
it('importToWebsData sin run avisa; con run marca (1:1)', () => {
expect(importToWebsData()).toMatchObject({ ok: false });
setScoreSlice({ last: { ctx: 'c', results: [], consensus: 77, at: 1, bizIndex: 0 } } as any);
    const r = importToWebsData();
expect(r).toMatchObject({ ok: true, consensus: 77 });
expect(getBiz()[0]).toMatchObject({ score: 77, scoreSource: 'multi-agent' });
  });
it('applyConsensusData valida y toca (1:1)', () => {
expect(applyConsensusData()).toMatchObject({ ok: false });
setScoreSlice({ last: { ctx: 'c', results: [], consensus: 50, at: 1, bizIndex: 5 } } as any);
expect(applyConsensusData()).toMatchObject({ ok: false });
setScoreSlice({ last: { ctx: 'c', results: [], consensus: 50, at: 1, bizIndex: 1 } } as any);
expect(applyConsensusData()).toMatchObject({ ok: true });
expect(getBiz()[1].score).toBe(50);
  });
});
