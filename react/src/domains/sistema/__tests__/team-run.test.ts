import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
applyPipeStageData, requestPipeMove, approvePipeMoveData, rejectPipeMoveData,
ensureTasksData, assignTaskData, deleteTaskData, completeTaskData,
teamAssignees, comercialesList, pickComercialForBiz, manualCatOpts, servLogData,
} from '../team-run';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetTasksForTests, getTasks } from '../../../store/slices/tasks';
import { __resetUsersForTests } from '../../../store/slices/users';
import { __resetAutoForTests } from '../../../store/slices/auto';
import { __resetPipeApprovalsForTests, getPipeApprovals, addPipeApprovalSlice } from '../../../store/slices/pipeApprovals';
import { __resetServForTests, getServ } from '../../../store/slices/serv';
import { __resetGoalForTests } from '../../../store/slices/goal';
import { seedS } from '../../../store/testSeed';

const USERS = [
  { id: 'a1', name: 'Admin', role: 'admin', active: true },
  { id: 'c1', name: 'Com1', role: 'comercial', active: true, zone: 'ES' },
  { id: 'c2', name: 'Com2', role: 'comercial', active: false, zone: 'IT' },
];

const seen = vi.hoisted(() => ({
toasts: [] as string[],
userImpl: null as null | (() => any),
teamImpl: null as null | (() => boolean),
}));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});
vi.mock('../../intel/domain', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, bizById: (id: string) => getBiz().find((b: any) => b.id === id) || null };
});
vi.mock('../auth-run', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
currentUser: () => (seen.userImpl ? seen.userImpl() : null),

canManageTeam: () => (seen.teamImpl ? seen.teamImpl() : true),
  };
});

function resetAll() {
seedS({});
seen.toasts = [];
seen.userImpl = null;
seen.teamImpl = null;
__resetBizForTests([{ id: 'b1', name: 'Lead', stage: 'nuevo', country: 'ES' }] as any);
__resetTasksForTests([]);
__resetUsersForTests(USERS as any);
__resetAutoForTests();
__resetPipeApprovalsForTests([]);
__resetServForTests();
__resetGoalForTests();
  
  vi.stubEnv('VITE_SUPABASE_URL', '');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
}

beforeEach(resetAll);

describe('pipe', () => {
it('apply muta + ganado avisa (1:1)', () => {
    const b = getBiz()[0];
expect(applyPipeStageData(b, 'contactado', 'nuevo')).toMatchObject({ ok: true });
expect(b.stage).toBe('contactado');
applyPipeStageData(b, 'ganado', 'contactado');
expect(seen.toasts.join('|')).toContain('ganado');
expect(applyPipeStageData(null)).toMatchObject({ ok: false });
  });
it('request duplica-protegida + approve/reject (1:1)', () => {
    const b = getBiz()[0];
expect(requestPipeMove(b, 'contactado', 'nuevo')).toMatchObject({ ok: true, requested: true });
expect(requestPipeMove(b, 'contactado', 'nuevo')).toMatchObject({ ok: false });
expect(seen.toasts.join('|')).toContain('solicitud pendiente');
    const req = getPipeApprovals()[0];
expect(approvePipeMoveData(req.id)).toMatchObject({ ok: true });
expect(getBiz()[0].stage).toBe('contactado');
expect(approvePipeMoveData(req.id)).toMatchObject({ ok: false });
expect(rejectPipeMoveData('zz')).toMatchObject({ ok: false });
  });
it('approve sin permiso deniega (1:1)', () => {
seen.teamImpl = () => false;
addPipeApprovalSlice({ id: 'r1', bizId: 'b1', toStage: 'x', fromStage: 'nuevo', status: 'pending' } as any);
expect(approvePipeMoveData('r1')).toMatchObject({ ok: false });
  });
});

describe('tasks', () => {
it('assign valida + crea + asigna lead (1:1)', () => {
expect(assignTaskData({ title: '', toId: 'c1' })).toMatchObject({ ok: false });
expect(assignTaskData({ title: 'Llamar', toId: '' })).toMatchObject({ ok: false });
expect(assignTaskData({ title: 'Llamar', toId: 'c1', bizId: 'b1' })).toMatchObject({ ok: true });
expect(getTasks().length).toBe(1);
expect(getTasks()[0]).toMatchObject({ title: 'Llamar', toUserId: 'c1', status: 'open' });
expect(getBiz()[0].ownerId).toBe('c1');
expect(seen.toasts.join('|')).toContain('lead asignado');
  });
it('delete/complete con permiso de asignado (1:1)', () => {
seen.userImpl = () => ({ id: 'c1' });
assignTaskData({ title: 'T', toId: 'c1' });
    const t = getTasks()[0];
expect(completeTaskData(t.id)).toMatchObject({ ok: true });
expect(getTasks()[0].status).toBe('done');
expect(deleteTaskData(t.id)).toMatchObject({ ok: true });
expect(getTasks()).toEqual([]);
expect(ensureTasksData()).toEqual([]);
  });
it('complete ajeno sin poder deniega (1:1)', () => {
seen.userImpl = () => ({ id: 'other' });
assignTaskData({ title: 'T', toId: 'c1' });
seen.teamImpl = () => false;
expect(completeTaskData(getTasks()[0].id)).toMatchObject({ ok: false });
  });
});

describe('assignees / pick / opts / servLog', () => {
it('listas por rol (admin fuera) + pick round-robin por zona (1:1)', () => {
expect(teamAssignees().map((u: any) => u.id)).toEqual(['c1']);
expect(comercialesList().map((u: any) => u.id)).toEqual(['c1']);
expect(pickComercialForBiz({ country: 'ES' })!.id).toBe('c1');
expect(pickComercialForBiz({ country: 'ZZ' })!.id).toBe('c1');
  });
it('manualCatOpts estáticas de domains (1:1)', () => {
    const opts = manualCatOpts();
expect(opts.length).toBeGreaterThan(50);
expect(opts[0]).toEqual({ v: 'restaurant', label: expect.any(String) });
  });
it('servLogData tope 80 (1:1)', () => {
    for (let i = 0; i < 90; i++) servLogData('m' + i, 'info');
expect(getServ().log.length).toBe(80);
expect(getServ().log[0].msg).toBe('m89');
  });
});
