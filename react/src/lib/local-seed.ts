import type { UserItem } from '../store/slices/users';

export const LOCAL_ADMIN_LOGIN = 'admin';
export const LOCAL_ADMIN_PASS = 'admin';

/**
 * Modo local (sin `.env` de Supabase): garantiza que existe un admin con
 * contraseña para entrar a la primera. En producción (con env) nunca se llama.
 */
export function ensureLocalAdmin(users: UserItem[]): { users: UserItem[]; changed: boolean } {
  const list = Array.isArray(users) ? users : [];
  if (list.some((u) => u && typeof u.pass === 'string' && u.pass.length > 0)) {
    return { users: list, changed: false };
  }
  const admin = list.find((u) => u && u.id === 'u-admin') || list.find((u) => u && u.role === 'admin');
  if (admin) {
    return {
      users: list.map((u) => (u === admin ? { ...u, login: LOCAL_ADMIN_LOGIN, pass: LOCAL_ADMIN_PASS } : u)),
      changed: true,
    };
  }
  return {
    users: [
      ...list,
      {
        id: 'u-admin',
        name: 'Administrador',
        email: 'admin@local',
        role: 'admin',
        active: true,
        login: LOCAL_ADMIN_LOGIN,
        pass: LOCAL_ADMIN_PASS,
      },
    ],
    changed: true,
  };
}
