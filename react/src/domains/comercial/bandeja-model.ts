

export type MsgDir = 'out' | 'in';
export type ChannelKey = 'wa' | 'mail' | 'tg' | 'call' | 'note' | 'auto';
export type StatusTone = 'ok' | 'pending' | 'opened' | 'error' | 'scheduled' | 'new' | 'read' | 'neutral';
export type BxFilter = 'all' | 'out' | 'in' | 'unread' | 'error' | 'follow';

export interface BxMsg {
  id: string;
  dir: MsgDir;
  ts: number;
  bizId: string;
  biz: string;
  channel: string;
  chKey: ChannelKey;
  label: string;
  status: string;
  tone: StatusTone;
  statusText: string;
  statusHint: string;
  
  by: string;
  body: string;
  to: string;
  via: string;
  subject: string;
  from: string;
}

export interface BxThread {
  key: string;
  bizId: string;
  biz: string;
  
  msgs: BxMsg[];
  last: BxMsg;
  unread: number;
  errors: number;
  opened: number;
  outCount: number;
  inCount: number;
  channels: ChannelKey[];
}

export interface BxCounts {
  out: number;
  in: number;
  unread: number;
  errors: number;
  opened: number;
}

type Raw = { [k: string]: unknown };

const str = (v: unknown): string => (v == null ? '' : String(v));

export function channelKey(ch: string): ChannelKey {
  const c = ch.toLowerCase();
  if (/whats|^wa$/.test(c)) return 'wa';
  if (/mail|correo/.test(c)) return 'mail';
  if (/tele|^tg$/.test(c)) return 'tg';
  if (/llam|tel|call/.test(c)) return 'call';
  if (/auto/.test(c)) return 'auto';
  return 'note';
}

export const CHANNEL_NAME: Record<ChannelKey, string> = {
  wa: 'WhatsApp',
  mail: 'Email',
  tg: 'Telegram',
  call: 'Llamada',
  note: 'Nota',
  auto: 'Automático',
};

interface StatusInfo { tone: StatusTone; text: string; hint: string; by: string }

export function statusInfo(rawStatus: string, dir: MsgDir, chKey: ChannelKey, label = ''): StatusInfo {
  const raw = rawStatus.trim();
  const dot = raw.indexOf(' · ');
  const by = dot > 0 ? raw.slice(dot + 3).trim() : '';
  const head = (dot > 0 ? raw.slice(0, dot) : raw).trim();
  const s = head.toLowerCase();
  if (dir === 'in') {
    if (s === 'nuevo') return { tone: 'new', text: 'Sin leer', hint: 'Respuesta pendiente de revisar', by };
    if (s.startsWith('le')) return { tone: 'read', text: 'Leído', hint: 'Ya revisada', by };
    return { tone: 'neutral', text: head || 'Recibido', hint: '', by };
  }
  if (s.startsWith('enviado (sin')) return { tone: 'ok', text: 'Enviado · sin acuse', hint: 'Tu servidor aceptó el envío pero no confirmó la entrega', by };
  if (s.startsWith('confirmado')) return { tone: 'ok', text: 'Enviado · confirmado por ti', hint: 'Marcaste que lo enviaste desde la app', by };
  if (s.startsWith('enviado')) return { tone: 'ok', text: 'Enviado', hint: 'Entregado al proveedor (API o servidor de correo)', by };
  if (s.startsWith('enviando')) return { tone: 'pending', text: 'Enviando…', hint: 'Esperando respuesta del proveedor', by };
  if (s.startsWith('abierto')) {
    const app = chKey === 'wa' ? 'WhatsApp' : chKey === 'mail' ? 'tu correo' : chKey === 'tg' ? 'Telegram' : chKey === 'call' ? 'el marcador' : 'la app';
    return {
      tone: 'opened',
      text: chKey === 'call' ? 'Llamada iniciada' : 'Abierto · sin confirmar',
      hint: 'Se abrió ' + app + ' con todo listo; MiaLike no puede saber si pulsaste Enviar. Confírmalo para que cuente como enviado.',
      by,
    };
  }
  if (s.startsWith('error')) {
    const why = head.includes(':') ? head.slice(head.indexOf(':') + 1).trim() : label;
    return { tone: 'error', text: 'Error', hint: why || 'El proveedor rechazó el envío', by };
  }
  if (s.startsWith('en cola')) return { tone: 'scheduled', text: 'En cola', hint: head.includes('(') ? head.slice(head.indexOf('(') + 1).replace(/\)\s*$/, '') : 'Pendiente de enviar', by };
  if (s.startsWith('programado')) return { tone: 'scheduled', text: 'Programado', hint: 'Toque de la secuencia, aún no enviado', by };
  if (s.startsWith('descartado')) return { tone: 'neutral', text: 'No enviado', hint: 'Marcaste que no llegó a enviarse', by };
  return { tone: 'neutral', text: head || '—', hint: '', by };
}

export function toMsg(m: Raw, dir: MsgDir): BxMsg {
  const channel = str(m.channel) || (dir === 'in' ? 'Nota' : 'Mensaje');
  const ck = channelKey(channel === 'Entrada' ? 'nota' : channel);
  const label = str(m.label);
  const status = str(m.status);
  const st = statusInfo(status, dir, ck, label);
  return {
    id: str(m.id),
    dir,
    ts: Number(m.ts) || 0,
    bizId: str(m.bizId),
    biz: str(m.biz) || '—',
    channel: CHANNEL_NAME[ck] === 'Nota' && channel !== 'Entrada' && channel !== 'Nota' ? channel : CHANNEL_NAME[ck],
    chKey: ck,
    label,
    status,
    tone: st.tone,
    statusText: st.text,
    statusHint: st.hint,
    by: st.by,
    body: dir === 'in' ? str(m.body) || str(m.note) : str(m.body),
    to: str(m.to),
    via: str(m.via),
    subject: str(m.subject),
    from: str(m.from),
  };
}

function threadKey(m: BxMsg): string {
  return m.bizId ? 'id:' + m.bizId : 'n:' + m.biz.trim().toLowerCase();
}

export function buildThreads(outbox: Raw[], inbox: Raw[]): BxThread[] {
  const map = new Map<string, BxMsg[]>();
  const add = (m: BxMsg): void => {
    const k = threadKey(m);
    const arr = map.get(k);
    if (arr) arr.push(m);
    else map.set(k, [m]);
  };
  for (const o of outbox) if (o && typeof o === 'object') add(toMsg(o, 'out'));
  for (const i of inbox) if (i && typeof i === 'object') add(toMsg(i, 'in'));
  const out: BxThread[] = [];
  map.forEach((msgs, key) => {
    msgs.sort((a, b) => a.ts - b.ts);
    const last = msgs[msgs.length - 1];
    const named = msgs.find((m) => m.biz && m.biz !== '—');
    const chans: ChannelKey[] = [];
    for (const m of msgs) if (chans.indexOf(m.chKey) < 0) chans.push(m.chKey);
    out.push({
      key,
      bizId: last.bizId || (msgs.find((m) => m.bizId) || last).bizId,
      biz: named ? named.biz : last.biz,
      msgs,
      last,
      unread: msgs.filter((m) => m.tone === 'new').length,
      errors: msgs.filter((m) => m.tone === 'error').length,
      opened: msgs.filter((m) => m.tone === 'opened' && m.chKey !== 'call').length,
      outCount: msgs.filter((m) => m.dir === 'out').length,
      inCount: msgs.filter((m) => m.dir === 'in').length,
      channels: chans,
    });
  });
  return out.sort((a, b) => b.last.ts - a.last.ts);
}

export function countAll(threads: BxThread[]): BxCounts {
  const c: BxCounts = { out: 0, in: 0, unread: 0, errors: 0, opened: 0 };
  for (const t of threads) {
    c.out += t.outCount;
    c.in += t.inCount;
    c.unread += t.unread;
    c.errors += t.errors;
    c.opened += t.opened;
  }
  return c;
}

export function filterThreads(threads: BxThread[], f: BxFilter, query: string, now = Date.now()): BxThread[] {
  const q = query.trim().toLowerCase();
  return threads.filter((t) => {
    if (f === 'follow' && !needsFollow(t, now)) return false;
    if (f === 'out' && !t.outCount) return false;
    if (f === 'in' && !t.inCount) return false;
    if (f === 'unread' && !t.unread) return false;
    if (f === 'error' && !t.errors) return false;
    if (!q) return true;
    if (t.biz.toLowerCase().includes(q)) return true;
    return t.msgs.some((m) => (m.body + ' ' + m.subject + ' ' + m.label + ' ' + m.to + ' ' + m.from).toLowerCase().includes(q));
  });
}

export function previewText(m: BxMsg): string {
  const t = (m.subject && m.chKey === 'mail' ? m.subject + ' — ' : '') + (m.body || m.label || m.channel);
  return t.replace(/\s+/g, ' ').trim().slice(0, 140);
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const WDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const hhmm = (d: Date): string => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
const sameDay = (a: Date, b: Date): boolean => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function relTime(ts: number, now = Date.now()): string {
  if (!ts) return '';
  const diff = now - ts;
  if (diff >= 0 && diff < 60000) return 'ahora';
  if (diff >= 0 && diff < 3600000) return 'hace ' + Math.floor(diff / 60000) + ' min';
  const d = new Date(ts);
  const n = new Date(now);
  if (sameDay(d, n)) return hhmm(d);
  const y = new Date(now - 86400000);
  if (sameDay(d, y)) return 'ayer';
  if (diff > 0 && diff < 6 * 86400000) return WDAYS[d.getDay()];
  return d.getDate() + ' ' + MONTHS[d.getMonth()] + (d.getFullYear() !== n.getFullYear() ? ' ' + d.getFullYear() : '');
}

export function dayLabel(ts: number, now = Date.now()): string {
  const d = new Date(ts);
  const n = new Date(now);
  if (sameDay(d, n)) return 'Hoy';
  if (sameDay(d, new Date(now - 86400000))) return 'Ayer';
  return WDAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + (d.getFullYear() !== n.getFullYear() ? ' ' + d.getFullYear() : '');
}

export function clockTime(ts: number): string {
  return ts ? hhmm(new Date(ts)) : '';
}

export function initials(name: string): string {
  const w = name.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (!w.length) return '?';
  return (w[0].charAt(0) + (w.length > 1 ? w[1].charAt(0) : '')).toUpperCase();
}

export interface FollowState { st: string; days: number | null; tip: string }
export function followFrom(thread: BxThread | null, extra: { lastOutboundAt?: number; lastInboundAt?: number } = {}, now = Date.now()): FollowState {
  const outs = thread ? thread.msgs.filter((m) => m.dir === 'out' && (m.tone === 'ok' || m.tone === 'opened' || m.tone === 'pending')) : [];
  const ins = thread ? thread.msgs.filter((m) => m.dir === 'in') : [];
  const lastOut = Math.max(extra.lastOutboundAt || 0, outs.length ? outs[outs.length - 1].ts : 0);
  const lastIn = Math.max(extra.lastInboundAt || 0, ins.length ? ins[ins.length - 1].ts : 0);
  const days = lastOut ? Math.floor((now - lastOut) / 86400000) : null;
  const unconfirmed = outs.length > 0 && outs.every((m) => m.tone === 'opened');
  if (!lastOut && !lastIn) return { st: 'Sin contactar', days: null, tip: 'Todavía no hay mensajes con este negocio. Envía la propuesta por WhatsApp, Telegram o email: quedará registrada en la bandeja.' };
  if (!lastOut && lastIn) return { st: 'Respondió', days: null, tip: 'Tienes una respuesta pero ningún envío registrado. Si le escribiste fuera de MiaLike, pulsa «Marcar enviado».' };
  if (lastIn > lastOut) return { st: 'Respondió', days, tip: 'Hay respuesta registrada. Prioriza el cierre o un siguiente paso concreto.' };
  if (unconfirmed) return { st: 'Abierto · sin confirmar', days, tip: 'Se abrió la app con el mensaje, pero falta confirmar que lo enviaste. Confírmalo en la bandeja.' };
  if (days !== null && days >= 2) return { st: 'Esperando respuesta', days, tip: 'Sin respuesta hace ' + days + ' días. Toque breve de seguimiento (no reenvíes el mismo texto).' };
  return { st: 'Enviada', days, tip: 'Seguimiento en ventana normal. Ten a mano objeciones y el prototipo.' };
}

export function needsFollow(t: BxThread, now = Date.now()): boolean {
  return followFrom(t, {}, now).st === 'Esperando respuesta';
}

export interface BxKpis { threads: number; contacted: number; replied: number; rate: number | null; follow: number }
export function kpisFrom(threads: BxThread[], now = Date.now()): BxKpis {
  let contacted = 0;
  let replied = 0;
  let follow = 0;
  for (const t of threads) {
    const sent = t.msgs.filter((m) => m.dir === 'out' && (m.tone === 'ok' || m.tone === 'opened' || m.tone === 'pending'));
    if (!sent.length) continue;
    contacted++;
    if (t.msgs.some((m) => m.dir === 'in' && m.ts >= sent[0].ts)) replied++;
    if (needsFollow(t, now)) follow++;
  }
  return { threads: threads.length, contacted, replied, rate: contacted ? Math.round((replied / contacted) * 100) : null, follow };
}
