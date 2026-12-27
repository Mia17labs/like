// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { Bandeja } from '../bandeja';
import { __resetOutboxForTests, getOutbox } from '../../../store/slices/outbox';
import { __resetInboxForTests, getInbox } from '../../../store/slices/inbox';
import { __resetBizForTests } from '../../../store/slices/biz';
import { __resetPropBizForTests } from '../../../store/slices/propBiz';

function mount(node: ReactElement): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  act(() => { root.render(node); });
  return { el, root };
}

const T = Date.now();

afterEach(() => {
  __resetOutboxForTests([]);
  __resetInboxForTests([]);
  __resetBizForTests([]);
  __resetPropBizForTests(null);
  document.body.replaceChildren();
});

describe('BANDEJA vista', () => {
  it('vacía: explica de dónde salen los mensajes', () => {
    __resetOutboxForTests([]);
    __resetInboxForTests([]);
    const { el, root } = mount(<Bandeja />);
    expect(el.querySelector('.bx-empty')?.textContent).toContain('Aún no hay conversaciones');
    expect(el.querySelectorAll('.bx-kpis button')).toHaveLength(5);
    expect(el.querySelector('.bx-kpi--rate b')?.textContent).toBe('N/D');
    act(() => root.unmount());
  });

  it('hilo con texto real, estado honesto y confirmar «Lo envié»', () => {
    __resetBizForTests([{ id: 'b1', name: 'Cliente', phone: '011 4382-2141', stage: 'propuesta' }]);
    __resetOutboxForTests([{ id: 'o1', ts: T - 60000, biz: 'Cliente', bizId: 'b1', label: 'WhatsApp abierto', channel: 'WhatsApp', status: 'Abierto', body: 'Hola Cliente, os preparamos una propuesta', to: '+5491143822141', via: 'wa.me' }]);
    __resetInboxForTests([{ id: 'i1', ts: T - 30000, biz: 'Cliente', bizId: 'b1', label: 'Respuesta del lead', channel: 'WhatsApp', status: 'Nuevo', note: 'Me interesa, ¿precio?' }]);
    const { el, root } = mount(<Bandeja />);
    expect(el.querySelectorAll('.bx-item').length).toBe(1);
    const thread = el.querySelector('.bx-thread');
    expect(thread?.textContent).toContain('Hola Cliente, os preparamos una propuesta');
    expect(thread?.textContent).toContain('Para +5491143822141');
    expect(thread?.textContent).toContain('Me interesa, ¿precio?');
    expect(el.querySelector('.bx-msg--out .bx-st--opened')?.textContent).toContain('sin confirmar');
    const confirm = Array.from(el.querySelectorAll('.bx-msg--out button')).find((b) => b.textContent?.includes('Lo envié')) as HTMLButtonElement;
    act(() => confirm.click());
    expect(getOutbox()[0].status).toBe('Confirmado');
    expect(el.querySelector('.bx-msg--out .bx-st--ok')?.textContent).toContain('confirmado');
    act(() => root.unmount());
  });

  it('registrar respuesta inline (sin prompt) y marcar leído', () => {
    __resetBizForTests([{ id: 'b1', name: 'Cliente', stage: 'propuesta' }]);
    __resetOutboxForTests([{ id: 'o1', ts: T - 60000, biz: 'Cliente', bizId: 'b1', channel: 'Email', status: 'Enviado', body: 'Propuesta', subject: 'Web para Cliente', via: 'EmailJS', to: 'a@b.com' }]);
    __resetInboxForTests([]);
    const { el, root } = mount(<Bandeja />);
    const ta = el.querySelector('.bx-compose-txt') as HTMLTextAreaElement;
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
    act(() => {
      setter?.call(ta, 'Llamadme el lunes');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const sel = el.querySelector('.bx-compose-ch') as HTMLSelectElement;
    act(() => {
      sel.value = 'Llamada';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const form = el.querySelector('.bx-compose') as HTMLFormElement;
    act(() => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    expect(getInbox()[0]).toMatchObject({ bizId: 'b1', channel: 'Llamada', note: 'Llamadme el lunes', status: 'Nuevo' });
    expect(el.querySelector('.bx-thread')?.textContent).toContain('Llamadme el lunes');
    const markAll = Array.from(el.querySelectorAll('.bx-th-acts button')).find((b) => b.textContent?.includes('Marcar leído')) as HTMLButtonElement;
    act(() => markAll.click());
    expect(getInbox()[0].status).toBe('Leído');
    act(() => root.unmount());
  });

  it('filtro de errores y búsqueda', () => {
    __resetOutboxForTests([
      { id: 'o1', ts: T - 5000, biz: 'A bar', bizId: 'a', channel: 'WhatsApp', status: 'Error', label: 'WhatsApp sin teléfono' },
      { id: 'o2', ts: T - 4000, biz: 'B bar', bizId: 'b', channel: 'Email', status: 'Enviado', body: 'texto único' },
    ]);
    __resetInboxForTests([]);
    const { el, root } = mount(<Bandeja />);
    expect(el.querySelectorAll('.bx-item').length).toBe(2);
    const errBtn = Array.from(el.querySelectorAll('.bx-seg button')).find((b) => b.textContent === 'Errores') as HTMLButtonElement;
    act(() => errBtn.click());
    expect(el.querySelectorAll('.bx-item').length).toBe(1);
    expect(el.querySelector('.bx-why')?.textContent).toContain('WhatsApp sin teléfono');
    act(() => root.unmount());
  });
});

describe('BANDEJA menú contextual + selección (0.8.19/0.8.20 liquid)', () => {
  
  function ensureConfirm(): void {
    const w = window as unknown as { confirm?: () => boolean };
    if (typeof w.confirm !== 'function') {
      Object.defineProperty(window, 'confirm', { configurable: true, writable: true, value: (): boolean => true });
    }
  }
  it('sin iconos fijos: copiar/papelera viven solo en el menú de burbuja', () => {
    __resetOutboxForTests([{ id: 'o1', ts: T - 60000, biz: 'Cliente', bizId: 'b1', channel: 'WhatsApp', status: 'Enviado', body: 'Hola', to: '+1' }]);
    __resetInboxForTests([]);
    const { el, root } = mount(<Bandeja />);
    expect(el.querySelector('.bx-act--icon')).toBeNull();
    const bubble = el.querySelector('.bx-msg--out') as HTMLElement;
    act(() => { bubble.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); });
    const menu = el.querySelector('.ctx98');
    expect(menu).not.toBeNull();
    expect(menu?.textContent).toContain('Copiar mensaje');
    expect(menu?.textContent).toContain('Duplicar');
    expect(menu?.textContent).toContain('Borrar mensaje');
    
    act(() => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(document.querySelector('.ctx98')).toBeNull();
    act(() => root.unmount());
  });

  it('burbuja: «Borrar mensaje» del menú quita del outbox con confirm', () => {
    __resetOutboxForTests([{ id: 'o1', ts: T - 60000, biz: 'Cliente', bizId: 'b1', channel: 'WhatsApp', status: 'Enviado', body: 'Hola', to: '+1' }]);
    __resetInboxForTests([]);
    const { el, root } = mount(<Bandeja />);
    ensureConfirm();
    const spy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const bubble = el.querySelector('.bx-msg--out') as HTMLElement;
    act(() => { bubble.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); });
    const del = Array.from(document.querySelectorAll('.ctx98 button')).find((b) => b.textContent?.includes('Borrar mensaje')) as HTMLButtonElement;
    act(() => del.click());
    expect(spy).toHaveBeenCalledTimes(1);
    expect(getOutbox()).toHaveLength(0);
    spy.mockRestore();
    act(() => root.unmount());
  });

  it('fila: menú con acciones reales y «Borrar conversación» vacía el hilo', () => {
    __resetOutboxForTests([
      { id: 'o1', ts: T - 60000, biz: 'Cliente', bizId: 'b1', channel: 'WhatsApp', status: 'Enviado', body: 'Hola', to: '+1' },
      { id: 'o2', ts: T - 50000, biz: 'Anna', bizId: 'b2', channel: 'Email', status: 'Enviado', body: 'Web', to: 'a@b.com' },
    ]);
    __resetInboxForTests([{ id: 'i1', ts: T - 30000, biz: 'Cliente', bizId: 'b1', channel: 'WhatsApp', status: 'Nuevo', note: 'pasa' }]);
    __resetBizForTests([{ id: 'b1', name: 'Cliente', phone: '+34001', email: 'v@x.com' }]);
    const { el, root } = mount(<Bandeja />);
    ensureConfirm();
    const row = el.querySelectorAll('.bx-item')[0] as HTMLElement;
    act(() => { row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); });
    const menu = document.querySelector('.ctx98');
    expect(menu?.textContent).toContain('Abrir conversación');
    expect(menu?.textContent).toContain('Copiar teléfono');
    expect(menu?.textContent).toContain('Copiar email');
    expect(menu?.textContent).toContain('Borrar conversación');
    const del = Array.from(document.querySelectorAll('.ctx98 button')).find((b) => b.textContent?.includes('Borrar conversación')) as HTMLButtonElement;
    const spy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    act(() => del.click());
    
    expect(getOutbox().map((o) => o.id)).toEqual(['o2']);
    expect(getInbox()).toHaveLength(0);
    spy.mockRestore();
    act(() => root.unmount());
  });

  it('modo selección: casillas, barra y borrado en bloque con un confirm', () => {
    __resetOutboxForTests([
      { id: 'o1', ts: T - 60000, biz: 'Cliente', bizId: 'b1', channel: 'WhatsApp', status: 'Enviado', body: 'a' },
      { id: 'o2', ts: T - 50000, biz: 'Anna', bizId: 'b2', channel: 'Email', status: 'Enviado', body: 'b' },
      { id: 'o3', ts: T - 40000, biz: 'Dino', bizId: 'b3', channel: 'Email', status: 'Enviado', body: 'c' },
    ]);
    __resetInboxForTests([{ id: 'i1', ts: T - 30000, biz: 'Cliente', bizId: 'b1', channel: 'WhatsApp', status: 'Nuevo', note: 'r' }]);
    const { el, root } = mount(<Bandeja />);
    ensureConfirm();
    
    const selBtn = Array.from(el.querySelectorAll('.bx-tools button')).find((b) => b.textContent?.includes('Seleccionar')) as HTMLButtonElement;
    act(() => selBtn.click());
    expect(el.querySelector('.bx-selbar')).not.toBeNull();
    expect(el.querySelectorAll('.bx-check input').length).toBe(3);
    
    const boxes = Array.from(el.querySelectorAll('.bx-check input')) as HTMLInputElement[];
    act(() => { boxes[0].click(); boxes[2].click(); });
    const del = Array.from(el.querySelectorAll('.bx-selbar button')).find((b) => b.textContent?.includes('Eliminar seleccionadas')) as HTMLButtonElement;
    
    const spy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    act(() => del.click());
    expect(getOutbox()).toHaveLength(3);
    
    spy.mockReturnValue(true);
    act(() => del.click());
    expect(getOutbox().map((o) => o.id)).toEqual(['o3']);
    expect(getInbox()).toHaveLength(0);
    expect(el.querySelector('.bx-selbar')).toBeNull();
    spy.mockRestore();
    act(() => root.unmount());
  });

  it('fila liquid: ficha, nombre, conversación, WhatsApp móvil y «Seleccionar» desde el menú', () => {
    __resetOutboxForTests([{ id: 'o1', ts: T - 60000, biz: 'Cliente', bizId: 'b1', channel: 'WhatsApp', status: 'Enviado', body: 'Hola' }]);
    __resetInboxForTests([]);
    __resetBizForTests([{ id: 'b1', name: 'Cliente', phone: '600 111 222', country: 'ES', email: 'v@x.com' }]);
    const { el, root } = mount(<Bandeja />);
    const row = el.querySelector('.bx-item') as HTMLElement;
    act(() => { row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); });
    const labels = Array.from(document.querySelectorAll('.ctx98 button')).map((b) => b.textContent || '').join('|');
    expect(labels).toContain('Ver ficha');
    expect(labels).toContain('Copiar nombre');
    expect(labels).toContain('Copiar conversación');
    expect(labels).toContain('Abrir en WhatsApp'); 
    expect(document.querySelectorAll('.ctx98__ico').length).toBeGreaterThan(0);
    const selItem = Array.from(document.querySelectorAll('.ctx98 button')).find((b) => b.textContent?.includes('Seleccionar esta conversación')) as HTMLButtonElement;
    act(() => selItem.click());
    expect(el.querySelector('.bx-selbar')).not.toBeNull();
    expect(el.querySelectorAll('.bx-check input:checked')).toHaveLength(1);
    act(() => root.unmount());
  });

  it('burbuja: asunto, destinatario, motivo y WhatsApp «con este texto» solo con datos reales', () => {
    __resetBizForTests([{ id: 'b1', name: 'Cliente', phone: '600 111 222', country: 'ES' }]);
    __resetOutboxForTests([
      { id: 'o1', ts: T - 60000, biz: 'Cliente', bizId: 'b1', channel: 'Email', status: 'Error: sin servidor', subject: 'Web para ti', body: 'Hola, te escribo por tu local', to: 'v@x.com', via: 'EmailJS' },
      { id: 'o2', ts: T - 50000, biz: 'Cliente', bizId: 'b1', channel: 'WhatsApp', status: 'Enviado', body: '', label: 'Registro sin texto' },
    ]);
    __resetInboxForTests([]);
    const { el, root } = mount(<Bandeja />);
    const b1 = el.querySelector('.bx-msg--out') as HTMLElement;
    act(() => { b1.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); });
    let labels = Array.from(document.querySelectorAll('.ctx98 button')).map((b) => b.textContent || '').join('|');
    expect(labels).toContain('Copiar asunto');
    expect(labels).toContain('Copiar destinatario');
    expect(labels).toContain('¿Por qué este estado?');
    expect(labels).toContain('WhatsApp con este texto');
    act(() => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    const b2 = el.querySelectorAll('.bx-msg--out')[1] as HTMLElement;
    act(() => { b2.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); });
    labels = Array.from(document.querySelectorAll('.ctx98 button')).map((b) => b.textContent || '').join('|');
    expect(labels).not.toContain('WhatsApp con este texto');
    expect(labels).not.toContain('Copiar asunto');
    act(() => root.unmount());
  });
});
