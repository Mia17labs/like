import { describe, expect, it, beforeEach, vi } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));

const flushed = vi.hoisted(() => ({ n: 0 }));
vi.mock('../../../lib/supabase-sync', () => ({
  flushAppState: () => {
    flushed.n++;
    return Promise.resolve(true);
  },
}));
import {
sendTeamChatData, outboxAddData, inboxAddData, inboxUpdateData,
outboxUpdateData, registerLeadReplyData, markPropSentData, sendEmailNowData,
sendTelegramNowData, buildAutoWaTextData, emailRouteData, emailOpenedData,
msgsBulkRemoveData,
} from '../mensajeria-run';
import { __resetBizForTests, getBiz } from '../../../store/slices/biz';
import { __resetUsersForTests } from '../../../store/slices/users';
import { __resetConnForTests } from '../../../store/slices/conn';
import { __resetOutboxForTests, getOutbox } from '../../../store/slices/outbox';
import { __resetInboxForTests, getInbox } from '../../../store/slices/inbox';
import { __resetTeamChatForTests, getTeamChat } from '../../../store/slices/teamChat';
import { __resetPackForTests } from '../../../store/slices/pack';
import { __resetAuthForTests } from '../../../store/slices/auth';
import { seedS } from '../../../store/testSeed';

const BIZ = [
  { id: 'a', name: 'B1', city: 'C1', country: 'ES', stage: 'nuevo', reviews: 5 },
];

vi.mock('../../intel/domain', async (importOriginal) => {
  const m: any = await importOriginal();
  return { ...m, bizById: (id: string) => getBiz().find((b: any) => b.id === id) || null };
});

function resetAll() {
seedS({});
  delete (globalThis as any).__emailSending;
__resetBizForTests(BIZ.map((b) => ({ ...b })) as any);
__resetUsersForTests([{ id: 'u1', name: 'A1', role: 'comercial', active: true }] as any);
__resetConnForTests({} as any);
__resetOutboxForTests([]);
__resetInboxForTests([]);
__resetTeamChatForTests([]);
__resetPackForTests([]);
}

beforeEach(resetAll);

describe('teamChat/outbox/inbox', () => {
it('sendTeamChatData valida + guarda (1:1)', () => {
expect(sendTeamChatData({ text: '' })).toMatchObject({ ok: false });
expect(sendTeamChatData({ text: 'hola', fromId: 'u1' })).toMatchObject({ ok: true });
expect(getTeamChat()[0]).toMatchObject({ text: 'hola', userName: 'A1' });
  });
it('outbox/inbox add+update (1:1)', () => {
    const id = outboxAddData(getBiz()[0], 'Asunto', 'Email', 'En cola');
expect(getOutbox()[0]).toMatchObject({ biz: 'B1', status: 'En cola' });
outboxUpdateData(id, 'Enviado');
expect(getOutbox()[0].status).toBe('Enviado');
    const ii = inboxAddData(getBiz()[0], 'Respuesta', 'Entrada', 'Nuevo', 'ok');
expect(getInbox()[0]).toMatchObject({ bizId: 'a', note: 'ok' });
expect(getBiz()[0].propStatus).toBe('respondido');
inboxUpdateData(ii, 'Leído');
expect(getInbox()[0].status).toBe('Leído');
  });
it('registrar un envío lo sube ya al servidor', () => {
    const antes = flushed.n;
    outboxAddData(getBiz()[0], 'WhatsApp abierto', 'WhatsApp', 'Abierto');
    expect(flushed.n).toBe(antes + 1);
    outboxUpdateData(getOutbox()[0].id, 'Enviado');
    expect(flushed.n).toBe(antes + 2);
  });
it('registerLeadReplyData promueve propuesta/contactado (1:1)', () => {
expect(registerLeadReplyData('zz', '')).toMatchObject({ ok: false });
expect(registerLeadReplyData('a', 'llamar')).toMatchObject({ ok: true });

expect(getBiz()[0].stage).toBe('nuevo');
getBiz()[0].stage = 'propuesta';
expect(registerLeadReplyData('a', '')).toMatchObject({ ok: true });
expect(getBiz()[0].stage).toBe('negociacion');
  });
it('markPropSentData envía + promueve solo nuevo (1:1)', () => {
expect(markPropSentData('a', 'WhatsApp', 'Subj')).toMatchObject({ ok: true });
expect(getBiz()[0]).toMatchObject({ propStatus: 'enviada', stage: 'propuesta' });
  });
it('el envío/sube de etapa revive updated (la fila viaja a team_leads)', async () => {
    const antes = Number(getBiz()[0].updated || 0);
    registerLeadReplyData('a', 'llamar');
    expect(Number(getBiz()[0].updated || 0)).toBeGreaterThan(antes);
    
    const tl = await import('../../../lib/team-leads');
    tl.__resetTeamLeadsForTests();
  });
});

describe('buildAutoWaTextData', () => {
it('ES/IT + pack (1:1)', () => {
__resetAuthForTests({ userId: 'u1' } as any);
    const es = buildAutoWaTextData({ name: 'Bar', country: 'ES', reviews: 3 }, []);
expect(es).toContain('Soy A1 de MiaLike');
    const it = buildAutoWaTextData({ name: 'Bar', country: 'IT', reviews: 3 }, []);
expect(it).toContain('Sono A1');
  });
});

describe('sendEmailNowData/sendTelegramNowData', () => {
it('sin negocio avisa (1:1)', async () => {
expect(await sendEmailNowData({ bizId: 'zz' })).toMatchObject({ ok: false });
expect(await sendTelegramNowData({ bizId: 'zz' })).toMatchObject({ ok: false });
  });
it('email sin vía → mailto (1:1)', async () => {
    const r = await sendEmailNowData({ bizId: 'a', subject: 'S', htmlBody: '<p>H</p>' });
expect(r).toMatchObject({ ok: false, mode: 'mailto' });
  });
it('email directo con fake (1:1)', async () => {
__resetConnForTests({ emailJsKey: 'k', emailJsService: 's', emailJsTemplate: 't' } as any);

    const realFetch = (globalThis as any).fetch;
    (globalThis as any).fetch = async () => ({ ok: true, status: 200 });
    try {
getBiz()[0].email = 'a@x.io';
      const r = await sendEmailNowData({ bizId: 'a', subject: 'S', htmlBody: '<p>H</p>' });
expect(r).toMatchObject({ ok: true });
expect(getOutbox()[0].status).toBe('Enviado');
    } finally {
      (globalThis as any).fetch = realFetch;
    }
  });
it('el webhook recibe el email en `to` (antes el nombre) y el destinatario editado manda', async () => {
    __resetConnForTests({ emailUrl: 'https://hook.example/mail' } as never);
    const realFetch = globalThis.fetch;
    const bodies: string[] = [];
    globalThis.fetch = (async (_u: unknown, init?: { body?: unknown }) => {
      bodies.push(String(init?.body || ''));
      return { ok: true, status: 200 };
    }) as unknown as typeof fetch;
    try {
      getBiz()[0].email = 'viejo@x.io';
      const r = await sendEmailNowData({ bizId: 'a', subject: 'S', htmlBody: '<p>H</p>', to: 'nuevo@x.io' });
      expect(r).toMatchObject({ ok: true });
      expect(JSON.parse(bodies[0])).toMatchObject({ to: 'nuevo@x.io', name: 'B1', subject: 'S' });
      expect(getOutbox()[0].status).toBe('Enviado');
    } finally {
      globalThis.fetch = realFetch;
    }
  });
it('vía de envío según Conexiones', () => {
    expect(emailRouteData()).toBe('cliente');
    __resetConnForTests({ emailUrl: 'https://hook.example/mail' } as never);
    expect(emailRouteData()).toBe('webhook');
    __resetConnForTests({ emailJsKey: 'k', emailJsService: 's', emailJsTemplate: 't' } as never);
    expect(emailRouteData()).toBe('emailjs');
  });
it('abrir el correo se registra «Abierto» (no «Enviado») y sube a propuesta', () => {
    expect(emailOpenedData('zz', 'S')).toMatchObject({ ok: false });
    expect(emailOpenedData('a', 'Prop')).toMatchObject({ ok: true });
    expect(getOutbox()[0]).toMatchObject({ biz: 'B1', status: 'Abierto' });
    expect(getBiz()[0].stage).toBe('propuesta');
  });
it('telegram sin texto/bot/share (1:1)', async () => {
expect(await sendTelegramNowData({ bizId: 'a', waText: '' })).toMatchObject({ ok: false });
    const r = await sendTelegramNowData({ bizId: 'a', waText: 'hola' });
expect(r).toMatchObject({ ok: false, mode: 'share' });
expect(r.url).toContain('t.me');
  });
});

describe('msgsBulkRemoveData (0.8.19: borrado en bloque del modo selección)', () => {
  it('quita outbox+inbox en una pasada con un solo flush', () => {
    __resetOutboxForTests([
      { id: 'o1', ts: 1, biz: 'B1', bizId: 'a', channel: 'WhatsApp', status: 'Enviado', label: 'x' },
      { id: 'o2', ts: 2, biz: 'B1', bizId: 'a', channel: 'Email', status: 'Enviado', label: 'y' },
    ] as never);
    __resetInboxForTests([{ id: 'i1', ts: 3, biz: 'B1', bizId: 'a', channel: 'WhatsApp', status: 'Nuevo', note: 'r' }] as never);
    const before = flushed.n;
    expect(msgsBulkRemoveData(['o1', 'o2'], ['i1'])).toBe(3);
    expect(getOutbox()).toHaveLength(0);
    expect(getInbox()).toHaveLength(0);
    expect(flushed.n).toBe(before + 1);
  });
  it('ids desconocidos no tocan nada ni flushean', () => {
    __resetOutboxForTests([{ id: 'o1', ts: 1, biz: 'B1', bizId: 'a', channel: 'WhatsApp', status: 'Enviado', label: 'x' }] as never);
    __resetInboxForTests([] as never);
    const before = flushed.n;
    expect(msgsBulkRemoveData(['zz'], [])).toBe(0);
    expect(getOutbox()).toHaveLength(1);
    expect(flushed.n).toBe(before);
  });
});
