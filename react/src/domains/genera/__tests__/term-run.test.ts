import { describe, expect, it, vi, beforeEach } from 'vitest';

const stub = vi.hoisted(() => ({
toasts: [] as string[],
skillById: null as null | ((...a: any[]) => any),
readyImpl: null as null | ((...a: any[]) => any),
mediaImpl: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { stub.toasts.push(String(msg)); } };
});
vi.mock('../chatprompt', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, skillById: (...a: any[]) => (stub.skillById ? stub.skillById(...a) : m.skillById(...a)) };
});
vi.mock('../iaview', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, isProviderReady: (...a: any[]) => (stub.readyImpl ? stub.readyImpl(...a) : m.isProviderReady(...a)) };
});
vi.mock('../ai-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, isProviderReadyData: (...a: any[]) => (stub.readyImpl ? stub.readyImpl(...a) : m.isProviderReadyData(...a)) };
});
vi.mock('../models', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, isMediaModel: (...a: any[]) => (stub.mediaImpl ? stub.mediaImpl(...a) : m.isMediaModel(...a)) };
});

const aip = vi.hoisted(() => ({ rows: [] as any[] }));
function setAip(rows: any[]) { aip.rows.length = 0; aip.rows.push(...rows); }
vi.mock('../../../core/catalog', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, AIP: aip.rows };
});
import {
termUidData, termBuildUserContentData, termActiveSkillsData, termToggleSkillData,
termSkillsSystemExtraData, termEffortConfigData, termSetEffortData, termRemoveFileData,
termProjectSystemData, termProjectData, termNewChatData, termLoadChatData,
termDeleteChatData, termSaveCurrentChatData, termExtractArtifactsData,
termModelsByProviderData, termPickModelFromPlusData, termTryImageGenData,
termUseArtInWebData, termSendData, termClearData, termStopData,
getChatArtData, setChatArtData,
} from '../term-run';
import { __resetTermForTests, getTerm } from '../../../store/slices/term';

import { wc } from '../webs-run';
import { seedS } from '../../../store/testSeed';
import { mirrorS } from '../../../lib/utils';

function resetAll() {
stub.toasts = [];
stub.skillById = null; stub.readyImpl = null; stub.mediaImpl = null;
  for (const k of ['S', 'WC', 'TERM_PROJECTS', 'toast', 'persist', 'safeCatch',
'callAI', 'bizById', 'skillById', 'isProviderReady', 'isMediaModel', 'modelSupportsEffort',
'cleanModelTitle', 'modelDisplayName', 'renderTermSide', 'termSetStatus',
'termRenderAttachBar', 'termSyncEffortUI', 'termApplyEffortVisibility',
'termRenderSkillsUI', 'applyTermChatMode', 'showView']) {
    delete (globalThis as any)[k];
  }
seedS({});
Object.assign(wc(), { history: [], lastHtml: '', modelId: 'puter-auto', lastPrompt: '', pendingFiles: [] });
__resetTermForTests({ msgs: [], chats: [], artifacts: [], pendingFiles: [], skills: [] } as any);
}

beforeEach(resetAll);

describe('puros', () => {
it('termUidData formato (1:1)', () => {
expect(termUidData()).toMatch(/^c[0-9a-z]+$/);
  });
it('termBuildUserContentData etiquetas (1:1)', () => {
expect(termBuildUserContentData('hola')).toBe('hola');
seedS({ term: { pendingFiles: [{ name: 'a.png', isImg: true }, { name: 'v.mp4', isVid: true }, { name: 'x.mp3', isAud: true }, { name: 'd.txt' }] } });
    const out = termBuildUserContentData('mira');
expect(out).toContain('[Imagen adjunta: a.png]');
expect(out).toContain('[Vídeo adjunto: v.mp4]');
expect(out).toContain('[Audio adjunto: x.mp3]');
expect(out).toContain('[Archivo: d.txt]');
  });
it('termEffortConfigData 3 niveles (1:1)', () => {
seedS({ term: { effort: 'low' } });
expect(termEffortConfigData()).toMatchObject({ label: 'Bajo', temperature: 0.3, maxTokens: 1024 });
seedS({ term: { effort: 'high' } });
expect(termEffortConfigData()).toMatchObject({ label: 'Alto', temperature: 0.85, maxTokens: 8192 });
seedS({ term: {} });
expect(termEffortConfigData()).toMatchObject({ label: 'Medio', temperature: 0.6 });
  });
it('termSetEffortData guarda + etiqueta (1:1)', () => {
expect(termSetEffortData('high')).toBe('Alto');
expect(getTerm().effort).toBe('high');
expect(termSetEffortData('')).toBe('Medio');
  });
it('termRemoveFileData filtra por índice (1:1)', () => {
seedS({ term: { pendingFiles: [{ name: 'a' }, { name: 'b' }] } });
termRemoveFileData(0);
expect(getTerm().pendingFiles!.map((f: any) => f.name)).toEqual(['b']);
  });
});

describe('skills', () => {
it('termActiveSkillsData + toggle + extra (1:1)', () => {
stub.skillById = (id: any) => (id === 's1' ? { id: 's1', name: 'Uno', prompt: 'P1' } : null);
seedS({ term: { skills: [] } });
expect(termActiveSkillsData()).toEqual([]);
expect(termToggleSkillData('s1')).toMatchObject({ on: true });
expect(termActiveSkillsData()).toMatchObject([{ id: 's1' }]);
expect(termSkillsSystemExtraData()).toContain('[SKILLS ACTIVAS]');
expect(termToggleSkillData('s1')).toMatchObject({ on: false });
expect(termSkillsSystemExtraData()).toBe('');
  });
});

describe('proyectos/chats', () => {
it('termProjectSystemData fallback + termProjectData normaliza (1:1)', () => {
expect(termProjectSystemData()).toContain('Ventas locales');
seedS({ term: { project: 'zzz' } });
expect(termProjectSystemData()).toBe('');
expect(termProjectData('nope')).toBe('ventas');
expect(getTerm().project).toBe('ventas');
expect(getTerm().titleHint).toBe('project');
  });
it('termNewChatData crea entrada visible (1:1)', () => {
    const nid = termNewChatData();
expect(typeof nid).toBe('string');
expect(getTerm().chatId).toBe(nid);
expect(getTerm().chats![0]).toMatchObject({ id: nid, title: 'Nuevo chat' });
  });
it('termSaveCurrentChatData snapshot + termLoadChatData restaura (1:1)', () => {
seedS({ term: { msgs: [{ role: 'user', content: 'hola mundo largo' }], project: 'ventas' } });
termSaveCurrentChatData();
    const chats = getTerm().chats!;
expect(chats).toHaveLength(1);
    const id = chats![0].id;
seedS({ term: { ...(mirrorS()?.term as Record<string, unknown>), msgs: [], chats: getTerm().chats } });
expect(termLoadChatData(id)).toMatchObject({ ok: true });
expect(getTerm().msgs).toMatchObject([{ role: 'user' }]);
expect(termLoadChatData('zzz').ok).toBe(false);
  });
it('termDeleteChatData borra + limpia activo (1:1)', () => {
seedS({ term: { chatId: 'a', msgs: [{ role: 'user', content: 'x' }], chats: [{ id: 'a' }, { id: 'b' }] } });
termDeleteChatData('b');
expect(getTerm().chats!.map((c: any) => c.id)).toEqual(['a']);
termDeleteChatData('a');
expect(getTerm().msgs).toEqual([]);
expect(getTerm().chatId).toBe(null);
  });
it('termExtractArtifactsData registra fence (1:1)', () => {
termExtractArtifactsData('mira:\n```html\n<html><body>' + 'x'.repeat(50) + '</body></html>\n```', 'm1');
    const arts = getTerm().artifacts!;
expect(arts).toHaveLength(1);
expect(arts![0]).toMatchObject({ isHtml: true, model: 'm1' });

expect(getChatArtData(arts![0].id!)).toContain('<html>');
termExtractArtifactsData('', 'm1');
  });
});

describe('modelos/envío', () => {
it('termModelsByProviderData agrupa (1:1)', () => {
setAip([['m1', 'google', 'G', 'M1'], ['m2', 'openai', 'O', 'M2']]);
stub.readyImpl = () => true;
    const by: any = termModelsByProviderData();
expect(Object.keys(by).sort()).toEqual(['google', 'openai']);
  });
it('termPickModelFromPlusData valida media (1:1)', () => {
setAip([['img', 'puter', 'P', 'Img']]);
stub.mediaImpl = () => true;
    const msgs: string[] = stub.toasts;
expect(termPickModelFromPlusData('img').ok).toBe(false);
expect(msgs.join('|')).toContain('imagen/vídeo');
expect(termPickModelFromPlusData('').ok).toBe(false);
  });
it('termTryImageGenData sin medios lanza (1:1)', async () => {
seedS({ conn: { pollinationsEnabled: false, puterEnabled: false }, aiKeys: {} });
    await expect(termTryImageGenData('un gato')).rejects.toThrow('Pollinations OFF');
  });
it('termUseArtInWebData sin código avisa (1:1)', () => {
expect(termUseArtInWebData('zzz').ok).toBe(false);

setChatArtData('k1', '<html>web</html>');
    (globalThis as any).showView = () => {};
    const r: any = termUseArtInWebData('k1');
expect(r).toMatchObject({ ok: true });
expect(wc().lastHtml).toBe('<html>web</html>');
  });
it('termSendData vacío/ocupado (1:1)', async () => {
    const msgs: string[] = stub.toasts;
expect(await termSendData('   ', {})).toMatchObject({ ok: false, reason: 'empty' });
seedS({ term: { busy: true, pendingFiles: [] } });
expect(await termSendData('hola', {})).toMatchObject({ ok: false, reason: 'busy' });
expect(msgs.join('|')).toContain('Espera a que termine');
  });
it('termSendData /clear limpia (1:1)', async () => {
seedS({ term: { msgs: [{ role: 'user', content: 'x' }], model: 'puter-auto' } });
    let cleared = false;
    const r: any = await termSendData('/clear', { clearInput: () => { cleared = true; } });
expect(r).toMatchObject({ ok: true, reason: 'clear' });
expect(getTerm().msgs).toEqual([]);
expect(cleared).toBe(true);
  });
it('termClearData + termStopData (1:1)', () => {
seedS({ term: { msgs: [{ role: 'user', content: 'x' }], busy: true, genId: 3, model: 'm' } });
termClearData();
expect(getTerm().msgs).toEqual([]);
    let busy: any = null;
termStopData({ setBusy: (v: any) => { busy = v; } });
expect(getTerm().abort).toBe(true);
expect(getTerm().busy).toBe(false);
expect(busy).toBe(false);
  });
});
