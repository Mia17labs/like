import { expect, it } from 'vitest';
import { ensureLocalAdmin } from '../local-seed';

it('añade pass al admin existente si no hay ninguno con pass', () => {
  const r = ensureLocalAdmin([{ id: 'u-admin', name: 'Administrador', role: 'admin', active: true }]);
  expect(r.changed).toBe(true);
  expect(r.users[0].login).toBe('admin');
  expect(r.users[0].pass).toBe('admin');
});

it('no toca nada si ya hay un usuario con pass', () => {
  const users = [{ id: 'u-x', login: 'x', pass: 'secreto' }];
  const r = ensureLocalAdmin(users);
  expect(r.changed).toBe(false);
  expect(r.users).toBe(users);
});

it('crea el admin si la lista está vacía', () => {
  const r = ensureLocalAdmin([]);
  expect(r.changed).toBe(true);
  expect(r.users[0]).toMatchObject({ id: 'u-admin', role: 'admin', login: 'admin', pass: 'admin' });
});
