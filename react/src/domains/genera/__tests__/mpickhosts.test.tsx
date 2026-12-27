// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { MpickShell } from '../mpickshell';
import {
showMpickBrands,
showMpickChips,
showMpickList,
MpickListHost,
MpickBrandsHost,
MpickChipsHost,
} from '../mpick';
import { __resetMiscForTests } from '../../../store/slices/misc';

afterEach(() => {
__resetMiscForTests();
});

function root(uid: string): HTMLElement {

  return { dataset: { mpick: uid } } as unknown as HTMLElement;
}

function mount(node: ReactElement): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const r = createRoot(el);
act(() => { r.render(node); });
  return { el, root: r };
}

function unmount(el: HTMLDivElement, r: ReturnType<typeof createRoot>): void {
act(() => { r.unmount(); });
el.remove();
}

function shell(uid: string): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  return mount(
    <MpickShell
d={{ uid, selected: '', onlyReady: true, cls: 'mpick', label: 'Elegir modelo', works: [] }}
inner={{ chips: <MpickChipsHost uid={uid} />, brands: <MpickBrandsHost uid={uid} />, list: <MpickListHost uid={uid} /> }}
    />,
  );
}

function leafTexts(el: HTMLDivElement): string[] {
  return Array.from(el.querySelectorAll('*'))
    .filter((n) => n.children.length === 0)
    .map((n) => n.textContent || '');
}

describe('mpick hosts', () => {
it('boot 1:1 (contenedores vacíos, con y sin inner)', () => {
    const bare = mount(
      <MpickShell d={{ uid: 'u0', selected: '', onlyReady: true, cls: 'mpick', label: 'L', works: [] }} />,
    );
expect(bare.el.querySelector('.mpick-list')).not.toBeNull();
expect(bare.el.querySelector('.mpick-list')?.textContent).toBe('');
unmount(bare.el, bare.root);
    const { el, root } = shell('u0');
expect(el.querySelector('.mpick-list')).not.toBeNull();
expect(el.querySelector('[data-mpick-active]')).not.toBeNull();
unmount(el, root);
  });
it('brands + chips desde el slice', () => {
    const r = root('u1');
showMpickBrands(r, 5, true, [{ brand: 'B', n: 5, on: false, logo: '' }]);
showMpickChips(r, [{ kind: 'tier', val: 'free', label: 'Free' }]);
    const { el, root: rt } = shell('u1');
expect(leafTexts(el)).toContain('B');
expect(el.querySelector('[data-remove-tier="free"]')).not.toBeNull();
unmount(el, rt);

    const o = shell('u2');
expect(leafTexts(o.el)).not.toContain('B');
unmount(o.el, o.root);
  });
it('list empty + full desde el slice', () => {
    const r = root('u3');
showMpickList(r, { kind: 'empty', hayCatalogo: true });
    const e = shell('u3');
expect(e.el.textContent).toContain('Sin coincidencias');
unmount(e.el, e.root);
showMpickList(r, {
kind: 'full',
rec: null,
casc: { kind: 'provs', provs: [{ name: 'P', n: 2, logo: '', fbUri: '', on: false }], onProv: () => undefined },
    } as never);
    const f = shell('u3');
expect(leafTexts(f.el)).toContain('P');
unmount(f.el, f.root);
  });
});
