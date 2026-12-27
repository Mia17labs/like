import { useState } from 'react';
import { useView } from '../../store/slices/view';

import { useAuto, setAutoSlice } from '../../store/slices/auto';
import { useUsers } from '../../store/slices/users';
import { useBiz } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { ComRows, AutoLogList } from './auto';
import { callHelpToggle } from './help';
import { UiIcon } from './ui-icons';
import { consensusOf } from '../../lib/iascore';
import { bizById } from '../intel/domain';
import { waRowLink, telHref } from '../comercial/wa';
import { openMailCompose } from '../comercial/mail-send';
import { saveBizEmailData } from '../comercial/crm-run';
import { emailFindNormalizeDomain } from '../intel/enrich';
import { runEmailFindData, type EmailFindOut } from '../intel/enrich-run';
import { safeCatch } from '../../lib/utils';
import { resolveAct } from '../../lib/events';

interface _MailHit { email?: unknown; confidence?: unknown }
export function pickBestMail(mails?: _MailHit[] | null): string | null {
  if (!Array.isArray(mails)) return null;
  let best: string | null = null;
  let bestC = -1;
  for (const m of mails) {
    if (!m || typeof m !== 'object') continue;
    const em = typeof m.email === 'string' ? m.email.trim() : '';
    if (!em || em.indexOf('@') < 1) continue;
    const rawC = typeof m.confidence === 'number' ? m.confidence : Number(String(m.confidence ?? '').replace('%', ''));
    const c = typeof rawC === 'number' && !isNaN(rawC) ? rawC : 0;
    if (c > bestC) { best = em; bestC = c; }
  }
  return best;
}

const STEP_DEFS = [
  { id: 'autoDoRadar', key: 'doRadar', label: 'Radar / capturar' },
  { id: 'autoDoProto', key: 'doProto', label: 'Prototipo + ADN' },
  { id: 'autoDoSend', key: 'doSend', label: 'Contactar + asignar comercial' },
];

const pilotBiz = (list: BizItem[]): BizItem[] =>
  list.filter((b) => {
    if (!b) return false;
    if (b.prototype) return true;
    const rec = (b as BizItem & { recPack?: string[] }).recPack;
    return Array.isArray(rec) && rec.length > 0;
  });

const RITMOS: Record<string, string> = { '30000': '30 s', '60000': '60 s', '120000': '2 min', '300000': '5 min' };
const CANALES: Record<string, string> = { wa: 'WhatsApp', email: 'Email', tg: 'Telegram', auto: 'Auto: WhatsApp → Email' };

function AutoBizRow({ b }: { b: BizItem }): React.JSX.Element {
  const nm = String(b.name || 'el negocio');
  const ia = consensusOf(b);
  const [busyMail, setBusyMail] = useState(false);
  const openFicha = (): void => {
    const biz = bizById(b.id);
    if (biz) {
      const f = resolveAct('openPlaceCard');
      if (typeof f === 'function') f(biz);
    }
  };
  const wa = waRowLink(b.phone, b.country || null, nm);
  const mailSafe = b.email ? String(b.email).replace(/[\s<>"']/g, '') : '';
  
  const [mailVer, setMailVer] = useState(0);
  void mailVer;
  const dom = (() => {
    try { return emailFindNormalizeDomain(String(b.website || '')) || ''; } catch { return ''; }
  })();
  const findMail = (): void => {
    if (busyMail || !dom || !b.id) return;
    setBusyMail(true);
    void (async (): Promise<void> => {
      try {
        const r: EmailFindOut = await runEmailFindData({ domain: dom, name: '', prov: 'auto' });
        if (r.ok) {
          const hit = pickBestMail((r.result as { emails?: _MailHit[] }).emails);
          if (hit && !b.email) saveBizEmailData(String(b.id), hit);
          setMailVer((v) => v + 1);
        }
      } catch (e) {
        safeCatch(e, 'auto-mail');
      }
      setBusyMail(false);
    })();
  };
  return (
    <div className="auto-biz" onClick={(e) => { if ((e.target as HTMLElement).closest('a,button,input,select,textarea')) return; openFicha(); }}>
<div className="auto-biz-main">
<b>{nm}</b>
<span className="dim small auto-biz-sub">
{b.city || ''}{b.country ? ' · ' + b.country : ''}
{b.prototype ? <span className="cl-fcha cl-fcha--mid">prototipo {b.prototype}</span> : null}
</span>
</div>
{ia ? <span className="pill pill-ia" title={'Consenso IA' + (ia.src ? ' (' + ia.src + ')' : '')}>{ia.n % 1 ? ia.n.toFixed(1) : ia.n}/100</span> : b.rating ? <span className="kan-rate" title="Rating real medido">{b.rating} ★</span> : null}
<div className="kan-ct" aria-label={'Acciones de ' + nm}>
<div className="ct-rail" role="group" aria-label={'Canales de contacto de ' + nm}>
{b.phone ? (
<a className="kan-ct-item kan-ct-tel" href={telHref(b.phone)} aria-label={'Llamar a ' + nm}>
<UiIcon name="phone" size={12} /><span className="kan-ct-mail">{b.phone}</span>
</a>
        ) : null}
{wa ? (
<a className="kan-ct-item kan-ct-wa" href={wa} target="_blank" rel="noopener noreferrer" title="WhatsApp (el número es un móvil real en su país; no verificado en la app)" aria-label={'WhatsApp a ' + nm}>
<UiIcon name="wa" size={12} />WhatsApp
</a>
        ) : null}
        {}
        {mailSafe ? (
<a className="kan-ct-item" href={'mailto:' + mailSafe} aria-label={'Escribir a ' + nm} title={mailSafe} onClick={(e) => { e.preventDefault(); openMailCompose(b, 'fila'); }}>
<UiIcon name="mail" size={12} /><span className="kan-ct-mail">{mailSafe}</span>
</a>
        ) : dom ? (
<button type="button" className="kan-ct-item" onClick={findMail} disabled={busyMail} aria-label={'Buscar mail de ' + nm + ' en su dominio ' + dom} title={'Busca el mail público del dominio ' + dom + ' (Hunter/Anymail en Conexiones)'}>
<UiIcon name="mail" size={12} />{busyMail ? 'Buscando…' : 'Buscar mail'}
</button>
        ) : null}
</div>
<button type="button" className="ct-ghost" onClick={openFicha} aria-label={'Abrir ficha de ' + nm} title="Abrir ficha">
<UiIcon name="info" size={13} />
</button>
</div>
</div>
  );
}

export function AutoView(): React.JSX.Element {
  const view = useView();
  const auto = useAuto();
  const users = useUsers();
  const biz = useBiz();
  const trabajados = pilotBiz(biz);
  const coms = users.filter((u) => u && u.active && (u.role === 'comercial' || u.role === 'agent')).map((u) => ({
name: u.name, zone: u.zone, phone: u.phone,
n: biz.filter((b) => b && b.ownerId === u.id).length,
  }));
  const ritmo = RITMOS[String(auto.interval ?? 60000)] || '60 s';
  const canal = CANALES[auto.channel || 'wa'] || 'WhatsApp';
  const logLen = (auto.log as Array<{ kind: string; ts: string; msg: string }> | undefined)?.length || 0;
  return (
    <section className={view === 'auto' ? 'view active' : 'view'} id="view-auto">
<div className="view-head">
<h2>
Autopilot{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="auto"
data-help-key="auto"
aria-label="Ayuda: Autopilot"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>
Ciclo profesional: <b>Radar → prototipo → contacto por mensaje</b> (WhatsApp / Email / Telegram) y
          asignación a un <b>comercial</b>.
        </p>
</div>
{}
<div className="ops-kpis">
<div className="pkpi">
<span className="pkpi-label">Leads</span>
<b id="autoCaptured">{auto.captured || 0}</b>
<em>capturados por el radar</em>
</div>
<div className="pkpi">
<span className="pkpi-label">Prototipos</span>
<b id="autoProtos">{auto.protos || 0}</b>
<em>asignados con el ADN</em>
</div>
<div className="pkpi">
<span className="pkpi-label">Contactos</span>
<b id="autoSent">{auto.sent || 0}</b>
<em>mensajes enviados</em>
</div>
<div className="pkpi">
<span className="pkpi-label">Ciclos</span>
<b id="autoCycles">{auto.cycles || 0}</b>
<em>rondas completadas</em>
</div>
</div>
<div className="grid g2 u-mb16">
<div className="card card-pad">
<div className="card-title">Estado del piloto</div>
<div className="card-sub">Cada ciclo puede capturar, prototipar y contactar: prioridad mensaje, sin llamada.</div>
<div className="ops-status" data-on={auto.on ? '1' : '0'}>
<i aria-hidden="true" />
<span>{auto.on ? 'Activo · cada ' + ritmo + ' · ' + canal : 'En pausa · cada ' + ritmo + ' · ' + canal}</span>
</div>
<div className="u-frow10-mb14">
<button type="button" className={'btn btn-primary' + (auto.on ? ' btn-danger' : '')} id="btnAutoToggle">
{auto.on ? 'Desactivar piloto' : 'Activar piloto'}
</button>
<button type="button" className="btn" id="btnCycleNow">
Ejecutar ciclo ahora
            </button>
</div>
<div className="prop-field">
<label htmlFor="autoChannel">Canal de contacto</label>
<select id="autoChannel" className="input" value={auto.channel || 'wa'} onChange={(e) => setAutoSlice({ channel: (e.target as HTMLSelectElement).value })}>
<option value="wa">WhatsApp (prioridad)</option>
<option value="email">Email (EmailJS si está)</option>
<option value="tg">Telegram</option>
<option value="auto">Auto: WA → Email</option>
</select>
</div>
<div className="micro-label">Pasos del ciclo</div>
<div className="ops-steps">
{STEP_DEFS.map((s, i) => (
              <label key={s.id} className="ops-step">
<span className="ops-step-n" aria-hidden="true">{i + 1}</span>
<span className="ops-step-t">{s.label}</span>
<input type="checkbox" id={s.id} checked={(auto)[s.key] !== false} onChange={(e) => setAutoSlice({ [s.key]: (e.target as HTMLInputElement).checked })} />
<span className="ops-step-sw" aria-hidden="true" />
</label>
            ))}
</div>
<div className="micro-label">Ritmo y límites</div>
<div className="prop-field">
<label htmlFor="autoInterval">Intervalo entre ciclos</label>
<select id="autoInterval" className="input" value={String(auto.interval ?? 60000)} onChange={(e) => setAutoSlice({ interval: parseInt((e.target as HTMLSelectElement).value, 10) })}>
<option value="30000">30 segundos</option>
<option value="60000">60 segundos</option>
<option value="120000">2 minutos</option>
<option value="300000">5 minutos</option>
</select>
</div>
<div className="prop-field ops-ranger">
<div className="ops-ranger-top">
<label htmlFor="autoThreshold">Reseñas mínimas para auto-piloto</label>
<span className="ops-ranger-val" id="thresholdVal">{auto.threshold ?? 70}</span>
</div>
<input type="range" className="range" id="autoThreshold" min="0" max="95" value={auto.threshold ?? 70} onChange={(e) => setAutoSlice({ threshold: parseInt((e.target as HTMLInputElement).value, 10) })} />
</div>
<div className="prop-field ops-ranger">
<div className="ops-ranger-top">
<label htmlFor="autoPerCycle">Contactos por ciclo</label>
<span className="ops-ranger-val" id="perCycleVal">{auto.perCycle ?? 5}</span>
</div>
<input type="range" className="range" id="autoPerCycle" min="1" max="20" value={auto.perCycle ?? 5} onChange={(e) => setAutoSlice({ perCycle: parseInt((e.target as HTMLInputElement).value, 10) })} />
</div>
</div>
<div className="card card-pad ops-col">
<div className="card-title">Negocios trabajados por el piloto</div>
<div className="card-sub">{trabajados.length ? 'Con prototipo o pack sugerido de la última pasada.' : (auto.cycles ? 'Ningún negocio con huella todavía: el radar necesita un ciclo con resultados.' : 'El piloto todavía no ha trabajado: lanza «Ejecutar ciclo ahora» o deja que el intervalo corra — aquí verán los negocios con su prototipo, su medición y su contacto real.')}</div>
{trabajados.length ? (
<div id="autoBizList">
{trabajados.slice(0, 12).map((b) => <AutoBizRow key={b.id} b={b} />)}
</div>
      ) : null}
<div className="micro-label">Comerciales activos</div>
<div className="card-sub">Asignación round-robin por zona.</div>
<div id="autoComerciales"><ComRows coms={coms} /></div>
</div>
</div>
<div className="card card-pad">
<div className="card-title">Registro del piloto</div>
<div className="card-sub">Cada contacto indica canal real y comercial asignado.</div>
<div className="log-scroll" id="autoLogBox">
{logLen ? <AutoLogList log={((auto.log as Array<{ kind: string; ts: string; msg: string }> | undefined) || []).map((l) => ({ kind: l.kind, ts: l.ts, msg: l.msg }))} /> : <p className="empty">Sin actividad todavía: cada ciclo del piloto dejará aquí su línea con canal real y comercial asignado.</p>}
</div>
</div>
</section>
  );
}
