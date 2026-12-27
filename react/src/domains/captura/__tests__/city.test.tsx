// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { CityBtnContent, CityMountShell, CityShell, CityGeo, CityAdd, CityList } from '../city-parts';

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

describe('btn 1:1', () => {
it('con flag y escapado', () => {
    const cm = { flag: '🇪🇸', name: 'España' };
    const { el, root } = mount(<CityBtnContent name="Madrid&" cm={cm} />);
expect(el.querySelector('b')?.textContent).toBe('Madrid&');
expect(el.querySelector('em')?.textContent).toBe('España');
expect(el.querySelector('.city-pick-flag')).not.toBeNull();
unmount(el, root);
  });
it('flag como texto (nunca HTML)', () => {
    const { el, root } = mount(<CityBtnContent name="M" cm={{ flag: '<b>F</b>', name: 'E' }} />);

expect(el.querySelector('.city-pick-flag b')).toBeNull();
expect(el.querySelector('.city-pick-flag')?.textContent).toBe('<b>F</b>');
unmount(el, root);
  });
});

describe('mount shell 1:1', () => {
it('con selección', () => {
    const cm = { flag: '', name: 'España' };
    const { el, root } = mount(<CityMountShell uid="ov" selected="Madrid" cm={cm} />);
expect(el.querySelector('.city-pick[data-uid="ov"]')).not.toBeNull();
expect(el.querySelector('[data-arg="ov"]')).not.toBeNull();
expect(el.querySelector('b')?.textContent).toBe('Madrid');
expect(el.querySelector('em')?.textContent).toBe('España');
expect((el.querySelector('#cityCasc_ov') as HTMLElement | null)?.hidden).toBe(true);
unmount(el, root);
  });
it('sin selección (globo + Search maps API)', () => {
    const { el, root } = mount(<CityMountShell uid="x" selected="" cm={{}} />);
expect(el.querySelector('b')?.textContent).toBe('Select city');
expect(el.querySelector('em')?.textContent).toBe('Search maps API');
unmount(el, root);
  });
});

describe('casc shell 1:1', () => {
it('estructura + ids por uid', () => {
    const { el, root } = mount(<CityShell uid="u1" />);
expect(el.querySelector('#cityCascInput_u1')).not.toBeNull();
expect(el.querySelector('#cityGeoConnect_u1')).not.toBeNull();

expect(el.querySelectorAll('[data-act]').length).toBe(0);
expect(el.querySelectorAll('[data-arg-event]').length).toBe(0);
expect(el.querySelectorAll('[data-stop]').length).toBe(0);
expect(el.querySelectorAll('[data-input-act]').length).toBe(0);
expect(el.querySelector('.city-casc-x')).not.toBeNull();
unmount(el, root);
    const v = mount(<CityShell uid='u"x' />);

    const ids = Array.from(v.el.querySelectorAll('[id]')).map((n) => n.getAttribute('id') || '');
expect(ids.some((id) => id.includes('u"x'))).toBe(true);
expect(ids.some((id) => id === 'cityCascInput_u')).toBe(false);
unmount(v.el, v.root);
  });
});

describe('geo 1:1', () => {
it('estados on/off + data-args booleanos', () => {
    const { el, root } = mount(<CityGeo uid="u" om={true} nom={false} pl={false} hasKey={true} />);

expect(el.querySelector('[data-args]')?.getAttribute('data-args')).toBe('["openmeteo",false,"u"]');

expect(el.querySelector('[data-arg="true"]')).not.toBeNull();
    const btns = Array.from(el.querySelectorAll('button'));
expect(btns.some((b) => b.textContent === 'Conectado')).toBe(true);
unmount(el, root);
  });
});

describe('add 1:1', () => {
it('vacío + con guardadas (data-args esc)', () => {
    const e = mount(<CityAdd uid="u" saved={[]} />);
expect(e.el.textContent).toContain('Saved · 0');
unmount(e.el, e.root);
    const { el, root } = mount(<CityAdd uid="u" saved={[{ name: 'A&B', source: 'osm' }]} />);
expect(el.textContent).toContain('Saved · 1');
expect(el.querySelector('[data-args]')?.getAttribute('data-args')).toBe('["u","A&B"]');
unmount(el, root);
  });
});

describe('list 1:1', () => {
  const uid = 'u';
it('estados', () => {
    const e1 = mount(<CityList uid={uid} state={{ kind: 'short', any: true }} />);
expect(e1.el.textContent).toContain('Type the city to search');
unmount(e1.el, e1.root);
    const e2 = mount(<CityList uid={uid} state={{ kind: 'short', any: false }} />);
expect(e2.el.textContent).toContain('Connect a source first');
unmount(e2.el, e2.root);
    const e3 = mount(<CityList uid={uid} state={{ kind: 'nosource' }} />);
expect(e3.el.textContent).toContain('No source connected');
unmount(e3.el, e3.root);
    const e4 = mount(<CityList uid={uid} state={{ kind: 'searching' }} />);
expect(e4.el.textContent).toContain('Searching…');
unmount(e4.el, e4.root);
    const n = mount(<CityList uid={uid} state={{ kind: 'noresults', q: 'X&' }} />);
expect(n.el.textContent).toContain('Try another spelling for “X&”');
unmount(n.el, n.root);
    const f = mount(<CityList uid={uid} state={{ kind: 'failed', err: new Error('E') }} />);
expect(f.el.querySelector('p')?.textContent).toBe('Search failed');
expect(f.el.querySelector('span')?.textContent).toBe('E');
unmount(f.el, f.root);
  });
it('filas con handler (sin data-act; data-geo intacto)', () => {
    const { el, root } = mount(
      <CityList uid="zz" state={{ kind: 'rows', rows: [{ label: 'Madrid, ES', source: 'osm', country: 'ES' }], uid: 'zz' }} />,
    );
expect(el.querySelectorAll('[data-act]').length).toBe(0);
expect(el.querySelector('[data-arg="zz"]')).not.toBeNull();
expect(el.querySelector('[data-geo]')).not.toBeNull();
expect(el.textContent).toContain('Madrid, ES');
unmount(el, root);
  });
});
