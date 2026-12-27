import { safeSrc, safeUrl } from '../../lib/dom';
import { supabaseReady as _sbReady } from '../../lib/supabase';
import { DsIcon, BrandSvg } from './icons';
import { resolveAct } from '../../lib/events';
import { miaHarness } from '../../core/harness';
import { bizById as _bizById } from '../intel/domain';

function toggleService(...a: unknown[]): unknown {
  try {

    const f = resolveAct('toggleService');
    if (typeof f === 'function') return f(...a);
  } catch { /* sin comercial: noop */ }
  return undefined;
}
function callSvcToggle(id: string): void {
toggleService(id);
}

function callSellAll(on: boolean): void {
  try {

    const f = resolveAct('setAllComercialesSell');
    if (typeof f === 'function') f(on);
  } catch {
    /* noop */
  }
}

function callLogout(): void {

  try {
miaHarness()?.doLogout?.();
  } catch {
    /* noop */
  }
}
function attrUrl(escaped: string): string {
  return String(escaped)
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

export interface AppSnap {
title?: string;
source?: string;
packId?: string;
plain?: string;
html?: string;
at?: number;
}

export interface AppItem {
id: string;
name: string;
desc: string;
use: string;
open: string;
color: string;
icon: string;
logoSrc: string;
exportable: boolean;
}

export function AppsPreview({ snap }: { snap: AppSnap | null }): React.JSX.Element {
  if (!(snap && (snap.plain || snap.html))) {
    return <p className="empty">Aún no hay entregable. Genera un pack en <b>Taller</b> o una web/foto.</p>;
  }
  const plain = snap.plain || '';
  return (
    <div className="apps-export-card">
<b>{snap.title || 'Entregable'}</b>
<span className="dim small">{(snap.source || '') + ' · ' + (snap.packId || '')}</span>
<pre className="apps-export-pre">{plain.slice(0, 600)}{plain.length > 600 ? '…' : ''}</pre>
</div>
  );
}

const EXPORT_ACTIONS: { act: string; arg: string; label: string; primary?: boolean }[] = [
  { act: 'tallerExportApp', arg: 'whatsapp', label: 'WhatsApp', primary: true },
  { act: 'tallerExportApp', arg: 'canva', label: 'Canva (brief)' },
  { act: 'tallerExportApp', arg: 'drive', label: 'Descargar + Drive' },
  { act: 'tallerExportApp', arg: 'gmail', label: 'Gmail' },
  { act: 'tallerCopyPlain', arg: '', label: 'Copiar texto' },
  { act: 'tallerDownloadHTML', arg: '', label: 'HTML' },
  { act: 'tallerExportPDF', arg: '', label: 'PDF' },
];

export function AppsActions({ hasSnap }: { hasSnap: boolean }): React.JSX.Element {
  if (!hasSnap) return <></>;
  return (
    <>
{EXPORT_ACTIONS.map((a, i) =>
a.arg ? (
          <button key={i} type="button" className={'btn btn-mini' + (a.primary ? ' btn-primary' : '')} data-act={a.act} data-arg={a.arg}>
{a.label}
</button>
        ) : (
          <button key={i} type="button" className={'btn btn-mini' + (a.primary ? ' btn-primary' : '')} data-act={a.act}>
{a.label}
</button>
        ),
      )}
</>
  );
}
export interface DsData {
accent: string;
icon: string;
title: string;
cat: string;
skillName: string;
tools: string;
}

export function DsChip({ d }: { d: DsData }): React.JSX.Element {
  return (
    <div className="ds-chip" data-dyn={'--pack-accent:' + d.accent}>
<span className="ds-chip-ico"><DsIcon name={d.icon} /></span>
<div>
<b>{d.title}</b>
<span>{d.cat}{d.skillName ? ' · ' + d.skillName : ''}</span>
<span className="dim small u-block-mt2">{d.tools}</span>
</div>
</div>
  );
}

export function AppsGrid({ apps }: { apps: AppItem[] }): React.JSX.Element {
  return (
    <>
{apps.map((app) => (
        <div key={app.id} className="app-card app-launch">
<div className="app-card-body">
<div className="app-card-head">
{app.logoSrc ? (
                <>
<img className="app-logo" src={safeSrc(app.logoSrc) || undefined} alt={app.name} loading="lazy" data-img-fallback data-fallback-next data-brand={app.id} />
<div className="app-icon" hidden>{app.icon}</div>
</>
              ) : (
                <div className="app-icon">{app.icon}</div>
              )}
<div>
<h4>{app.name}</h4>
<span className="app-status on">Externa</span>
</div>
</div>
<p className="app-desc">{app.desc}</p>
<p className="app-use dim small">{app.use || ''}</p>
</div>
<div className="app-card-actions">
<a className="btn btn-primary btn-mini" href={attrUrl(safeUrl(app.open || '#'))} target="_blank" rel="noopener">
Abrir
            </a>
{app.exportable ? (
              <button type="button" className="btn btn-mini" data-act="appsOpenWithExport" data-arg={app.id}>
Abrir + llevar texto
              </button>
            ) : null}
</div>
</div>
      ))}
</>
  );
}

export interface BizOption {
id: string | undefined;
name: string | undefined;
reviews: number;
}

export function BizOptions({ list }: { list: BizOption[] }): React.JSX.Element {
  if (!list.length) {
    return <option value="">No businesses</option>;
  }
  return (
    <>
{list.map((b) => (
        <option key={b.id} value={b.id}>
{b.name + (b.reviews ? ' · ' + b.reviews + ' reseñas' : '')}
</option>
      ))}
</>
  );
}

export interface Dna {
company?: string;
model?: string;
skill?: string;
colors?: string[];
font?: string;
tone?: string;
tagline?: string;
}

function swColor(c: string): string {
  return String(c).replace(/[^#0-9a-fA-F]/g, '').slice(0, 9);
}

export function IdentityDna({ dna }: { dna: Dna }): React.JSX.Element {
  return (
    <>
{dna.company ? (
        <div className="dna-block u-gridcol-full">
<b>Generado con</b> <span className="dim">{(dna.company || '') + ' · ' + (dna.model || '')}</span>
{dna.skill ? (
            <>
{' '}
<span className="skill-line">{dna.skill}</span>
</>
          ) : null}
</div>
      ) : null}
<div className="dna-block">
<b>Paleta</b>
<div className="swatches">
{(dna.colors || []).map((c, i) => (
            <i key={i} data-dyn={'background:' + swColor(c)}></i>
          ))}
</div>
</div>
<div className="dna-block">
<b>Tipografía</b>
<span className="dim">{dna.font}</span>
</div>
<div className="dna-block">
<b>Tono</b>
<span className="dim">{dna.tone}</span>
</div>
<div className="dna-block">
<b>Claim</b>
<span className="dim">{dna.tagline}</span>
</div>
</>
  );
}

export interface UpsellRow {
name: string;
desc: string;
price: string;
svcId: string;
inPack: boolean;
}

export function UpsellList({ rows, emptyInner }: { rows: UpsellRow[] | null; emptyInner: string }): React.JSX.Element {
  if (!rows) {
    return <p className="empty">{emptyInner}</p>;
  }
  return (
    <>
{rows.map((r, i) => (
        <div key={i} className="up-row">
<div className="up-main">
<b>{r.name}</b>
<span>{r.desc}</span>
</div>
<span className="chip">{r.price}</span>
<button className="btn btn-mini" data-arg={r.svcId} onClick={() => callSvcToggle(r.svcId)}>
{r.inPack ? 'Quitar' : 'Añadir'}
</button>
</div>
      ))}
</>
  );
}

export interface LecturaData {
n: number;
won: number;
mrr: string;
packN: number;
}

export function Lectura({ d }: { d: LecturaData }): React.JSX.Element {
  return (
    <>
<div className="lect-item"><span>Negocios en cartera</span><b>{d.n}</b></div>
<div className="lect-item"><span>Clientes ganados</span><b>{d.won}</b></div>
<div className="lect-item"><span>MRR contratado (ganado)</span><b>{d.mrr}</b></div>
<div className="lect-item"><span>Servicios en el pack actual</span><b>{d.packN}</b></div>
</>
  );
}

export interface ChipUser {
name?: string;
logoDataUrl?: string;
}

export function UserChip({ u }: { u: ChipUser }): React.JSX.Element {
  const logo = u.logoDataUrl || '';
  const initials = String(u.name || 'U').split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
  return (
    <div className="user-chip sf-user">
<span className="sf-avatar" aria-hidden="true">{/^data:image\//i.test(logo) ? <img src={logo} alt="" width="26" height="26" /> : initials}</span>
<b title={u.name}>{u.name}</b>
<button type="button" className="sf-logout" onClick={() => callLogout()} title="Cerrar sesión" aria-label="Cerrar sesión">
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2v8" /><path d="M6.3 6.3a8 8 0 1 0 11.4 0" /></svg>
</button>
</div>
  );
}

export interface AdminUserRow {
id: string | undefined;
name: string | undefined;
email: string | undefined;
phone: string | undefined;
zone: string | undefined;
notes: string | undefined;
role: string | undefined;
roleOpts: { v: string; label: string }[];
wm: string;
active: boolean;
me: boolean;
leads: number;
deletable: boolean;
}

export interface UsersAdminData {
gate: boolean;
rows: AdminUserRow[];
stats: { n: number; com: number; sell: number; act: number };
}

export function UsersAdmin({ d }: { d: UsersAdminData }): React.JSX.Element {
  if (d.gate) {
    return <p className="empty">Solo el administrador puede gestionar usuarios.</p>;
  }
  return (
    <>
<div className="users-bulk card card-pad u-mb12">
<b>Modo Solo vender</b>
<p className="dim small">Solo el admin asigna el modo. Los comerciales no pueden salir del modo que les marques.</p>
<div className="u-row-mt8">
<button type="button" className="btn btn-mini btn-primary" data-arg="true" onClick={() => callSellAll(true)}>
Todos los comerciales → Solo vender
          </button>
<button type="button" className="btn btn-mini" data-arg="false" onClick={() => callSellAll(false)}>
Todos los comerciales → Completo
          </button>
</div>
</div>
{d.rows.length ? (
        <>
{d.rows.map((u) => (
            <div key={u.id} className={'user-row' + (u.active ? '' : ' dim')}>
<div className="user-main">
<b>{u.name}{u.me ? ' · tú' : ''}</b>
<span>{u.email}{u.phone ? ' · ' + u.phone : ''}{u.zone ? ' · zona ' + u.zone : ''}</span>
<span className="dim small">{u.notes || ''}{u.role === 'comercial' ? ' · ' + u.leads + ' leads asignados' : ''}</span>
</div>
<div className="user-meta">
<select className="input u-w140" aria-label={'Rol de ' + u.name} data-change-act="setUserRoleFromEl" data-arg={u.id} data-change-value defaultValue={u.role} key={'sr-' + u.id + '-' + u.role}>
{u.roleOpts.map((r) => (
                    <option key={r.v} value={r.v}>
{r.label}
</option>
                  ))}
</select>
<select className="input user-wm u-w150" title="Modo de interfaz" data-change-act="setUserWorkModeFromEl" data-arg={u.id} data-change-value defaultValue={u.wm} key={'sw-' + u.id + '-' + u.wm}>
<option value="full">
Modo completo
                  </option>
<option value="sell">
Solo vender
                  </option>
</select>
<span className={'chip ' + (u.wm === 'sell' ? 'chip-sell' : '')}>{u.wm === 'sell' ? 'Solo vender' : 'Completo'}</span>
<button className="btn btn-mini" data-act="toggleUserActive" data-arg={u.id}>
{u.active ? 'Desactivar' : 'Activar'}
</button>
{}
{(() => { try { return !_sbReady(); } catch { return true; } })() ? (
<button className="btn btn-mini btn-primary" data-act="switchUser" data-arg={u.id}>
Entrar como
                </button>
) : null}
{u.deletable ? (
                  <button className="btn btn-mini" data-act="removeUser" data-arg={u.id}>
Eliminar
                  </button>
                ) : null}
</div>
</div>
          ))}
</>
      ) : (
        <p className="empty">Sin usuarios.</p>
      )}
</>
  );
}

export function UsersStats({ s }: { s: { n: number; com: number; sell: number; act: number } }): React.JSX.Element {
  return (
    <>
<span className="chip">{s.n} usuarios</span>
<span className="chip">{s.com} comerciales</span>
<span className="chip">{s.sell} en Solo vender</span>
<span className="chip">{s.act} activos</span>
</>
  );
}

export { ClientesBody, type ClientesRow } from './clientes-rows';

export function ClientesCountries({ countries }: { countries: string[]; cur?: string }): React.JSX.Element {
  return (
    <>
<option value="ALL">All countries</option>
{countries.map((c) => (
          <option key={c} value={c}>
{c}
</option>
      ))}
</>
  );
}

export type GuiaModule = [string, string, string, string, string, string[], string, string];
export type GuiaFallo = [string, string, string];

export function GuiaModules({ modules, open, onToggle }: { modules: GuiaModule[]; open?: string[]; onToggle?: (id: string) => void }): React.JSX.Element {
  let lastGroup = '';
  const out: React.JSX.Element[] = [];
  const isOpen = (id: string) => (open || []).indexOf(id) >= 0;
modules.forEach((m, i) => {
    if (m[0] !== lastGroup) {
lastGroup = m[0];
out.push(
        <div key={'g' + i} className="gm-group">{lastGroup}</div>,
      );
    }
    const id = 'gm-' + m[1];
out.push(
      <div key={'m' + i} className={'gm-row' + (isOpen(id) ? '' : ' is-collapsed')} id={id}>
<button type="button" className="gm-head" data-arg={id} aria-expanded={isOpen(id) ? 'true' : 'false'} onClick={onToggle ? () => onToggle(id) : undefined}>
<img src={'assets/icons/line/' + m[1] + '.svg'} alt="" width="26" height="26" loading="lazy" />
<span className="gm-t">
<b>{m[2]}</b>
<em>{m[3]}</em>
</span>
<span className="gs-chev">▾</span>
</button>
<div className="guia-body gm-ficha">
<span className="gm-k">Qué es</span>
<span>{m[3]}</span>
<span className="gm-k">En dinero</span>
<span>{Array.isArray(m[4]) ? m[4][0] : m[4]}</span>
<span className="gm-k">Cómo (3 pasos)</span>
<span>{'1) ' + m[5][0] + '  ·  2) ' + m[5][1] + '  ·  3) ' + m[5][2]}</span>
<span className="gm-k">Cuándo</span>
<span>{m[6]}</span>
<span className="gm-k">Truco pro</span>
<span>{m[7]}</span>
</div>
</div>,
    );
  });
  return <>{out}</>;
}

export function GuiaFallos({ fallos, open, onToggle }: { fallos: GuiaFallo[]; open?: string[]; onToggle?: (id: string) => void }): React.JSX.Element {
  const isOpen = (id: string) => (open || []).indexOf(id) >= 0;
  return (
    <>
{fallos.map((f, i) => (
        <div key={i} className={'gf-row' + (isOpen('gf-' + i) ? '' : ' is-collapsed')} id={'gf-' + i}>
<button type="button" className="gm-head" data-arg={'gf-' + i} aria-expanded={isOpen('gf-' + i) ? 'true' : 'false'} onClick={onToggle ? () => onToggle('gf-' + i) : undefined}>
<span className="gf-sym">✕</span>
<b>{f[0]}</b>
<span className="gs-chev">▾</span>
</button>
<div className="guia-body gf-body">
<p>
<span className="gm-k">Causa</span> <span>{f[1]}</span>
</p>
<p>
<span className="gm-k">Solución</span> <span>{f[2]}</span>
</p>
</div>
</div>
      ))}
</>
  );
}

const SCANX_EXPLAIN: Record<string, { t: string; d: string }> = {
gbp: { t: 'Ficha Google → dinero en Maps', d: 'Detecta si la ficha impide que te elijan (fotos, tel, reseñas, web). Cada fallo tiene pack y frase de venta.' },
contact: { t: '¿Pueden pedirte cita en 30s?', d: 'Sin teléfono, web o sistema de reservas (peluquerías, clínicas, belleza…). Si el sector vive de citas y no tiene Booksy/calendario, es el hueco #1.' },
repu: { t: 'Reseñas que cierran (o espantan)', d: 'Cero reseñas o rating bajo = freno de compra. Ordenado por urgencia de reputación.' },
comp: { t: '¿Vas por detrás del barrio?', d: 'Heurística vs líder típico local (reseñas, rating, ficha). Ideal para informe de competencia.' },
nap: { t: 'Datos que Google cruza', d: 'Teléfono y nombre coherentes. Sin eso, el SEO local se rompe aunque tengas web.' },
tech: { t: 'Stack web (BuiltWith / Wappalyzer)', d: 'Lee CMS, chat y analytics del dominio. Requiere API en Conectar. Máx. 8 webs por pasada para no quemar créditos.' },
firm: { t: 'Empresa (Clearbit / Apollo)', d: 'Industria, tamaño y señales firmográficas a partir del dominio.' },
people: { t: 'Personas (Apollo)', d: 'Enriquece la organización: LinkedIn, teléfono corporativo y tamaño cuando la fuente lo aporta.' },
email: { t: 'Emails (Hunter)', d: 'Domain search de correos públicos. Anymail persona va en el buscador de Conectar.' },
};

export function scanxExplainHtml(tab: string): string {
  const e = SCANX_EXPLAIN[tab] || SCANX_EXPLAIN.gbp;
  return '<b>' + e.t + '</b><p>' + e.d + '</p>';
}

export function ScanxExplain({ tab }: { tab: string }): React.JSX.Element {
  const e = SCANX_EXPLAIN[tab] || SCANX_EXPLAIN.gbp;
  return (
    <>
<b>{e.t}</b>
<p>{e.d}</p>
</>
  );
}

export function IcoSlot({ name }: { name: string }): React.JSX.Element {
  return (
    <span>
<BrandSvg name={name} />
</span>
  );
}

export function LogRow({ time, msg }: { time: string; msg: string }): React.JSX.Element {
  return (
    <>
<span className="mono dim">{time}</span> <span>{msg}</span>
</>
  );
}

export function WgLine({ ts, msg }: { ts: string; msg: string }): React.JSX.Element {
  return (
    <>
<span className="wg-ts">[{ts}]</span> <span>{msg}</span>
</>
  );
}

export interface JobRow {
st: string;
title: string;
detail: string;
pct: number;
pctText: string;
view: string;
}

function JobErrSvg(): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="9" /><path d="M15 9l-6 6M9 9l6 6" /></svg>
  );
}

function JobRunSvg(): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 3a9 9 0 1 1-9 9" /></svg>
  );
}

export function JobsPanel({ rows }: { rows: JobRow[] | null }): React.JSX.Element {
  if (!rows || !rows.length) {
    return (
      <>
<div className="mia-jobs-empty">Ninguna tarea en curso</div>
</>
    );
  }
  return (
    <>
{rows.map((j, i) => (
        <div key={i} className={'mia-jobs-row ' + j.st}>
<div className="mia-jobs-row-top">
<span className="mia-jobs-row-ico" aria-hidden="true">{j.st === 'err' ? <JobErrSvg /> : <JobRunSvg />}</span>
<div className="mia-jobs-row-text">
<b className="mia-jobs-row-title">{j.title}</b>
{j.detail ? <span className="mia-jobs-row-detail">{j.detail}</span> : null}
</div>
<span className="mia-jobs-row-pct">{j.pctText}</span>
{j.view ? (
              <button type="button" className="mia-jobs-go" data-act="jobGoView" data-arg={j.view}>
Ir
              </button>
            ) : null}
</div>
<div className="mia-jobs-bar" role="progressbar" aria-valuenow={j.pct} aria-valuemin={0} aria-valuemax={100}>
<i data-dyn={'width:' + j.pct + '%'}></i>
</div>
</div>
      ))}
</>
  );
}
