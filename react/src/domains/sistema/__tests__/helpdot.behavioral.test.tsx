// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { HelpDot } from '../help';

describe('HelpDot (behavioral)', () => {
it('botón 1:1 con helpDotAttrs + null sin clave', () => {
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = createRoot(el);
act(() => { root.render(<HelpDot hk="panel.agency" />); });
    const btn = el.querySelector('.help-dot') as HTMLElement | null;
expect(btn).not.toBe(null);
expect(btn && btn.getAttribute('data-help-key')).toBe('panel.agency');
expect(btn && btn.getAttribute('data-act')).toBe('toggleHelp');
expect(btn && btn.textContent).toBe('?');
act(() => { root.render(<HelpDot hk="no-existe" />); });
expect(el.querySelector('.help-dot')).toBe(null);
act(() => { root.unmount(); });
el.remove();
  });
});
