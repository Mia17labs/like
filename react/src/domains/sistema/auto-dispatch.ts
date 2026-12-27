
import type { BizItem } from '../../store/slices/biz';
import { getAuto, syncAutoFromS } from '../../store/slices/auto';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import { getPack } from '../../store/slices/pack';
import { buildSubjects } from '../comercial/subjects';
import { outboxAddData, outboxUpdateData, sendViaEmailJS, sendViaBackend, buildAutoWaTextData } from '../comercial/mensajeria-run';
import { ensureBizOpsData } from './ops-data';
import { weekBumpData } from './agenda-ensure';
import { normalizePhone } from './phones';
import { openExternal, copyText } from '../../lib/dom';
import { errText, safeCatch } from '../../lib/utils';
import { noteBizMove } from '../../lib/team-leads';
import { resolveAct } from '../../lib/events';

interface _DispatchOpts { packIds?: string[]; channel?: string }
interface _Comercial { id?: string; name?: string }

function pickComercialForBiz(...a: unknown[]): unknown {
  try {
    const f = resolveAct('pickComercialForBiz');
    if (f) return f(...a);
  } catch { /* */ }
  return undefined;
}

export function scheduleOnProposal(b?: BizItem | null): void {
  if (!b) return;
  try {
ensureBizOpsData(b);
  } catch (e) {
safeCatch(e, 'auto');
  }
  if (!b.nextFollowAt || b.nextFollowAt < Date.now()) {
b.nextFollowAt = Date.now() + 2 * 86400000;
b.followNote = 'Toque 2 · seguimiento propuesta';
  }
  weekBumpData('prop');
  weekBumpData('touch');
}

export async function dispatchLead(b: BizItem & { recPack?: string[] }, opts?: _DispatchOpts): Promise<{ ok: boolean; via: string; status: string; comercial: _Comercial | null }> {
  const o = opts || {};
syncAutoFromS();
syncConnFromS();
  const auto = getAuto() || {};
  const conn = getConn() || {};
  const channel = o.channel || auto.channel || 'wa';
  let packIds: string[] = [];
  try {
packIds = o.packIds || b.recPack || getPack() || [];
  } catch (e) {
safeCatch(e, 'auto');
  }
  let subjects: string[] = [];
  try {
subjects = buildSubjects(b) || [];
  } catch (e) {
safeCatch(e, 'auto');
  }
  const subject = subjects[0] || 'Propuesta · ' + b.name;
  let waText = '';

  try {
waText = String(buildAutoWaTextData(b, packIds) || '');
  } catch (e) {
safeCatch(e, 'auto');
  }
  let com: _Comercial | null = null;
  try {
    const raw: unknown = pickComercialForBiz(b);
com = (raw && typeof raw === 'object' ? raw as _Comercial : null);
  } catch (e) {
safeCatch(e, 'auto');
  }
  if (com) {
b.ownerId = com.id;
b.ownerName = com.name;
  }

  const openUrl = (url: string): void => {
    try {

openExternal(url);
    } catch (e) {
safeCatch(e, 'auto');
    }
  };
  const promote = (): void => {
    if (b.stage === 'nuevo' || b.stage === 'contactado') b.stage = 'propuesta';
noteBizMove(b);
  };
  try {
    if (channel === 'wa' || channel === 'auto') {
      let phone = '';
      try {
phone = normalizePhone(b) || '';
      } catch (e) {
safeCatch(e, 'auto');
      }
      if (phone) {
openUrl('https://wa.me/' + phone + '?text=' + encodeURIComponent(waText));
outboxAddData(b, subject, 'WhatsApp', 'Abierto' + (com ? ' · ' + com.name : ''), { body: waText, to: '+' + phone, via: 'wa.me' });
promote();
        return { ok: true, via: 'WhatsApp', status: 'Abierto', comercial: com };
      }
      if (channel === 'wa') {
outboxAddData(b, subject, 'WhatsApp', 'Error: sin teléfono');
        return { ok: false, via: 'WhatsApp', status: 'Sin teléfono', comercial: com };
      }
    }
    if (channel === 'email' || channel === 'auto') {
      const hasEmailJS = !!(conn.emailJsKey && conn.emailJsService && conn.emailJsTemplate);
      const hasWebhook = !!(conn.emailUrl && String(conn.emailUrl).trim());
      const htmlBody = '<p>' + String(waText).replace(/\n/g, '<br>') + '</p>';
      if (hasEmailJS || hasWebhook) {
        const outId = outboxAddData(b, subject, 'Email', 'Enviando…' + (com ? ' · ' + com.name : ''), { body: waText, to: b.email || '', subject, via: hasEmailJS ? 'EmailJS' : 'Webhook' });
        let success = false;
        let okSend: unknown = null;
        try {
          if (hasEmailJS) {
            const toEmail = b.email || '';
            if (toEmail) {
              await sendViaEmailJS(toEmail, subject, htmlBody);
success = true;
            }
          }
          if (!success && hasWebhook) {
okSend = await sendViaBackend(conn.emailUrl, { to: b.name, subject, body: htmlBody });
            if (okSend) success = true;
          }
        } catch {
success = false;
        }
        try {
outboxUpdateData(outId, success ? (okSend === 'unconfirmed' ? 'Enviado (sin confirmación)' : 'Enviado') : 'Error');
        } catch (e) {
safeCatch(e, 'auto');
        }
        if (success) promote();
        return {
ok: success,
via: 'Email',
status: success ? (okSend === 'unconfirmed' ? 'Enviado (sin confirmación)' : 'Enviado') : 'Error',
comercial: com };
      }
outboxAddData(b, subject, 'Email', 'En cola (sin EmailJS)' + (com ? ' · ' + com.name : ''));
promote();
      return { ok: false, via: 'Email', status: 'En cola', comercial: com };
    }
    if (channel === 'tg') {
      try {
        copyText(waText).catch((e) => safeCatch(e, 'auto'));
      } catch (e) {
safeCatch(e, 'auto');
      }
openUrl('https://t.me/share/url?url=' + encodeURIComponent('https://mialike.com') + '&text=' + encodeURIComponent(waText));
outboxAddData(b, subject, 'Telegram', 'Abierto' + (com ? ' · ' + com.name : ''), { body: waText, via: 't.me' });
promote();
      return { ok: true, via: 'Telegram', status: 'Abierto', comercial: com };
    }
outboxAddData(b, subject, 'Auto', 'En cola' + (com ? ' · ' + com.name : ''));
promote();
    return { ok: false, via: 'Cola', status: 'En cola', comercial: com };
  } catch (e) {
    try {
outboxAddData(b, subject, 'Auto', 'Error: ' + errText(e));
    } catch (e2) {
safeCatch(e2, 'auto');
    }
    return { ok: false, via: 'Error', status: errText(e), comercial: com };
  }
}
