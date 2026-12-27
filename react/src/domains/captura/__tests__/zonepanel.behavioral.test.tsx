// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { RadarView } from '../radarview';
import { toggleZoneDd, closeZoneDd } from '../zonefan';
import { setZoneSlice, __resetZoneForTests } from '../../../store/slices/zone';

function render(): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(<RadarView />); });
  return { el, root };
}

describe('Zone panel (behavioral)', () => {
it('toggle abre / close cierra el contenedor por slice', () => {
__resetZoneForTests();
    const { el, root } = render();
    const panel = el.querySelector('#radarZonePanel') as HTMLElement | null;
expect(panel).not.toBe(null);
expect(panel && panel.hidden).toBe(true);
act(() => { toggleZoneDd(); });
expect(panel && panel.hidden).toBe(false);
expect(panel && panel.classList.contains('is-open')).toBe(true);
act(() => { closeZoneDd(); });
expect(panel && panel.hidden).toBe(true);
expect(panel && panel.classList.contains('is-open')).toBe(false);
act(() => { root.unmount(); });
el.remove();
__resetZoneForTests();
  });
it('count por slice', () => {
__resetZoneForTests();
    const { el, root } = render();
    const count = el.querySelector('#radarZoneCount') as HTMLElement | null;
expect(count && count.textContent).toBe('0 zones');
act(() => { setZoneSlice({ count: '3 results' }); });
expect(count && count.textContent).toBe('3 results');
act(() => { root.unmount(); });
el.remove();
__resetZoneForTests();
  });
});
