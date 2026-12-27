
import { useState } from 'react';
import { useMailUi, closeMailUi, type MailDraft } from '../../store/slices/mailUi';
import { getBiz, syncBizFromS } from '../../store/slices/biz';
import { emailRouteData, emailOpenedData, sendEmailNowData, isEmailSending } from './mensajeria-run';
import type { EmailRoute } from './mail-route';
import { trackContact } from './contact-log';
import { isValidEmail, cleanEmail, mailtoHref, gmailHref, outlookHref, textToHtml, plainFull } from './mail-send';
import { copyText, openExternal, toast } from '../../lib/dom';
import { resolveAct } from '../../lib/events';
import { safeCatch } from '../../lib/utils';
import { UiIcon } from '../sistema/ui-icons';

function inCartera(id: string): boolean {
  if (!id) return false;
  try {
    syncBizFromS();
    return getBiz().some((b) => b && String(b.id) === id);
  } catch {
    return false;
  }
}

function nav(name: 'showBiz' | 'showView', ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch (e) {
    safeCatch(e, 'mailcompose:nav');
  }
}

const ROUTE_TEXT: Record<EmailRoute, { title: string; desc: string }> = {
  smtp: { title: 'Envío directo desde tu buzón', desc: 'Sale por tu servidor de correo (SMTP) con tu dirección y queda en la bandeja; las respuestas llegan al sincronizar el buzón.' },
  resend: { title: 'Envío directo por Resend', desc: 'Sale por Resend con tu dominio verificado y queda como «Enviado» en la bandeja.' },
  emailjs: { title: 'Envío directo desde MiaLike', desc: 'Sale por tu EmailJS y queda como «Enviado» en la bandeja de salida.' },
  webhook: { title: 'Envío directo por tu webhook', desc: 'MiaLike lo manda a tu servidor de email y lo registra en la bandeja de salida.' },
  cliente: { title: 'Se abrirá tu correo con todo escrito', desc: 'Gmail, Outlook o tu app de correo se abren con destinatario, asunto y mensaje. Solo tienes que pulsar Enviar allí.' },
};

function Composer({ d }: { d: MailDraft }): React.JSX.Element {
  const [to, setTo] = useState(d.to);
  const [subject, setSubject] = useState(d.subject);
  const [body, setBody] = useState(d.body);
  const [busy, setBusy] = useState(false);
  const known = inCartera(d.bizId);
  
  const cfgRoute = emailRouteData();
  const route = known ? cfgRoute : 'cliente';
  const valid = isValidEmail(to);
  const rt = ROUTE_TEXT[route];
  const mt = mailtoHref(to, subject, body);

  function logOpened(via: string): void {
    const label = (subject || 'Email') + ' · ' + via;
    if (d.origin === 'prop' && known) emailOpenedData(d.bizId, label, { body, to: cleanEmail(to), subject, via });
    else trackContact({ id: d.bizId, name: d.bizName }, 'email', label);
  }
  function copyAllIf(truncated: boolean): void {
    if (!truncated) return;
    copyText(plainFull(subject, body)).then((ok) => {
      if (ok) toast('El mensaje era largo: lo hemos copiado entero al portapapeles por si falta algo', 'info');
    }, () => { /* sin portapapeles: el enlace ya lleva el texto recortado */ });
  }
  function openWeb(kind: 'gmail' | 'outlook'): void {
    if (!valid) return;
    const r = kind === 'gmail' ? gmailHref(to, subject, body) : outlookHref(to, subject, body);
    copyAllIf(r.truncated);
    if (!openExternal(r.href)) {
      toast('El navegador bloqueó la ventana. Permite ventanas emergentes para ' + (kind === 'gmail' ? 'Gmail' : 'Outlook'), 'warn');
      return;
    }
    logOpened(kind === 'gmail' ? 'Gmail' : 'Outlook');
    toast((kind === 'gmail' ? 'Gmail' : 'Outlook') + ' abierto con el email listo · pulsa Enviar allí');
    closeMailUi();
  }
  function onMailto(e: React.MouseEvent<HTMLAnchorElement>): void {
    if (!valid) {
      e.preventDefault();
      return;
    }
    copyAllIf(mt.truncated);
    logOpened('tu correo');
    toast('Tu correo se abre con el email listo · pulsa Enviar allí');
    closeMailUi();
  }
  function copyAll(): void {
    copyText((to ? 'Para: ' + cleanEmail(to) + '\n' : '') + plainFull(subject, body)).then((ok) => {
      toast(ok ? 'Email copiado (para, asunto y mensaje)' : 'No se pudo copiar', ok ? 'ok' : 'warn');
    }, () => toast('No se pudo copiar', 'warn'));
  }
  async function sendDirect(): Promise<void> {
    if (!valid || busy) return;
    if (isEmailSending()) {
      toast('Ya hay un envío en curso', 'warn');
      return;
    }
    setBusy(true);
    try {
      const html = d.html && body === d.body ? d.html : textToHtml(body);
      const r = await sendEmailNowData({ bizId: d.bizId, subject, htmlBody: html, to: cleanEmail(to), text: body });
      if (r.ok) closeMailUi();
    } catch (e) {
      safeCatch(e, 'mailcompose:send');
      toast('No se pudo enviar el email', 'err');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      id="mailComposeModal"
      className="preview-modal mail-cmp"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mailCmpTitle"
      onKeyDown={(e) => {
        if (e.key === 'Escape') closeMailUi();
      }}
    >
      <div className="preview-backdrop" onClick={closeMailUi}></div>
      <div className="preview-sheet mail-cmp-sheet">
        <div className="mail-cmp-head">
          <span className="mail-cmp-badge" aria-hidden="true">
            <UiIcon name="mail" size={20} />
          </span>
          <div className="mail-cmp-titles">
            <h2 id="mailCmpTitle">Enviar email</h2>
            <p>{d.bizName ? 'a ' + d.bizName : 'Nuevo mensaje'}</p>
          </div>
          <button type="button" className="mail-cmp-x" aria-label="Cerrar sin enviar" onClick={closeMailUi}>
            <UiIcon name="x" size={18} />
          </button>
        </div>

        <div className="mail-cmp-body">
          <div className="mail-cmp-field">
            <label htmlFor="mailCmpTo">Para</label>
            <input
              id="mailCmpTo"
              type="email"
              className="input"
              placeholder="email@negocio.com"
              autoComplete="off"
              value={to}
              autoFocus={!d.to}
              aria-invalid={to ? !valid : undefined}
              aria-describedby="mailCmpToHint"
              onChange={(e) => setTo(e.target.value)}
            />
            <p id="mailCmpToHint" className={'mail-cmp-hint' + (to && valid ? ' is-ok' : ' is-warn')}>
              {!to
                ? 'Este negocio no tiene email guardado. Escríbelo si lo conoces.'
                : valid
                  ? 'Destinatario listo.'
                  : 'Revisa el email: no parece válido.'}
            </p>
          </div>
          <div className="mail-cmp-field">
            <label htmlFor="mailCmpSubject">Asunto</label>
            <input id="mailCmpSubject" type="text" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="mail-cmp-field">
            <label htmlFor="mailCmpBody">Mensaje</label>
            <textarea id="mailCmpBody" className="input mail-cmp-text" rows={9} value={body} autoFocus={!!d.to} onChange={(e) => setBody(e.target.value)}></textarea>
          </div>

          <div className={'mail-cmp-route is-' + route}>
            <span className="mail-cmp-route-ico" aria-hidden="true">
              <UiIcon name={route === 'cliente' ? 'ext' : 'send'} size={16} />
            </span>
            <div>
              <b>{rt.title}</b>
              <span>{rt.desc}</span>
              {route === 'cliente' && cfgRoute === 'cliente' ? (
                <button type="button" className="mail-cmp-link" onClick={() => { closeMailUi(); nav('showView', 'propuestas'); }}>
                  Conectar tu correo (Gmail, SMTP o Resend) en Propuestas
                </button>
              ) : null}
              {route === 'cliente' && cfgRoute !== 'cliente' && !known ? (
                <span className="mail-cmp-note">El envío directo se activa al pasar este negocio a la Cartera.</span>
              ) : null}
            </div>
          </div>
          {d.origin !== 'prop' && known ? (
            <button type="button" className="mail-cmp-link" onClick={() => { closeMailUi(); nav('showBiz', d.bizId, 'prop'); }}>
              ¿Quieres mandar la propuesta completa? Prepárala en Propuestas →
            </button>
          ) : null}
        </div>

        <div className="mail-cmp-foot">
          <div className="mail-cmp-alt" role="group" aria-label="Otras formas de enviarlo">
            <button type="button" className="btn btn-mini btn-ghost" disabled={!valid} onClick={() => openWeb('gmail')}>
              <UiIcon name="ext" />Gmail
            </button>
            <button type="button" className="btn btn-mini btn-ghost" disabled={!valid} onClick={() => openWeb('outlook')}>
              <UiIcon name="ext" />Outlook
            </button>
            <button type="button" className="btn btn-mini btn-ghost" onClick={copyAll}>
              <UiIcon name="copy" />Copiar
            </button>
          </div>
          <div className="mail-cmp-main">
            <button type="button" className="btn btn-ghost" onClick={closeMailUi}>
              Cancelar
            </button>
            {route === 'cliente' ? (
              <a
                className={'btn btn-primary mail-cmp-send'}
                href={valid ? mt.href : undefined}
                aria-disabled={valid ? undefined : 'true'}
                role={valid ? undefined : 'link'}
                tabIndex={valid ? undefined : -1}
                onClick={onMailto}
              >
                <UiIcon name="send" />Abrir en mi correo
              </a>
            ) : (
              <button type="button" className="btn btn-primary mail-cmp-send" disabled={!valid || busy} onClick={() => { void sendDirect(); }}>
                <UiIcon name="send" />{busy ? 'Enviando…' : 'Enviar ahora'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MailComposeHost(): React.JSX.Element | null {
  const { draft } = useMailUi();
  if (!draft) return null;
  
  return <Composer key={draft.bizId + '|' + draft.origin + '|' + draft.subject} d={draft} />;
}
