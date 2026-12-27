
import { useState } from 'react';
import { useConn } from '../../store/slices/conn';
import { useServerKey } from '../../lib/use-server-key';
import { sbOn } from '../../lib/prov-fetch';
import { toast } from '../../lib/dom';
import { resolveAct } from '../../lib/events';
import { UiIcon } from '../sistema/ui-icons';
import {
  MAIL_PRESETS, ROUTE_NAME, ROUTE_ORDER, emailRouteState, mailboxAccessHint, saveMailbox, saveResend, setPreferredRoute, testMailbox,
  type MailStage, type MailTest, type MailboxForm,
} from './mail-route';
import { SyncMailButton } from './mailsync';

const STAGE_LABEL: Record<string, string> = { dns: 'DNS', tls: 'TLS', saludo: 'Saludo', ehlo: 'EHLO', acceso: 'Acceso', caja: 'Buzón', cierre: 'Cierre' };

function Stages({ items }: { items?: MailStage[] }): React.JSX.Element | null {
  if (!items || !items.length) return null;
  return (
    <>
      {items.map((s, i) => (
        <span key={s.k + String(i)} className={'ms-stage' + (s.ok ? ' ms-stage--ok' : ' ms-stage--ko')} title={s.info ? s.k + ': ' + s.info : s.k}>
          {STAGE_LABEL[s.k] || s.k}
          <i aria-hidden="true">{s.ms} ms</i>
        </span>
      ))}
    </>
  );
}

function goConnect(): void {
  const f = resolveAct('showView');
  if (typeof f === 'function') f('connect');
}

type Tab = 'buzon' | 'resend' | 'otras';

function presetById(id: string) {
  return MAIL_PRESETS.find((p) => p.id === id) || MAIL_PRESETS[0];
}

export function MailSetup({ onClose }: { onClose: () => void }): React.JSX.Element {
  const c = useConn();
  useServerKey('mailbox');
  const hasResend = useServerKey('resend');
  const rs = emailRouteState(c);
  const server = sbOn();
  const [tab, setTab] = useState<Tab>('buzon');
  const startPreset = String(c.mailPreset || 'custom');
  const p0 = presetById(startPreset);
  const [f, setF] = useState<MailboxForm>({
    preset: startPreset,
    smtpHost: String(c.smtpHost || p0.smtp[0]),
    smtpPort: Number(c.smtpPort) || p0.smtp[1],
    smtpUser: String(c.smtpUser || ''),
    smtpPass: '',
    from: String(c.smtpFrom || ''),
    fromName: String(c.smtpFromName || ''),
    inProto: (c.inProto === 'pop3' ? 'pop3' : c.inProto === 'imap' || !c.smtpHost ? 'imap' : 'none'),
    inHost: String(c.inHost || p0.imap[0]),
    inPort: Number(c.inPort) || p0.imap[1],
    inUser: String(c.inUser || ''),
    inPass: '',
  });
  const [samePass, setSamePass] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [test, setTest] = useState<MailTest | null>(null);
  const [rKey, setRKey] = useState('');
  const [rFrom, setRFrom] = useState(String(c.resendFrom || ''));
  const [rName, setRName] = useState(String(c.resendFromName || ''));

  const set = <K extends keyof MailboxForm>(k: K, v: MailboxForm[K]): void => setF((o) => ({ ...o, [k]: v }));
  const boxUser = String(f.smtpUser || f.from);
  const ADDR_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const userNote = boxUser.trim() && !ADDR_RE.test(boxUser.trim())
    ? 'El usuario no parece una dirección de correo (falta la @). La mayoría de servidores piden la dirección completa del buzón, p. ej. tu@tudominio.es.'
    : '';
  const pickPreset = (id: string): void => {
    const p = presetById(id);
    setF((o) => ({
      ...o,
      preset: id,
      smtpHost: p.smtp[0],
      smtpPort: p.smtp[1],
      inHost: o.inProto === 'pop3' ? p.pop3[0] : p.imap[0],
      inPort: o.inProto === 'pop3' ? p.pop3[1] : p.imap[1],
    }));
  };
  const pickProto = (proto: MailboxForm['inProto']): void => {
    const p = presetById(f.preset);
    setF((o) => ({ ...o, inProto: proto, inHost: proto === 'pop3' ? p.pop3[0] || o.inHost : proto === 'imap' ? p.imap[0] || o.inHost : o.inHost, inPort: proto === 'pop3' ? 995 : 993 }));
  };
  const runTest = async (): Promise<void> => {
    setBusy(true);
    setErr('');
    try {
      setTest(await testMailbox());
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const saveBox = async (): Promise<void> => {
    const user = (f.smtpUser || f.from).trim();
    const smtpPass = f.smtpPass.trim();
    const inUser = samePass ? user : (f.inUser || '').trim();
    const inPass = samePass ? smtpPass : f.inPass.trim();
    const form: MailboxForm = { ...f, smtpUser: user, smtpPass, inUser, inPass };
    setBusy(true);
    setErr('');
    setTest(null);
    const r = await saveMailbox(form);
    setBusy(false);
    if (!r.ok) {
      setErr(r.error || 'No se pudo guardar');
      return;
    }
    setF((o) => ({ ...o, smtpPass: '', inPass: '' }));
    toast('Correo conectado · probando…');
    await runTest();
  };
  const saveRs = async (): Promise<void> => {
    setBusy(true);
    setErr('');
    const r = await saveResend(rKey.trim(), rFrom.trim(), rName.trim());
    setBusy(false);
    if (!r.ok) {
      setErr(r.error || 'No se pudo guardar');
      return;
    }
    setRKey('');
    toast('Resend conectado');
  };
  const preset = presetById(f.preset);

  return (
    <div className="ms" role="region" aria-label="Conectar correo">
      <div className="ms-head">
        <div>
          <b>Conectar correo</b>
          <span>Envía desde tu dirección y recibe las respuestas en la bandeja.</span>
        </div>
        <button type="button" className="bx-act bx-act--icon" onClick={onClose} aria-label="Cerrar configuración de correo"><UiIcon name="x" size={14} /></button>
      </div>
      {!server ? (
        <p className="ms-warn"><UiIcon name="lock" size={14} /> SMTP, IMAP/POP3 y Resend necesitan el modo servidor (sesión con tu cuenta MiaLike): el navegador no puede abrir conexiones de correo ni guardar contraseñas de forma segura.</p>
      ) : null}
      <div className="ms-route">
        <span>Enviar emails por</span>
        <select className="input ms-select" value={rs.route} onChange={(e) => setPreferredRoute(e.target.value as typeof rs.route)} aria-label="Vía de envío de email">
          {ROUTE_ORDER.map((r) => (
            <option key={r} value={r} disabled={!rs.avail[r]}>{ROUTE_NAME[r]}{rs.avail[r] ? '' : ' · sin configurar'}</option>
          ))}
        </select>
      </div>
      <div className="ms-tabs" role="tablist" aria-label="Tipo de conexión">
        {([['buzon', 'Mi buzón (Gmail, Zoho…)'], ['resend', 'Resend'], ['otras', 'EmailJS · Webhook']] as Array<[Tab, string]>).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'is-on' : undefined} onClick={() => { setTab(id); setErr(''); }}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'buzon' ? (
        <div className="ms-body">
          <label className="ms-field ms-field--prov">
            <span>Proveedor</span>
            <select className="input" value={f.preset} onChange={(e) => pickPreset(e.target.value)}>
              {MAIL_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          </label>
          <p className="ms-note">{preset.note}</p>
          <div className="ms-grid">
            <label className="ms-field">
              <span>Tu email (remitente)</span>
              <input className="input" type="email" autoComplete="email" value={f.from} onChange={(e) => set('from', e.target.value.trim())} placeholder="tu@tudominio.es" />
            </label>
            <label className="ms-field">
              <span>Nombre visible</span>
              <input className="input" type="text" value={f.fromName} onChange={(e) => set('fromName', e.target.value)} placeholder="Agente · MiaLike" />
            </label>
            <label className="ms-field">
              <span>Usuario</span>
              <input className="input" type="text" autoComplete="username" value={f.smtpUser} onChange={(e) => set('smtpUser', e.target.value.trim())} placeholder={f.from || 'igual que el email'} />
            </label>
            <label className="ms-field">
              <span>Contraseña</span>
              <input className="input" type="password" autoComplete="new-password" value={f.smtpPass} onChange={(e) => set('smtpPass', e.target.value)} placeholder={rs.smtpReady ? 'Guardada · escríbela para cambiar' : 'Contraseña del buzón'} />
            </label>
          </div>
          {userNote ? <p className="ms-diag ms-diag--warn">{userNote}</p> : null}
          <div className="ms-in">
            <span>Recibir respuestas</span>
            <select className="input ms-select" value={f.inProto} onChange={(e) => pickProto(e.target.value as MailboxForm['inProto'])} aria-label="Protocolo de recepción">
              <option value="imap">IMAP (recomendado)</option>
              <option value="pop3">POP3</option>
              <option value="none">No recibir</option>
            </select>
            {f.inProto !== 'none' ? (
              <label className="ms-check">
                <input type="checkbox" checked={samePass} onChange={(e) => setSamePass(e.target.checked)} /> Mismo usuario y contraseña
              </label>
            ) : null}
          </div>
          {f.inProto !== 'none' && !samePass ? (
            <div className="ms-grid">
              <label className="ms-field">
                <span>Usuario de entrada</span>
                <input className="input" type="text" value={f.inUser} onChange={(e) => set('inUser', e.target.value.trim())} />
              </label>
              <label className="ms-field">
                <span>Contraseña de entrada</span>
                <input className="input" type="password" autoComplete="new-password" value={f.inPass} onChange={(e) => set('inPass', e.target.value)} />
              </label>
            </div>
          ) : null}
          <details className="ms-adv" open={f.preset === 'custom'}>
            <summary>Servidores y puertos</summary>
            <div className="ms-grid">
              <label className="ms-field">
                <span>SMTP (envío)</span>
                <input className="input" type="text" value={f.smtpHost} onChange={(e) => set('smtpHost', e.target.value.trim())} placeholder="smtp.tudominio.com" />
              </label>
              <label className="ms-field ms-field--port">
                <span>Puerto</span>
                <input className="input" type="number" value={f.smtpPort} onChange={(e) => set('smtpPort', Number(e.target.value) || 465)} />
              </label>
              {f.inProto !== 'none' ? (
                <>
                  <label className="ms-field">
                    <span>{f.inProto === 'imap' ? 'IMAP' : 'POP3'} (recepción)</span>
                    <input className="input" type="text" value={f.inHost} onChange={(e) => set('inHost', e.target.value.trim())} />
                  </label>
                  <label className="ms-field ms-field--port">
                    <span>Puerto</span>
                    <input className="input" type="number" value={f.inPort} onChange={(e) => set('inPort', Number(e.target.value) || 993)} />
                  </label>
                </>
              ) : null}
            </div>
          </details>
          <div className="ms-actions">
            <button type="button" className="btn btn-primary btn-mini" disabled={busy || !server} onClick={() => { void saveBox(); }}>
              <UiIcon name="plug" size={13} />{busy ? 'Conectando…' : 'Guardar y probar'}
            </button>
            {rs.smtpReady ? (
              <button type="button" className="btn btn-mini" disabled={busy} onClick={() => { void runTest(); }}>
                <UiIcon name="check" size={13} />Probar conexión
              </button>
            ) : null}
            <SyncMailButton />
          </div>
          {test ? (
            <div className="ms-test">
              {test.smtp ? (
                <>
                  <span className={test.smtp.ok ? 'is-ok' : 'is-err'}>{test.smtp.ok ? 'Envío SMTP correcto' : 'SMTP: ' + (test.smtp.error || 'error')}</span>
                  <Stages items={test.smtp.stages} />
                </>
              ) : null}
              {test.in ? (
                <>
                  <span className={test.in.ok ? 'is-ok' : 'is-err'}>{test.in.ok ? 'Buzón ' + String(test.in.proto || '').toUpperCase() + ' correcto' + (typeof test.in.count === 'number' ? ' · ' + test.in.count + ' mensajes' : '') : 'Entrada: ' + (test.in.error || 'error')}</span>
                  <Stages items={test.in.stages} />
                </>
              ) : null}
              {(() => {
                const h = mailboxAccessHint(boxUser, test);
                if (h === 'user') return <p className="ms-diag">El servidor rechazó el acceso al buzón. El usuario guardado no lleva @: las etapas de arriba fallan justo ahí. Ponlo como dirección completa y pulsa «Guardar y probar».</p>;
                if (h === 'pass') return <p className="ms-diag">El servidor rechazó el acceso: el par usuario + contraseña no encaja. Causas típicas: contraseña rotada en el panel del proveedor, bloqueo temporal por intentos fallidos previos (suele liberarse solo al cabo de unos minutos) o espacios al pegar la contraseña. Escríbela de nuevo y pulsa «Guardar y probar»; ojo: «Probar conexión» sin guardar prueba la contraseña YA guardada en el servidor.</p>;
                return null;
              })()}
            </div>
          ) : null}
        </div>
      ) : null}
      {tab === 'resend' ? (
        <div className="ms-body">
          <p className="ms-note">Resend envía desde tu dominio verificado (resend.com → Domains). La clave se guarda cifrada en el servidor.</p>
          <div className="ms-grid">
            <label className="ms-field">
              <span>API key</span>
              <input className="input" type="password" autoComplete="off" value={rKey} onChange={(e) => setRKey(e.target.value)} placeholder={hasResend ? 'Guardada · pega otra para cambiar' : 're_…'} />
            </label>
            <label className="ms-field">
              <span>Remitente</span>
              <input className="input" type="email" value={rFrom} onChange={(e) => setRFrom(e.target.value)} placeholder="hola@tudominio.es" />
            </label>
            <label className="ms-field">
              <span>Nombre visible</span>
              <input className="input" type="text" value={rName} onChange={(e) => setRName(e.target.value)} placeholder="MiaLike" />
            </label>
          </div>
          <div className="ms-actions">
            <button type="button" className="btn btn-primary btn-mini" disabled={busy || !server} onClick={() => { void saveRs(); }}>
              <UiIcon name="plug" size={13} />{busy ? 'Guardando…' : 'Guardar Resend'}
            </button>
            {rs.resendReady ? <span className="ms-ok"><UiIcon name="check" size={13} /> Listo para enviar</span> : null}
          </div>
        </div>
      ) : null}
      {tab === 'otras' ? (
        <div className="ms-body">
          <ul className="ms-list">
            <li><b>EmailJS</b><span className={rs.avail.emailjs ? 'is-ok' : ''}>{rs.avail.emailjs ? 'Conectado' : 'Sin configurar'}</span></li>
            <li><b>Webhook propio</b><span className={rs.avail.webhook ? 'is-ok' : ''}>{rs.avail.webhook ? 'Conectado' : 'Sin configurar'}</span></li>
          </ul>
          <button type="button" className="btn btn-mini" onClick={goConnect}><UiIcon name="settings" size={13} />Configurar en Conexiones</button>
        </div>
      ) : null}
      {err ? <p className="ms-err" role="alert">{err}</p> : null}
    </div>
  );
}

