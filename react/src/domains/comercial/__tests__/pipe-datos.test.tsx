// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { Kanban, type KanCol } from '../comercial-pipe';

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

function col(items: KanCol['items']): KanCol[] {
  return [{ stage: 'nuevo', label: 'Nuevo', total: items.length, items, hasMore: false, moreN: 0 }];
}

const base: KanCol['items'][number] = { id: 'b1', name: 'Bar Uno', sector: 'bar', city: 'Madrid', country: 'ES', meta: '120€', pend: false, pendStage: '', ownerName: null, ownerCtl: null };

describe('tarjeta kanban con datos reales', () => {
it('consenso real → pill IA 74/100 (origen en title); N/A muerto fuera', () => {
    const { el, root } = mount(<Kanban cols={col([{ ...base, score: 74, scoreSource: 'multi-agent' }])} />);
    const pill = el.querySelector('.kan-top .pill-ia');
expect(pill?.textContent).toBe('74/100');
expect(pill?.getAttribute('title') || '').toContain('multi-agent');
expect(el.querySelector('.kan-top .pill-nd')).toBeNull();
unmount(el, root);
  });
it('sin consenso con rating real → ★ medida; sin nada → nada (sin ruido)', () => {
    const rate = mount(<Kanban cols={col([{ ...base, rating: 4.6 }])} />);
expect(rate.el.querySelector('.kan-rate')?.textContent).toBe('4.6 ★');
expect(rate.el.querySelector('.pill-nd')).toBeNull();
    const nada = mount(<Kanban cols={col([base])} />);
expect(nada.el.querySelector('.pill-nd')).toBeNull();
expect(nada.el.querySelector('.kan-rate')).toBeNull();
unmount(rate.el, rate.root);
unmount(nada.el, nada.root);
  });
it('guardía truth: score 0/texto no consenso; rating null no estrellita', () => {
    const { el, root } = mount(<Kanban cols={col([{ ...base, score: 0, rating: null }, { ...base, id: 'b2', score: 'pendiente' }])} />);
expect(el.querySelectorAll('.pill-ia').length).toBe(0);
expect(el.querySelectorAll('.kan-rate').length).toBe(0);
expect(el.querySelectorAll('.pill-nd').length).toBe(0);
unmount(el, root);
  });
it('columna vacía → «Vacío» en español (adiós «Empty»)', () => {
    const { el, root } = mount(<Kanban cols={col([])} />);
expect(el.textContent).toContain('Vacío');
expect(el.textContent).not.toContain('Empty');
unmount(el, root);
  });
it('fila sin móvil → sin link WhatsApp', () => {
    const { el, root } = mount(<Kanban cols={col([{ ...base, phone: undefined, cc: 'ES' }])} />);
expect(el.querySelector('.kan-ct-wa')).toBeNull();
unmount(el, root);
  });
it('MRR real con «/mes»; sin dato → SIN fila; equipo sin fila', () => {
    const real = mount(<Kanban cols={col([base])} />);
expect(real.el.querySelector('.kan-meta')?.textContent).toBe('MRR 120€/mes');
unmount(real.el, real.root);
    const nd = mount(<Kanban cols={col([{ ...base, meta: 'N/D' }])} />);
expect(nd.el.querySelector('.kan-meta')).toBeNull();
unmount(nd.el, nd.root);
    const vacia = mount(<Kanban cols={col([{ ...base, meta: '' }])} />);
expect(vacia.el.querySelector('.kan-meta')).toBeNull();
unmount(vacia.el, vacia.root);
    const equipo = mount(<Kanban cols={col([{ ...base, meta: 'equipo', locked: true }])} />);
expect(equipo.el.querySelector('.kan-meta')).toBeNull();
unmount(equipo.el, equipo.root);
  });
it('«sin dueño» una sola forma — con permiso de asignar el select ya lo dice; sin permiso, texto pequeño', () => {
    const ctl = mount(<Kanban cols={col([{ ...base, ownerCtl: { bizId: 'b1', cur: '', users: [{ id: 'u1', label: 'Cele' }] } }])} />);
expect(ctl.el.querySelector('.kan-owner')).toBeNull();
expect(ctl.el.querySelector('.kan-owner-sel')).not.toBeNull();
expect(ctl.el.textContent).toContain('— Sin dueño —');
unmount(ctl.el, ctl.root);
    const sin = mount(<Kanban cols={col([base])} />);
expect(sin.el.querySelector('.kan-owner')?.textContent).toContain('Sin dueño');
expect(sin.el.querySelector('.kan-owner-sel')).toBeNull();
unmount(sin.el, sin.root);
  });
it('tarjeta del pool del equipo ABRE su ficha honesta (snapshot real, clic muerto fuera)', async () => {
    const { getPlaceCardUi, closePlaceCardUi } = await import('../../../store/slices/placeCardUi');
    closePlaceCardUi();
    const { el, root } = mount(<Kanban cols={col([{ ...base, id: 'srv:n:taller-ebro|z', meta: 'equipo', locked: true, reviews: 12, phone: '+34977123456' }])} />);
    const card = el.querySelector('.kan-card');
    expect(card).not.toBeNull();
    expect(card?.getAttribute('draggable')).toBe('false');
act(() => { (card as HTMLElement).click(); });
const bizR = getPlaceCardUi().biz;
expect(bizR && bizR.name).toBe('Bar Uno');
expect(bizR && bizR.reviews).toBe(12);
unmount(el, root);
    closePlaceCardUi();
    const { el: el2, root: root2 } = mount(<Kanban cols={col([{ ...base, id: 'srv:n:x|z', meta: 'equipo', locked: true }])} />);
    const btn = el2.querySelector('button[aria-label^="Abrir ficha"]');
act(() => { (btn as HTMLElement).click(); });
const bizP = getPlaceCardUi().biz;
expect(bizP).not.toBeNull();
expect(bizP && bizP.phone).toBeFalsy(); 
unmount(el2, root2);
    closePlaceCardUi();
  });
it('foto+nombre PULSABLES abren la ficha (kan-name) en local y en pool', async () => {
    const { getPlaceCardUi, closePlaceCardUi } = await import('../../../store/slices/placeCardUi');
    const { pushBizSlice } = await import('../../../store/slices/biz');
    closePlaceCardUi();
    
    pushBizSlice({ id: 'b1', name: 'Bar Uno', sector: 'bar', city: 'Madrid', country: 'ES' });
    const { el, root } = mount(<Kanban cols={col([{ ...base, rating: 4.2 }])} />);
    const kb = el.querySelector('.kan-name');
    expect(kb?.tagName).toBe('BUTTON');
    expect(kb?.getAttribute('aria-label')).toBe('Abrir ficha de Bar Uno');
expect(el.querySelector('.kan-name .kan-rate') || el.querySelector('.kan-name .pill-ia')).toBeNull(); 
act(() => { (kb as HTMLElement).click(); });
const bizR = getPlaceCardUi().biz;
expect(bizR && bizR.name).toBe('Bar Uno');
unmount(el, root);
    closePlaceCardUi();
    
    const { el: el2, root: root2 } = mount(<Kanban cols={col([{ ...base, id: 'srv:n:v|z', meta: 'equipo', locked: true }])} />);
act(() => { (el2.querySelector('.kan-name') as HTMLElement).click(); });
const bizP = getPlaceCardUi().biz;
expect(bizP && bizP.name).toBe('Bar Uno');
unmount(el2, root2);
    closePlaceCardUi();
  });
});
