import { describe, expect, it, vi } from 'vitest';

const seen = vi.hoisted(() => ({ updated: [] as Array<{ table: string; row: unknown; id: string }> }));

vi.mock('../../lib/supabase', () => ({
  supabaseReady: () => true,
  __resetSupabaseForTests: () => {},
  supabase: () => ({
    auth: {
      getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }),
    },
    from: (table: string) => ({
      update: (row: unknown) => ({
        eq: async (_col: string, id: string) => {
          seen.updated.push({ table, row, id });
          return { error: null };
        },
      }),
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: { avatar: 'assets/avatars/pfp-03.svg', role: 'admin', display: 'Jefa', active: true } }),
        }),
      }),
    }),
  }),
}));

import { avatarPresetSrc, avatarSrcOk, myAvatarData, refreshSelfRoleData, setAvatarData } from '../../lib/ai-team';
import { mapChatRow } from '../../lib/team-chat';
import { __resetUsersForTests, addUserSlice, getUsers } from '../../store/slices/users';

describe('avatar (presets servidos, nada libre)', () => {
  it('presets 01-10 valen; resto (http/data/pfp-11) no', () => {
    expect(avatarPresetSrc(3)).toBe('assets/avatars/pfp-03.svg');
    expect(avatarSrcOk('assets/avatars/pfp-01.svg')).toBe(true);
    expect(avatarSrcOk('assets/avatars/pfp-10.svg')).toBe(true);
    expect(avatarSrcOk('assets/avatars/pfp-11.svg')).toBe(false);
    expect(avatarSrcOk('http://evil/x.svg')).toBe(false);
    expect(avatarSrcOk('data:image/svg+xml,x')).toBe(false);
    expect(avatarSrcOk('')).toBe(false);
  });
  it('setAvatarData rechaza libre sin red y guarda preset en profiles', async () => {
    await expect(setAvatarData('http://evil/x.svg')).resolves.toMatchObject({ ok: false });
    expect(seen.updated.length).toBe(0);
    await expect(setAvatarData('assets/avatars/pfp-03.svg')).resolves.toMatchObject({ ok: true });
    expect(seen.updated).toMatchObject([{ table: 'profiles', row: { avatar: 'assets/avatars/pfp-03.svg' }, id: 'u1' }]);
  });
  it('myAvatarData devuelve el del servidor', async () => {
    await expect(myAvatarData()).resolves.toBe('assets/avatars/pfp-03.svg');
  });
  it('mapChatRow propaga avatar (o vacío honesto)', () => {
    expect(mapChatRow({ display: 'Ana', avatar: 'assets/avatars/pfp-03.svg' }).avatar).toBe('assets/avatars/pfp-03.svg');
    expect(mapChatRow({ display: 'Ana' }).avatar).toBe('');
  });
});

describe('sesión rancia recupera su rol', () => {
  it('fila propia desactualizada sube a verdad del servidor', async () => {
    __resetUsersForTests();
    addUserSlice({ id: 'u1', name: 'Vieja', role: 'comercial', active: true });
    const r = await refreshSelfRoleData();
    expect(r).toMatchObject({ ok: true, changed: true, role: 'admin' });
    expect((getUsers().find((u) => u && u.id === 'u1') || {}).role).toBe('admin');
  });
  it('si ya está bien no toca nada', async () => {
    __resetUsersForTests();
    addUserSlice({ id: 'u1', name: 'Jefa', role: 'admin', active: true });
    const r = await refreshSelfRoleData();
    expect(r).toMatchObject({ ok: true, changed: false, role: 'admin' });
  });
});
