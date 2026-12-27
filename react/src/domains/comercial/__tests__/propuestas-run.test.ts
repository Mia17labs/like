import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
proposalTemplate, proposalsData, packToProposalsData, aiTranslateProposalData,
translateProposalData, scheduleSequenceData, goProposalForData, anaToProposalData,
setPipeFilterData, assignBizOwnerData, myTasksData, genAiMsgData,
setPropAiModelData, showMorePipelineData,
} from '../propuestas-run';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetPackForTests, getPack } from '../../../store/slices/pack';
import { __resetPropBizForTests } from '../../../store/slices/propBiz';
import { __resetPackBizForTests, getPackBiz } from '../../../store/slices/packBiz';
import { __resetUsersForTests } from '../../../store/slices/users';
import { __resetAuthForTests } from '../../../store/slices/auth';
import { __resetTasksForTests } from '../../../store/slices/tasks';
import { __resetMiscForTests, getPipeShown } from '../../../store/slices/misc';
import { __resetSysstateForTests, getPipeFilter } from '../../../store/slices/sysstate';
import { getPropAiModel } from '../../../store/slices/misc';

import { __resetOutboxForTests, getOutbox } from '../../../store/slices/outbox';

import * as miscMod from '../../sistema/misc';
import { seedS } from '../../../store/testSeed';

const BIZ = [
  { id: 'a', name: 'B1', sector: 'Bar', city: 'C1', country: 'ES', phone: '600', rating: 4, reviews: 10, stage: 'nuevo' },
  { id: 'b', name: 'Otro', sector: 'Bar', city: 'Roma', country: 'IT', reviews: 1, stage: 'contactado' },
];

const seen = vi.hoisted(() => ({
toasts: [] as string[],
shown: [] as string[],
aiImpl: null as null | ((...a: any[]) => any),
pickImpl: null as null | (() => any),
trImpl: null as null | ((...a: any[]) => any),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../../intel/domain', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, bizById: (id: string) => getBiz().find((b: any) => b.id === id) || null };
});
vi.mock('../../genera/iaview', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
callAI: (...a: any[]) => (seen.aiImpl ? seen.aiImpl(...a) : ''),
pickTranslateModel: () => (seen.pickImpl ? seen.pickImpl() : 'puter-auto'),
aiTranslateText: (...a: any[]) => (seen.trImpl ? seen.trImpl(...a) : ''),
  };
});
vi.mock('../../genera/ai-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
callAIData: (...a: any[]) => (seen.aiImpl ? seen.aiImpl(...a) : ''),
pickTranslateModelData: () => (seen.pickImpl ? seen.pickImpl() : 'puter-auto'),
aiTranslateTextData: (...a: any[]) => (seen.trImpl ? seen.trImpl(...a) : ''),
  };
});
vi.mock('../../sistema/hub-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, showView: (v: string) => { seen.shown.push(v); } };
});

function resetAll() {
seedS({});
seen.toasts = [];
seen.shown = [];
seen.aiImpl = null;
seen.pickImpl = null;
seen.trImpl = null;
__resetBizForTests(BIZ as any);
__resetPackForTests([]);
__resetPropBizForTests(null);
__resetPackBizForTests(null);
__resetUsersForTests([]);
__resetTasksForTests([]);
__resetMiscForTests();
__resetSysstateForTests();
__resetOutboxForTests([]);

  delete (globalThis as any)._gcMi;
  (globalThis as any)._gcMi = {
moneyFmt: (...a: any[]) => (miscMod as any).moneyFmt(...a),
agencyName: (...a: any[]) => (miscMod as any).agencyName(...a),
agentName: (...a: any[]) => (miscMod as any).agentName(...a),
  };
  delete (globalThis as any)._gcHr;
  (globalThis as any)._gcHr = { showView: (v: string) => { seen.shown.push(v); } };
}

beforeEach(resetAll);

describe('proposalTemplate', () => {
it('plantilla ES con pack explícito (1:1)', () => {
    const t = proposalTemplate(getBiz()[0], ['web-pro'])!;
expect(t.lang).toBe('es');
expect(t.body).toContain('B1');
expect(t.body).toContain('Inversión:');
expect(t.wa).toContain('¿Os la enseño?');
expect(t.setup).toBeGreaterThan(0);
expect(proposalTemplate(null)).toBe(null);
  });
});

describe('proposalsData/packToProposals', () => {
it('resuelve negocio+plantilla (1:1)', () => {
    const d = proposalsData('a');
expect(d).toMatchObject({ bizId: 'a', empty: false });
expect(d.tpl!.body).toContain('B1');
expect(proposalsData('zz')).toMatchObject({ empty: true });
  });
it('packToProposals valida (1:1)', () => {
expect(packToProposalsData('a')).toMatchObject({ ok: false });
expect(seen.toasts.join('|')).toContain('Añade servicios');
__resetPackForTests(['web-pro'] as any);
expect(packToProposalsData('')).toMatchObject({ ok: false });
  });
});

describe('translate', () => {
it('aiTranslateProposalData JSON + fallback (1:1)', async () => {
seen.pickImpl = () => 'm1';
seen.aiImpl = async () => '{"body_html":"<p>Hola</p>","wa_text":"Hola"}';
    const r = await aiTranslateProposalData(getBiz()[0], '<p>Hi</p>', 'Hi', 'it');
expect(r).toMatchObject({ body: '<p>Hola</p>', wa: 'Hola', model: 'm1' });
seen.aiImpl = async () => 'not json';
seen.trImpl = async (t: string) => 'T:' + t;
    const r2 = await aiTranslateProposalData(getBiz()[0], '<p>Hi</p>', 'Hi', 'it');
expect(r2.body).toContain('T:');
  });
it('translateProposalData valida ES sin forzar (1:1)', async () => {
expect(await translateProposalData({ bizId: 'zz' })).toMatchObject({ ok: false });
expect(await translateProposalData({ bizId: 'a' })).toMatchObject({ ok: false });
expect(seen.toasts.join('|')).toContain('Forzar');
  });
});

describe('secuencia y navegación', () => {
it('scheduleSequenceData 3 toques + promueve (1:1)', () => {
expect(scheduleSequenceData('zz')).toMatchObject({ ok: false });
expect(scheduleSequenceData('a')).toMatchObject({ ok: true });

expect(getOutbox().length).toBe(3);
expect(getBiz()[0].stage).toBe('propuesta');
  });
it('goProposalForData pack por defecto (1:1)', () => {
goProposalForData('a');
expect(getPack()).toEqual(['web-pro', 'gbp', 'repu']);
expect(getPackBiz()).toBe('a');
expect(seen.shown).toEqual(['propuestas']);
  });
it('anaToProposalData sin deep avisa (1:1)', () => {
expect(anaToProposalData('a')).toMatchObject({ ok: false });
  });
it('setPipeFilterData mine/all (1:1)', () => {
setPipeFilterData('mine');
expect(getPipeFilter()).toBe('mine');
setPipeFilterData('zz');
expect(getPipeFilter()).toBe('all');
  });
});

describe('assign/myTasks/genAiMsg', () => {
it('assignBizOwnerData dueño y sin dueño (1:1)', () => {
__resetUsersForTests([{ id: 'u1', name: 'Com', role: 'comercial', active: true }] as any);
expect(assignBizOwnerData('zz', 'u1')).toMatchObject({ ok: false });
expect(assignBizOwnerData('a', 'u1')).toMatchObject({ ok: true });
expect(getBiz()[0]).toMatchObject({ ownerId: 'u1', ownerName: 'Com' });
expect(assignBizOwnerData('a', '')).toMatchObject({ ok: true });
expect(seen.toasts.join('|')).toContain('Sin dueño');
  });
it('myTasksData cuenta + avisa una vez (1:1)', () => {
__resetAuthForTests({ userId: 'u1' } as any);
__resetUsersForTests([{ id: 'u1', name: 'Com', role: 'comercial', active: true }] as any);
expect(myTasksData()).toMatchObject({ n: 0, toastOnce: false });
__resetTasksForTests([{ id: 't1', status: 'open', toUserId: 'u1' }] as any);
expect(myTasksData()).toMatchObject({ n: 1, toastOnce: true });
expect(myTasksData().toastOnce).toBe(false);
  });
it('genAiMsgData parse WA/EMAIL (1:1)', async () => {
seen.aiImpl = async () => 'WA:\nHola ven\n\nEMAIL:\nAsunto X\nCuerpo Y';
    const r = await genAiMsgData('a');
expect(r).toMatchObject({ ok: true, wa: 'Hola ven', subject: 'Asunto X' });
expect(r.body).toContain('Cuerpo Y');
seen.aiImpl = async () => { throw new Error('down'); };
expect(await genAiMsgData('a')).toMatchObject({ ok: false });
  });
it('setPropAiModelData/showMorePipelineData (1:1)', () => {
setPropAiModelData('m9');
expect(getPropAiModel()).toBe('m9');
showMorePipelineData('nuevo');
expect((getPipeShown() || {}).nuevo).toBe(80);
  });
});
