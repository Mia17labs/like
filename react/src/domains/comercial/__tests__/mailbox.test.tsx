// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

const edge = vi.hoisted(() => ({ keys: {} as Record<string, boolean>, reply: {} as Record<string, unknown> }));
vi.mock('../../../lib/ai-edge', async (orig) => ({
  ...(await orig<typeof import('../../../lib/ai-edge')>()),
  hasServerKey: (p: string) => !!edge.keys[p],
  getServerKeySnapshot: (p: string) => !!edge.keys[p],
  proxyCall: async () => edge.reply,
}));
vi.mock('../../../lib/prov-fetch', async (orig) => ({ ...(await orig<typeof import('../../../lib/prov-fetch')>()), sbOn: () => true }));

import { Mailbox } from '../mailbox';
import { __resetConnForTests } from '../../../store/slices/conn';
import { __resetBizForTests } from '../../../store/slices/biz';
import { __resetOutboxForTests } from '../../../store/slices/outbox';
import { __resetInboxForTests, getInbox } from '../../../store/slices/inbox';

const NOW = Date.now();

beforeEach(() => {
  edge.keys = { mailbox: true };
  edge.reply = {
    ok: true,
    messages: [
      { id: '<m1@x>', from: 'cliente@ejemplo.com', fromName: 'Cliente', subject: 'Re: Propuesta', date: NOW - 3600000, text: 'Nos interesa, ¿hablamos?', snippet: 'Nos interesa' },
      { id: '<m2@x>', from: 'news@tienda.com', fromName: 'Tienda', subject: 'Ofertas', date: NOW - 7200000, text: 'Promo', snippet: 'Promo' },
    ],
  };
  __resetConnForTests({ inHost: 'imap.example.com', inProto: 'imap', inUser: 'demo@mialike.test' });
  __resetBizForTests([{ id: 'b1', name: 'Cliente', email: 'cliente@ejemplo.com', stage: 'propuesta' }]);
  __resetOutboxForTests([]);
  __resetInboxForTests([]);
});

async function mount(): Promise<{ el: HTMLDivElement; done: () => void }> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => {
    root.render(<Mailbox />);
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  return { el, done: () => { act(() => root.unmount()); el.remove(); } };
}

describe('bandeja de correo del buzón conectado', () => {
  it('sin buzón: invita a conectarlo en vez de una lista vacía', async () => {
    edge.keys = {};
    const { el, done } = await mount();
    expect(el.textContent).toContain('Conecta tu buzón');
    expect(el.querySelector('.bx-item')).toBeNull();
    done();
  });

  it('con buzón: lista todo el correo y señala el de la cartera', async () => {
    const { el, done } = await mount();
    const items = el.querySelectorAll('.bx-item');
    expect(items.length).toBe(2);
    expect(el.querySelector('.mb-lead')?.textContent).toContain('Cliente');
    expect(el.querySelector('.mb-read')?.textContent).toContain('Nos interesa, ¿hablamos?');
    done();
  });

  it('«Pasar a la conversación» lo añade a la bandeja una sola vez', async () => {
    const { el, done } = await mount();
    const btn = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Pasar a la conversación')) as HTMLButtonElement;
    expect(btn).toBeTruthy();
    act(() => btn.click());
    expect(getInbox().filter((i) => i.msgId === '<m1@x>').length).toBe(1);
    expect(el.textContent).toContain('en conversación');
    done();
  });
});
