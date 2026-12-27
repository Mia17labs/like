import { afterEach, describe, expect, it, vi } from 'vitest';

const sb = vi.hoisted(() => ({
  inserted: [] as Array<Record<string, unknown>>,
  rows: [] as Array<Record<string, unknown>>,
}));

vi.mock('../../lib/supabase', () => ({
  supabaseReady: () => true,
  supabase: () => ({
    from: (t: string) => {
      if (t !== 'audit_log') throw new Error('tabla ' + t);
      return {
        insert: async (row: Record<string, unknown>) => {
          sb.inserted.push(row);
          return { error: null };
        },
        select: () => ({
          order: () => ({
            limit: async () => ({ data: sb.rows, error: null }),
          }),
        }),
      };
    },
  }),
  __resetSupabaseForTests: () => {},
}));

import { auditServerFire, loadAuditServer, mapAuditRow } from '../audit-log';
import { __resetAuthForTests } from '../../store/slices/auth';
import { __resetUsersForTests } from '../../store/slices/users';
import { seedS } from '../../store/testSeed';

function resetAll() {
  seedS({});
  __resetAuthForTests({ loggedIn: false, userId: '' });
  __resetUsersForTests([]);
  sb.inserted = [];
  sb.rows = [];
}

afterEach(resetAll);

describe('audit-log', () => {
  it('mapAuditRow traduce fila a entrada', () => {
    const e = mapAuditRow({ actor_id: 'u1', display: 'Ana', role: 'admin', cat: 'team', msg: 'Alta', created_at: '2026-10-11T10:00:00.000Z' });
    expect(e).toMatchObject({ by: 'Ana', role: 'admin', userId: 'u1', cat: 'team', msg: 'Alta' });
    expect(e.ts).toBeGreaterThan(0);
  });
  it('sin sesión no hay red', async () => {
    resetAll();
    auditServerFire('team', 'x');
    await expect(loadAuditServer()).resolves.toEqual([]);
    expect(sb.inserted).toEqual([]);
  });
  it('con sesión inserta con identidad y lee mapeado', async () => {
    resetAll();
    __resetAuthForTests({ loggedIn: true, userId: 'u9' });
    __resetUsersForTests([{ id: 'u9', name: 'Yo', email: 'y@x.io', role: 'admin', active: true }]);
    auditServerFire('team', 'Usuario creado');
    await new Promise((r) => setTimeout(r, 10));
    expect(sb.inserted).toEqual([{ actor_id: 'u9', display: 'Yo', role: 'admin', cat: 'team', msg: 'Usuario creado' }]);
    sb.rows = [{ id: 'a1', actor_id: 'u9', display: 'Yo', role: 'admin', cat: 'team', msg: 'Usuario creado', created_at: new Date().toISOString() }];
    const rows = await loadAuditServer();
    expect(rows.length).toBe(1);
    expect(rows[0]).toMatchObject({ by: 'Yo', userId: 'u9' });
  });
  it('mensaje vacío no inserta', () => {
    resetAll();
    __resetAuthForTests({ loggedIn: true, userId: 'u9' });
    auditServerFire('team', '   ');
    expect(sb.inserted).toEqual([]);
  });
});
