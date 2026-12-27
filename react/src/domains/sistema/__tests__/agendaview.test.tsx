// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { AgendaView } from '../agendaview';
import { __resetCalForTests, setCalSlice } from '../../../store/slices/cal';
import { __resetUsersForTests, setUsersSlice } from '../../../store/slices/users';
import { __resetAgendaTabForTests } from '../../../store/slices/agendaTab';
import { __resetViewForTests } from '../../../store/slices/view';
import { setNotesUserIdSlice } from '../../../store/slices/notesUserId';
import { setUserNotesSlice } from '../../../store/slices/userNotes';
import { setBizSlice } from '../../../store/slices/biz';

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
__resetCalForTests({ ym: '2026-09-01', day: '2026-09-03', events: [] });
__resetUsersForTests([]);
__resetAgendaTabForTests('cal');
__resetViewForTests('agenda');
});

describe('AgendaView · calendario', () => {
it('mes + grid + día desde el slice', () => {
setCalSlice({
ym: '2026-09-01',
day: '2026-09-03',
events: [{ id: 'e1', date: '2026-09-03', time: '10:00', title: 'Llamada', userId: 'u1', note: '' }],
    });
setUsersSlice([{ id: 'u1', name: 'Ana' }]);
    const { el, root } = mount(<AgendaView />);
expect(el.querySelector('#calMonthLabel')?.textContent).toBe('septiembre de 2026');
expect(el.querySelector('[data-arg="2026-09-03"]')).not.toBeNull();
expect(el.querySelector('#calDayLabel')?.textContent).toBe('2026-09-03');
expect(el.textContent).toContain('Llamada');
expect(el.textContent).toContain('Ana');
unmount(el, root);
  });

it('usuarios del select desde el slice', () => {
setUsersSlice([{ id: 'u9', name: 'Zed', active: true }]);
    const { el, root } = mount(<AgendaView />);
expect(el.textContent).toContain('Zed');
unmount(el, root);
  });
});

describe('AgendaView · notas', () => {
it('notas: usuario, editor y savedAt', () => {
__resetViewForTests('agenda');
__resetAgendaTabForTests('notes');
setUsersSlice([{ id: 'u1', name: 'Ana', active: true }]);
setNotesUserIdSlice('u1');
setUserNotesSlice({ u1: { text: 'nota1', updatedAt: 1000 } });
    const { el, root } = mount(<AgendaView />);
expect(el.textContent).toContain('Ana');
expect(el.textContent).toContain('nota1');
expect(el.textContent).toContain('Guardado');
unmount(el, root);
  });

it('resumen y body desde slices', () => {
__resetViewForTests('agenda');
__resetAgendaTabForTests('hoy');

    const biz1 = { id: 'b1', name: 'Biz', city: 'C3', stage: 'nuevo', nextFollowAt: 1 };
    const g = globalThis as unknown as Record<string, unknown>;
g.followsDue = () => [biz1];
g.followsUpcoming = () => [];
g.weekEnsure = () => ({ touches: 0, target: 0, props: 0 });
g.visible = () => [biz1];
setBizSlice([biz1]);
    const { el, root } = mount(<AgendaView />);
expect(el.textContent).toContain('Esta semana');
expect(el.querySelector('#agendaSummary .pkpi')).toBeNull();
expect(el.textContent).toContain('Seguimientos vencidos');
expect(el.textContent).toContain('Biz');
unmount(el, root);
  });
});

describe('AgendaView · acciones', () => {
it('acciones con handlers (sin data-act propio, hooks intactos)', () => {
__resetViewForTests('agenda');
__resetAgendaTabForTests('hoy');
    const { el, root } = mount(<AgendaView />);
    for (const a of ['setAgendaTab', 'saveUserNote', 'sendTeamChat', 'calAddEvent', 'completeFollow']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.querySelector('[data-agx="notes"]')).not.toBeNull();
expect(el.querySelector('[data-enter-act="sendTeamChat"]')).not.toBeNull();

expect(el.querySelectorAll('[data-act="openDiagnosis"]').length).toBe(0);
unmount(el, root);
  });
});
