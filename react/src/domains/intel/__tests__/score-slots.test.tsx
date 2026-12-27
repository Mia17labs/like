// @vitest-environment happy-dom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { __resetScoreForTests, setScoreSlice } from '../../../store/slices/score';
import { scoreFillModelSlots } from '../intel-score';
import { MpickSlotsHost } from '../../genera/mpick-mount';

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

describe('etiquetas nunca huérfanas', () => {
  it('rellena N wraps y el portal pinta etiquetas + Wrap', async () => {
    __resetScoreForTests();
    setScoreSlice({ nModels: 2 } as never);
    document.body.innerHTML = '<div id="scoreModelSlots"></div><select id="scoreModelCount"></select>';
    const host = mount(<MpickSlotsHost />);
    scoreFillModelSlots();
    const box = document.getElementById('scoreModelSlots');
    expect(box?.querySelectorAll('.score-pick').length).toBe(2);
    
    await vi.waitFor(() => {
      expect(box?.querySelectorAll('.score-pick-label').length).toBe(2);
      expect(document.getElementById('scoreM0Wrap')).not.toBeNull();
      expect(document.getElementById('scoreM1Wrap')).not.toBeNull();
    });
    unmount(host.el, host.root);
    document.body.innerHTML = '';
    __resetScoreForTests();
  });
});
