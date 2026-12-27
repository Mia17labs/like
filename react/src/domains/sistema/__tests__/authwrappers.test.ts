import { describe, expect, it } from 'vitest';
import { isAdminUser, isJefeUser, canManageTeamUser, needsPipeApprovalUser, canWriteUser, featureOnFor } from '../auth';

import { isAdmin, isJefe, canManageTeam, needsPipeApproval, canWrite, featureOn } from '../auth-run';
import { seedS } from '../../../store/testSeed';
import { mirrorS } from '../../../lib/utils';

const g = globalThis as any;
g.window = g.window || {};

const users = [
  { id: 'u1', role: 'admin', active: true },
  { id: 'u2', role: 'jefe', active: true },
  { id: 'u3', role: 'jefe_comercial', active: true },
  { id: 'u4', role: 'comercial', active: true },
  { id: 'u5', role: 'agent', active: true },
  { id: 'u6', role: 'viewer', active: true },
  { id: 'u7', role: 'admin', active: false },
];

function withUser(u: any, fn: () => void) {
seedS({ users, auth: u ? { userId: u.id } : {}, admin: { features: {} } });
  try {
fn();
  } finally {
seedS({});
  }
}

describe('wrappers legacy ≡ predicados puros', () => {
it('toda la matriz de usuarios', () => {
    for (const u of [...users, null]) {
withUser(u, () => {
        const cur = u || null;
expect(isAdmin(), 'isAdmin ' + (u && u.id)).toBe(isAdminUser(cur));
expect(isJefe(), 'isJefe ' + (u && u.id)).toBe(isJefeUser(cur));
expect(canManageTeam(), 'canManageTeam ' + (u && u.id)).toBe(canManageTeamUser(cur));
expect(needsPipeApproval(), 'needsPipe ' + (u && u.id)).toBe(needsPipeApprovalUser(cur));
expect(canWrite(), 'canWrite ' + (u && u.id)).toBe(canWriteUser(cur));
      });
    }
  });
it('featureOn delega con los mismos flags', () => {
seedS({ users, auth: { userId: 'u1' }, admin: { features: { x: false } } });
    try {
      for (const key of ['x', 'admin', 'users', 'panel']) {
expect(featureOn(key), 'featureOn ' + key).toBe(
featureOnFor(((mirrorS()?.admin as { features?: Record<string, unknown> | null } | undefined)?.features), key, isAdmin(), canManageTeam()),
        );
      }
      (mirrorS() as Record<string, unknown>).admin = null;
expect(featureOn('admin')).toBe(true);
    } finally {
seedS({});
    }
  });
});
