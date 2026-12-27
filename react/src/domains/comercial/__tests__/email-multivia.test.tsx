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

import { sendEmailNowData } from '../mensajeria-run';
import { CanalesCard } from '../canales';
import { __resetConnForTests } from '../../../store/slices/conn';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetOutboxForTests, getOutbox } from '../../../store/slices/outbox';

beforeEach(() => {
  edge.keys = { mailbox: true };
  __resetConnForTests({ smtpHost: 'smtp.example.com', smtpFrom: 'demo@mialike.test', inHost: 'imap.example.com', inProto: 'imap', inUser: 'demo@mialike.test' });
  __resetBizForTests([{ id: 'b1', name: 'Cliente', email: 'cliente@ejemplo.com', stage: 'nuevo' }]);
  __resetOutboxForTests([]);
});

describe('envío por tu buzón', () => {
  it('SMTP: queda «Enviado» con texto, vía y Message-ID', async () => {
    edge.reply = { ok: true, messageId: '<abc@mialike.com>' };
    const r = await sendEmailNowData({ bizId: 'b1', subject: 'Propuesta', htmlBody: '<p>Hola<br>Cliente</p>' });
    expect(r).toEqual({ ok: true, mode: 'smtp' });
    expect(getOutbox()[0]).toMatchObject({ channel: 'Email', status: 'Enviado', msgId: '<abc@mialike.com>', to: 'cliente@ejemplo.com', via: 'SMTP · smtp.example.com', body: 'Hola\nCliente' });
    expect(getBiz()[0]).toMatchObject({ stage: 'propuesta', propStatus: 'enviada' });
  });
  it('SMTP con error: el motivo queda en la bandeja', async () => {
    edge.reply = { ok: false, error: '535 Authentication failed' };
    const r = await sendEmailNowData({ bizId: 'b1', subject: 'P', htmlBody: '<p>x</p>' });
    expect(r.ok).toBe(false);
    expect(String(getOutbox()[0].status)).toContain('535');
  });
  it('tarjeta: estado real de cada canal y buzón recibiendo', async () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    act(() => root.render(<CanalesCard b={getBiz()[0]} waCloud={false} />));
    expect(el.querySelector('#btnSendEmail')?.textContent).toContain('Desde demo@mialike.test');
    expect(el.querySelector('#btnSendWhatsApp')?.textContent).toContain('Se abre WhatsApp');
    expect(el.querySelector('.ch-inbox')?.textContent).toContain('IMAP');
    expect(el.textContent).toContain('Sincronizar email');
    const open = Array.from(el.querySelectorAll('.ch-head button'))[0] as HTMLButtonElement;
    act(() => open.click());
    
    await act(async () => { await import('../mailsetup'); await new Promise((r) => setTimeout(r, 20)); });
    expect(el.querySelector('.ms')?.textContent).toContain('Otro servidor');
    act(() => root.unmount());
    el.remove();
  });
});
