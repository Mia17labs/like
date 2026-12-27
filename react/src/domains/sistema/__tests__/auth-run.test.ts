import { describe, expect, it, beforeEach, vi } from 'vitest';
import {
ensureAdminCatalogData, ensureUserWorkModesData, currentUserData,
effectiveWorkModeData, isAdminData, isJefeData,
canManageTeamData, needsPipeApprovalData, canWriteData, featureOnData,
isLoggedInData, roleLabelData, loginCore, logoutCore,
} from '../auth-run';
import { __resetUsersForTests, getUsers } from '../../../store/slices/users';
import { __resetAuthForTests, getAuth } from '../../../store/slices/auth';
import { __resetAdminForTests, getAdmin } from '../../../store/slices/admin';
import { __resetWorkModeForTests, getWorkMode } from '../../../store/slices/workMode';
import { seedS } from '../../../store/testSeed';
import { mirrorS } from '../../../lib/utils';

const ADMIN = { id: 'u-admin', name: 'Admin', email: 'a@x.io', role: 'admin', active: true, workMode: 'full' };
const COM = { id: 'c1', name: 'Com', email: 'c@x.io', role: 'comercial', active: true, workMode: 'sell' };

const seen = vi.hoisted(() => ({ toasts: [] as string[] }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});

vi.mock('../../comercial/svcatalog', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, SERVICES: [['web-es', 'Web']] };
});

const fetchSeen = vi.hoisted(() => ({ calls: [] as Array<{ url: string; auth: string }> }));
vi.mock('../../../lib/utils', async (importOriginal) => {
  const m: any = await importOriginal();
  return {
    ...m,
fetchWithTimeout: async (url: string, opts?: any) => {
      const h = (opts && opts.headers) || {};
fetchSeen.calls.push({ url: String(url), auth: String(h.Authorization || h.authorization || '') });
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    },
  };
});

function resetAll() {
seedS({});
seen.toasts = [];
__resetUsersForTests([ADMIN, COM] as any);
__resetAuthForTests({ loggedIn: false, userId: '' } as any);
__resetAdminForTests({ features: {}, catalog: {} } as any);
__resetWorkModeForTests('full' as any);
}

beforeEach(resetAll);

describe('catálogo y usuarios', () => {
it('ensureAdminCatalogData rellena catálogo+features (1:1)', () => {
seedS({ admin: {} });

ensureAdminCatalogData([['panel', 'Panel']]);
    const adm: any = getAdmin();
expect(adm.catalog['web-es']).toBe(true);
expect(adm.features.panel).toBe(true);
seedS({});
  });
it('ensureUserWorkModesData asigna por rol sobre S vivo (1:1)', () => {

seedS({});
ensureUserWorkModesData();
seedS({ users: [{ id: 'x', role: 'comercial' }] });
ensureUserWorkModesData();
expect((mirrorS()?.users as Array<Record<string, unknown>> | undefined)?.[0]?.workMode).toBe('sell');
seedS({});
  });
it('DATAREAL: sin siembra de demos (equipo vacío si no hay usuarios)', () => {
__resetUsersForTests([ADMIN] as any);
expect(getUsers().map((u: any) => u.id).sort()).toEqual(['u-admin']);
  });
});

describe('sesión y roles', () => {
it('currentUser/effective/isAdmin/canWrite/featureOn (1:1)', () => {
expect(currentUserData()).toBe(null);
__resetAuthForTests({ loggedIn: true, userId: 'c1' } as any);
expect(currentUserData()!.id).toBe('c1');
expect(effectiveWorkModeData()).toBe('sell');
expect(isAdminData()).toBe(false);
expect(canManageTeamData()).toBe(false);
expect(needsPipeApprovalData()).toBe(true);
expect(canWriteData()).toBe(true);
__resetAuthForTests({ loggedIn: true, userId: 'u-admin' } as any);
expect(isAdminData()).toBe(true);
expect(isJefeData()).toBe(false);

expect(featureOnData('panel')).toBe(true);
__resetAdminForTests({ features: { panel: false } } as any);
expect(featureOnData('panel')).toBe(false);
expect(isLoggedInData()).toBe(true);
expect(roleLabelData('admin')).toBeDefined();
  });
});

describe('loginCore', () => {
it('vacío y mala clave (1:1)', () => {
expect(loginCore('', '')).toMatchObject({ ok: false, error: 'empty' });
expect(loginCore('admin', 'mal')).toMatchObject({ ok: false, error: 'bad' });
expect(getAuth().loggedIn).toBe(false);
  });
it('demo apunta a u-admin + workmode (N5 1:1)', () => {
    const r = loginCore('admin', 'admin', { user: 'admin', pass: 'admin' });
expect(r).toMatchObject({ ok: true, userId: 'u-admin' });
expect(getAuth()).toMatchObject({ loggedIn: true, userId: 'u-admin' });
expect(getWorkMode()).toBe('full');
  });
it('usuario por email+pass (1:1)', () => {
__resetUsersForTests([{ ...COM, pass: 's3cr3t' }] as any);
    const r = loginCore('c@x.io', 's3cr3t');
expect(r).toMatchObject({ ok: true, userId: 'c1' });
expect(getWorkMode()).toBe('sell');
expect(loginCore('c@x.io', 'otra')).toMatchObject({ ok: false, error: 'bad' });
  });
});

describe('logoutCore', () => {
it('cierra sesión (1:1)', () => {
__resetAuthForTests({ loggedIn: true, userId: 'u-admin' } as any);
logoutCore();
expect(getAuth().loggedIn).toBe(false);
expect(getAuth().userId).toBeNull();
expect(seen.toasts).toEqual(['Sesión cerrada']);
  });

it('logout no llama a red (sin puente)', async () => {
    const mem = new Map<string, string>();
    const prevLS = (globalThis as any).localStorage;
    (globalThis as any).localStorage = {
getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
setItem: (k: string, v: string) => void mem.set(k, v),
removeItem: (k: string) => void mem.delete(k),
    };
    try {
fetchSeen.calls.length = 0;
logoutCore();
      await new Promise((r) => setTimeout(r, 20));
expect(fetchSeen.calls).toEqual([]);
    } finally {
      (globalThis as any).localStorage = prevLS;
    }
  });
});
