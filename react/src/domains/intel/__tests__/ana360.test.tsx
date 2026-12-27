// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { channelTone, AnaHero, AnaChannels } from '../ana360';
import type { AnaDeep } from '../intel-base';

function mount(node: React.ReactElement): { el: HTMLDivElement; done: () => void } {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  act(() => root.render(node));
  return { el, done: () => { act(() => root.unmount()); el.remove(); } };
}

describe('ANA360 channelTone', () => {
  it('hueco solo si la fuente lo midió; sin herramienta = sin medir', () => {
    expect(channelTone('presente')).toBe('ok');
    expect(channelTone('con-datos')).toBe('ok');
    expect(channelTone('no-detectada')).toBe('gap');
    expect(channelTone('sin-reseñas')).toBe('gap');
    expect(channelTone('ficha 3/5 campos')).toBe('gap');
    expect(channelTone('ficha 5/5 campos')).toBe('ok');
    expect(channelTone('no-verificada')).toBe('nd');
    expect(channelTone('n/d')).toBe('nd');
  });
});

describe('ANA360 vista', () => {
  const deep: AnaDeep = {
    channels: [
      { key: 'web', label: 'Web propia', status: 'no-detectada', value: null, detail: 'Sin web' },
      { key: 'gbp', label: 'Ficha Google', status: 'no-verificada', value: null, detail: '' },
      { key: 'reputacion', label: 'Reputación', status: 'con-datos', value: '4.8★ · 10 reseñas', detail: '' },
      { key: 'seo', label: 'SEO local', status: 'n/d', value: null, detail: '' },
    ],
    brandDossier: { phone: '', domain: '' },
    packCost: 49,
    domain: 'x.es',
    social: {},
  };
  const services = [{ id: 'web-pro', name: 'Web Pro', reason: 'Hecho: sin web', mrr: 49, inPack: false }];

  it('cabecera: nombre, N/D en lo no medido y cifras de tarifa (no previsión)', () => {
    const v = mount(<AnaHero b={{ id: 'a', name: 'Ana Uno', sector: 'Bar', city: 'Madrid' }} deep={deep} services={services} />);
    expect(v.el.querySelector('.a3-name')?.textContent).toBe('Ana Uno');
    expect(v.el.querySelectorAll('.a3-nd').length).toBe(3);
    expect(v.el.textContent).toContain('Coste del pack recomendado');
    expect(v.el.textContent).toContain('No es una previsión de ingresos');
    expect(v.el.querySelector('.a3-gaps b')?.textContent).toBe('1');
    v.done();
  });

  it('canales: el hueco enlaza su servicio; lo no medido no se pinta como hueco', () => {
    const v = mount(<AnaChannels channels={deep.channels || []} services={services} />);
    expect(v.el.querySelectorAll('.a3-sig--gap').length).toBe(1);
    expect(v.el.querySelectorAll('.a3-sig--nd').length).toBe(2);
    expect(v.el.querySelector('.a3-sig--gap .a3-sig-fix')?.textContent).toContain('Web Pro');
    v.done();
  });
});
