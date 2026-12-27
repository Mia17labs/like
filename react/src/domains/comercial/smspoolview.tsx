import { useEffect, useRef } from 'react';
import { useView } from '../../store/slices/view';

import { useSmspool, getSmspool } from '../../store/slices/smspool';

import { useSmsLogView } from '../../store/slices/misc';
import { LogRow } from '../sistema/misc';
function smsRows(v: unknown): { time: string; msg: string; cls: string }[] {
  if (!Array.isArray(v)) return [];
  const out: { time: string; msg: string; cls: string }[] = [];
  for (const r of v) {
    if (!r || typeof r !== 'object') continue;
    const m = r as { time?: unknown; msg?: unknown; cls?: unknown };
out.push({ time: typeof m.time === 'string' ? m.time : '', msg: typeof m.msg === 'string' ? m.msg : '', cls: typeof m.cls === 'string' ? m.cls : '' });
  }
  return out;
}
import type { SmsCountry } from '../../store/slices/smspool';
import { SmsBalance, SmsCountries, SmsServices, SmsOrders } from './comercial';
import { smsStatusLabel } from './sms';
import { callHelpToggle } from '../sistema/help';

export function SmspoolView(): React.JSX.Element {
  const view = useView();
  const smspool = useSmspool();

  const smsLog = smsRows(useSmsLogView()).slice().reverse();
  const keyRef = useRef<HTMLInputElement | null>(null);
useEffect(() => {
    if (view === 'smspool' && keyRef.current && !keyRef.current.value) {
keyRef.current.value = getSmspool().key || '';
    }
  }, [view]);
  const countries = (smspool.countries || []).map((c) => {
    const o = ((c && typeof c === 'object') ? c : {}) as SmsCountry;
    const id = String(o.ID || o.id || o.short_name || o.name || c);
    const name = String(o.name || o.short_name || id);
    return { id: id, name: name, short: String(o.short_name || '') };
  });
  const services = (smspool.services || []).map((s) => String(s.name || s.ID || s.id || ''));
  return (
    <section className={view === 'smspool' ? 'view active' : 'view'} id="view-smspool">
<div className="view-head">
<h2>
SMS / SMSPool{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="smspool"
data-help-key="smspool"
aria-label="Ayuda: SMSPool"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>
Números temporales para verificación de cuentas (Meta, Google, TikTok…). Complementa el <b>SMM Panel</b>:
          mismo bloque de canales.
        </p>
</div>

<div className="sms-steps card card-pad u-mb16">
<div className="card-title">Cómo usarlo (3 pasos)</div>
<ol className="guide-ol">
<li>
Entra en{' '}
<a href="https://www.smspool.net/my/settings" target="_blank" rel="noopener">
smspool.net → Settings
            </a>{' '}
y copia tu <b>API key</b>.
          </li>
<li>
Pégala abajo y pulsa <b>Guardar y ver saldo</b>.
          </li>
<li>
Elige país + servicio → <b>Pedir número</b> → espera el código (se actualiza solo).
          </li>
</ol>
</div>

<div className="grid g2 u-mb16">
<div className="card card-pad">
<div className="card-title">1 · Tu API key</div>
<div className="prop-field">
<label htmlFor="smsKey">API key SMSPool</label>
<input
type="password"
id="smsKey"
className="input"
placeholder="Clave de 32 caracteres"
autoComplete="off"
aria-label="Clave de 32 caracteres"
ref={keyRef}
            />
</div>
<div className="u-row">
<button type="button" className="btn btn-primary" id="btnSmsSave">
Guardar y ver saldo
            </button>
<button type="button" className="btn" id="btnSmsBal">
Actualizar saldo
            </button>
<a className="btn" href="https://www.smspool.net/" target="_blank" rel="noopener">
Abrir SMSPool ↗
            </a>
</div>
<div id="smsBalBox" className="sms-bal u-mt14">
<SmsBalance balance={smspool.balance} />
</div>
</div>
<div className="card card-pad">
<div className="card-title">2 · Pedir un número</div>
<div className="prop-field">
<label htmlFor="smsCountry">País</label>
<select id="smsCountry" className="input" defaultValue="">
{!countries.length ? <option value="">Carga países…</option> : null}
<SmsCountries list={countries} />
</select>
</div>
<div className="prop-field">
<label htmlFor="smsService">Servicio (app a verificar)</label>
<input
type="text"
id="smsService"
className="input"
list="smsServiceList"
placeholder="Ej: Discord, Telegram, Google, Instagram"
aria-label="Ej: Discord, Telegram, Google, Instagram"
            />
<datalist id="smsServiceList"><SmsServices list={services} /></datalist>
</div>
<div className="prop-field">
<label htmlFor="smsMaxPrice">Precio máximo (opcional, USD)</label>
<input
type="number"
id="smsMaxPrice"
className="input"
step="0.01"
min="0"
placeholder="Ej: 0.50"
aria-label="Ej: 0.50"
            />
</div>
<button type="button" className="btn btn-primary u-w100" id="btnSmsOrder">
Pedir número
          </button>
<p className="dim small u-mt10-lh15">
Si falla por CORS en local, la app intentará el modo compatible. En producción con backend no hace falta.
          </p>
</div>
</div>

<div className="card card-pad u-mb16">
<div className="card-title">3 · Pedidos activos</div>
<div className="card-sub">Estado: pendiente → completado (código listo). Puedes cancelar si no llega SMS.</div>
<div id="smsOrders"><SmsOrders list={smspool.orders || []} statusLabel={smsStatusLabel} /></div>
<div className="u-mt10-frow8">
<button type="button" className="btn" id="btnSmsRefresh">
Actualizar pedidos
          </button>
<button type="button" className="btn" id="btnSmsLoadCountries">
Recargar países
          </button>
</div>
</div>

<div className="card card-pad">
<div className="card-title">Registro</div>
<div className="log-scroll u-maxh180" id="smsLog">
{smsLog.map((r, i) => (
            <div key={i} className={r.cls || undefined}>
<LogRow time={r.time} msg={r.msg} />
</div>
          ))}
</div>
</div>
</section>
  );
}
