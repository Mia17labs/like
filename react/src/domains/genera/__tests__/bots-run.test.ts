import { describe, expect, it, vi, beforeEach } from 'vitest';

const stub = vi.hoisted(() => ({
toasts: [] as string[],
aiImpl: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { stub.toasts.push(String(msg)); } };
});
vi.mock('../iaview', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, callAI: (...a: any[]) => (stub.aiImpl ? stub.aiImpl(...a) : m.callAI(...a)) };
});
vi.mock('../ai-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, callAIData: (...a: any[]) => (stub.aiImpl ? stub.aiImpl(...a) : m.callAIData(...a)) };
});

vi.mock('../../../core/catalog', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, AIP: [] };
});
import {
botsUidData, botsActiveData, botsNewData, botsSelectData, botsDeleteData,
botsDuplicateData, botsApplyFormData, botsSaveData, botsTestSendData,
} from '../bots-run';
import { __resetBotsForTests, getBots } from '../../../store/slices/bots';
import { __resetBizForTests } from '../../../store/slices/biz';
import { seedS } from '../../../store/testSeed';

function resetAll() {
stub.toasts = [];
stub.aiImpl = null;
  for (const k of ['S', 'toast', 'persist', 'safeCatch', 'callAI', 'renderBots',
'renderBotsList', 'botsFillEmbed', 'botsRenderTest', '__mpickHandlers']) {
    delete (globalThis as any)[k];
  }
seedS({});
__resetBotsForTests({ list: [], activeId: null, testMsgs: [] } as any);
__resetBizForTests({} as any);
}

beforeEach(resetAll);

describe('crud', () => {
it('uid formato + new/select/dup/delete (1:1)', () => {
expect(botsUidData()).toMatch(/^bot-[0-9a-z]+$/);
seedS({ bots: { list: [], activeId: null, testMsgs: [] }, term: { model: 'm9' } });
    const b = botsNewData();
expect(b.model).toBe('m9');
expect(botsActiveData()?.id).toBe(b.id);
    const c = botsDuplicateData();
expect(c?.name).toBe('Nuevo bot (copia)');
expect(c?.status).toBe('draft');
expect(c?.id).not.toBe(b.id);
botsSelectData(b.id);
expect(botsActiveData()?.id).toBe(b.id);
expect(botsDeleteData()).toBe(true);
expect(getBots().list.length).toBe(1);
  });
it('delete sin activo no rompe (1:1)', () => {
seedS({ bots: { list: [], activeId: null, testMsgs: [] } });
expect(botsDeleteData()).toBe(false);
expect(botsDuplicateData()).toBeNull();
  });
it('applyForm + save (1:1)', () => {
seedS({ bots: { list: [], activeId: null, testMsgs: [] }, term: {} });
    const seen: string[] = stub.toasts;
expect(botsSaveData({})).toBe(false);
expect(seen.join('|')).toContain('No hay bot');
botsNewData();
expect(botsSaveData({ name: '  Bot Uno ', rules: [{ trigger: 'hola', action: 'reply', value: 'hey' }, { trigger: '  ' }] })).toBe(true);
    const b = botsActiveData();
expect(b?.name).toBe('Bot Uno');
expect(b?.rules).toEqual([{ id: 1, trigger: 'hola', action: 'reply', value: 'hey' }]);
expect(seen.join('|')).toContain('Bot guardado');
  });
it('applyForm directo normaliza (1:1)', () => {
    const b: any = { name: 'Viejo', rules: [] };
botsApplyFormData(b, { name: '  Nuevo ', tone: '', rules: [{ trigger: 'x' }] });
expect(b.name).toBe('Nuevo');
expect(b.tone).toBe('cercano');
expect(b.rules).toEqual([{ id: 1, trigger: 'x', action: 'reply', value: '' }]);
expect(botsApplyFormData(null, {})).toBeNull();
  });
});

describe('testSend', () => {
it('sin bot o sin texto no hace nada (1:1)', async () => {
expect(await botsTestSendData('hola')).toBe(false);
seedS({ bots: { list: [], activeId: null, testMsgs: [] }, term: {} });
botsNewData();
expect(await botsTestSendData('   ')).toBe(false);
  });
it('respuesta local + lead (1:1)', async () => {
seedS({ bots: { list: [], activeId: null, testMsgs: [] }, term: {} });
botsNewData();
    const ok = await botsTestSendData('¿qué horario tenéis?');
expect(ok).toBe(true);
    const msgs = getBots().testMsgs;
expect(msgs.length).toBe(2);
expect(msgs[0]).toMatchObject({ role: 'user' });
expect(msgs[1].role).toBe('bot');
  });
it('vía IA simulada + fallback sin modelo (1:1)', async () => {
seedS({ bots: { list: [], activeId: null, testMsgs: [] }, term: {} });
botsNewData();
stub.aiImpl = async () => 'Respuesta IA';
    await botsTestSendData('zzz sin faq');
expect(getBots().testMsgs.at(-1)).toMatchObject({ role: 'bot', text: 'Respuesta IA' });
stub.aiImpl = null;
    await botsTestSendData('otra cosa rara');
expect(getBots().testMsgs.at(-1)?.text).toContain('Gracias por tu mensaje');
  });
});
