// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { CityMountShell, CityShell, cityToggleCasc, cityCloseCasc } from '../city-parts';
import { setCityUiSlice, __resetCityUiForTests } from '../../../store/slices/cityUi';

function render(node: React.JSX.Element): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(node); });
  return { el, root };
}

const CM = { name: '', flag: '' };

describe('City casc (behavioral)', () => {
it('toggle abre / close cierra por slice', () => {
__resetCityUiForTests();
    const { el, root } = render(<CityMountShell uid="ov" selected="" cm={CM} />);
    const panel = el.querySelector('#cityCasc_ov') as HTMLElement | null;
expect(panel && panel.hidden).toBe(true);
act(() => { cityToggleCasc('ov'); });
expect(panel && panel.hidden).toBe(false);
act(() => { cityToggleCasc('ov'); });
expect(panel && panel.hidden).toBe(true);
act(() => { root.unmount(); });
el.remove();
__resetCityUiForTests();
  });
it('input controlado por slice', () => {
__resetCityUiForTests();
    const { el, root } = render(<CityShell uid="ov" />);
    const inp = el.querySelector('#cityCascInput_ov') as HTMLInputElement | null;
expect(inp && inp.value).toBe('');
act(() => { setCityUiSlice({ openUid: 'ov', q: 'mad' }); });
expect(inp && inp.value).toBe('mad');
act(() => {
cityCloseCasc('ov');
root.unmount();
    });
el.remove();
__resetCityUiForTests();
  });
});
