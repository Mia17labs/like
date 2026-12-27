// @vitest-environment happy-dom

import { describe, expect, it, beforeEach } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { SES_CADUCADA_FLAG, SES_CADUCADA_TXT, markSesCaducada, clearSesCaducada, isSesionCaducadaError } from '../ai-edge';
import { teamErrText } from '../ai-team';
import { getBodyFlagSnapshot, __resetBodyFlagsForTests } from '../../store/slices/bodyFlags';
import { ConnStatePill } from '../../domains/sistema/connect-sec-shared';
import React from 'react';

function mount(node: React.ReactNode): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  act(() => { root.render(node); });
  return { el, root };
}

describe('SESCAD · sesión caducada honesta', () => {
  beforeEach(() => __resetBodyFlagsForTests({}));

  it('isSesionCaducadaError cubre Edge + variantes GoTrue', () => {
    expect(isSesionCaducadaError('sesión inválida')).toBe(true);
    expect(isSesionCaducadaError('HTTP 401')).toBe(true);
    expect(isSesionCaducadaError('Invalid JWT claim: session_id')).toBe(true);
    expect(isSesionCaducadaError('Invalid claim: session_id in JWT')).toBe(true);
    expect(isSesionCaducadaError('nada')).toBe(false);
    expect(isSesionCaducadaError('red')).toBe(false);
    expect(isSesionCaducadaError('')).toBe(false);
  });

  it('teamErrText traduce todo lo que es sesión muerta y no toca lo demás', () => {
    expect(teamErrText('sesión inválida')).toBe(SES_CADUCADA_TXT);
    expect(teamErrText('HTTP 401')).toBe(SES_CADUCADA_TXT);
    expect(teamErrText('Sin sesión')).toBe(SES_CADUCADA_TXT);
    expect(teamErrText('Invalid JWT claim')).toBe(SES_CADUCADA_TXT);
    expect(teamErrText('HTTP 500')).toBe('El servidor devolvió 500. Reintenta en un momento.');
    expect(teamErrText('red')).toBe('Sin conexión con el servidor (red). Revisa tu conexión y reintenta.');
    expect(teamErrText('Sin sesión')).not.toBe('Sesión inválida');
  });

  it('mark/clear del flag: idempotente y arranca limpio', () => {
    expect(getBodyFlagSnapshot(SES_CADUCADA_FLAG)).toBe(false);
    expect(markSesCaducada()).toBe(true);
    expect(getBodyFlagSnapshot(SES_CADUCADA_FLAG)).toBe(true);
    expect(markSesCaducada()).toBe(true);
    expect(clearSesCaducada()).toBe(false);
    expect(getBodyFlagSnapshot(SES_CADUCADA_FLAG)).toBe(false);
  });

  it('ConnStatePill: «Desactivado» normal, «Sesión caducada» con flag, «Activado» intacto', () => {
    const seeded = mount(<ConnStatePill id="openrouter" on={false} />);
    expect((seeded.el.querySelector('[data-api="openrouter"]') || {} as unknown as { textContent: string }).textContent).toBe('Desactivado');
    act(() => { markSesCaducada(); });
    expect((seeded.el.querySelector('[data-api="openrouter"]') as HTMLElement).textContent).toBe('Sesión caducada');
    act(() => { clearSesCaducada(); });
    expect((seeded.el.querySelector('[data-api="openrouter"]') as HTMLElement).textContent).toBe('Desactivado');
    act(() => { seeded.root.unmount(); });
    seeded.el.remove();

    const ond = mount(<ConnStatePill id="gemini" on={true} />);
    expect((ond.el.querySelector('[data-api="gemini"]') as HTMLElement).textContent).toBe('Activado');
    act(() => { markSesCaducada(); });
    expect((ond.el.querySelector('[data-api="gemini"]') as HTMLElement).textContent).toBe('Activado');
    act(() => { ond.root.unmount(); });
    ond.el.remove();
  });
});
