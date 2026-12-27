// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { CalGrid, DayEvents, NotesUsers, TeamChat, AgendaSummary, AgendaBody, UserOptions } from '../agenda';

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

describe('calendario 1:1', () => {
it('dow + pads + días', () => {
    const { el, root } = mount(
      <CalGrid pads={2} days={[{ iso: '2026-09-03', day: 3, cls: 'agx-cal-cell on today', nEv: 2 }]} />,
    );
expect(el.querySelector('.agx-cal-dow')?.textContent).toBe('L');
expect(el.querySelectorAll('.agx-cal-cell.empty').length).toBe(2);
expect(el.querySelector('[data-arg="2026-09-03"]')).not.toBeNull();
    const day = el.querySelector('[data-arg="2026-09-03"]');
expect(day?.querySelector('span')?.textContent).toBe('3');
expect(day?.querySelector('i')?.textContent).toBe('2');
unmount(el, root);
  });
it('eventos del día', () => {
    const e = mount(<DayEvents evs={[]} />);
expect(e.el.querySelector('p.empty')?.textContent).toBe('Sin eventos este día.');
unmount(e.el, e.root);
    const f = mount(
      <DayEvents evs={[{ id: 'e1', time: '10:00', title: 'T&A', userName: 'Ana', note: 'N' }]} />,
    );
expect(f.el.querySelector('b')?.textContent).toBe('10:00 · T&A');
expect(f.el.querySelector('[data-arg]')?.getAttribute('data-arg')).toBe('e1');
unmount(f.el, f.root);
  });
});

describe('notas/chat 1:1', () => {
it('usuarios', () => {
    const { el, root } = mount(<NotesUsers users={[{ id: 'u1', name: 'N', role: 'admin', selected: true }]} />);
expect(el.querySelector('.agx-user-item.on')).not.toBeNull();
expect(el.querySelector('[data-arg]')?.getAttribute('data-arg')).toBe('u1');
unmount(el, root);
    const v = mount(<NotesUsers users={[]} />);
expect(v.el.querySelector('p.empty')?.textContent).toBe('Sin usuarios');
unmount(v.el, v.root);
  });
it('chat', () => {
    const e = mount(<TeamChat msgs={[]} />);
expect(e.el.querySelector('p.empty')?.textContent).toBe('Aún no hay mensajes. Escribe el primero.');
unmount(e.el, e.root);
    const { el, root } = mount(<TeamChat msgs={[{ userName: 'A', when: 'ayer', text: 'H<Hola', mine: true }]} />);
expect(el.querySelector('.agx-msg.mine')).not.toBeNull();
expect(el.querySelector('.agx-msg p')?.textContent).toBe('H<Hola');
unmount(el, root);
  });
});

describe('resumen/cuerpo 1:1', () => {
it('summary', () => {
    const { el, root } = mount(<AgendaSummary s={{ due: 1, soon: 2, touches: 3, target: 10, props: 4 }} />);
    const bolds = Array.from(el.querySelectorAll('b')).map((b) => b.textContent);
expect(bolds).toContain('1');
expect(el.textContent).toContain('seguimiento vencido');
expect(bolds).toContain('3/10');
unmount(el, root);
  });
it('bloques con filas sin marcas de color', () => {
    const { el, root } = mount(
      <AgendaBody
blocks={[
          { title: 'Bloque', kind: 'due', empty: 'Vacío', rows: [{ id: 'b1', name: 'N', city: 'C', stage: 'nuevo', nextFollowAt: 1 }] },
          { title: 'Vacío', kind: 'x', empty: 'Nada', rows: [] },
        ]}
      />,
    );
expect(el.querySelector('.agenda-block-h[data-dyn]')).toBeNull();
    const h = el.querySelector('.agenda-block-h') as HTMLElement | null;
expect(h?.querySelector('span')?.textContent).toBe('Bloque');
expect(h?.querySelector('.agx-count')?.textContent).toBe('1');
expect(el.querySelector('.agenda-row.overdue')).not.toBeNull();
expect(el.textContent).toContain('Vencido ');

expect(el.querySelectorAll('[data-act="completeFollow"]').length).toBe(0);
expect(el.querySelectorAll('[data-act="snoozeFollow"]').length).toBe(0);
expect(el.querySelector('[data-args]')?.getAttribute('data-args')).toBe('["b1",1]');
expect(el.querySelectorAll('[data-act="openDiagnosis"]').length).toBe(0);
expect(el.querySelector('p.empty')?.textContent).toBe('Nada');
unmount(el, root);
  });
it('selects', () => {
    const e = mount(<UserOptions users={[]} selected={null} />);
    const opts = Array.from(e.el.querySelectorAll('option'));
expect(opts.length).toBe(1);
expect(opts[0].value).toBe('');
expect(opts[0].textContent).toBe('—');
unmount(e.el, e.root);
    const { el, root } = mount(
      <UserOptions users={[{ id: 'a', label: 'Ana' }]} selected="a" />,
    );

expect(el.querySelector('option[value="a"]')?.textContent).toContain('Ana');
unmount(el, root);
  });
});
