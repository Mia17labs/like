import { describe, expect, it, vi, beforeEach } from 'vitest';

const stub = vi.hoisted(() => ({
toastImpl: null as null | ((...a: any[]) => any),
tallerOutput: null as null | ((...a: any[]) => any),
tallerFormHtml: null as null | ((...a: any[]) => any),
tallerToolsPanel: null as null | ((...a: any[]) => any),
modelDisplayName: null as null | ((...a: any[]) => any),
callAI: null as null | ((...a: any[]) => any),
termModelsByProvider: null as null | ((...a: any[]) => any),
googleReviewUrl: null as null | ((...a: any[]) => any),
qrImgUrl: null as null | ((...a: any[]) => any),
waMeLink: null as null | ((...a: any[]) => any),
tallerSkillFor: null as null | ((...a: any[]) => any),
tallerCtx: null as null | ((...a: any[]) => any),
tallerModelId: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (...a: any[]) => { if (stub.toastImpl) stub.toastImpl(...a); } };
});

import { registerAct } from '../../../lib/events';
vi.mock('../iaview', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
modelDisplayName: (...a: any[]) => (stub.modelDisplayName ? stub.modelDisplayName(...a) : m.modelDisplayName(...a)),
callAI: (...a: any[]) => (stub.callAI ? stub.callAI(...a) : m.callAI(...a)),
  };
});
vi.mock('../ai-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
modelDisplayNameData: (...a: any[]) => (stub.modelDisplayName ? stub.modelDisplayName(...a) : m.modelDisplayNameData(...a)),
callAIData: (...a: any[]) => (stub.callAI ? stub.callAI(...a) : m.callAIData(...a)),
  };
});
vi.mock('../termview', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, termModelsByProvider: (...a: any[]) => (stub.termModelsByProvider ? stub.termModelsByProvider(...a) : m.termModelsByProvider(...a)) };
});
vi.mock('../../sistema/urls', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
googleReviewUrl: (...a: any[]) => (stub.googleReviewUrl ? stub.googleReviewUrl(...a) : m.googleReviewUrl(...a)),
qrImgUrl: (...a: any[]) => (stub.qrImgUrl ? stub.qrImgUrl(...a) : m.qrImgUrl(...a)),
  };
});
vi.mock('../../comercial/wa', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, waMeLink: (...a: any[]) => (stub.waMeLink ? stub.waMeLink(...a) : m.waMeLink(...a)) };
});

registerAct('tallerSkillFor', (...a: any[]) => (stub.tallerSkillFor ? stub.tallerSkillFor(...a) : (opsMod as any).tallerSkillFor(...a)));
registerAct('tallerCtx', (...a: any[]) => (stub.tallerCtx ? stub.tallerCtx(...a) : (opsMod as any).tallerCtx(...a)));
registerAct('tallerModelId', (...a: any[]) => (stub.tallerModelId ? stub.tallerModelId(...a) : (opsMod as any).tallerModelId(...a)));
registerAct('tallerOutput', (...a: any[]) => (stub.tallerOutput ? stub.tallerOutput(...a) : (opsMod as any).tallerOutput(...a)));
registerAct('tallerToolsPanel', (...a: any[]) => (stub.tallerToolsPanel ? stub.tallerToolsPanel(...a) : (opsMod as any).tallerToolsPanel(...a)));
registerAct('tallerSetStatus', (..._a: any[]) => undefined);
registerAct('tallerBizCardHtml', (..._a: any[]) => undefined);
registerAct('tallerRefreshToolsLive', (..._a: any[]) => undefined);
registerAct('tallerUpdateLivePreview', (..._a: any[]) => undefined);
registerAct('tallerFormHtml', (...a: any[]) => (stub.tallerFormHtml ? stub.tallerFormHtml(...a) : undefined));
import * as opsMod from '../../sistema/ops';
vi.mock('../../sistema/misc', async (importOriginal) => {
  const m: any = await importOriginal();

  return { ...m, dsSyncSelected: (..._a: any[]) => undefined };
});
import {
tallerSaveHistData, tallerLoadHistData, tallerSetLangData, tallerSetToneData,
tallerPickModelData, tallerSetBizData, tallerBizOptionsData,
tallerResolveModelData, tallerFallbackData, tallerBuildAIPromptData,
tallerAITimeoutData, tallerGenerateData, tallerRefineData,
tallerCorrectSendData,
} from '../taller-run';
import { __resetTallerForTests, getTaller } from '../../../store/slices/taller';
import { seedS } from '../../../store/testSeed';

function resetAll() {
  for (const _k of Object.keys(stub)) (stub as any)[_k] = null;
  for (const k of ['S', 'toast', 'persist', 'persistDebounced', 'safeCatch', 'esc',
'tallerCtx', 'tallerPack', 'tallerModelId', 'tallerSkillFor', 'tallerToolsPanel',
'tallerSetStatus', 'tallerOutput', 'tallerRefreshToolsLive',
'tallerUpdateLivePreview', 'tallerBizCardHtml', 'tallerFormHtml',
'dsSyncSelected', 'googleReviewUrl', 'waMeLink', 'qrImgUrl', 'callAI',
'modelDisplayName', 'cleanModelTitle', 'termModelsByProvider',
'renderTaller']) {
    delete (globalThis as any)[k];
  }
seedS({});
__resetTallerForTests({ hist: [], model: '', biz: null } as any);

}

const PACK = { id: 'pack-test', title: 'Pack Test', desc: 'desc', cat: 'web', ai: true };
const CTX = { name: 'B1', sector: 'Bar', city: 'C1', phone: '600123123', address: '', lang: 'es', tone: 'cercano', rating: 4.5, reviews: 120, b: null };

beforeEach(resetAll);

describe('historial/estado', () => {
it('saveHist topa a 30 + loadHist restaura (1:1)', () => {
seedS({ taller: { hist: [] } });
    for (let i = 0; i < 35; i++) tallerSaveHistData({ title: 'h' + i });
expect(getTaller().hist?.length).toBe(30);
expect(getTaller().hist?.[0]?.title).toBe('h34');
    const outs: any[] = [];
stub.tallerOutput = (h: any, p: any, m: any) => outs.push([h, p, m]);
    const h = tallerLoadHistData(0);
expect(h?.title).toBe('h34');
expect(getTaller().pack).toBeUndefined();
expect(outs.length).toBe(1);
expect(tallerLoadHistData(99)).toBeNull();
  });
it('lang/tone/pick/biz (1:1)', () => {
seedS({ taller: {} });
    const seen: string[] = [];
stub.toastImpl = (m: string) => seen.push(m);
stub.modelDisplayName = (id: any) => 'D' + id;
expect(tallerSetLangData('en')).toBe('en');
expect(tallerSetToneData('')).toBe('profesional');
expect(tallerPickModelData('m1')).toBe('m1');
expect(getTaller().model).toBe('m1');
expect(seen.join('|')).toContain('Modelo: Dm1');
    let painted = 0;
stub.tallerFormHtml = () => painted++;
tallerSetBizData('b1');
expect(getTaller().biz).toBe('b1');
expect(painted).toBe(1);
  });
it('bizOptions ordena + marca ganado (1:1)', () => {
seedS({ biz: [{ id: 'b2', name: 'Zeta', city: '', stage: '' }, { id: 'b1', name: 'Alfa', city: 'C1', stage: 'ganado' }] });
expect(tallerBizOptionsData()).toEqual([
      { id: 'b1', label: 'Alfa · C1 ✓' },
      { id: 'b2', label: 'Zeta · ' },
    ]);
  });
it('resolveModel prefiere no-puter + respeta vigente', () => {
stub.termModelsByProvider = () => ({ puter: [['p1', 'puter']], openai: [['o1', 'openai']] });
seedS({ taller: {}, term: {} });
expect(tallerResolveModelData()).toBe('o1');
seedS({ taller: {}, term: { model: 'o1' } });
expect(tallerResolveModelData()).toBe('o1');
seedS({ taller: {}, term: {} });
stub.termModelsByProvider = () => ({ puter: [['p1', 'puter']] });
expect(tallerResolveModelData()).toBe('p1');
  });
});

describe('fallback/prompt', () => {
it('fallback reseñas/nap/default (1:1)', () => {
stub.googleReviewUrl = () => 'http://review/x';
stub.qrImgUrl = (u: string) => 'QR:' + u;
stub.waMeLink = (p: string) => 'WA:' + p;
    const r = tallerFallbackData({ id: 'pack-resenas', title: 'Reseñas' }, CTX, {});
expect(r.html).toContain('QR reseñas');
expect(r.plain).toContain('http://review/x');
    const nap = tallerFallbackData({ id: 'pack-nap', title: 'NAP' }, CTX, {});
expect(nap.html).toContain('Google Business');
    const d = tallerFallbackData({ id: 'pack-x', title: 'X', cat: 'c' }, CTX, {});
expect(d.html).toContain('Plantilla base');
expect(d.plain).toBe('X · B1');
  });
it('fallback carta escribe menuHtml (1:1)', () => {
seedS({ taller: {} });
    const r = tallerFallbackData({ id: 'pack-carta', title: 'Carta' }, CTX, { menu: 'A — 1€' });
expect(r.html).toContain('Carta digital');
expect(getTaller().menuHtml).toContain('<!DOCTYPE html>');
  });
it('prompt IA con skill + rating real (1:1)', () => {
stub.tallerSkillFor = () => ({ name: 'SK', skill: 'haz X' });
    const p = tallerBuildAIPromptData(PACK, CTX, { offer: '10€' });
expect(p).toContain('### SK');
expect(p).toContain('Rating Google conocido: 4.5 · 120 reseñas');
expect(p).toContain('Oferta (precio real): 10€');
expect(p).toContain('no inventes estadísticas ni ROI');
    const p2 = tallerBuildAIPromptData(PACK, { ...CTX, rating: 0, reviews: 0 }, {});
expect(p2).toContain('no inventes valoraciones');
  });
it('AITimeout resuelve y expira (1:1)', async () => {
    await expect(tallerAITimeoutData(Promise.resolve('v'), 500)).resolves.toBe('v');
    await expect(tallerAITimeoutData(new Promise(() => {}), 20)).rejects.toThrow('tardó demasiado');
  });
});

describe('generate/refine/correct (IA simulada)', () => {
it('plantilla sin IA + guarda hist (1:1)', async () => {
seedS({ taller: {} });
stub.tallerCtx = () => ({ ...CTX });
    const outs: any[] = [];
stub.tallerOutput = (h: any, p: any) => outs.push([h, p]);
    const seen: string[] = [];
stub.toastImpl = (m: string) => seen.push(m);
    const r = await tallerGenerateData({ useAI: false, fields: {} });
expect(r.ok).toBe(true);
expect(r.label).toContain('plantilla');
expect(getTaller().hist?.length).toBe(1);
expect(seen.join('|')).toContain('Plantilla lista');
expect(outs.length).toBe(1);
  });
it('IA simulada compone card + refine + correct (1:1)', async () => {
stub.tallerCtx = () => ({ ...CTX });
stub.callAI = async () => 'TEXTO IA';
stub.tallerSkillFor = () => null;
stub.tallerToolsPanel = () => '<tools>';
seedS({ taller: {} });
    const g = await tallerGenerateData({ useAI: true, fields: {} });
expect(g.ok).toBe(true);
expect(g.plain).toContain('TEXTO IA');
expect(g.plain).toContain('Link reseñas:');
expect(g.html).toContain('taller-badge">IA');
    const rf = await tallerRefineData('borrador');
expect(rf.ok).toBe(true);
expect(rf.text).toBe('TEXTO IA');
    const cs = await tallerCorrectSendData('cambia todo', 'borrador', '');
expect(cs.ok).toBe(true);
expect(getTaller().hist?.length).toBe(3);
  });
it('validaciones + error IA con fallback (1:1)', async () => {
expect(await tallerRefineData('')).toMatchObject({ ok: false });
expect(await tallerCorrectSendData('', 'x', '')).toMatchObject({ ok: false, error: 'empty-instr' });
expect(await tallerCorrectSendData('i', '', '')).toMatchObject({ ok: false, error: 'empty' });
stub.tallerCtx = () => ({ ...CTX });
stub.callAI = async () => { throw new Error('boom'); };
stub.googleReviewUrl = () => 'u';
seedS({ taller: {} });
    const r = await tallerGenerateData({ useAI: true, fields: {} });
expect(r.ok).toBe(false);
expect(r.label).toContain('fallback');
expect(r.html).toContain('taller-card');
  });
});
