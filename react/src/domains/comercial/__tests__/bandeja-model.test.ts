import { describe, expect, it } from 'vitest';
import { buildThreads, countAll, filterThreads, followFrom, initials, kpisFrom, needsFollow, previewText, relTime, statusInfo, toMsg } from '../bandeja-model';

const NOW = new Date(2026, 9, 22, 12, 0, 0).getTime();

describe('BANDEJA statusInfo (honesto)', () => {
  it('«Abierto» no es «Enviado»: pide confirmación', () => {
    const s = statusInfo('Abierto', 'out', 'wa');
    expect(s.tone).toBe('opened');
    expect(s.text).toContain('sin confirmar');
    expect(s.hint).toContain('WhatsApp');
  });
  it('sufijos históricos: comercial, motivo de error, cola', () => {
    expect(statusInfo('Abierto · Agente', 'out', 'wa').by).toBe('Agente');
    const e = statusInfo('Error: sin teléfono', 'out', 'wa');
    expect(e.tone).toBe('error');
    expect(e.hint).toBe('sin teléfono');
    expect(statusInfo('Error', 'out', 'wa', 'WhatsApp sin teléfono').hint).toBe('WhatsApp sin teléfono');
    expect(statusInfo('En cola (sin EmailJS)', 'out', 'mail').hint).toBe('sin EmailJS');
    expect(statusInfo('Enviado (sin confirmación)', 'out', 'mail').text).toContain('sin acuse');
    expect(statusInfo('Confirmado', 'out', 'wa').tone).toBe('ok');
    expect(statusInfo('Nuevo', 'in', 'note').tone).toBe('new');
    expect(statusInfo('Leído', 'in', 'note').tone).toBe('read');
  });
});

describe('BANDEJA hilos', () => {
  const outbox = [
    { id: 'o1', ts: NOW - 3 * 3600000, biz: 'Cliente', bizId: 'b1', label: 'WhatsApp abierto', channel: 'WhatsApp', status: 'Abierto', body: 'Hola Cliente', to: '+5491143822141', via: 'wa.me' },
    { id: 'o2', ts: NOW - 2 * 3600000, biz: 'Ceramics Lab', bizId: 'b2', label: 'WhatsApp sin teléfono', channel: 'WhatsApp', status: 'Error' },
    { id: 'o3', ts: NOW - 3600000, biz: 'Parrilla', bizId: '', label: 'Contacto manual', channel: 'Llamada', status: 'Abierto' },
  ];
  const inbox = [{ id: 'i1', ts: NOW - 1800000, biz: 'Cliente', bizId: 'b1', label: 'Respuesta del lead', channel: 'WhatsApp', status: 'Nuevo', note: 'Me interesa' }];

  it('agrupa por negocio, cronológico dentro y por actividad fuera', () => {
    const th = buildThreads(outbox, inbox);
    expect(th.map((t) => t.biz)).toEqual(['Cliente', 'Parrilla', 'Ceramics Lab']);
    const v = th[0];
    expect(v.msgs.map((m) => m.id)).toEqual(['o1', 'i1']);
    expect(v.unread).toBe(1);
    expect(v.opened).toBe(1);
    expect(v.channels).toEqual(['wa']);
    expect(v.msgs[1].body).toBe('Me interesa');
    expect(v.msgs[0].to).toBe('+5491143822141');
  });
  it('contadores, filtros y búsqueda en el texto', () => {
    const th = buildThreads(outbox, inbox);
    expect(countAll(th)).toEqual({ out: 3, in: 1, unread: 1, errors: 1, opened: 1 });
    expect(filterThreads(th, 'error', '').map((t) => t.biz)).toEqual(['Ceramics Lab']);
    expect(filterThreads(th, 'unread', '').map((t) => t.biz)).toEqual(['Cliente']);
    expect(filterThreads(th, 'all', 'interesa').map((t) => t.biz)).toEqual(['Cliente']);
    expect(filterThreads(th, 'in', '').length).toBe(1);
  });
  it('vista previa: texto real o etiqueta; email con asunto', () => {
    expect(previewText(toMsg(outbox[1], 'out'))).toBe('WhatsApp sin teléfono');
    expect(previewText(toMsg({ id: 'x', ts: 1, channel: 'Email', subject: 'Propuesta', body: 'Hola\n\nqué tal' }, 'out'))).toBe('Propuesta — Hola qué tal');
    expect(toMsg({ id: 'x', ts: 1, channel: 'Entrada' }, 'in').chKey).toBe('note');
  });
  it('seguimiento desde la bandeja (sin «respondido» + «sin envío» contradictorio)', () => {
    expect(followFrom(null, {}, NOW).st).toBe('Sin contactar');
    const th = buildThreads(outbox, inbox);
    expect(followFrom(th[0], {}, NOW).st).toBe('Respondió');
    const onlyIn = buildThreads([], inbox)[0];
    expect(followFrom(onlyIn, {}, NOW).tip).toContain('Marcar enviado');
    const opened = buildThreads([outbox[0]], [])[0];
    expect(followFrom(opened, {}, NOW).st).toContain('sin confirmar');
    const old = buildThreads([{ ...outbox[0], status: 'Enviado', ts: NOW - 3 * 86400000 }], [])[0];
    expect(followFrom(old, {}, NOW)).toMatchObject({ st: 'Esperando respuesta', days: 3 });
  });
});

describe('BANDEJA formato', () => {
  it('tiempos relativos', () => {
    expect(relTime(NOW - 10000, NOW)).toBe('ahora');
    expect(relTime(NOW - 5 * 60000, NOW)).toBe('hace 5 min');
    expect(relTime(NOW - 3 * 3600000, NOW)).toBe('09:00');
    expect(relTime(NOW - 86400000, NOW)).toBe('ayer');
    expect(relTime(new Date(2026, 8, 1).getTime(), NOW)).toBe('1 sep');
    expect(relTime(new Date(2025, 8, 1).getTime(), NOW)).toBe('1 sep 2025');
  });
  it('iniciales', () => {
    expect(initials('Cuchillería RAZOR Argentina')).toBe('CR');
    expect(initials('Main St & Kimberly Ln')).toBe('MS');
    expect(initials('')).toBe('?');
  });
});

describe('BANDEJA KPIs y seguimiento (CALCULADO sobre datos reales)', () => {
  const D = 86400000;
  const outbox = [
    { id: 'o1', ts: NOW - 5 * D, biz: 'Lola', bizId: 'l', channel: 'WhatsApp', status: 'Enviado', body: 'Hola' },
    { id: 'o2', ts: NOW - 3 * D, biz: 'Taller', bizId: 't', channel: 'Email', status: 'Enviado', body: 'Buenas' },
    { id: 'o3', ts: NOW - D, biz: 'Asador', bizId: 'a', channel: 'WhatsApp', status: 'Error' },
    { id: 'o4', ts: NOW - 3600000, biz: 'Bar', bizId: 'b', channel: 'WhatsApp', status: 'Enviado' },
  ];
  const inbox = [{ id: 'i1', ts: NOW - 2 * D, biz: 'Taller', bizId: 't', channel: 'Email', status: 'Nuevo', body: 'Nos interesa' }];

  it('tasa de respuesta solo sobre envíos reales; errores no cuentan como contacto', () => {
    const k = kpisFrom(buildThreads(outbox, inbox), NOW);
    expect(k).toEqual({ threads: 4, contacted: 3, replied: 1, rate: 33, follow: 1 });
  });
  it('sin envíos: tasa N/D (null), nunca 0 % inventado', () => {
    expect(kpisFrom(buildThreads([], inbox), NOW).rate).toBeNull();
  });
  it('filtro «follow»: envío ≥2 días sin respuesta', () => {
    const th = buildThreads(outbox, inbox);
    expect(filterThreads(th, 'follow', '', NOW).map((t) => t.biz)).toEqual(['Lola']);
    expect(needsFollow(th.find((t) => t.biz === 'Bar')!, NOW)).toBe(false);
  });
});
