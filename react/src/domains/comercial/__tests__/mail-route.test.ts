import { beforeEach, describe, expect, it, vi } from 'vitest';

const edge = vi.hoisted(() => ({ keys: {} as Record<string, boolean>, sb: true, calls: [] as Array<Record<string, unknown>>, reply: {} as Record<string, unknown>, saved: [] as Array<[string, string]> }));
vi.mock('../../../lib/ai-edge', () => ({
  hasServerKey: (p: string) => !!edge.keys[p],
  proxyCall: async (b: Record<string, unknown>) => { edge.calls.push(b); return edge.reply; },
  refreshServerKeys: async () => edge.keys,
  saveServerKey: async (p: string, k: string) => { edge.saved.push([p, k]); edge.keys[p] = true; return { ok: true }; },
}));
vi.mock('../../../lib/prov-fetch', () => ({
  sbOn: () => edge.sb,
  provJson: async (o: Record<string, unknown>) => { edge.calls.push(o); return { id: 'rs_1' }; },
}));

import { emailRouteState, matchMailToBiz, mailboxAccessHint, saveMailbox, sendResend, sendSmtp, syncMailbox, validateMailbox, type MailboxForm, type MailStage, type MailTest } from '../mail-route';
import { __resetConnForTests, getConn } from '../../../store/slices/conn';
import { __resetBizForTests } from '../../../store/slices/biz';
import { __resetOutboxForTests } from '../../../store/slices/outbox';
import { __resetInboxForTests } from '../../../store/slices/inbox';

const FORM: MailboxForm = { preset: 'custom', smtpHost: 'smtp.example.com', smtpPort: 465, smtpUser: 'demo@mialike.test', smtpPass: 'dummy-pass', from: 'demo@mialike.test', fromName: 'Demo', inProto: 'imap', inHost: 'imap.example.com', inPort: 993, inUser: 'demo@mialike.test', inPass: 'dummy-pass' };

beforeEach(() => {
  edge.keys = {};
  edge.sb = true;
  edge.calls = [];
  edge.saved = [];
  edge.reply = {};
  __resetConnForTests({});
  __resetBizForTests([]);
  __resetOutboxForTests([]);
  __resetInboxForTests([]);
});

describe('vías', () => {
  it('acceso fallido + usuario sin @ → causal «usuario»; con user con @ → «contraseña»; sin fallo → vacío', () => {
    const row = (ok: boolean): MailStage => ({ k: 'acceso', ok, ms: 40, info: '535 Authentication credentials invalid' });
    const dns = (): MailStage => ({ k: 'dns', ok: true, ms: 12 });
    const t = { smtp: { ok: false, error: 'Acceso', stages: [dns(), row(false)] }, in: { ok: false, error: 'Acceso', stages: [dns(), row(false)] } } satisfies MailTest;
    expect(mailboxAccessHint('cele', t)).toBe('user');
    expect(mailboxAccessHint('cele@mialike.com', t)).toBe('pass');
    expect(mailboxAccessHint('cele@mialike.com', { smtp: null, in: { ok: true, stages: [dns(), row(true)] } })).toBe('');
    expect(mailboxAccessHint('cele@mialike.com', null)).toBe('');
    
    const tDns = { smtp: { ok: false, error: 'DNS', stages: [{ k: 'dns', ok: false, ms: 9000 }, { k: 'tls', ok: false, ms: 0 }] }, in: null } satisfies MailTest;
    expect(mailboxAccessHint('cele', tDns)).toBe('');
  });
  it('sin nada configurado → tu app de correo; prioridad SMTP > Resend > EmailJS', () => {
    expect(emailRouteState({}).route).toBe('cliente');
    edge.keys = { mailbox: true, resend: true };
    expect(emailRouteState({ smtpHost: 'smtp.example.com', resendFrom: 'a@b.es' }).route).toBe('smtp');
    expect(emailRouteState({ smtpHost: 'smtp.example.com', resendFrom: 'a@b.es', emailRoute: 'resend' }).route).toBe('resend');
    expect(emailRouteState({ emailRoute: 'smtp' }).route).toBe('cliente');
    edge.sb = false;
    expect(emailRouteState({ smtpHost: 'x', emailJsKey: 'k', emailJsService: 's', emailJsTemplate: 't' }).route).toBe('emailjs');
  });
  it('validación: TLS directo y contraseña obligatoria', () => {
    expect(validateMailbox(FORM)).toBe('');
    expect(validateMailbox({ ...FORM, smtpPort: 587 })).toContain('465');
    expect(validateMailbox({ ...FORM, smtpPass: '' })).toContain('contraseña');
    expect(validateMailbox({ ...FORM, inPort: 143 })).toContain('993');
    expect(validateMailbox({ ...FORM, inProto: 'pop3', inPort: 995 })).toBe('');
    expect(validateMailbox({ ...FORM, smtpHost: 'mal host' })).toContain('SMTP');
  });
  it('guardar: secreto al Vault, en Conexiones solo lo no secreto', async () => {
    const r = await saveMailbox(FORM);
    expect(r.ok).toBe(true);
    expect(edge.saved[0][0]).toBe('mailbox');
    expect(JSON.parse(edge.saved[0][1])).toMatchObject({ smtp: { host: 'smtp.example.com', port: 465, pass: 'dummy-pass' }, in: { proto: 'imap', host: 'imap.example.com' } });
    const c = getConn();
    expect(c).toMatchObject({ smtpHost: 'smtp.example.com', inHost: 'imap.example.com', smtpFrom: 'demo@mialike.test' });
    expect(JSON.stringify(c)).not.toContain('dummy-pass');
    edge.sb = false;
    expect((await saveMailbox(FORM)).error).toContain('modo servidor');
  });
  it('envío SMTP y Resend', async () => {
    edge.reply = { ok: true, messageId: '<m1@mialike.com>' };
    expect(await sendSmtp({ to: 'a@b.es', subject: 'S', text: 'T' })).toEqual({ messageId: '<m1@mialike.com>' });
    expect(edge.calls[0]).toMatchObject({ action: 'mail', op: 'send', to: 'a@b.es' });
    edge.reply = { ok: false, error: 'sin-clave' };
    await expect(sendSmtp({ to: 'a@b.es', subject: 'S', text: 'T' })).rejects.toThrow('servidor');
    const rs = await sendResend({ to: 'a@b.es', subject: 'S', text: 'T' }, { resendFrom: 'hola@mialike.com', resendFromName: 'MiaLike' });
    expect(rs.messageId).toBe('rs_1');
    expect(edge.calls[2]).toMatchObject({ provider: 'resend', path: '/emails', data: { from: '"MiaLike" <hola@mialike.com>', to: ['a@b.es'] } });
  });
});

describe('buzón → bandeja', () => {
  const biz = [
    { id: 'b1', name: 'Cliente', email: 'cliente@ejemplo.com' },
    { id: 'b2', name: 'Café', website: 'https://www.cafe-luna.es' },
    { id: 'b3', name: 'Gmailer', email: 'otro@gmail.com' },
  ];
  it('empareja por email, respuesta, envío previo y dominio propio (no gratuito)', () => {
    const out = [{ bizId: 'b3', to: 'dueno@gmail.com', msgId: '<x@m>' }];
    const m = (from: string, inReplyTo = '') => ({ id: from, from, subject: 's', date: 1, text: 't', inReplyTo });
    expect(matchMailToBiz(m('cliente@ejemplo.com'), biz, out)).toBe('b1');
    expect(matchMailToBiz(m('x@desconocido.com', '<x@m>'), biz, out)).toBe('b3');
    expect(matchMailToBiz(m('dueno@gmail.com'), biz, out)).toBe('b3');
    expect(matchMailToBiz(m('reservas@cafe-luna.es'), biz, out)).toBe('b2');
    expect(matchMailToBiz(m('random@gmail.com'), biz, out)).toBe('');
    expect(matchMailToBiz(m('news@newsletter.com'), biz, out)).toBe('');
  });
  it('sincroniza sin duplicar y cuenta lo ignorado', async () => {
    __resetBizForTests(biz);
    __resetInboxForTests([{ id: 'i0', ts: 1, msgId: '<dup@v>' }]);
    edge.reply = { ok: true, proto: 'imap', messages: [
      { id: '<new@v>', from: 'cliente@ejemplo.com', subject: 'Re: propuesta', date: 2000, text: 'Nos interesa' },
      { id: '<dup@v>', from: 'cliente@ejemplo.com', subject: 'Re', date: 1000, text: 'viejo' },
      { id: '<spam@x>', from: 'promo@tienda.com', subject: 'Oferta', date: 1500, text: '50%' },
    ] };
    const got: Array<[string, string]> = [];
    const r = await syncMailbox((id, m) => got.push([id, m.id]));
    expect(r).toEqual({ total: 3, added: 1, ignored: 1, dup: 1 });
    expect(got).toEqual([['b1', '<new@v>']]);
    expect(edge.calls[0]).toMatchObject({ action: 'mail', op: 'fetch', limit: 40 });
    expect(Number(getConn().mailSyncedAt)).toBeGreaterThan(0);
  });
});
