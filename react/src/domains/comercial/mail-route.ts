
import { getConn, setConnSlice, syncConnFromS, type Conn } from '../../store/slices/conn';
import { getBiz, syncBizFromS } from '../../store/slices/biz';
import { getOutbox, syncOutboxFromS } from '../../store/slices/outbox';
import { getInbox, syncInboxFromS } from '../../store/slices/inbox';
import { provJson, sbOn } from '../../lib/prov-fetch';
import { hasServerKey, proxyCall, refreshServerKeys, saveServerKey } from '../../lib/ai-edge';

export type EmailRoute = 'smtp' | 'resend' | 'emailjs' | 'webhook' | 'cliente';
export const ROUTE_ORDER: EmailRoute[] = ['smtp', 'resend', 'emailjs', 'webhook', 'cliente'];
export const ROUTE_NAME: Record<EmailRoute, string> = {
  smtp: 'Tu correo (SMTP)',
  resend: 'Resend',
  emailjs: 'EmailJS',
  webhook: 'Webhook',
  cliente: 'Tu app de correo',
};

export interface MailPreset {
  id: string;
  label: string;
  smtp: [string, number];
  imap: [string, number];
  pop3: [string, number];
  note: string;
}

export const MAIL_PRESETS: MailPreset[] = [
  { id: 'gmail', label: 'Gmail / Google Workspace', smtp: ['smtp.gmail.com', 465], imap: ['imap.gmail.com', 993], pop3: ['pop.gmail.com', 995], note: 'Necesita una «contraseña de aplicación» (Cuenta Google → Seguridad → Verificación en 2 pasos).' },
  { id: 'zoho', label: 'Zoho Mail (UE)', smtp: ['smtp.zoho.eu', 465], imap: ['imap.zoho.eu', 993], pop3: ['pop.zoho.eu', 995], note: 'Activa IMAP/POP en Ajustes de Zoho.' },
  { id: 'hostinger', label: 'Hostinger', smtp: ['smtp.hostinger.com', 465], imap: ['imap.hostinger.com', 993], pop3: ['pop.hostinger.com', 995], note: 'Usuario = tu dirección completa.' },
  { id: 'custom', label: 'Otro servidor', smtp: ['', 465], imap: ['', 993], pop3: ['', 995], note: 'Solo TLS directo: SMTP 465, IMAP 993, POP3 995 (STARTTLS en 587 no está permitido en el servidor).' },
];

const str = (v: unknown): string => (v == null ? '' : String(v)).trim();

function conn(): Conn {
  try {
    syncConnFromS();
  } catch {
    /* sin estado: conn vacía */
  }
  return getConn() || {};
}

export interface RouteState {
  route: EmailRoute;
  avail: Record<EmailRoute, boolean>;
  server: boolean;
  smtpReady: boolean;
  inboxReady: boolean;
  resendReady: boolean;
}

export function emailRouteState(c: Conn = conn()): RouteState {
  const server = sbOn();
  const mailbox = server && hasServerKey('mailbox');
  const smtpReady = mailbox && !!str(c.smtpHost);
  const inboxReady = mailbox && !!str(c.inHost);
  const resendReady = server && hasServerKey('resend') && !!str(c.resendFrom);
  const ejKey = server ? hasServerKey('emailjs') || !!str(c.emailJsKey) : !!str(c.emailJsKey);
  const avail: Record<EmailRoute, boolean> = {
    smtp: smtpReady,
    resend: resendReady,
    emailjs: !!(str(c.emailJsService) && str(c.emailJsTemplate) && ejKey),
    webhook: !!str(c.emailUrl),
    cliente: true,
  };
  const pref = str(c.emailRoute) as EmailRoute;
  const route = pref && avail[pref] ? pref : ROUTE_ORDER.find((r) => avail[r]) || 'cliente';
  return { route, avail, server, smtpReady, inboxReady, resendReady };
}

export function setPreferredRoute(r: EmailRoute): void {
  setConnSlice({ emailRoute: r });
}

export interface MailMsg { to: string; subject: string; text: string; html?: string; replyTo?: string }

function edgeErr(e: unknown): string {
  const s = str(e);
  if (s === 'sin-clave') return 'Falta guardar la configuración en el servidor';
  if (s === 'quota-srv') return 'Servicio de correo caído en el servidor (cuota no disponible): reintenta en unos minutos';
  if (/^l.mite$/.test(s)) return 'Límite de envíos por hora alcanzado';
  return s || 'error';
}

export async function sendSmtp(m: MailMsg): Promise<{ messageId: string }> {
  const j = await proxyCall({ action: 'mail', op: 'send', to: m.to, subject: m.subject, text: m.text, html: m.html || undefined, replyTo: m.replyTo || undefined });
  if (!j || j.ok !== true) throw new Error(edgeErr(j && j.error));
  return { messageId: str((j as { messageId?: unknown }).messageId) };
}

export function fromHeader(name: string, addr: string): string {
  const n = name.replace(/["\r\n<>]/g, '').trim();
  return n ? '"' + n + '" <' + addr + '>' : addr;
}

export async function sendResend(m: MailMsg, c: Conn = conn()): Promise<{ messageId: string }> {
  const from = str(c.resendFrom);
  if (!from) throw new Error('Configura el remitente de Resend');
  const d = (await provJson({
    provider: 'resend',
    method: 'POST',
    path: '/emails',
    data: { from: fromHeader(str(c.resendFromName), from), to: [m.to], subject: m.subject, text: m.text, html: m.html || undefined, reply_to: m.replyTo || undefined },
  })) as { id?: unknown; message?: unknown; name?: unknown } | null;
  if (!d || !d.id) throw new Error(str(d && (d.message || d.name)) || 'Resend no confirmó el envío');
  return { messageId: str(d.id) };
}

export interface MailboxForm {
  preset: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  from: string;
  fromName: string;
  inProto: 'imap' | 'pop3' | 'none';
  inHost: string;
  inPort: number;
  inUser: string;
  inPass: string;
}

const HOST_RE = /^[a-z0-9.-]{3,253}$/i;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;

export function validateMailbox(f: MailboxForm): string {
  if (!HOST_RE.test(f.smtpHost)) return 'Servidor SMTP no válido';
  if ([465, 2465].indexOf(Number(f.smtpPort)) < 0) return 'Puerto SMTP: usa 465 (TLS directo)';
  if (!f.smtpUser) return 'Falta el usuario SMTP';
  if (!f.smtpPass) return 'Escribe la contraseña (no se puede leer la guardada)';
  if (f.from && !EMAIL_RE.test(f.from)) return 'Remitente no válido';
  if (!f.from && !EMAIL_RE.test(f.smtpUser)) return 'Indica el email remitente';
  if (f.inProto !== 'none') {
    if (!HOST_RE.test(f.inHost)) return 'Servidor de entrada no válido';
    if (Number(f.inPort) !== (f.inProto === 'imap' ? 993 : 995)) return f.inProto === 'imap' ? 'IMAP: usa el puerto 993' : 'POP3: usa el puerto 995';
    if (!f.inUser || !f.inPass) return 'Faltan usuario o contraseña de entrada';
  }
  return '';
}

export async function saveMailbox(f: MailboxForm): Promise<{ ok: boolean; error?: string }> {
  const err = validateMailbox(f);
  if (err) return { ok: false, error: err };
  if (!sbOn()) return { ok: false, error: 'Necesita el modo servidor (inicia sesión con tu cuenta MiaLike)' };
  const secret = {
    smtp: { host: f.smtpHost, port: Number(f.smtpPort), user: f.smtpUser, pass: f.smtpPass, from: f.from || f.smtpUser, fromName: f.fromName },
    ...(f.inProto !== 'none' ? { in: { proto: f.inProto, host: f.inHost, port: Number(f.inPort), user: f.inUser, pass: f.inPass } } : {}),
  };
  const r = await saveServerKey('mailbox', JSON.stringify(secret));
  if (!r.ok) return { ok: false, error: r.error || 'No se pudo guardar en el servidor' };
  setConnSlice({
    mailPreset: f.preset,
    smtpHost: f.smtpHost,
    smtpPort: Number(f.smtpPort),
    smtpUser: f.smtpUser,
    smtpFrom: f.from || f.smtpUser,
    smtpFromName: f.fromName,
    inProto: f.inProto === 'none' ? '' : f.inProto,
    inHost: f.inProto === 'none' ? '' : f.inHost,
    inPort: f.inProto === 'none' ? 0 : Number(f.inPort),
    inUser: f.inProto === 'none' ? '' : f.inUser,
  });
  try {
    await refreshServerKeys(true);
  } catch {
    /* */
  }
  return { ok: true };
}

export async function saveResend(key: string, from: string, fromName: string): Promise<{ ok: boolean; error?: string }> {
  if (!EMAIL_RE.test(from)) return { ok: false, error: 'Remitente no válido (usa un dominio verificado en Resend)' };
  if (!sbOn()) return { ok: false, error: 'Necesita el modo servidor (Resend no admite llamadas desde el navegador)' };
  if (key) {
    if (!/^re_[A-Za-z0-9_]{8,}$/.test(key)) return { ok: false, error: 'La clave de Resend empieza por re_' };
    const r = await saveServerKey('resend', key);
    if (!r.ok) return { ok: false, error: r.error || 'No se pudo guardar la clave' };
  } else if (!hasServerKey('resend')) {
    return { ok: false, error: 'Pega tu API key de Resend' };
  }
  setConnSlice({ resendFrom: from, resendFromName: fromName });
  try {
    await refreshServerKeys(true);
  } catch {
    /* noop */
  }
  return { ok: true };
}

export interface MailStage { k: string; ok: boolean; ms: number; info?: string }
export interface MailTest {
  smtp: { ok: boolean; error?: string; stages?: MailStage[] } | null;
  in: { ok: boolean; proto?: string; count?: number; error?: string; stages?: MailStage[] } | null;
}
export async function testMailbox(): Promise<MailTest> {
  const j = await proxyCall({ action: 'mail', op: 'test' });
  if (!j || j.ok !== true) throw new Error(edgeErr(j && j.error));
  return { smtp: (j.smtp as MailTest['smtp']) || null, in: (j.in as MailTest['in']) || null };
}

const ADDR_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function mailboxAccessHint(user: string, test: MailTest | null): 'user' | 'pass' | '' {
  if (!test) return '';
  const acco = (ch?: { stages?: MailStage[] } | null) => ((ch && ch.stages) || []).find((s) => s.k === 'acceso' && !s.ok);
  if (!acco(test.smtp) && !acco(test.in)) return '';
  return ADDR_RE.test(String(user || '').trim()) ? 'pass' : 'user';
}

export interface InMail { id: string; uid?: string; from: string; fromName?: string; to?: string; subject: string; date: number; text: string; snippet?: string; inReplyTo?: string }

const FREE = /^(gmail|googlemail|hotmail|outlook|live|yahoo|icloud|me|aol|proton|protonmail|gmx|yandex|mail|msn)\./i;
function domainOf(v: string): string {
  const s = v.toLowerCase().trim();
  if (s.includes('@')) return s.slice(s.lastIndexOf('@') + 1);
  try {
    return new URL(/^https?:/i.test(s) ? s : 'https://' + s).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

type BizLike = { id?: unknown; email?: unknown; website?: unknown; websiteUri?: unknown };
export function matchMailToBiz(m: InMail, bizList: readonly BizLike[], outbox: ReadonlyArray<Record<string, unknown>>): string {
  const from = m.from.toLowerCase().trim();
  if (!from) return '';
  const byMail = bizList.find((b) => str(b.email).toLowerCase() === from);
  if (byMail) return str(byMail.id);
  if (m.inReplyTo) {
    const rep = outbox.find((o) => o.msgId && str(o.msgId) === m.inReplyTo);
    if (rep && rep.bizId) return str(rep.bizId);
  }
  const prev = outbox.find((o) => str(o.to).toLowerCase() === from && o.bizId);
  if (prev) return str(prev.bizId);
  const dom = domainOf(from);
  if (dom && !FREE.test(dom)) {
    const byDom = bizList.find((b) => [b.email, b.website, b.websiteUri].some((v) => str(v) && domainOf(str(v)) === dom));
    if (byDom) return str(byDom.id);
  }
  return '';
}

export type InboxAdder = (bizId: string, m: InMail) => void;

export async function fetchMailbox(since: number, limit = 40): Promise<InMail[]> {
  const j = await proxyCall({ action: 'mail', op: 'fetch', since, limit });
  if (!j || j.ok !== true) throw new Error(edgeErr(j && j.error));
  return (Array.isArray(j.messages) ? j.messages : []) as InMail[];
}

export async function syncMailbox(add: InboxAdder): Promise<{ total: number; added: number; ignored: number; dup: number }> {
  const c = conn();
  const since = Number(c.mailSyncedAt) ? Number(c.mailSyncedAt) - 2 * 86400000 : Date.now() - 14 * 86400000;
  const msgs = await fetchMailbox(since, 40);
  syncBizFromS();
  syncOutboxFromS();
  syncInboxFromS();
  const bizList = getBiz();
  const outbox = getOutbox();
  const seen = new Set(getInbox().map((i) => str(i.msgId)).filter(Boolean));
  let added = 0;
  let ignored = 0;
  let dup = 0;
  for (const m of msgs.slice().reverse()) {
    if (!m || !m.id) continue;
    if (seen.has(m.id)) {
      dup++;
      continue;
    }
    const bizId = matchMailToBiz(m, bizList, outbox);
    if (!bizId) {
      ignored++;
      continue;
    }
    add(bizId, m);
    seen.add(m.id);
    added++;
  }
  setConnSlice({ mailSyncedAt: Date.now() });
  return { total: msgs.length, added, ignored, dup };
}
