import { safeUrl } from '../../lib/dom';
import { telHref, waRowLink } from '../comercial/wa';
import { trackContact } from '../comercial/contact-log';
import { FlagCc } from '../intel/flagcc';
import { PhoneKind } from '../sistema/phonekind';
import { BizThumb } from './bizthumb';
import { openMailCompose } from '../comercial/mail-send';
import { UiIcon } from '../sistema/ui-icons';

import { resolveAct } from '../../lib/events';
import type { ActName } from '../../lib/actNames';
import { bizById as _bizById } from '../intel/domain';
import type { BizItem } from '../../store/slices/biz';
import type { ReactNode } from 'react';

function callBizNav(name: ActName, ...args: unknown[]): void {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

function rowBiz(b: OppBiz): BizItem | null {
  if (!b || !b.id) return null;
  const own = _bizById(b.id);
  if (own) return own;
  return b as BizItem;
}

export interface OppBiz {
id?: string;
name?: string;
sector?: string;
city?: string;
country?: string;
rating?: number;
reviews?: number;
dist?: number;
prob?: number | null;

phone?: string;
email?: string;
cc?: string;
source?: string;
}

export interface ToolRow {
source?: string;
name?: string;
website?: string;
meta?: string;
email?: string;
phone?: string;
logo?: string;
}

function OppActions({ b }: { b: OppBiz }): React.JSX.Element {
  return (
    <div className="opp-actions">
<button className="btn btn-mini lead-btn" data-args={JSON.stringify([b.id, 'web'])} onClick={() => callBizNav('showBiz', b.id, 'web')}>
<UiIcon name="web" />Generar web
      </button>
<button className="btn btn-mini lead-btn" data-args={JSON.stringify([b.id, 'analisis'])} onClick={() => callBizNav('showBiz', b.id, 'analisis')}>
<UiIcon name="chart" />Análisis 360
      </button>
<button className="btn btn-mini btn-primary lead-btn" data-args={JSON.stringify([b.id, 'prop'])} onClick={() => callBizNav('showBiz', b.id, 'prop')}>
<UiIcon name="doc" />Propuesta
      </button>
</div>
  );
}

const nf = new Intl.NumberFormat('es-ES');
const SOC_SHORT: Record<string, string> = { instagram: 'IG', facebook: 'f', tiktok: 'TT', linkedin: 'in', x: 'X', youtube: '▶' };

export function OppRow({ b }: { b: OppBiz }): React.JSX.Element {
  const nm = String(b.name || 'el negocio');
  const src = String(b.source || '');
  const srcLabel = src === 'google' ? 'Google' : src === 'osm' ? 'OSM' : src;
  const mailSafe = b.email ? String(b.email).replace(/[\s<>"']/g, '') : '';
  const wa = waRowLink(b.phone, b.cc || b.country || null, nm);
  const full = rowBiz(b);
  const socials = full && full.socialLinks ? Object.keys(full.socialLinks).filter((k) => full.socialLinks && full.socialLinks[k]) : [];
  const ini = nm.trim().charAt(0).toUpperCase() || '?';
  const open = (): void => { const biz = rowBiz(b); if (biz) callBizNav('openPlaceCard', biz); };
  return (
    <div className="opp-row lead-row place-card-trigger" onClick={(e) => { if ((e.target as HTMLElement).closest('button,a,input,select,textarea')) return; open(); }}>
<span className="lead-ava" aria-hidden="true"><span className="lead-ini">{ini}</span><BizThumb biz={full} className="lead-ava-img" /></span>
<div className="opp-main lead-main">
<b>{b.name}</b>
<span className="lead-sub">
{[b.sector, b.city].filter((x) => x && x !== '—').join(' · ')} <FlagCc cc={b.country} />
</span>
<span className="opp-meta lead-meta">
{b.rating ? <span className="lead-rate"><span aria-hidden="true">★</span>{b.rating.toFixed(1)}</span> : null}
<span className="lead-chip">{nf.format(Number(b.reviews) || 0)} reseñas</span>
{b.dist != null ? <span className="lead-chip">{String(b.dist)} km</span> : null}
{srcLabel ? <span className={'ct-src lead-src lead-src--' + src}>{srcLabel}</span> : null}
{socials.length ? <span className="lead-soc" title={'Redes: ' + socials.join(', ')}>{socials.slice(0, 4).map((k) => <span key={k} className={'lead-soc-i lead-soc-i--' + k}>{SOC_SHORT[k] || k.charAt(0)}</span>)}</span> : null}
{}
</span>
</div>
{}
<div className="opp-contact lead-contact" aria-label={'Acciones de ' + nm}>
<div className="ct-rail" role="group" aria-label={'Canales de contacto de ' + nm}>
{b.phone ? (
<a className="opp-ct lead-ct lead-ct-tel" href={telHref(b.phone)} aria-label={'Llamar a ' + nm} onClick={() => trackContact(b, 'tel')}>
<UiIcon name="phone" size={13} />{b.phone}<PhoneKind phone={b.phone} cc={b.cc || b.country || null} className="pk-in" />
            </a>
        ) : null}
{b.phone && wa ? (
              <a className="opp-ct opp-ct-wa lead-ct lead-ct--wa" href={wa} target="_blank" rel="noopener noreferrer" title="WhatsApp (el número es un móvil real en su país; no verificado en la app)" aria-label={'WhatsApp a ' + nm} onClick={() => trackContact(b, 'whatsapp')}>
<UiIcon name="wa" size={13} />WhatsApp
              </a>
            ) : null}
{mailSafe ? (
          <a className="opp-ct lead-ct" href={'mailto:' + mailSafe} aria-label={'Escribir a ' + nm} onClick={(e) => { e.preventDefault(); openMailCompose(full || b, 'fila'); }}>
<UiIcon name="mail" size={13} /><span className="opp-ct-mail">{mailSafe}</span>
          </a>
        ) : null}
{!b.phone && !mailSafe ? <span className="opp-ct-nd lead-ct-nd" title="Sin vías de contacto reales en el registro">Sin contacto</span> : null}
</div>
</div>
<div className="lead-acts">
{}
<button type="button" className="ct-ghost" onClick={open} aria-label={'Abrir ficha de ' + nm} title="Abrir ficha">
<UiIcon name="info" size={14} />
</button>
<OppActions b={b} />
</div>
</div>
  );
}

export function RadarTitle({ dir, extra }: { dir: 'asc' | 'desc'; extra?: ReactNode }): React.JSX.Element {
  return (
    <>
{'Resultados de este barrido '}
<button type="button" className="btn btn-mini radar-sort-btn" data-act="toggleRadarResultsSort" title="Ordenar por reseñas">
{dir === 'desc' ? '↓ reseñas' : '↑ reseñas'}
</button>
{extra || null}
</>
  );
}

export function RadarList({ items }: { items: OppBiz[] }): React.JSX.Element {
  return (
    <>
{items.map((b, i) => (
        <OppRow key={i} b={b} />
      ))}
</>
  );
}

export function ToolRowItem({ r }: { r: ToolRow }): React.JSX.Element {
  const mail = r.email || (/@/.test(r.website || '') ? r.website : '');
  const web = r.website && !/@/.test(r.website) ? r.website : '';
  return (
    <div className="clf-item rtool-item">
<div className="clf-item-main">
<span className="clf-badge">{r.source || ''}</span>
<b>{r.name || '—'}</b>
<span className="dim small">{r.meta || web || mail || ''}</span>
</div>
<div className="rtool-acts">
{mail ? (
          <button type="button" className="btn btn-mini" data-act="radarToolCopy" data-arg={String(mail)}>
Copy email
          </button>
        ) : null}
{web ? (
          <button type="button" className="btn btn-mini" data-act="openUrl" data-arg={safeUrl(/^https?:/i.test(web) ? web : 'https://' + web)}>
Open
          </button>
        ) : null}
{r.name && r.source !== 'error' && r.source !== 'info' ? (
          <button
type="button"
className="btn btn-mini btn-primary"
data-act="radarToolAddLead"
data-args={JSON.stringify([String(r.name), String(web || mail || ''), String(r.meta || ''), String(r.source || '')])}
          >
+ Portfolio
          </button>
        ) : null}
</div>
</div>
  );
}

export type RadarBoxInner =
  | { kind: 'searching' }
  | { kind: 'message'; text: string }
  | { kind: 'tool-missing'; tool: string }
  | { kind: 'error'; message: unknown };

export function radarBoxText(state: RadarBoxInner): string {
  if (state.kind === 'searching') return 'Searching…';
  if (state.kind === 'message') return state.text;
  if (state.kind === 'tool-missing') return 'Tool not implemented: ' + state.tool;
  return String((state as { message: unknown }).message ?? '');
}

export function KeyHint({ b }: { b: string }): React.JSX.Element {
  const ok = /OK|portfolio/i.test(b);
  return <span className={'rtool-keychip ' + (ok ? 'ok' : 'miss')}>{b}</span>;
}

import { getRadar as _rbGetRadar, syncRadarFromS as _rbSyncRadarFromS } from '../../store/slices/radar';
import { bizById as _rbBizById } from '../intel/domain';
import type { BizItem as _RbBizItem } from '../../store/slices/biz';

export function renderRadarResults(): void {
_rbSyncRadarFromS();
}
