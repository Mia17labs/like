// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { TallerView } from '../tallerview';
import { setTallerModelLabelSlice, pushTallerCorrectMsg, __resetTallerUiForTests } from '../../../store/slices/tallerUi';

function renderTaller(): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(<TallerView />); });
  return { el, root };
}

function text(el: HTMLDivElement, id: string): string | null {
  const n = el.querySelector('#' + id) as HTMLElement | null;
  return n ? (n.textContent || '') : null;
}

describe('TallerView taller (behavioral)', () => {
it('slice pinta label y log con scroll al final', () => {
__resetTallerUiForTests();
    const { el, root } = renderTaller();
act(() => {
setTallerModelLabelSlice('GPT · openai');
pushTallerCorrectMsg('user', 'cambia el título');
pushTallerCorrectMsg('assistant', 'listo');
    });
expect(text(el, 'tallerModelLabel')).toBe('GPT · openai');
    const log = el.querySelector('#tallerCorrectLog') as HTMLElement | null;
expect(log && log.children.length).toBe(2);
expect(log && log.textContent).toContain('cambia el título');
expect(log && log.scrollTop).toBe(log && log.scrollHeight);
act(() => { root.unmount(); });
el.remove();
__resetTallerUiForTests();
  });
});
