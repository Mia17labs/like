
import { lazy, Suspense, useState } from 'react';
import type { BizItem } from '../../store/slices/biz';
import { useConn } from '../../store/slices/conn';
import { useServerKey } from '../../lib/use-server-key';
import { sbOn } from '../../lib/prov-fetch';
import { UiIcon } from '../sistema/ui-icons';
import { getBrandIcon } from '../sistema/brands';
import { emailRouteState, type EmailRoute } from './mail-route';

const MailSetup = lazy(() => import('./mailsetup').then((m) => ({ default: m.MailSetup })));
import { SyncMailButton } from './mailsync';

const CHAN_BRAND: Record<string, string> = { wa: 'whatsapp', tg: 'telegram', mail: 'gmail' };

function Tile({ id, k, name, ready, status, target, children }: { id: string; k: 'wa' | 'tg' | 'mail'; name: string; ready: boolean; status: string; target: string; children?: React.ReactNode }): React.JSX.Element {
  return (
    <div className={'ch-tile ch-tile--' + k + (ready ? ' is-ready' : '')}>
      <button type="button" className="ch-send" id={id}>
        <img className="chan-logo" data-brand={CHAN_BRAND[k]} src={getBrandIcon(CHAN_BRAND[k], { size: 44 })} alt="" width="26" height="26" loading="lazy" data-hide-on-error />
        <span className="ch-main">
          <b>{name}</b>
          <span className="ch-status"><span className={'ch-dot' + (ready ? ' is-on' : '')} aria-hidden="true"></span>{status}</span>
          <span className="ch-target">{target}</span>
        </span>
        <span className="ch-go" aria-hidden="true"><UiIcon name="send" size={15} /></span>
      </button>
      {children}
    </div>
  );
}

export function CanalesCard({ b, waCloud }: { b: BizItem | null; waCloud: boolean }): React.JSX.Element {
  const c = useConn();
  useServerKey('mailbox');
  useServerKey('resend');
  useServerKey('emailjs');
  const tgBot = useServerKey('telegram');
  const [setup, setSetup] = useState(false);
  const rs = emailRouteState(c);
  const tgReady = !!c.tgDefaultChat && (sbOn() ? tgBot : !!c.tgBotToken);
  const mailDirect = rs.route !== 'cliente';
  const routeLbl: Record<EmailRoute, string> = {
    smtp: 'Desde ' + String(c.smtpFrom || c.smtpUser || 'tu buzón'),
    resend: 'Resend · ' + String(c.resendFrom || ''),
    emailjs: 'EmailJS · envío directo',
    webhook: 'Tu webhook · envío directo',
    cliente: 'Se abre tu correo con todo escrito',
  };
  return (
    <div className="card card-pad ch-card">
      <div className="ch-head">
        <div>
          <div className="card-title">Enviar por</div>
          <div className="card-sub">Sin llamar: el cliente lee cuando puede. Todo queda en la bandeja.</div>
        </div>
        <button type="button" className={'btn btn-mini' + (setup ? ' btn-primary' : '')} onClick={() => setSetup(!setup)} aria-expanded={setup}>
          <UiIcon name="plug" size={13} />{rs.smtpReady || rs.resendReady ? 'Correo conectado' : 'Conectar correo'}
        </button>
      </div>
      <div className="ch-grid">
        <Tile id="btnSendWhatsApp" k="wa" name="WhatsApp" ready={waCloud} status={waCloud ? 'Cloud API · envío directo' : 'Se abre WhatsApp con el texto'} target={b ? (b.phone ? 'A ' + b.phone : 'Este negocio no tiene teléfono') : 'Elige un negocio'} />
        <Tile id="btnSendTelegram" k="tg" name="Telegram" ready={tgReady} status={tgReady ? 'Bot · envío directo al chat ' + String(c.tgDefaultChat || '') : 'Se abre Telegram para compartir'} target={tgReady ? 'Chat configurado' : 'Configura el bot en Conexiones'} />
        <Tile id="btnSendEmail" k="mail" name="Email" ready={mailDirect} status={routeLbl[rs.route]} target={b ? (b.email ? 'A ' + String(b.email) : 'Sin email: podrás escribirlo al enviar') : 'Elige un negocio'} />
      </div>
      <div className="ch-foot">
        {rs.inboxReady ? (
          <span className="ch-inbox"><UiIcon name="inbox" size={13} />Recibiendo en {String(c.inUser || c.smtpFrom || 'tu buzón')} ({String(c.inProto || '').toUpperCase()})</span>
        ) : (
          <span className="ch-inbox is-off"><UiIcon name="inbox" size={13} />Respuestas: regístralas en la bandeja o conecta tu buzón</span>
        )}
        <SyncMailButton />
      </div>
      {setup ? (
        <Suspense fallback={<div className="ms ms--loading" role="status">Cargando conexión de correo…</div>}>
          <MailSetup onClose={() => setSetup(false)} />
        </Suspense>
      ) : null}
    </div>
  );
}
