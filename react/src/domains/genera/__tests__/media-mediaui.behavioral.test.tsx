// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MediaView } from '../mediaview';
import { setMediaUiSlice, __resetMediaUiForTests } from '../../../store/slices/mediaUi';

function renderMedia(): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(<MediaView />); });
  return { el, root };
}

function text(el: HTMLDivElement, id: string): string | null {
  const n = el.querySelector('#' + id) as HTMLElement | null;
  return n ? (n.textContent || '') : null;
}

describe('MediaView media (behavioral)', () => {
it('slice pinta status, busy y label', () => {
__resetMediaUiForTests();
    const { el, root } = renderMedia();
act(() => {
setMediaUiSlice({ status: 'Detectando…', busy: true, modelLabel: 'GPT · openai' });
    });
expect(text(el, 'mediaStatus')).toBe('Detectando…');
    const btn = el.querySelector('#mediaGenBtn') as HTMLButtonElement | null;
expect(btn && btn.disabled).toBe(true);
expect(text(el, 'mediaModelLabel')).toBe('GPT · openai');
act(() => {
setMediaUiSlice({ status: '', busy: false, modelLabel: '' });
root.unmount();
    });
el.remove();
__resetMediaUiForTests();
  });
});
