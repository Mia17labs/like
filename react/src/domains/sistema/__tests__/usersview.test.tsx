// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { UsersView } from '../usersview';
import { __resetUsersForTests, setUsersSlice } from '../../../store/slices/users';
import { __resetBizForTests } from '../../../store/slices/biz';
import { __resetAuthForTests, setAuthSlice } from '../../../store/slices/auth';
import { __resetViewForTests } from '../../../store/slices/view';

function mount(node: ReactElement): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(node); });
  return { el, root };
}

function unmount(el: HTMLDivElement, root: ReturnType<typeof createRoot>): void {
act(() => { root.unmount(); });
el.remove();
}

beforeEach(() => {
__resetUsersForTests([]);
__resetBizForTests([]);
__resetAuthForTests({ userId: null } as unknown as Parameters<typeof setAuthSlice>[0]);
__resetViewForTests('users');
});

describe('UsersView · alta', () => {
it('alta con handler (sin data-act) y filas desde el slice', () => {
setUsersSlice([
      { id: 'a1', name: 'Admin', email: 'a@x.es', role: 'admin', active: true },
    ] as unknown as Parameters<typeof setUsersSlice>[0]);
setAuthSlice({ userId: 'a1' } as unknown as Parameters<typeof setAuthSlice>[0]);
    const { el, root } = mount(<UsersView />);
expect(el.querySelectorAll('[data-act="addUser"]').length).toBe(0);
expect(el.querySelector('#btnAddUser')).not.toBeNull();
expect(el.textContent).toContain('Admin');
unmount(el, root);
  });
});
