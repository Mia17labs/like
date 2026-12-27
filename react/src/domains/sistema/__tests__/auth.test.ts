import { describe, expect, it } from 'vitest';
import { isAdminUser, isJefeUser, canManageTeamUser, needsPipeApprovalUser, canWriteUser, featureOnFor, roleLabelOf } from '../auth';

const admin = { role: 'admin', active: true };
const jefe = { role: 'jefe', active: true };
const jefeCom = { role: 'jefe_comercial', active: true };
const com = { role: 'comercial', active: true };
const agent = { role: 'agent', active: true };
const viewer = { role: 'viewer', active: true };
const off = { role: 'admin', active: false };

describe('roles', () => {
it('isAdmin/isJefe exigen rol + activo', () => {
expect(isAdminUser(admin)).toBe(true);
expect(isAdminUser(off)).toBe(false);
expect(isAdminUser(jefe)).toBe(false);
expect(isAdminUser(null)).toBe(false);
expect(isJefeUser(jefe)).toBe(true);
expect(isJefeUser(jefeCom)).toBe(true);
expect(isJefeUser(admin)).toBe(false);
expect(isJefeUser({ role: 'jefe', active: false })).toBe(false);
  });
it('equipo y aprobación', () => {
expect(canManageTeamUser(admin)).toBe(true);
expect(canManageTeamUser(jefeCom)).toBe(true);
expect(canManageTeamUser(com)).toBe(false);
expect(needsPipeApprovalUser(com)).toBe(true);
expect(needsPipeApprovalUser(agent)).toBe(true);
expect(needsPipeApprovalUser(admin)).toBe(false);
expect(needsPipeApprovalUser(jefe)).toBe(false);
expect(needsPipeApprovalUser(viewer)).toBe(false);
expect(needsPipeApprovalUser(null)).toBe(false);
expect(needsPipeApprovalUser(off)).toBe(false);
  });
it('escritura: todos menos viewer', () => {
expect(canWriteUser(admin)).toBe(true);
expect(canWriteUser(com)).toBe(true);
expect(canWriteUser(viewer)).toBe(false);
expect(canWriteUser(off)).toBe(false);
expect(canWriteUser(undefined)).toBe(false);
  });
});

describe('features', () => {
it('sin mapa → abierto; false explícito → cerrado', () => {
expect(featureOnFor(null, 'x', false, false)).toBe(true);
expect(featureOnFor({}, 'x', false, false)).toBe(true);
expect(featureOnFor({ x: false }, 'x', true, true)).toBe(false);
  });
it('admin/osint exigen admin; users exige equipo', () => {
expect(featureOnFor({}, 'admin', false, true)).toBe(false);
expect(featureOnFor({}, 'admin', true, false)).toBe(true);
expect(featureOnFor({}, 'osint', false, false)).toBe(false);
expect(featureOnFor({}, 'users', true, false)).toBe(false);
expect(featureOnFor({}, 'users', false, true)).toBe(true);
expect(featureOnFor({}, 'panel', false, false)).toBe(true);
  });
it('roleLabel', () => {
expect(roleLabelOf('ADMIN')).toBe('admin');
expect(roleLabelOf('comercial')).toBe('comercial');
expect(roleLabelOf('manager')).toBe('manager');
expect(roleLabelOf('otro')).toBe('otro');
expect(roleLabelOf('')).toBe('usuario');
  });
});
