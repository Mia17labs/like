import { describe, expect, it, beforeEach } from 'vitest';
import {
getUsers, setUsersSlice, addUserSlice, patchUserSlice, deleteUserSlice,
subscribeUsers, syncUsersFromS, __resetUsersForTests,
} from './users';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

const U = (id: string, role = 'comercial') => ({ id, name: 'N' + id, role, active: true });

describe('users slice', () => {
beforeEach(() => {
seedS({});
__resetUsersForTests();
  });
it('default vacío sin S', () => {
expect(getUsers()).toEqual([]);
  });
it('add + espejo', () => {
seedS({});
addUserSlice(U('u1'));
expect(getUsers().map((u) => u.id)).toEqual(['u1']);
expect((mirrorS()?.users as Array<{ id: string }> | undefined)?.map((u: any) => u.id)).toEqual(['u1']);
  });
it('patch y delete', () => {
seedS({});
addUserSlice(U('u1'));
expect(patchUserSlice('u1', { role: 'jefe' })).toBe(true);
expect(getUsers()[0].role).toBe('jefe');
expect(patchUserSlice('nope', {})).toBe(false);
expect(deleteUserSlice('u1')).toBe(true);
expect(getUsers()).toEqual([]);
expect(deleteUserSlice('u1')).toBe(false);
  });
it('replace suelda + notifica', () => {
seedS({});
addUserSlice(U('u1'));
    let n = 0;
    const off = subscribeUsers(() => { n++; });
setUsersSlice([U('u2')]);
expect(getUsers().map((u) => u.id)).toEqual(['u2']);
expect(n).toBe(1);
off();
  });
it('sync adopta S + notifica', () => {
seedS({ users: [] });
addUserSlice(U('u1'));
    let n = 0;
    const off = subscribeUsers(() => { n++; });
seedSField('users', [U('u2')]);
expect(syncUsersFromS().map((u) => u.id)).toEqual(['u2']);
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
addUserSlice(U('u1'));
    const a = getUsers();
a[0].name = 'x';
expect(getUsers()[0].name).toBe('Nu1');
  });
});
