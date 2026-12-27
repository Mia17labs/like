// @vitest-environment happy-dom
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

const team = vi.hoisted(() => ({
  list: vi.fn(),
  setRole: vi.fn(),
  lastRole: '',
}));

vi.mock('../../../lib/ai-team', () => ({
  teamList: team.list,
  teamInvite: vi.fn(async () => ({ ok: false, error: 'red' })),
  teamSetRole: team.setRole,
  teamSetActive: vi.fn(async () => ({ ok: true })),
  teamDelete: vi.fn(async () => ({ ok: true })),
  renameUserData: vi.fn(async () => ({ ok: true })),
  changeOwnPasswordData: vi.fn(async () => ({ ok: true })),
  avatarPresetSrc: (n: number) => 'assets/avatars/pfp-' + String(n).padStart(2, '0') + '.svg',
  myAvatarData: vi.fn(async () => ''),
  setAvatarData: vi.fn(async () => ({ ok: true })),
  teamErrText: (c?: unknown) => String(c || 'error'),
}));

import { UsersSbView } from '../users-sb';
import { __resetAuthForTests } from '../../../store/slices/auth';
import { __resetUsersForTests } from '../../../store/slices/users';
import { __resetViewForTests } from '../../../store/slices/view';

async function flush(): Promise<void> {
  await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
}

async function mountReady(): Promise<{ el: HTMLDivElement; root: ReturnType<typeof createRoot> }> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => {
    root.render(<UsersSbView />);
    await new Promise((r) => setTimeout(r, 50));
  });
  return { el, root };
}

function unmount(el: HTMLDivElement, root: ReturnType<typeof createRoot>): void {
  act(() => { root.unmount(); });
  el.remove();
}

const ROWS = [
  { id: 'u1', email: 'jefa@x.io', role: 'admin', display: 'Jefa', active: true, created: '' },
  { id: 'u2', email: 'com@x.io', role: 'comercial', display: '', active: true, created: '' },
];

beforeEach(() => {
  __resetAuthForTests({ loggedIn: true, userId: 'u1' });
  
  __resetUsersForTests([{ id: 'u1', name: 'Jefa', email: 'jefa@x.io', role: 'admin', active: true }]);
  __resetViewForTests('users');
  team.list.mockResolvedValue({ ok: true, users: ROWS });
  team.setRole.mockImplementation(async (_id: string, role: string) => {
    team.lastRole = role;
    return { ok: true };
  });
});

describe('UsersSbView · permisos', () => {
  it('sin permiso no llama a la red y avisa solo jefatura/admin', async () => {
    __resetAuthForTests({ loggedIn: true, userId: 'u2' });
    __resetUsersForTests([{ id: 'u2', name: 'Com', role: 'comercial', active: true }]);
    team.list.mockClear();
    const { el, root } = await mountReady();
    expect(team.list).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Solo jefatura o administración');
    unmount(el, root);
  });
  it('muestra rol por fila y cambiarlo llama con confirmación', async () => {
    const { el, root } = await mountReady();
    const sels = el.querySelectorAll('select[aria-label^="Rol de"]');
    expect(sels.length).toBe(2);
    expect((sels[1] as HTMLSelectElement).value).toBe('comercial');
    await act(async () => {
      const s = sels[1] as HTMLSelectElement;
      s.value = 'jefe';
      s.dispatchEvent(new Event('change', { bubbles: true }));
      await Promise.resolve();
    });
    await flush();
    expect(team.setRole).toHaveBeenCalledWith('u2', 'jefe');
    expect(team.lastRole).toBe('jefe');
    unmount(el, root);
  });
  it('fallo revierte al rol real tras recargar', async () => {
    team.setRole.mockResolvedValueOnce({ ok: false, error: 'red' });
    const { el, root } = await mountReady();
    const sels = el.querySelectorAll('select[aria-label^="Rol de"]');
    await act(async () => {
      const s = sels[1] as HTMLSelectElement;
      s.value = 'jefe';
      s.dispatchEvent(new Event('change', { bubbles: true }));
      await Promise.resolve();
    });
    await flush();
    expect(team.setRole).toHaveBeenCalled();
    expect((el.querySelectorAll('select[aria-label^="Rol de"]')[1] as HTMLSelectElement).value).toBe('comercial');
    unmount(el, root);
  });
  it('leyenda explica los 5 roles', async () => {
    const { el, root } = await mountReady();
    const rows = el.querySelectorAll('.role-legend-row');
    expect(rows.length).toBe(5);
    expect(el.textContent).toContain('Solo mira');
    expect(el.textContent).toContain('piden aprobación');
    const opts = Array.from(el.querySelectorAll('#sbNewRole option')).map((o) => (o as HTMLOptionElement).value);
    expect(opts.sort()).toEqual(['admin', 'agent', 'comercial', 'jefe', 'viewer']);
    unmount(el, root);
  });
});

describe('UsersSbView · perfil', () => {
  it('tarjeta Mi cuenta + renombrar por fila', async () => {
    const { el, root } = await mountReady();
expect(el.querySelector('#sbMyName')).not.toBeNull();
expect(el.querySelector('#sbMyPass')).not.toBeNull();
    const renames = el.querySelectorAll('button[aria-label^="Renombrar a"]');
expect(renames.length).toBe(2);
    unmount(el, root);
  });
});
