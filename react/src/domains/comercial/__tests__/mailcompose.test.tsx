// @vitest-environment happy-dom

import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));
vi.mock('../../../lib/supabase-sync', () => ({
  flushAppState: () => Promise.resolve(true),
}));
vi.mock('../../intel/domain', async (importOriginal) => {
  const m = await importOriginal<Record<string, unknown>>();
  const { getBiz } = await import('../../../store/slices/biz');
  return { ...m, bizById: (id: string) => getBiz().find((b) => b.id === id) || null };
});

import { MailComposeHost } from '../mailcompose';
import { openMailCompose } from '../mail-send';
import { getMailUi, __resetMailUiForTests } from '../../../store/slices/mailUi';
import { __resetBizForTests, getBiz, type BizItem } from '../../../store/slices/biz';
import { __resetConnForTests } from '../../../store/slices/conn';
import { __resetOutboxForTests, getOutbox } from '../../../store/slices/outbox';
import { seedS } from '../../../store/testSeed';

let el: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
const noNav = (e: Event): void => e.preventDefault();

beforeEach(() => {
  seedS({});
  __resetMailUiForTests();
  __resetBizForTests([{ id: 'a', name: 'Bar Uno', stage: 'nuevo', email: 'uno@bar.es' }] as BizItem[]);
  __resetConnForTests({} as never);
  __resetOutboxForTests([]);
  el = document.createElement('div');
  document.body.appendChild(el);
  root = createRoot(el);
  act(() => root.render(<MailComposeHost />));
  document.addEventListener('click', noNav);
});

afterEach(() => {
  document.removeEventListener('click', noNav);
  act(() => root.unmount());
  el.remove();
});

const q = <T extends Element>(sel: string): T | null => el.querySelector<T>(sel);

describe('compositor de email', () => {
  it('sin vía directa: «Abrir en mi correo» lleva todo y queda «Abierto», no «Enviado»', () => {
    act(() => openMailCompose({ id: 'p9', name: 'Café Norte', email: 'norte@cafe.es' }));
    expect(q('#mailComposeModal')).not.toBeNull();
    expect(q<HTMLInputElement>('#mailCmpTo')?.value).toBe('norte@cafe.es');
    const send = q<HTMLAnchorElement>('a.mail-cmp-send');
    expect(send?.getAttribute('href')).toMatch(/^mailto:norte@cafe\.es\?subject=Propuesta%20para%20Caf%C3%A9%20Norte&body=Hola/);
    act(() => send?.click());
    expect(getOutbox()[0]).toMatchObject({ biz: 'Café Norte', channel: 'Email', status: 'Abierto' });
    expect(getMailUi().draft).toBeNull();
  });

  it('email inválido: sin enlace ni Gmail/Outlook y se explica', () => {
    act(() => openMailCompose({ id: 'p9', name: 'Café Norte' }));
    expect(q('#mailCmpToHint')?.textContent).toContain('no tiene email guardado');
    expect(q('a.mail-cmp-send')?.hasAttribute('href')).toBe(false);
    const gmail = Array.from(el.querySelectorAll<HTMLButtonElement>('.mail-cmp-alt button')).find((b) => b.textContent?.includes('Gmail'));
    expect(gmail?.disabled).toBe(true);
    act(() => q<HTMLAnchorElement>('a.mail-cmp-send')?.click());
    expect(getOutbox()).toHaveLength(0);
    expect(getMailUi().draft).not.toBeNull();
  });

  it('Cartera + EmailJS: «Enviar ahora» manda al destinatario editado y queda «Enviado»', async () => {
    __resetConnForTests({ emailJsKey: 'k', emailJsService: 's', emailJsTemplate: 't' } as never);
    const realFetch = globalThis.fetch;
    const bodies: string[] = [];
    globalThis.fetch = (async (_u: unknown, init?: { body?: unknown }) => {
      bodies.push(String(init?.body || ''));
      return { ok: true, status: 200 };
    }) as unknown as typeof fetch;
    try {
      act(() => openMailCompose(getBiz()[0], 'prop', { subject: 'Prop', body: 'Texto' }));
      expect(q('.mail-cmp-route')?.textContent).toContain('Envío directo desde MiaLike');
      const input = q<HTMLInputElement>('#mailCmpTo');
      act(() => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
        set?.call(input, 'otro@bar.es');
        input?.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await act(async () => {
        q<HTMLButtonElement>('button.mail-cmp-send')?.click();
        await new Promise((r) => setTimeout(r, 10));
      });
      expect(bodies.join(' ')).toContain('otro@bar.es');
      expect(getOutbox()[0]).toMatchObject({ status: 'Enviado' });
      expect(getBiz()[0].stage).toBe('propuesta');
      expect(getMailUi().draft).toBeNull();
    } finally {
      globalThis.fetch = realFetch;
    }
  });
});
