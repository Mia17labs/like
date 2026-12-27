import { pushOutboxMsgSlice, getOutbox, setOutboxSlice, syncOutboxFromS } from '../../store/slices/outbox';
import { pushInboxMsgSlice, getInbox, setInboxSlice, syncInboxFromS } from '../../store/slices/inbox';
import { pushTeamMsgSlice } from '../../store/slices/teamChat';
import { sendTeamChatSb, newChatId, sessionUid } from '../../lib/team-chat';
import { noteBizMove } from '../../lib/team-leads';
import { supabaseReady as supabaseReadyDirect } from '../../lib/supabase';
import { flushAppState } from '../../lib/supabase-sync';
import { getBiz, syncBizFromS } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { getUsers, syncUsersFromS } from '../../store/slices/users';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import type { Conn } from '../../store/slices/conn';

type _MsgBiz = BizItem & { propStatus?: string; lastInboundAt?: number; lastOutboundAt?: number };

import { svcById } from './svcatalog';
import { getPack } from '../../store/slices/pack';

import { resolveAct } from '../../lib/events';
function renderProposals(...a: unknown[]): void {
  try {
    const f = resolveAct('renderProposals');
    if (f) f(...a);
  } catch { /* sin vista: noop */ }
}

import { fetchWithTimeout as _fetchWithTimeout } from '../../lib/utils';
import { provJson as _provJson, sbOn as _sbOn } from '../../lib/prov-fetch';
import { emailRouteState, sendResend, sendSmtp, syncMailbox, type EmailRoute, type InMail } from './mail-route';

export async function sendViaBackend(url?: string, payload?: unknown): Promise<boolean | string> {

  return _fetchWithTimeout(url as string, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload) })
    .then((r) => r.ok)
    .catch(() =>
_fetchWithTimeout(url as string, { method: 'POST', mode: 'no-cors', body: JSON.stringify(payload) })
        .then(() => 'unconfirmed')
        .catch(() => false),
    );
}
export async function sendViaEmailJS(to?: string, subject?: string, htmlBody?: string): Promise<boolean> {
syncConnFromS();
  const conn: Conn = getConn() || {};
  const key = conn.emailJsKey,
svc = conn.emailJsService,
tpl = conn.emailJsTemplate;
  if (!_sbOn() && (!key || !svc || !tpl)) throw new Error('Configura EmailJS en Conexiones');
  if (_sbOn() && (!svc || !tpl)) throw new Error('Configura EmailJS en Conexiones');
  
  if (_sbOn()) {
    const d = (await _provJson({ provider: 'emailjs', method: 'POST', path: '/api/v1.0/email/send', data: { service_id: svc, template_id: tpl, template_params: { to_email: to, subject: subject, message_html: htmlBody } } })) as { error?: unknown };
    if (d && d.error) throw new Error(String(d.error));
    return true;
  }
  if (!key) throw new Error('Configura EmailJS en Conexiones');
  const r = await _fetchWithTimeout('https://api.emailjs.com/api/v1.0/email/send', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({
service_id: svc,
template_id: tpl,
user_id: key,
template_params: { to_email: to, subject: subject, message_html: htmlBody } }) });
  if (!r.ok) throw new Error('EmailJS HTTP ' + r.status);
  return true;
}

import { agendaEnsureData } from '../sistema/agenda-ensure';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect, fetchWithTimeout as fetchWithTimeoutDirect, isoLang as isoLangDirect, errText as errTextH } from '../../lib/utils';

import { logActivity as logActivityDirect } from '../sistema/adminview';
import { bizById as bizByIdDirect } from '../intel/domain';
import { currentUser as currentUserDirect } from '../sistema/auth-run';
import { recalc as recalcDirect } from '../intel/domain';

function renderTopbarDirect(): void {
  try {
    const f = resolveAct('renderTopbar');
    if (f) f();
  } catch { /* sin vista: noop */ }
}
import { renderNavUser as renderNavUserData } from '../sistema/misc';

function renderNavUserDirect(): void {
  try {
renderNavUserData();
  } catch { /* sin misc: noop */ }
}

function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}

function logProp(msg: string): void {
  try {
logActivityDirect(msg, 'proposals');
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
}

function bizByIdGuard(id?: string): _MsgBiz | null {
  try {
    return bizByIdDirect(id as string) || null;
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
syncBizFromS();
  return (getBiz() || []).find((b) => b && String(b.id) === String(id)) || null;
}

function refreshAfterSend(): void {
  try {
recalcDirect();
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
  try {
renderTopbarDirect();
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
  try {
renderNavUserDirect();
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
}

import { peekTeamChatFile, takeTeamChatFile } from './chat-files';

export function sendTeamChatData(form?: { text?: string; fromId?: string }): { ok: boolean } {

  try {
agendaEnsureData();
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
  const text = String((form && form.text) || '').trim();
  const staged = peekTeamChatFile();
  if (!text && !staged) {
toastDirect('Escribe un mensaje primero', 'warn');
    return { ok: false };
  }
syncUsersFromS();
  const un = (getUsers() || []).find((u) => u && u.id === (form && form.fromId));
  
  let sbMode = false;
  let meId = '';
  let meName = '';
  try {
    sbMode = supabaseReadyDirect();
    meId = sessionUid();
    const meRow = meId ? (getUsers() || []).find((u) => u && u.id === meId) : undefined;
    meName = meRow ? String((meRow as { name?: unknown }).name || (meRow as { email?: unknown }).email || '') : meId;
  } catch { /* noop */ }
  const useSession = sbMode && !!meId;
  const effId = useSession ? meId : ((form && form.fromId) || '');
  const effName = useSession ? meName : (un ? (un.name as string) : '');
  const chatId = newChatId();
  const fileArg = staged || undefined;
  try {
pushTeamMsgSlice({
id: chatId,
userId: effId,
userName: effName,
text,
ts: Date.now(),
file: fileArg });
  } catch (e) {
safeCatchDirect(e, 'messaging');
    return { ok: false };
  }
  takeTeamChatFile();
  if (sbMode && meId) {
    void sendTeamChatSb(chatId, text, meName || meId, fileArg).then((r) => {
      if (!r.ok && r.error && r.error !== 'nosession') toastDirect('Chat equipo: no se envió al servidor (' + r.error + ')', 'err');
    });
  }
persistNow();

  try {
agendaEnsureData();
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
  return { ok: true };
}

export interface OutExtra { body?: string; to?: string; via?: string; subject?: string }
export function clipOutExtra(x?: OutExtra): Record<string, string> {
  const out: Record<string, string> = {};
  if (!x) return out;
  const put = (k: keyof OutExtra, max: number): void => {
    const v = String(x[k] ?? '').trim();
    if (v) out[k] = v.length > max ? v.slice(0, max - 1) + '…' : v;
  };
  put('body', 1200);
  put('to', 120);
  put('via', 40);
  put('subject', 200);
  return out;
}

export function outboxAddData(b?: _MsgBiz, label?: string, channel?: string, status?: string, extra?: OutExtra): string {
  if (!b) throw new Error('outboxAdd: sin negocio');
  const id = 'o' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  try {
pushOutboxMsgSlice({ id, biz: b.name, bizId: b.id, label, channel, status, ts: Date.now(), ...clipOutExtra(extra) });
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
logProp('Salida · ' + (channel || '') + ' · ' + (b && b.name ? b.name : label));
persistNow();
  
  try { void flushAppState(); } catch { /* noop */ }

  return id;
}

export interface InExtra { from?: string; subject?: string; msgId?: string; ts?: number }
export function inboxAddData(b?: _MsgBiz, label?: string, channel?: string, status?: string, note?: string, extra?: InExtra): string {
  const id = 'i' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  const ex: Record<string, string> = {};
  if (extra && extra.from) ex.from = String(extra.from).slice(0, 160);
  if (extra && extra.subject) ex.subject = String(extra.subject).slice(0, 200);
  if (extra && extra.msgId) ex.msgId = String(extra.msgId).slice(0, 300);
  const ts = (extra && Number(extra.ts)) || Date.now();
  try {
pushInboxMsgSlice({
id, biz: b ? b.name : label || '—', bizId: b ? b.id : '',
label: label || 'Entrada', channel: channel || 'Nota', status: status || 'Nuevo',
note: (note || '').slice(0, 1500), ts, ...ex });
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
logProp('Entrada · ' + (b && b.name ? b.name : label));
  if (b) {
b.propStatus = b.propStatus || 'respondido';
b.lastInboundAt = Math.max(Number(b.lastInboundAt) || 0, ts);
  }
persistNow();
  
  try { void flushAppState(); } catch { /* noop */ }

  return id;
}

export function inboxUpdateData(id?: unknown, status?: unknown): void {
  try {
syncInboxFromS();
    const list = getInbox();
    const item = list.find((o) => o && o.id === id);
    if (item) {
setInboxSlice(list.map((o) => (o && o.id === id ? { ...o, status } : o)));
persistNow();

    }
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
}

export function outboxUpdateData(id?: unknown, status?: unknown): void {
  try {
syncOutboxFromS();
    const list = getOutbox();
    const item = list.find((o) => o && o.id === id);
    if (item) {
setOutboxSlice(list.map((o) => (o && o.id === id ? { ...o, status } : o)));
persistNow();
      
      try { void flushAppState(); } catch { /* noop */ }
    }
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
}

function saveQueues(): void {
persistNow();
  try { void flushAppState(); } catch { /* noop */ }
}

export function outboxPatchData(id?: unknown, patch?: Record<string, unknown>): boolean {
  try {
syncOutboxFromS();
    const list = getOutbox();
    if (!list.some((o) => o && o.id === id)) return false;
setOutboxSlice(list.map((o) => (o && o.id === id ? { ...o, ...(patch || {}) } : o)));
saveQueues();
    return true;
  } catch (e) {
safeCatchDirect(e, 'messaging');
    return false;
  }
}

export function outboxConfirmData(id?: unknown): boolean {
  const ok = outboxPatchData(id, { status: 'Confirmado', confirmedAt: Date.now() });
  if (ok) {
    const it = getOutbox().find((o) => o && o.id === id);
    const b = it ? bizByIdGuard(String(it.bizId || '')) : null;
    if (b) {
b.lastOutboundAt = Number(it && it.ts) || Date.now();
      if (!b.propStatus || b.propStatus === 'borrador') b.propStatus = 'enviada';
persistNow();
    }
  }
  return ok;
}
export function outboxRemoveData(id?: unknown): boolean {
  try {
syncOutboxFromS();
    const list = getOutbox();
    const next = list.filter((o) => !(o && o.id === id));
    if (next.length === list.length) return false;
setOutboxSlice(next);
saveQueues();
    return true;
  } catch (e) {
safeCatchDirect(e, 'messaging');
    return false;
  }
}
export function inboxRemoveData(id?: unknown): boolean {
  try {
syncInboxFromS();
    const list = getInbox();
    const next = list.filter((o) => !(o && o.id === id));
    if (next.length === list.length) return false;
setInboxSlice(next);
saveQueues();
    return true;
  } catch (e) {
safeCatchDirect(e, 'messaging');
    return false;
  }
}

export function msgsBulkRemoveData(outIds: readonly unknown[], inIds: readonly unknown[]): number {
  if ((!outIds || !outIds.length) && (!inIds || !inIds.length)) return 0;
  const outSet = new Set((outIds || []).map(String));
  const inSet = new Set((inIds || []).map(String));
  try {
    syncOutboxFromS();
    syncInboxFromS();
    const ob = getOutbox();
    const ib = getInbox();
    const nextOb = outIds.length ? ob.filter((o) => !(o && outSet.has(String(o.id)))) : ob;
    const nextIb = inIds.length ? ib.filter((o) => !(o && inSet.has(String(o.id)))) : ib;
    const n = (ob.length - nextOb.length) + (ib.length - nextIb.length);
    if (!n) return 0;
    setOutboxSlice(nextOb);
    setInboxSlice(nextIb);
    saveQueues();
    return n;
  } catch (e) {
    safeCatchDirect(e, 'messaging');
    return 0;
  }
}

export function inboxMarkThreadReadData(bizId?: string, bizName?: string): number {
  try {
syncInboxFromS();
    const list = getInbox();
    const hit = (o: { [k: string]: unknown }): boolean =>
      o.status === 'Nuevo' && (bizId ? String(o.bizId || '') === bizId : String(o.biz || '').trim().toLowerCase() === String(bizName || '').trim().toLowerCase());
    const n = list.filter((o) => o && hit(o)).length;
    if (!n) return 0;
setInboxSlice(list.map((o) => (o && hit(o) ? { ...o, status: 'Leído' } : o)));
saveQueues();
    return n;
  } catch (e) {
safeCatchDirect(e, 'messaging');
    return 0;
  }
}

export function registerLeadReplyData(bizId?: string, note?: string, channel?: string): { ok: boolean } {
  const b = bizByIdGuard(bizId);
  if (!b) {
toastDirect('Elige un negocio', 'warn');
    return { ok: false };
  }
inboxAddData(b, 'Respuesta del lead', channel || 'Entrada', 'Nuevo', note || '');
  if (b.stage === 'propuesta' || b.stage === 'contactado') b.stage = 'negociacion';
noteBizMove(b);
persistNow();

  try {
renderProposals();
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
toastDirect('Entrada registrada · ' + b.name);
  return { ok: true };
}

export function markPropSentData(bizId?: unknown, ch?: unknown, subject?: string, body?: string): { ok: boolean } {
  const b = bizByIdGuard(bizId as string);
  if (!b) {
toastDirect('Elige un negocio', 'warn');
    return { ok: false };
  }
  const subj = subject || 'Propuesta';
outboxAddData(b, subj, (ch as string) || 'Mensaje', 'Confirmado', { body, subject: subj, via: 'Marcado a mano' });
b.propStatus = 'enviada';
b.lastOutboundAt = Date.now();
  if (b.stage === 'nuevo') b.stage = 'propuesta';
noteBizMove(b);
persistNow();
toastDirect('Marcado como enviado');
  try {

renderProposals();
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
  return { ok: true };
}

export function buildAutoWaTextData(b?: _MsgBiz, packIds?: string[]): string {
  if (!b) throw new Error('buildAutoWaText: sin negocio');
  let langIt = b.country === 'IT';
  try {
langIt = isoLangDirect(b.country) === 'it';
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
  let ids: string[] = packIds && packIds.length ? packIds : [];
  if (!ids.length) {
    try {
ids = getPack() || [];
    } catch (e) {
safeCatchDirect(e, 'messaging');
    }
  }
  const pack: string = ids.map((id) => {
    try {
      const s = svcById(id);
      return s ? s[1] : '';
    } catch (e) {
safeCatchDirect(e, 'messaging');
      return '';
    }
  }).filter(Boolean).slice(0, 3).join(', ');
  const includeWeb = !!(b.dna);
  let first = 'Agente';
  try {
    const u = currentUserDirect();
    if (u && u.name) first = String(u.name).split(' ')[0];
  } catch (e) {
safeCatchDirect(e, 'messaging');
  }
  if (langIt) {
    return 'Ciao ' + b.name + '! Sono ' + first + ' di MiaLike. Ho visto che non avete ancora un sito web nonostante ' + (b.reviews || 0) + ' recensioni. Vi ho preparato una proposta' + (pack ? ' (' + pack + ')' : '') + '. ' + (includeWeb ? 'Vi mando anche il prototipo web. ' : '') + 'Preferite WhatsApp o email?';
  }
  return 'Hola ' + b.name + '! Soy ' + first + ' de MiaLike. He visto que aún no tenéis web pese a ' + (b.reviews || 0) + ' reseñas. Os he preparado una propuesta' + (pack ? ' (' + pack + ')' : '') + '. ' + (includeWeb ? 'Os mando también el prototipo web. ' : '') + '¿Os va bien por WhatsApp o preferís email?';
}

export function htmlToText(html: string): string {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

let emailSending = false;
export function isEmailSending(): boolean {
  return emailSending;
}

export function emailRouteData(): EmailRoute {
  syncConnFromS();
  return emailRouteState(getConn() || {}).route;
}

export function emailOpenedData(bizId?: string, subject?: string, extra?: OutExtra): { ok: boolean } {
  const b = bizByIdGuard(bizId);
  if (!b) return { ok: false };
outboxAddData(b, subject || 'Email', 'Email', 'Abierto', extra);
  if (b.stage === 'nuevo' || b.stage === 'contactado') b.stage = 'propuesta';
noteBizMove(b);
persistNow();
refreshAfterSend();
  return { ok: true };
}

export async function sendEmailNowData(params?: { bizId?: string; subject?: string; htmlBody?: string; to?: string; text?: string }): Promise<{ ok: boolean; mode?: string }> {
  const p = params || {};
  const b = bizByIdGuard(p.bizId);
  if (!b) {
toastDirect('Elige un negocio', 'warn');
    return { ok: false };
  }
syncConnFromS();
  const conn: Conn = getConn() || {};
  const rs = emailRouteState(conn);
  const hasWebhook = rs.avail.webhook;
  const hasEmailJS = rs.avail.emailjs;
  
  const toEmail = String(p.to || b.email || '').trim();
  const text = p.text || htmlToText(p.htmlBody || '');
  
  if ((rs.route === 'smtp' || rs.route === 'resend') && toEmail) {
    const via = rs.route === 'smtp' ? 'SMTP · ' + String(conn.smtpHost || '') : 'Resend';
    const outId = outboxAddData(b, p.subject, 'Email', 'Enviando…', { body: text, to: toEmail, subject: p.subject, via });
    if (b.stage === 'nuevo' || b.stage === 'contactado') b.stage = 'propuesta';
noteBizMove(b);
persistNow();
refreshAfterSend();
emailSending = true;
    try {
      const msg = { to: toEmail, subject: p.subject || '', text, html: p.htmlBody || '' };
      const r = rs.route === 'smtp' ? await sendSmtp(msg) : await sendResend(msg, conn);
      outboxPatchData(outId, { status: 'Enviado', msgId: r.messageId });
b.propStatus = 'enviada';
b.lastOutboundAt = Date.now();
persistNow();
toastDirect('Email enviado a ' + b.name + ' · ' + via);
      return { ok: true, mode: rs.route };
    } catch (e) {
      outboxPatchData(outId, { status: 'Error: ' + errTextH(e).slice(0, 160) });
toastDirect('No se pudo enviar el email: ' + errTextH(e), 'err');
      return { ok: false, mode: rs.route };
    } finally {
emailSending = false;
    }
  }
  if (hasEmailJS || hasWebhook) {
    const outId = outboxAddData(b, p.subject, 'Email', 'Enviando…', { body: text, to: toEmail, subject: p.subject, via: hasEmailJS ? 'EmailJS' : 'Webhook' });
    if (b.stage === 'nuevo' || b.stage === 'contactado') b.stage = 'propuesta';
noteBizMove(b);
persistNow();
refreshAfterSend();
    let success = false;
    let okSend: unknown = false;
emailSending = true;
    try {
      try {
        if (hasEmailJS) {
          if (toEmail) {
            await sendViaEmailJS(toEmail, p.subject, p.htmlBody);
success = true;
          }
        }
        if (!success && hasWebhook) {
          
okSend = await sendViaBackend(conn.emailUrl, { to: toEmail || b.name, name: b.name, subject: p.subject, body: p.htmlBody });
          if (okSend) success = true;
        }
      } catch {
success = false;
      }
      if (success) {
outboxUpdateData(outId, okSend === 'unconfirmed' ? 'Enviado (sin confirmación)' : 'Enviado');
toastDirect(okSend === 'unconfirmed'
? 'Propuesta enviada a ' + b.name + ' · webhook sin confirmación de entrega'
: 'Propuesta enviada a ' + b.name);
      } else {
outboxUpdateData(outId, 'Error');
toastDirect('Error al enviar la propuesta a ' + b.name, 'err');
      }
    } finally {
emailSending = false;
    }
    return { ok: success, mode: 'direct' };
  }
  return { ok: false, mode: 'mailto' };
}

export async function sendTelegramNowData(params?: { bizId?: string; waText?: string }): Promise<{ ok: boolean; mode?: string; url?: string }> {
  const p = params || {};
  const b = bizByIdGuard(p.bizId);
  if (!b) {
toastDirect('Elige un negocio', 'warn');
    return { ok: false };
  }
  const waText = p.waText || '';
  if (!waText) {
toastDirect('No hay mensaje generado', 'warn');
    return { ok: false };
  }
syncConnFromS();
  const conn: Conn = getConn() || {};
  const token = (conn.tgBotToken || '').trim();
  const chatId = (conn.tgDefaultChat || '').trim();
  
  if (_sbOn() && chatId) {
    const outId = outboxAddData(b, 'Telegram Bot API', 'Telegram', 'Enviando…', { body: waText, to: chatId, via: 'Bot API' });
    if (b.stage === 'nuevo' || b.stage === 'contactado') b.stage = 'propuesta';
noteBizMove(b);
persistNow();
refreshAfterSend();
    try {
      const d = (await _provJson({ provider: 'telegram', method: 'POST', path: '/sendMessage', data: { chat_id: chatId, text: waText, disable_web_page_preview: true } })) as { ok?: unknown; description?: unknown };
      if (d && d.ok) {
outboxUpdateData(outId, 'Enviado');
toastDirect('Mensaje Telegram enviado a chat ' + chatId);
      } else {
outboxUpdateData(outId, 'Error');
toastDirect('Telegram API: ' + String((d && d.description) || 'error'), 'err');
      }
    } catch (e) {
outboxUpdateData(outId, 'Error');
toastDirect('Error Telegram: ' + errTextH(e), 'err');
    }
    return { ok: true, mode: 'bot' };
  }
  if (!_sbOn() && token && chatId) {
    const outId = outboxAddData(b, 'Telegram Bot API', 'Telegram', 'Enviando…', { body: waText, to: chatId, via: 'Bot API' });
    if (b.stage === 'nuevo' || b.stage === 'contactado') b.stage = 'propuesta';
noteBizMove(b);
persistNow();
refreshAfterSend();
    try {
      const r = await fetchWithTimeoutDirect('https://api.telegram.org/bot' + encodeURIComponent(token) + '/sendMessage', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ chat_id: chatId, text: waText, disable_web_page_preview: true }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) {
outboxUpdateData(outId, 'Enviado');
toastDirect('Mensaje Telegram enviado a chat ' + chatId);
      } else {
outboxUpdateData(outId, 'Error');
toastDirect('Telegram API: ' + (d.description || 'HTTP ' + r.status), 'err');
      }
    } catch (e) {
outboxUpdateData(outId, 'Error');
toastDirect('Error Telegram: ' + errTextH(e), 'err');
    }
    return { ok: true, mode: 'bot' };
  }
  return { ok: false, mode: 'share', url: 'https://t.me/share/url?url=' + encodeURIComponent('https://mialike.com') + '&text=' + encodeURIComponent(waText) };
}

let mailSyncing = false;
export function isMailSyncing(): boolean {
  return mailSyncing;
}

export function linkMailToBizData(bizId: string, m: InMail): { ok: boolean; dup?: boolean } {
  const b = bizByIdGuard(bizId);
  if (!b || !m || !m.id) return { ok: false };
  syncInboxFromS();
  if (getInbox().some((i) => String(i.msgId || '') === m.id)) return { ok: true, dup: true };
  inboxAddData(b, 'Email recibido', 'Email', 'Nuevo', m.text || m.snippet || '', { from: m.from, subject: m.subject, msgId: m.id, ts: m.date });
  return { ok: true };
}

export async function syncMailboxData(): Promise<{ ok: boolean; added?: number; ignored?: number; error?: string }> {
  if (mailSyncing) return { ok: false, error: 'en curso' };
  mailSyncing = true;
  try {
    const r = await syncMailbox((bizId, m) => {
      const b = bizByIdGuard(bizId);
      if (!b) return;
inboxAddData(b, 'Email recibido', 'Email', 'Nuevo', m.text || m.snippet || '', { from: m.from, subject: m.subject, msgId: m.id, ts: m.date });
    });
    try {
renderProposals();
    } catch (e) {
safeCatchDirect(e, 'messaging');
    }
    return { ok: true, added: r.added, ignored: r.ignored };
  } catch (e) {
    return { ok: false, error: errTextH(e) };
  } finally {
    mailSyncing = false;
  }
}
