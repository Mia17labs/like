// @vitest-environment happy-dom
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { SectorSelect, SelectiveTypes, DepthSlider } from '../radar-scanpanel';
import { SECTORS } from '../geotypes';
import { __resetRadarForTests, getRadar } from '../../../store/slices/radar';

vi.mock('../../../lib/persist', () => ({ persistDebounced: vi.fn() }));

function mount(node: ReactElement): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(node); });
  return { el, root };
}

beforeEach(() => {
__resetRadarForTests();
});

describe('SectorSelect', () => {
it('Automático + un option por grupo; elegir guarda un solo sector', () => {
    const { el, root } = mount(<SectorSelect />);
    const sel = el.querySelector('#radarSectors') as HTMLSelectElement | null;
expect(sel).not.toBeNull();
expect(sel?.querySelectorAll('option').length).toBe(SECTORS.length + 1);
expect(sel?.value).toBe('auto');
act(() => {
      const s = sel as HTMLSelectElement;
s.value = 'belleza';
s.dispatchEvent(new Event('change', { bubbles: true }));
    });
expect(getRadar().sectors).toEqual(['belleza']);
act(() => { root.unmount(); });
el.remove();
  });
it('Selectivo: panel con grupos, filtro y marcado en slice', () => {
    const { el, root } = mount(<SelectiveTypes />);
    const btn = el.querySelector('#selectiveBtn') as HTMLElement | null;
expect(btn && btn.textContent).toBe('Selectivo');
    
expect(el.querySelector('#radarSelectiveRow')).not.toBeNull();
    
expect(el.querySelector('#selectivePanel')).toBeNull();
act(() => { btn?.click(); });
    const groups = el.querySelectorAll('#selectivePanel .sel-group');
expect(groups.length).toBe(SECTORS.length);
    
    const input = el.querySelector('#selectiveFilter') as HTMLInputElement | null;
expect(input).not.toBeNull();
act(() => {
      if (input) {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
        if (setter) setter.call(input, 'dent');
        else input.value = 'dent';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
expect(el.querySelectorAll('#selectivePanel .sel-group').length).toBe(1);
    const box = el.querySelector('#selectivePanel .sel-item input') as HTMLInputElement | null;
act(() => { box?.click(); });
expect(getRadar().selTypes).toEqual(['dentist']);
expect(el.querySelector<HTMLInputElement>('.sel-group-head input')?.indeterminate).toBe(true);
act(() => { el.querySelector<HTMLButtonElement>('.sel-clear')?.click(); });
expect(getRadar().selTypes).toEqual([]);
act(() => { root.unmount(); });
el.remove();
  });
it('DepthSlider: min 4, sin chip, persiste depth', () => {
    const { el, root } = mount(<DepthSlider />);
    const input = el.querySelector('#radarDepth') as HTMLInputElement | null;
expect(input?.getAttribute('min')).toBe('4');
expect(el.querySelector('#depthLabel')?.textContent).toBe('10');
expect(el.querySelector('#selectiveBtn')).toBeNull();
act(() => { root.unmount(); });
el.remove();
  });
});
