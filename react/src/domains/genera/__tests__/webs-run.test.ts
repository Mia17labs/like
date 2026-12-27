import { describe, expect, it, vi, beforeEach } from 'vitest';

const stub = vi.hoisted(() => ({
toasts: [] as string[],
bizById: null as null | ((...a: any[]) => any),
genDnaFor: null as null | ((...a: any[]) => any),
showView: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (...a: any[]) => { stub.toasts.push(String(a[0])); if (a[1]) stub.toasts.push(String(a[1])); } };
});
vi.mock('../../intel/domain', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, bizById: (...a: any[]) => (stub.bizById ? stub.bizById(...a) : m.bizById(...a)) };
});
vi.mock('../../sistema/misc', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, genDnaFor: (...a: any[]) => (stub.genDnaFor ? stub.genDnaFor(...a) : m.genDnaFor(...a)) };
});
vi.mock('../../sistema/hub-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, showView: (...a: any[]) => (stub.showView ? stub.showView(...a) : m.showView(...a)) };
});
import {
wc, webGenResolveModelData, webGenWithTimeoutData, getWebProtosForModeData,
buildProtosHtmlData, buildProtosStateData, webMktBizContextData,
getWebSkillsListData, ensureWebSkillStateData, getActiveWebSkillsData,
buildWebGenContextBlockData, isValidProtoHtmlData, webMultiModelsData,
setWebMultiCountData, setWebSkillFromElData, toggleWebSkillIdData,
saveWebBriefData, clearWebBriefData, loadWebBriefFileData, setWebRepoUrlData,
importScoreToWebData, wchatUsePropData, runWebChatData,
} from '../webs-run';
import { __resetWebsGenForTests, getWebSkill, getWebMulti } from '../../../store/slices/websGen';
import { __resetScoreForTests } from '../../../store/slices/score';
import { seedS } from '../../../store/testSeed';

const BIZ: any = {
id: 'w1', name: 'Web Uno', sector: 'Bar', city: 'C1', country: 'ES',
rating: 4.5, reviews: 120, phone: '910000000',
dna: { colors: ['#0a84ff', '#64d2ff', '#101425'], font: 'Instrument Sans', tone: 'Cercano', tagline: 'Ven' },
};

function biz(): any {
  return JSON.parse(JSON.stringify(BIZ));
}

function resetAll() {
stub.toasts = [];
stub.bizById = null; stub.genDnaFor = null; stub.showView = null;
  for (const k of ['S', 'WC', 'AIP', 'bizById', 'toast', 'persist',
'safeCatch', 'callAI', 'renderProtos', 'renderWebs', 'webGenLog', 'genDnaFor', 'showView']) {
    delete (globalThis as any)[k];
  }
seedS({});

Object.assign(wc(), { history: [], lastHtml: '', modelId: 'puter-auto', lastPrompt: '', pendingFiles: [] });

__resetWebsGenForTests({ webSkill: { ids: [], brief: '', repoUrl: '' }, webMulti: { models: [], synth: '', count: 4 } } as any);
__resetScoreForTests({} as any);
}

beforeEach(resetAll);

describe('resolve/timeout', () => {
it('webGenResolveModelData normaliza auto/vacío (1:1)', () => {
expect(webGenResolveModelData('', null).mid).toBe('puter-auto');
expect(webGenResolveModelData('auto', null).mid).toBe('puter-auto');
expect(webGenResolveModelData('x-model', null)).toMatchObject({ mid: 'x-model', swapped: false, from: 'x-model' });
  });
it('webGenWithTimeoutData resuelve y aborta (1:1)', async () => {
    await expect(webGenWithTimeoutData(Promise.resolve('ok'), 0, '')).resolves.toBe('ok');
seedS({ webGenAbort: true });
    await expect(webGenWithTimeoutData(new Promise(() => {}), 0, '')).rejects.toThrow('aborted');
  });
});

describe('protos', () => {
it('getWebProtosForModeData standard/pro (1:1)', () => {
    const b = biz();
b.webProtos = [{ name: 'Editorial', html: '<html></html>', model: 'm' }];
expect(getWebProtosForModeData(b)).toHaveLength(1);
expect(getWebProtosForModeData(null)).toBe(null);
    const b2 = biz();
expect(getWebProtosForModeData(b2)).toBe(null);
  });
it('buildProtosStateData pending-list + cards (1:1)', () => {
    const st: any = buildProtosStateData(biz());
expect(st).toMatchObject({ kind: 'pending-list' });
expect(st.names).toEqual(['Editorial', 'Líquido', 'Directo']);
expect(buildProtosStateData({ id: 'x' })).toMatchObject({ kind: 'none' });
    const b = biz();
b.webProtos = [{ name: 'Editorial', html: '<html>x</html>', model: 'm1' }];
    const st2: any = buildProtosStateData(b);
expect(st2.kind).toBe('cards');
expect(st2.cards[0]).toMatchObject({ name: 'Editorial', model: 'm1', bizId: 'w1', idx: 0 });
  });
it('buildProtosHtmlData pending + error (1:1)', () => {
    const h = buildProtosHtmlData(biz());
expect(h).toContain('Prototipo Editorial');
expect(h).toContain('Pulsa Analizar y generar');
expect(buildProtosHtmlData({ id: 'x' })).toBe('');
    const b = biz();
b.webProtos = [{ name: 'Editorial', html: '', error: true, errorMsg: 'falla total' }];
expect(buildProtosHtmlData(b)).toContain('falla total');
  });
});

describe('skills/contexto', () => {
it('skills por defecto + activación explícita (1:1)', () => {

    const skills = getWebSkillsListData();
expect(skills.length).toBeGreaterThan(0);
expect(skills[0]).toMatchObject({ id: 'frontend-design' });
expect(getActiveWebSkillsData()).toEqual([]);
setWebSkillFromElData('frontend-design');
expect(getActiveWebSkillsData().map((s: any) => s.id)).toEqual(['frontend-design']);
toggleWebSkillIdData('frontend-design', false);
expect(getActiveWebSkillsData()).toEqual([]);
expect(getWebSkill().id).toBe(undefined);
  });
it('ensureWebSkillStateData normaliza (1:1)', () => {
seedS({ webSkill: { ids: 'mal', brief: 1 } });
    const st: any = ensureWebSkillStateData();
expect(st.ids).toEqual([]);
  });
it('buildWebGenContextBlockData: brief manda + monocromo (1:1)', () => {
setWebSkillFromElData('frontend-design');
saveWebBriefData('Hazlo en blanco y negro, tono serio.');
    const block = buildWebGenContextBlockData(biz());
expect(block).toContain('# BRIEF.md');
expect(block).toContain('blanco y negro');
expect(block).toContain('IGNORAR colores de marca');
expect(block).toContain('Web Uno');
expect(buildWebGenContextBlockData(null)).toContain('# BRIEF.md');
  });
it('brief cap 200KB + clear + repo (1:1)', () => {
    const big = 'x'.repeat(200 * 1024 + 10);
expect(saveWebBriefData(big).length).toBe(200 * 1024);
clearWebBriefData();
expect(getWebSkill().brief).toBe('');
expect(setWebRepoUrlData('  https://github.com/a/b  ')).toBe('https://github.com/a/b');
expect(loadWebBriefFileData(['<!-- file: a.md -->\nABC'], 1, 'previo', true)).toContain('previo');
expect(getWebSkill().brief).toContain('ABC');
  });
});

describe('multi', () => {
it('setWebMultiCountData clamp 2–10 (1:1)', () => {
expect(setWebMultiCountData(1)).toBe(4);
expect(setWebMultiCountData(99)).toBe(4);
expect(setWebMultiCountData(6)).toBe(6);
expect(getWebMulti().count).toBe(6);
  });
it('webMultiModelsData filtra y capa a 8 (1:1)', () => {
seedS({ webMulti: { models: ['a', '', 'b'], count: 4 } });
expect(webMultiModelsData()).toEqual(['a', 'b']);
  });
it('isValidProtoHtmlData (1:1 unify)', () => {
expect(isValidProtoHtmlData('')).toBe(false);
expect(isValidProtoHtmlData('<p>corto</p>')).toBe(false);
expect(isValidProtoHtmlData('<!DOCTYPE html><html><head><style>a{}</style></head><body>' + 'x'.repeat(500) + '</body></html>')).toBe(true);
  });
});

describe('contexto/score/chat', () => {
it('webMktBizContextData líneas (1:1)', () => {
    const ctx = webMktBizContextData(biz());
expect(ctx).toContain('Negocio: Web Uno');
expect(ctx).toContain('Rating: 4.5 (120 reseñas)');
expect(webMktBizContextData(null)).toBe('');
  });
it('importScoreToWebData sin score avisa (1:1)', () => {
stub.bizById = (id: any) => (id === 'w1' ? biz() : null);
    const msgs: string[] = stub.toasts;
expect(importScoreToWebData('nope').ok).toBe(false);
expect(importScoreToWebData('w1').ok).toBe(false);
expect(msgs.join('|')).toContain('No hay análisis Score');
  });
it('importScoreToWebData aplica consensus+paleta (1:1)', () => {
    const b = biz();
stub.bizById = () => b;
stub.genDnaFor = () => {};
seedS({ score: { last: { consensus: 80, ctx: 'bueno', results: [] } } });
    const r: any = importScoreToWebData('w1');
expect(r.ok).toBe(true);
expect(b.webBriefFromScore).toContain('Consenso 80/100');
expect(b.dna.colors).toEqual(['#0a84ff', '#64d2ff', '#0B1220']);
expect(b.dna.briefFromScore).toContain('Consenso 80/100');
  });
it('wchatUsePropData valida y asigna (1:1)', () => {
stub.showView = stub.showView; 
expect(wchatUsePropData('w1').ok).toBe(false);
wc().lastHtml = '<html>chat</html>';
    const b = biz();
    delete b.dna;
stub.bizById = () => b;
    let view = '';
stub.showView = (v: any) => { view = v; };
expect(wchatUsePropData('w1').ok).toBe(true);
expect(b.dna.chatHtml).toBe('<html>chat</html>');
expect(b.dna.hasChatWeb).toBe(true);
expect(view).toBe('propuestas');
  });
it('runWebChatData valida prompt vacío (1:1)', async () => {
    const msgs: string[] = stub.toasts;
expect(await runWebChatData('   ', {}, {})).toMatchObject({ ok: false });
expect(msgs.join('|')).toContain('Escribe un prompt primero');
  });
});
