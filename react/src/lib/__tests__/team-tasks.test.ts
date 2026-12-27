import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../lib/supabase', () => ({
  supabaseReady: () => true,
  __resetSupabaseForTests: () => {},
  supabase: () => ({
    from: (t: string) => {
      if (t !== 'team_tasks') throw new Error('tabla ' + t);
      return {
        select: () => ({
          neq: () => ({
            order: () => ({
              limit: async () => ({ data: [], error: null }),
            }),
          }),
        }),
        insert: (row: Record<string, unknown>) => ({
          select: () => ({
            maybeSingle: async () => ({ data: { ...row, id: 'srv-1' }, error: null }),
          }),
        }),
        update: () => ({
          eq: async () => ({ error: null }),
        }),
        delete: () => ({
          eq: async () => ({ error: null }),
        }),
      };
    },
    channel: () => ({
      on: () => ({
        subscribe: () => ({}),
      }),
    }),
  }),
}));

vi.mock('../../lib/ai-edge', () => ({
  edgeCall: vi.fn(async () => ({ ok: true, users: [{ id: 'u2', display: 'Marco', role: 'comercial', active: true }] })),
  hasServerKey: vi.fn(),
  __resetAiEdgeForTests: vi.fn(),
}));

import { __resetAuthForTests } from '../../store/slices/auth';
import { assignTeamTask, completeTeamTask, deleteTeamTask, dropTeamTask, loadTeamTasks, mapTaskRow, mergeTeamTasks, startTeamTasksFeed, subscribeTeamTasks } from '../../lib/team-tasks';
import { teamRoster } from '../../lib/ai-team';

beforeEach(() => {
  vi.clearAllMocks();
  __resetAuthForTests({ loggedIn: true, userId: 'u9' });
  dropTeamTask('srv-1');
});

describe('servidor (filas + CRUD + roster)', () => {
  it('mapTaskRow traduce columnas y marca srv', () => {
    const t = mapTaskRow({ id: 'a', title: 'Llamar', to_user_id: 'u2', from_user_id: 'u9', from_name: 'Jefe', status: 'open' });
    expect(t).toMatchObject({ id: 'a', title: 'Llamar', toUserId: 'u2', fromName: 'Jefe', srv: true });
  });
  it('merge solo abiertas y sin duplicados', async () => {
    mergeTeamTasks([
      mapTaskRow({ id: 'a', title: 'A', status: 'open' }),
      mapTaskRow({ id: 'a', title: 'A', status: 'open' }),
      mapTaskRow({ id: 'b', title: 'B', status: 'done' }),
    ]);
    await expect(loadTeamTasks()).resolves.toBe(0);
    dropTeamTask('a');
  });
  it('asignar/completar/borrar van al servidor y auditan sin romper', async () => {
    await expect(assignTeamTask({ title: 'Visita', toId: 'u2' })).resolves.toMatchObject({ ok: true });
    await expect(assignTeamTask({ title: '', toId: 'u2' })).resolves.toMatchObject({ ok: false });
    await expect(completeTeamTask('srv-1')).resolves.toMatchObject({ ok: true });
    await expect(deleteTeamTask('srv-1')).resolves.toMatchObject({ ok: true });
  });
  it('feed arranca y para (ownership)', () => {
    const stop = startTeamTasksFeed();
    expect(typeof stop).toBe('function');
    stop();
  });
  it('PERF: fusionar lo mismo dos veces no notifica (cero re-renders)', () => {
    dropTeamTask('p1');
    dropTeamTask('p2');
    const row = (id: string, title: string) => mapTaskRow({ id, title, status: 'open', created_at: '2026-01-01T00:00:00.000Z' });
    let n = 0;
    const off = subscribeTeamTasks(() => { n++; });
    mergeTeamTasks([row('p1', 'A'), row('p2', 'B')]);
    expect(n).toBe(1);
    mergeTeamTasks([row('p1', 'A'), row('p2', 'B')]);
    expect(n).toBe(1);
    mergeTeamTasks([row('p1', 'A cambiada'), row('p2', 'B')]);
    expect(n).toBe(2);
    off();
    dropTeamTask('p1');
    dropTeamTask('p2');
  });  it('teamRoster normaliza sin emails', async () => {
    const r = await teamRoster();
    expect(r).toMatchObject({ ok: true });
    expect(r.users && r.users[0]).toMatchObject({ id: 'u2', display: 'Marco', role: 'comercial' });
    expect(r.users && (r.users[0] as unknown as Record<string, unknown>).email).toBeUndefined();
  });
});
