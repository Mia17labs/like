// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { webGenAbortRun, webGenNewRun, webGenSignal } from '../webs-base';

describe('webGen cancel (sin timeouts)', () => {
it('señal viva tras new run; abort la dispara', () => {
webGenNewRun();
    const s1 = webGenSignal();
expect(s1 instanceof AbortSignal).toBe(true);
expect(s1 && s1.aborted).toBe(false);
webGenAbortRun();
expect(s1 && s1.aborted).toBe(true);
  });
it('nuevo run renueva el controlador (la señal vieja queda abortada)', () => {
webGenNewRun();
    const s1 = webGenSignal();
webGenAbortRun();
webGenNewRun();
    const s2 = webGenSignal();
expect(s1 && s1.aborted).toBe(true);
expect(s2 && s2.aborted).toBe(false);
expect(s1).not.toBe(s2);
  });
it('abort sin run previo no rompe', () => {
expect(() => webGenAbortRun()).not.toThrow();
  });
});
