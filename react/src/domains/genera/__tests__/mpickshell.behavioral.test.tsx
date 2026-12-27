// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MpickShellHost, showMpickShell, openMpick, closeAllMpick, setMpickValue, MpickShellDirect } from '../mpick';
import { __resetMpickUiForTests, getMpickOpen } from '../../../store/slices/mpickUi';

const D = {
uid: 't-mpick',
selected: '',
onlyReady: true,
cls: 'mpick',
label: 'Elegir modelo',
works: [{ id: 'all', hint: 'h', label: 'All' }],
};

function render(): { anchor: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const host = document.createElement('div');
document.body.appendChild(host);
  const root = createRoot(host);
act(() => { root.render(<MpickShellHost />); });
  const anchor = document.createElement('div');
document.body.appendChild(anchor);
act(() => { showMpickShell(anchor, D); });
  return { anchor, root };
}

describe('MpickShell viva (behavioral)', () => {
it('open mueve el drop a body; close lo devuelve', () => {
__resetMpickUiForTests();
    const { anchor, root } = render();
    const shell = anchor.querySelector('.mpick') as HTMLElement | null;
expect(shell).not.toBe(null);
    const drop = anchor.querySelector('.mpick-drop') as HTMLElement | null;
expect(drop).not.toBe(null);
expect(drop && drop.classList.contains('open')).toBe(false);
act(() => { if (shell) openMpick(shell); });
expect(getMpickOpen()).toBe('t-mpick');
    const moved = document.querySelector('body > .mpick-drop') as HTMLElement | null;
expect(moved).not.toBe(null);
expect(moved && moved.classList.contains('open')).toBe(true);
expect(shell && shell.classList.contains('open')).toBe(true);
act(() => { closeAllMpick(); });
expect(getMpickOpen()).toBe(null);
expect(moved && moved.classList.contains('open')).toBe(false);
act(() => { root.unmount(); });
anchor.remove();
    if (moved) moved.remove();
__resetMpickUiForTests();
  });
it('search controlada + pick pinta label', () => {
__resetMpickUiForTests();
    const { anchor, root } = render();
    const inp = anchor.querySelector('.mpick-search') as HTMLInputElement | null;
expect(inp && inp.value).toBe('');
act(() => {
      if (inp) {
inp.value = 'claude';
inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
expect(inp && inp.value).toBe('claude');
    const shell = anchor.querySelector('.mpick') as HTMLElement | null;
act(() => { if (shell) setMpickValue(shell, 'm1'); });
    const lab = anchor.querySelector('.mpick-label') as HTMLElement | null;
expect(lab && (lab.textContent || '')).not.toBe('');
act(() => { root.unmount(); });
anchor.remove();
__resetMpickUiForTests();
  });
it('remount con key distinta no deja drop huérfano abierto', () => {
__resetMpickUiForTests();
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = createRoot(el);
act(() => { root.render(<MpickShellDirect key="a" uid="t-rem" d={{ ...D, uid: 't-rem' }} />); });
    const shell = el.querySelector('.mpick') as HTMLElement | null;
act(() => { if (shell) openMpick(shell); });
expect(document.querySelectorAll('body > .mpick-drop.open').length).toBe(1);

act(() => { root.render(<MpickShellDirect key="b" uid="t-rem" d={{ ...D, uid: 't-rem' }} />); });
act(() => { closeAllMpick(); });
expect(document.querySelectorAll('body > .mpick-drop.open').length).toBe(0);
act(() => { root.unmount(); });
expect(document.querySelectorAll('body > .mpick-drop.open').length).toBe(0);
el.remove();
__resetMpickUiForTests();
  });
});
