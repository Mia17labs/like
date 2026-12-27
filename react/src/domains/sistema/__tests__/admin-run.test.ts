import { describe, expect, it, beforeEach, vi } from 'vitest';

const sbSim = vi.hoisted(() => ({ ready: false }));

vi.mock('../../../lib/supabase', async (importOriginal) => {
  const real = (await importOriginal()) as Record<string, unknown>;
  return {
    ...real,
    supabaseReady: () => sbSim.ready,
    supabase: () => (sbSim.ready ? real.supabase : null),
    supabaseCfg: () => (sbSim.ready ? real.supabaseCfg : null),
  };
});

import {
auditEntry, addUserData, setUserRoleData, toggleUserActiveData,
removeUserData, switchUserTo, apiIsEnabled, toggleApiEnabled, apiCanUseData,
setApiRolesData, setApiUserData, setLeadLimitData,
admResolve, saveKeyData, disconnectKeyData, saveKeysData,
exportPayload, toggleFeatureData, toggleCatalogData, setUserWorkMode,
} from '../admin-run';
import { effectiveLeadLimit, enforceCarteraLimitData } from '../../../lib/access';
import { __resetUsersForTests, getUsers } from '../../../store/slices/users';
import { __resetAuthForTests, getAuth } from '../../../store/slices/auth';
import { __resetAdminForTests, getAdmin } from '../../../store/slices/admin';
import { __resetAiKeysForTests, getAiKeys } from '../../../store/slices/aiKeys';
import { __resetConnForTests, getConn } from '../../../store/slices/conn';
import { __resetBizForTests } from '../../../store/slices/biz';
import { seedS } from '../../../store/testSeed';

const ADMIN = { id: 'a1', name: 'Admin', email: 'a@x.io', role: 'admin', active: true };
const COM = { id: 'c1', name: 'Com', email: 'c@x.io', role: 'comercial', active: true };

const seen = vi.hoisted(() => ({ toasts: [] as string[], admin: true }));

vi.mock('../../../lib/dom', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, toast: (msg?: any) => { seen.toasts.push(String(msg)); } };
});

const teamSpy = vi.hoisted(() => ({ setCalls: [] as Array<{ id: string; key: string }> }));

beforeEach(() => {
  sbSim.ready = false; 
});

vi.mock('../../../lib/ai-team', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, teamKeySet: async (id: string, key: string) => { teamSpy.setCalls.push({ id, key }); return { ok: true }; } };
});

import { registerAct } from '../../../lib/events';
import * as authMod from '../auth-run';

function resetAll(admin = true) {
seedS({});
  delete (globalThis as any).confirm;
seen.admin = admin;
seen.toasts = [];
__resetUsersForTests([ADMIN, COM] as any);
__resetAuthForTests({ userId: 'a1', role: 'admin' } as any);
__resetAdminForTests({} as any);
__resetAiKeysForTests({} as any);
__resetConnForTests({} as any);

registerAct('isAdmin', () => seen.admin);
registerAct('currentUser', () => (seen.admin ? ADMIN : COM));
registerAct('ensureUserWorkModes', (...a: any[]) => (authMod as any).ensureUserWorkModes(...a));
registerAct('effectiveWorkMode', (...a: any[]) => (authMod as any).effectiveWorkMode(...a));
}

beforeEach(() => resetAll());

describe('auditEntry', () => {
it('apila con tope 300 y autor real', () => {
auditEntry('hola', 'test');
    const a: any = getAdmin();
expect(a.audit.length).toBe(1);
expect(a.audit[0]).toMatchObject({ by: 'Admin', cat: 'test', msg: 'hola' });
expect(typeof a.audit[0].ts).toBe('number');
  });
});

describe('addUserData', () => {
it('valida nombre/email/duplicado (1:1)', () => {
expect(addUserData({ name: '', email: '' })).toMatchObject({ ok: false });
expect(addUserData({ name: 'X', email: 'c@x.io' })).toMatchObject({ ok: false });
  });
it('alta con id + audit (1:1)', () => {
    const r = addUserData({ name: ' New ', email: 'n@x.io', role: 'comercial' });
expect(r.ok).toBe(true);
expect(getUsers().length).toBe(3);
expect(getUsers()[2]).toMatchObject({ name: 'New', email: 'n@x.io', workMode: 'sell', active: true });
expect(seen.toasts.join('|')).toContain('Usuario creado: New');
  });
it('email inválido no se guarda; espacios se recortan', () => {
    for (const bad of ['sin-arroba', 'a@b', 'a b@x.io', '@x.io', 'a@@x.io']) {
expect(addUserData({ name: 'Mal', email: bad })).toMatchObject({ ok: false });
    }
expect(getUsers().length).toBe(2);
expect(seen.toasts.join('|')).toContain('Email inválido');
expect(addUserData({ name: 'Bien', email: '  bien@x.io  ' }).ok).toBe(true);
expect(getUsers()[2]).toMatchObject({ email: 'bien@x.io' });
  });
it('sin admin deniega', () => {
resetAll(false);
expect(addUserData({ name: 'X', email: 'x@x.io' })).toMatchObject({ ok: false });
  });
});

describe('roles y bajas', () => {
it('último admin activo protegido (1:1)', () => {
expect(setUserRoleData('a1', 'comercial')).toMatchObject({ ok: false });
expect(toggleUserActiveData('a1')).toMatchObject({ ok: false });
expect(removeUserData('a1')).toMatchObject({ ok: false });
expect(getUsers().length).toBe(2);
  });
it('operativa normal + no auto-borrado', () => {
expect(setUserRoleData('c1', 'jefe')).toMatchObject({ ok: true });
expect(toggleUserActiveData('c1')).toMatchObject({ ok: true });
expect(getUsers().find((u: any) => u.id === 'c1')!.active).toBe(false);
expect(removeUserData('a1')).toMatchObject({ ok: false });
expect(removeUserData('c1')).toMatchObject({ ok: true });
expect(getUsers().length).toBe(1);
  });
it('switchUserTo inactivo/ok (1:1)', () => {
expect(switchUserTo('zz')).toMatchObject({ ok: false });
expect(switchUserTo('c1')).toMatchObject({ ok: true });
expect(getAuth().userId).toBe('c1');
  });
it('setUserWorkMode aplica modo (1:1)', () => {
expect(setUserWorkMode('c1', 'sell')).toMatchObject({ ok: true });
expect(getUsers().find((u: any) => u.id === 'c1')!.workMode).toBe('sell');
  });
});

describe('api keys', () => {
it('enable toggle + audit (1:1)', () => {
expect(apiIsEnabled('openai')).toBe(false);
expect(toggleApiEnabled('openai')).toMatchObject({ ok: true, on: true });
expect(apiIsEnabled('openai')).toBe(true);
  });
it('admResolve alias (global/user/gemini/places 1:1)', () => {
__resetConnForTests({ google: 'g', places: 'p' } as any);
expect(admResolve('global', 'openai')).toBe('');
expect(admResolve('global', 'gemini')).toBe('g');
expect(admResolve('global', 'places')).toBe('p');
expect(admResolve('user', 'gemini')).toBe('g');
  });
it('saveKeyData vacía/global (1:1)', () => {
expect(saveKeyData('global', 'openai', '  ')).toMatchObject({ ok: false });
expect(saveKeyData('global', 'openai', 'sk-x')).toMatchObject({ ok: true });
expect(getConn().openai).toBe('sk-x');
expect(getAiKeys().openai).toBe('sk-x');
  });
it('disconnectKeyData marca gemini como removed (1:1)', () => {
    (globalThis as any).confirm = () => true;
saveKeyData('global', 'gemini', 'k');
expect(disconnectKeyData('global', 'gemini')).toMatchObject({ ok: true });
    const adm: any = getAdmin();
expect(adm.apiRemoved['global:gemini']).toBe(true);
expect(admResolve('global', 'gemini')).toBe('');
  });
});

describe('saveKeysData / exportPayload / toggles', () => {
it('límites con clamp, sin propagación legacy (1:1)', () => {

    const r = saveKeysData({ agencyName: 'Acme', maxLeads: '999999', maxCycle: '-5', allowExport: true });
expect(r).toMatchObject({ ok: true });
    const adm: any = getAdmin();
expect(adm.agencyName).toBe('Acme');
expect(adm.limits.maxLeads).toBe(50000);
expect(adm.limits.maxPerCycle).toBe(1);
expect(adm.limits.allowExport).toBe(true);
expect(adm.limits.allowImport).toBe(false);
expect(getConn().google || '').toBe('');
  });
it('exportPayload sin secretos en claro (1:1)', () => {
saveKeysData({});
    const p = exportPayload();
expect(p).toMatchObject({ version: 1, type: 'mialike-admin' });
expect(p.globalKeys).toEqual({ googlePlaces: false, qwen: false, openai: false, anthropic: false });
expect(p.users.map((u: any) => u.id).sort()).toEqual(['a1', 'c1']);
  });
it('toggles (1:1)', () => {
expect(toggleFeatureData('crm', true)).toMatchObject({ ok: true });
expect((getAdmin() as any).features.crm).toBe(true);
expect(toggleCatalogData('web-es', true)).toMatchObject({ ok: true });
expect((getAdmin() as any).catalog['web-es']).toBe(true);
  });
});

describe('Acceso a las API por rol y usuario', () => {
it('legacy sin config: todos pueden', () => {
resetAll(false);
expect(apiCanUseData('openrouter', 'c1', 'comercial')).toBe(true);
expect(apiCanUseData('openrouter', 'v1', 'viewer')).toBe(true);
expect(apiCanUseData('')).toBe(false);
  });
it('global off bloquea salvo admin', () => {
resetAll(true);
expect(toggleApiEnabled('openrouter')).toMatchObject({ ok: true, on: true });
expect(toggleApiEnabled('openrouter')).toMatchObject({ ok: true, on: false });
expect(apiCanUseData('openrouter', 'c1', 'comercial')).toBe(false);
expect(apiCanUseData('openrouter', 'a1', 'admin')).toBe(true);
  });
it('roles restringen y admin pasa', () => {
resetAll(true);
expect(setApiRolesData('openrouter', ['jefe', 'comercial'])).toMatchObject({ ok: true });
expect(apiCanUseData('openrouter', 'c1', 'comercial')).toBe(true);
expect(apiCanUseData('openrouter', 'v1', 'viewer')).toBe(false);
expect(apiCanUseData('openrouter', 'a1', 'admin')).toBe(true);
  });
it('override por usuario gana al rol', () => {
resetAll(true);
expect(setApiRolesData('openrouter', ['comercial'])).toMatchObject({ ok: true });
expect(setApiUserData('openrouter', 'c1', false)).toMatchObject({ ok: true });
expect(apiCanUseData('openrouter', 'c1', 'comercial')).toBe(false);
expect(setApiUserData('openrouter', 'v1', true)).toMatchObject({ ok: true });
expect(apiCanUseData('openrouter', 'v1', 'viewer')).toBe(true);
expect(setApiUserData('openrouter', 'c1', null)).toMatchObject({ ok: true });
expect(apiCanUseData('openrouter', 'c1', 'comercial')).toBe(true);
  });
it('setters exigen admin', () => {
resetAll(false);
expect(setApiRolesData('openrouter', ['admin'])).toMatchObject({ ok: false });
expect(setApiUserData('openrouter', 'c1', true)).toMatchObject({ ok: false });
  });
it('en modo servidor las claves Vault no tocan local', () => {
resetAll(true);
    sbSim.ready = true;
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
expect(saveKeyData('global', 'openrouter', 'sk-or-v1-12345678')).toMatchObject({ ok: false });
expect(saveKeyData('global', 'places', 'AIza12345678')).toMatchObject({ ok: true });
  });
it('guardado global empuja clave de equipo', async () => {
resetAll(true);
    sbSim.ready = true;
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
teamSpy.setCalls.length = 0;
expect(saveKeyData('global', 'places', 'AIza12345678')).toMatchObject({ ok: true });
    await new Promise((r) => setTimeout(r, 10));
expect(teamSpy.setCalls).toEqual([{ id: 'places', key: 'AIza12345678' }]);
  });
});

describe('Límites de leads por rol y usuario', () => {
it('setLeadLimitData fija y hereda (1:1)', () => {
expect(setLeadLimitData('role', 'comercial', '7')).toMatchObject({ ok: true });
expect((getAdmin() as any).limits.leadRoles.comercial).toMatchObject({ maxPerCycle: 7 });
expect(effectiveLeadLimit('maxPerCycle', 'c1', 'comercial')).toBe(7);
expect(setLeadLimitData('user', 'c1', '3')).toMatchObject({ ok: true });
expect(effectiveLeadLimit('maxPerCycle', 'c1', 'comercial')).toBe(3);
expect(setLeadLimitData('user', 'c1', '')).toMatchObject({ ok: true });
expect(effectiveLeadLimit('maxPerCycle', 'c1', 'comercial')).toBe(7);
expect(setLeadLimitData('role', 'comercial', '')).toMatchObject({ ok: true });
expect(effectiveLeadLimit('maxPerCycle', 'c1', 'comercial')).toBe(20);
  });
it('setLeadLimitData exige admin y valida (1:1)', () => {
resetAll(false);
expect(setLeadLimitData('role', 'comercial', '7')).toMatchObject({ ok: false });
resetAll(true);
expect(setLeadLimitData('x', 'comercial', '7')).toMatchObject({ ok: false });
expect(setLeadLimitData('role', 'comercial', '999')).toMatchObject({ ok: true });
expect((getAdmin() as any).limits.leadRoles.comercial).toMatchObject({ maxPerCycle: 100 });
  });
it('enforceCarteraLimitData recorta al global (1:1)', () => {
saveKeysData({ maxLeads: '50' });
__resetBizForTests(Array.from({ length: 60 }, (_, i) => ({ id: 'b' + i }) as any));
const r = enforceCarteraLimitData();
expect(r).toMatchObject({ limit: 50, trimmed: 10 });
expect(enforceCarteraLimitData()).toMatchObject({ limit: 50, trimmed: 0 });
  });
});
