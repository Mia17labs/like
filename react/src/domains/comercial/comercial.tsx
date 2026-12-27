import { crmSaveDetail } from './comercial-crm';
import { useState } from 'react';
import { copyPropChannel, markPropSent, registerLeadReply, svcClearFilters, toggleService } from './comercial-msg';
import { resolveAct } from '../../lib/events';
import { UiIcon } from '../sistema/ui-icons';
import type { ActName } from '../../lib/actNames';

export type SmsBindPair = [string, () => void];

function enrichBizGoogleUi(...a: unknown[]): unknown {
  try {
    const f = resolveAct('enrichBizGoogleUi');
    if (f) return f(...a);
  } catch { /* */ }
  return undefined;
}
function uiOpenmartEnrich(...a: unknown[]): unknown {
  try {
    const f = resolveAct('uiOpenmartEnrich');
    if (f) return f(...a);
  } catch { /* */ }
  return undefined;
}
function showDossierGoogle(...a: unknown[]): unknown {
  try {
    const f = resolveAct('showDossierGoogle');
    if (f) return f(...a);
  } catch { /* */ }
  return undefined;
}

function callSvcClear(): void {
svcClearFilters();
}

function callEnrich(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (f) f(...args);
  } catch {
    /* noop */
  }
}

function callProp(name: string, ...args: unknown[]): void {
  try {
    if (name === 'markPropSent') markPropSent(...args);
    else if (name === 'registerLeadReply') registerLeadReply();
    else if (name === 'copyPropChannel') copyPropChannel(...args);
  } catch {
    /* noop */
  }
}

function callSvcToggle(id: string): void {
toggleService(id);
}

export interface CrmBiz {
id: string;
name?: string;
phone?: string;
email?: string;
website?: string;
notes?: string;
}

export function CrmDetail({ b }: { b: CrmBiz }): React.JSX.Element {

  const [phone, setPhone] = useState(b.phone || '');
  const [email, setEmail] = useState(b.email || '');
  const [website, setWebsite] = useState(b.website || '');
  const [notes, setNotes] = useState(b.notes || '');

  const saveDetail = () => {
crmSaveDetail(b.id, { 
phone: phone.trim(), 
email: email.trim(), 
website: website.trim(), 
notes: notes.trim() 
    });
    try {
window.dispatchEvent(new CustomEvent('mialike:biz-changed'));
    } catch {
      /* noop */
    }
  };

  return (
    <>
<div className="card-title">{b.name}</div>
<div className="grid g2">
<div className="prop-field">
<label htmlFor="crmEdPhone">Phone</label>
<input className="input" id="crmEdPhone" value={phone} onChange={(e) => setPhone(e.target.value)} />
</div>
<div className="prop-field">
<label htmlFor="crmEdEmail">Email</label>
<input className="input" id="crmEdEmail" value={email} onChange={(e) => setEmail(e.target.value)} />
</div>
<div className="prop-field">
<label htmlFor="crmEdWeb">Website</label>
<input className="input" id="crmEdWeb" value={website} onChange={(e) => setWebsite(e.target.value)} />
</div>
<div className="prop-field">
<label htmlFor="crmEdNotes">Notes</label>
<input className="input" id="crmEdNotes" value={notes} onChange={(e) => setNotes(e.target.value)} />
</div>
</div>
<div className="u-mt10-frow8w">
<button type="button" className="btn btn-primary" data-arg={b.id} onClick={saveDetail}>
Save
        </button>

<button type="button" className="btn" data-arg={b.id} onClick={() => enrichBizGoogleUi(b.id)} title="Place Details + foto fachada + Street View + PageSpeed">
Enriquecer con Google
        </button>
<button type="button" className="btn" data-arg={b.id} onClick={() => uiOpenmartEnrich(b.id)} title="Openmart: email / teléfono / decisor verificados por place_id">
Enriquecer con Openmart
        </button>
<button type="button" className="btn" data-arg={b.id} onClick={() => showDossierGoogle(b.id)} title="Expediente de inteligencia con huecos y ángulo de venta">
Dossier
        </button>
<button type="button" className="btn btn-mini" data-arg="crmDetail" onClick={() => callEnrich('hideElById', 'crmDetail')}>
Close
        </button>
</div>
</>
  );
}

export interface FollowData {
st: string;
days: number | null;
tip: string;
}

const FOLLOW_TONE: Record<string, string> = { 'Sin contactar': 'idle', 'Respondió': 'ok', 'Esperando respuesta': 'warn', 'Abierto · sin confirmar': 'warn', 'Enviada': 'info' };

export function Followup({ d }: { d: FollowData }): React.JSX.Element {
  return (
    <div className="prop-follow-card" data-tone={FOLLOW_TONE[d.st] || 'idle'}>
<div className="prop-follow-row">
<span className="prop-follow-st"><span className="prop-follow-dot" aria-hidden="true"></span>{d.st}</span>
{d.days !== null ? <span className="prop-follow-days">Último envío · hace {d.days}d</span> : null}
</div>
<p className="prop-follow-tip">{d.tip}</p>
<div className="prop-follow-actions" role="group" aria-label="Seguimiento">
<button type="button" className="fu-act" data-arg="WhatsApp" onClick={() => callProp('markPropSent', 'WhatsApp')}>
<UiIcon name="check" size={14} />Marcar enviado
        </button>
<button type="button" className="fu-act" onClick={() => callProp('registerLeadReply')}>
<UiIcon name="inbox" size={14} />Registrar respuesta
        </button>
<span className="fu-sep" aria-hidden="true"></span>
<button type="button" className="fu-act fu-act--icon" data-arg="wa" onClick={() => callProp('copyPropChannel', 'wa')} aria-label="Copiar texto para WhatsApp" title="Copiar texto para WhatsApp">
<UiIcon name="wa" size={15} />
        </button>
<button type="button" className="fu-act fu-act--icon" data-arg="mail" onClick={() => callProp('copyPropChannel', 'mail')} aria-label="Copiar texto para email" title="Copiar texto para email">
<UiIcon name="mail" size={15} />
        </button>
</div>
</div>
  );
}

export interface SvcChip {
id: string;
label: string;
}

export function SvcChips({ chips }: { chips: SvcChip[] }): React.JSX.Element {
  return (
    <>
{chips.map((c) => (
        <span key={c.id} className="chip">
{c.label} <button data-arg={c.id} onClick={() => callSvcToggle(c.id)} aria-label="Quitar servicio">×</button>
</span>
      ))}
</>
  );
}

export interface WebCardData {
mode: 'ready';
company: string;
tagline: string;
checked: boolean;
bizId: string;
}

export interface WebCardEmpty {
mode: 'empty';
bizId: string;
}

export function WebCard({ d }: { d: WebCardData | WebCardEmpty }): React.JSX.Element {
  if (d.mode === 'empty') {
    return (
      <>
<label>Web generada</label>
<div className="prop-web-card">
<div className="pw-info">
<b>Sin prototipo todavía</b>
<span>Genera la web en el módulo Webs para adjuntarla.</span>
</div>
<button type="button" className="btn btn-mini btn-primary" data-act="goWebsFor" data-arg={d.bizId}>
Generar ahora
          </button>
</div>
</>
    );
  }
  return (
    <>
<label>Web generada</label>
<div className="prop-web-card">
<div className="pw-info">
<b>Prototipo listo · {d.company || ''}</b>
<span>{d.tagline || ''}</span>
</div>
<label className="pw-check">
<input type="checkbox" id="propIncludeWeb" defaultChecked={d.checked} /> Adjuntar en la propuesta
        </label>
<button type="button" className="btn btn-mini" data-act="openWebPreview" data-arg={d.bizId}>
Previsualizar
        </button>
</div>
</>
  );
}

export interface CampType {
id: string;
name: string;
platform: string;
desc: string;
steps: string[];
logo: string;
}

export function CampCatalog({ list, onPick }: { list: CampType[]; onPick?: (id: string) => void }): React.JSX.Element {
  if (!list.length) {
    return <p className="empty">Sin campañas en este filtro.</p>;
  }
  return (
    <>
{list.map((c) => (
        <div key={c.id} className="camp-type-card" data-camp-pick={c.id} onClick={onPick ? () => onPick(c.id) : undefined}>
<div className="camp-type-top">
<img className="camp-type-logo" src={c.logo} width="28" height="28" alt="" loading="lazy" data-hide-on-error />
<div>
<b>{c.name}</b>
<em>{c.platform}</em>
</div>
</div>
<p>{c.desc}</p>
<ol className="camp-steps">
{c.steps.slice(0, 4).map((s, i) => (
              <li key={i}>{s}</li>
            ))}
</ol>
<button type="button" className="btn btn-mini btn-primary" data-camp-pick={c.id} aria-label={'Usar esta: ' + c.name}>
Usar esta
          </button>
</div>
      ))}
</>
  );
}

export function CampTypeOptions({ list }: { list: { id: string; name: string }[] }): React.JSX.Element {
  return (
    <>
{list.map((c) => (
        <option key={c.id} value={c.id}>
{c.name}
</option>
      ))}
</>
  );
}

export interface CampItem {
id: string;
title: string;
typeName: string;
platform: string;
bizName: string | undefined;
budget: number;
days: number;
status: string;
plan: string;
}

export function CampList({ list, onStatus, onOpen, onDelete }: {
list: CampItem[];
onStatus?: (id: string, st: string) => void;
onOpen?: (id: string) => void;
onDelete?: (id: string) => void;
}): React.JSX.Element {
  if (!list.length) {
    return <p className="empty">Aún no hay campañas. Elige un tipo del catálogo y pulsa Crear.</p>;
  }
  return (
    <>
{list.map((c) => (
        <div key={c.id} className="camp-item">
<div className="camp-item-main">
<b>{c.title}</b>
<span>{c.platform}{c.bizName ? ' · ' + c.bizName : ''}{' · ' + String(c.budget || 0) + '€ · ' + String(c.days || 0) + 'd'}</span>
<span className={'chip camp-st-' + c.status}>{c.status}</span>
</div>
<div className="camp-item-actions">
<button type="button" className="btn btn-mini" data-args={'["' + c.id + '","activa"]'} onClick={onStatus ? () => onStatus(c.id, 'activa') : undefined}>
Activa
            </button>
<button type="button" className="btn btn-mini" data-args={'["' + c.id + '","pausada"]'} onClick={onStatus ? () => onStatus(c.id, 'pausada') : undefined}>
Pausar
            </button>
<button type="button" className="btn btn-mini" data-arg={c.id} onClick={onOpen ? () => onOpen(c.id) : undefined}>
Abrir plataforma
            </button>
<button type="button" className="btn btn-mini" data-arg={c.id} onClick={onDelete ? () => onDelete(c.id) : undefined}>
Eliminar
            </button>
</div>
{c.plan ? <pre className="camp-plan">{c.plan.slice(0, 1200)}</pre> : null}
</div>
      ))}
</>
  );
}

export type CampPlanState = { kind: 'loading' } | { kind: 'plan'; plan: string } | { kind: 'error'; message: string };

export function CampPlan({ state }: { state: CampPlanState }): React.JSX.Element {
  if (state.kind === 'loading') {
    return <span className="dim">Generando plan con IA…</span>;
  }
  if (state.kind === 'error') {
    return <span className="dim">Error IA: {state.message}. Revisa Conexiones / modelo.</span>;
  }
  return (
    <>
<b>Plan IA</b>
<pre className="camp-plan">{state.plan.slice(0, 4000)}</pre>
</>
  );
}

export interface SmsOrder {
phonenumber?: string;
number?: string;
service?: string;
country?: string;
status?: string | number;
sms?: string;
code?: string;
full_code?: string;
order_id?: string;
orderid?: string;
}

export function SmsOrders({ list, statusLabel }: { list: SmsOrder[]; statusLabel: (st: string | number | undefined) => string }): React.JSX.Element {
  if (!list.length) {
    return <p className="empty">Sin pedidos todavía.</p>;
  }
  return (
    <>
{list.map((o, i) => {
        const code = o.sms || o.code || o.full_code || '';
        const done = String(o.status) === '3' || o.status === 3;
        const oid = o.order_id || o.orderid || '';
        return (
          <div key={i} className={'sms-order' + (done ? ' done' : '')}>
<div><b>{o.phonenumber || o.number || '—'}</b> · {o.service || ''} · {o.country || ''}</div>
<div className="sms-order-meta">
<span className="chip">{statusLabel(o.status)}</span>
{code && code !== '0' ? <span className="sms-code">{String(code)}</span> : null}
<span className="dim small">ID {oid}</span>
</div>
<div className="sms-order-actions">
<button type="button" className="btn btn-mini" data-act="smsCheck" data-arg={oid}>
Comprobar SMS
              </button>
<button type="button" className="btn btn-mini" data-act="smsCancel" data-arg={oid}>
Cancelar
              </button>
</div>
</div>
        );
      })}
</>
  );
}

export function SmsBalance({ balance }: { balance: number | string | null }): React.JSX.Element {
  if (balance != null) {
    return (
      <>
<b>Saldo:</b> ${balance}
</>
    );
  }
  return <>Saldo: — (guarda la key)</>;
}

export function SmsCountries({ list }: { list: { id: string; name: string; short: string }[] }): React.JSX.Element {
  return (
    <>
{list.map((c) => (
        <option key={c.id} value={c.id}>
{c.name}
{c.short ? ' (' + c.short + ')' : null}
</option>
      ))}
</>
  );
}

export function SmsServices({ list }: { list: string[] }): React.JSX.Element {
  return (
    <>
{list.slice(0, 400).map((s, i) => (
        <option key={i} value={s} />
      ))}
</>
  );
}

export interface DelivStep {
id: string;
label: string;
on: boolean;
bizId: string;
}

export function DeliveryPanel({ name, done, total, pct, steps }: { name: string; done: number; total: number; pct: number; steps: DelivStep[] }): React.JSX.Element {
  return (
    <>
<div className="deliv-head">
<b>Entrega · {name}</b>
<span className="chip">
{done}/{total} · {pct}%
        </span>
</div>
<div className="deliv-bar">
<i data-dyn={'width:' + pct + '%'}></i>
</div>
<ul className="deliv-list">
{steps.map((s) => (
          <li key={s.id} className={s.on ? 'on' : ''}>
<label>
<input type="checkbox" defaultChecked={s.on} data-change-act="deliveryToggleFromEl" data-args={JSON.stringify([s.bizId, s.id])} /> {s.label}
</label>
</li>
        ))}
</ul>
</>
  );
}

export function DeliveryEmpty(): React.JSX.Element {
  return <p className="empty">Elige un cliente ganado o en entrega.</p>;
}

export interface DelivBizOpt {
id: string;
name: string;
}

export function DeliveryBizOptions({ opts }: { opts: DelivBizOpt[] }): React.JSX.Element {
  if (!opts.length) {
    return (
      <>
<option value="">Sin clientes ganados</option>
</>
    );
  }
  return (
    <>
{opts.map((b) => (
        <option key={b.id} value={b.id}>
{b.name}
</option>
      ))}
</>
  );
}

export interface SvcChipF {
cat: string;
label: string;
count: number;
checked: boolean;
}

export function SvcFilters({ chips, onPick }: { chips: SvcChipF[]; onPick?: (cat: string) => void }): React.JSX.Element {
  return (
    <>
{chips.map((c) => (
        <label key={c.cat} className="chk">
<input type="radio" name="svcCat" value={c.cat} data-svc-cat={c.cat} checked={c.checked} onChange={() => onPick ? onPick(c.cat) : undefined} />
<span>
{c.label} <em>{c.count}</em>
</span>
</label>
      ))}
</>
  );
}

export interface SvcItem {
id: string;
name: string;
cat: string;
desc: string;
setup: string;
mrr: string;
on: boolean;
buildable: boolean;
}

export interface SvcGroup {
cat: string;
title: string;
sub: string;
items: SvcItem[];
}

export function SvcCatalog({ groups }: { groups: SvcGroup[] }): React.JSX.Element {
  return (
    <>
{groups.map((g) => (
        <div key={g.cat} className="svc-cat-block" data-cat={g.cat}>
<div className="svc-cat-head">
<div>
<b>{g.title}</b>
<span>{g.sub}</span>
</div>
<em>{g.items.length}</em>
</div>
<div className="svc-grid">
{g.items.map((s) => (
              <div key={s.id} className={'svc-card' + (s.on ? ' on' : '') + (s.buildable ? ' buildable' : '')} data-cat={s.cat}>
<div className="svc-top" data-arg={s.id} onClick={() => callSvcToggle(s.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); callSvcToggle(s.id); } }} role="button" tabIndex={0}>
<b>{s.name}</b>
{}
{s.mrr === 'Pago único' ? null : <span className="svc-cat">{s.cat}</span>}
</div>
<p data-arg={s.id} onClick={() => callSvcToggle(s.id)}>{s.desc}</p>
<div className="svc-prices" data-arg={s.id} onClick={() => callSvcToggle(s.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); callSvcToggle(s.id); } }} role="button" tabIndex={0}>
{s.setup ? <span className="chip">{s.setup}</span> : null}
<span className="chip">{s.mrr}</span>
</div>
{s.buildable ? (
                  <button type="button" className="btn btn-mini btn-primary svc-build" data-act="openTaller" data-arg={s.id} data-stop>
Construir
                  </button>
                ) : null}
</div>
            ))}
</div>
</div>
      ))}
</>
  );
}

export interface PackRow {
id: string;
name: string;
price: string;
}

export function PackList({ rows, emptyInner }: { rows: PackRow[]; emptyInner: string }): React.JSX.Element {
  if (!rows.length) {
    return <p className="empty">{emptyInner}</p>;
  }
  return (
    <>
{rows.map((r) => (
        <div key={r.id} className="pack-row">
<b>{r.name}</b>
<span className="chip">{r.price}</span>
<button className="pack-x" data-arg={r.id} onClick={() => callSvcToggle(r.id)}>
×
          </button>
</div>
      ))}
</>
  );
}

export function SvcEmpty({ kind }: { kind: 'disabled' | 'filtered' }): React.JSX.Element {
  if (kind === 'disabled') {
    return <p className="empty">El administrador ha desactivado todos los servicios del catálogo.</p>;
  }
  return (
    <p className="empty">
Ningún servicio con estos filtros. <button type="button" className="btn btn-mini" onClick={() => callSvcClear()}>Limpiar</button>
</p>
  );
}

export function PropEmpty(): React.JSX.Element {
  return <p className="empty">Elige un negocio.</p>;
}

export * from './comercial-pipe';
export * from './comercial-base';
export * from './comercial-crm';
export * from './comercial-prop';
export * from './comercial-msg';
export * from './comercial-sms';
