import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
deepAnalyzeData, analisisResultRows, setAnaModelCountData, toggleAnaUnifyData,
anaSlotsData, runAnalisisCore, anaReportPrep, anaAIReportCore, analyzeWebCore,
} from '../analisis-run';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetAppstateForTests, getAna } from '../../../store/slices/appstate';
import { __resetAnaSelForTests, setAnaSelSlice } from '../../../store/slices/anaSel';
import { __resetRoutingForTests } from '../../../store/slices/routing';
import { __resetPackForTests } from '../../../store/slices/pack';
import { seedS } from '../../../store/testSeed';

const BIZ = [
  { id: 'a', name: 'B1', sector: 'Bar', city: 'C1', country: 'ES', phone: '600', rating: 4.5, reviews: 20 },
  { id: 'b', name: 'Sin Nada', sector: 'Bar', city: 'Roma', country: 'IT', reviews: 0 },
];

const seen = vi.hoisted(() => ({ toasts: [] as string[], aiImpl: null as null | ((...a: any[]) => any) }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../domain', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, bizById: (id: string) => getBiz().find((b: any) => b.id === id) || null };
});
vi.mock('../../genera/iaview', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, callAI: (...a: any[]) => (seen.aiImpl ? seen.aiImpl(...a) : '') };
});
vi.mock('../../genera/ai-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, callAIData: (...a: any[]) => (seen.aiImpl ? seen.aiImpl(...a) : '') };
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
__resetBizForTests(BIZ as any);
__resetAppstateForTests({ ana: { modelCount: 1, models: [] as string[], unify: false } });
__resetAnaSelForTests('');
__resetRoutingForTests({});
__resetPackForTests([]);
}

beforeEach(resetAll);

describe('deepAnalyzeData', () => {
it('canales + recs solo con hechos', () => {
    const d = deepAnalyzeData(getBiz()[0]);
expect(d.v).toBe(2);
expect(d.channels.map((c: any) => c.key)).toEqual(['web', 'gbp', 'reputacion', 'social', 'seo', 'competencia']);
expect(d.channels[2].status).toBe('con-datos');
expect(d.services.length).toBeGreaterThan(0);
expect(d.brandDossier.nap).toContain('B1');
    const e = deepAnalyzeData(getBiz()[1]);
expect(e.channels[0].status).toBe('no-detectada');
expect(deepAnalyzeData(null)).toBe(null);
  });
});

describe('results/count/unify/slots', () => {
it('analisisResultRows empty/rows (1:1)', () => {
expect(analisisResultRows(null)).toEqual({ empty: 'none', rows: [] });
expect(analisisResultRows({})).toEqual({ empty: 'none', rows: [] });
    const b = { deep: { v: 0 } };
expect(analisisResultRows(b).empty).toBe('legacy');
    const d = deepAnalyzeData(getBiz()[0]);
    const r = analisisResultRows({ deep: d });
expect(r.empty).toBe(null);
expect(r.rows[0]).toHaveProperty('inPack');
  });
it('setAnaModelCountData 1..5 (1:1)', () => {
expect(setAnaModelCountData('3')).toEqual({ n: 3 });
expect((getAna() as any).modelCount).toBe(3);
expect(setAnaModelCountData('99').n).toBe(5);
expect(setAnaModelCountData('x').n).toBe(1);
toggleAnaUnifyData(true);
expect((getAna() as any).unify).toBe(true);
  });
it('anaSlotsData hidden/lleno (1:1)', () => {
expect(anaSlotsData()).toEqual({ hidden: true });
setAnaModelCountData('2');
    const s: any = anaSlotsData();
expect(s.n).toBe(2);
expect(s.models.length).toBe(2);
  });
});

describe('runAnalisisCore', () => {
it('sin negocio avisa (1:1)', async () => {
expect(await runAnalisisCore({ bizId: 'zz' })).toMatchObject({ ok: false });
expect(seen.toasts.join('|')).toContain('Elige un negocio');
  });
it('modelos insuficientes no tocan deep (L2 1:1)', async () => {
setAnaModelCountData('2');
    const r = await runAnalisisCore({ bizId: 'a' });
expect(r).toMatchObject({ ok: false, warn: 'models' });
expect(getBiz()[0].deep).toBe(undefined);
  });
it('corre con IA fake + unify (1:1)', async () => {
seen.aiImpl = async () => '{"brandNotes":"ok"}';
toggleAnaUnifyData(true);
    const r = await runAnalisisCore({ bizId: 'a', singleModel: 'm1' });
expect(r).toMatchObject({ ok: true });
    const deep: any = getBiz()[0].deep;
expect(deep.multi.length).toBe(1);
expect(deep.multi[0]).toMatchObject({ ok: true, jsonOk: true });
  });
it('ana ausente no tumba el unify-check (borde e2e)', async () => {
seen.aiImpl = async () => '{"brandNotes":"ok"}';
    const { __resetAppstateForTests } = await import('../../../store/slices/appstate');
__resetAppstateForTests({ ana: null as any });
    const r = await runAnalisisCore({ bizId: 'a', singleModel: 'm1' });
expect(r).toMatchObject({ ok: true });
  });
});

describe('anaAIReportCore/prep + analyzeWebCore', () => {
it('prep resuelve modelo (1:1)', () => {
    const p = anaReportPrep('m9');
expect(p).toMatchObject({ model: 'm9' });
  });
it('sin deep avisa (1:1)', async () => {
    const r = await anaAIReportCore({ model: 'm1', mp: ['m1', 'p', 'C', 'M'] });
expect(r).toMatchObject({ ok: false, warn: 'nodeep' });
  });
it('informe con IA fake (1:1)', async () => {
seen.aiImpl = async () => '<b>ok</b>';

    const b0 = { ...getBiz()[0], deep: deepAnalyzeData(getBiz()[0]) };
__resetBizForTests([b0, getBiz()[1]] as any);
setAnaSelSlice('a');
setAnaSelSlice('a');
    const r = await anaAIReportCore({ model: 'm1', mp: ['m1', 'p', 'C', 'M Uno'] });
expect(r.ok).toBe(true);
expect(r.title).toContain('M Uno');
expect(r.body).toBe('<b>ok</b>');
  });
it('analyzeWebCore sin negocio avisa (1:1)', async () => {
expect(await analyzeWebCore({ bizId: 'zz' })).toMatchObject({ ok: false });
  });
});
