import type { ActName } from '../../lib/actNames';
import { eur } from '../../lib/dom';

import { hasRealWeb } from './bizpred';
import { consensusOf } from '../../lib/iascore';
import { stageLabel } from '../sistema/stages';
import { FlagCc } from '../intel/flagcc';

import { resolveAct } from '../../lib/events';
import { bizById } from '../intel/domain';
function coFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* sin comercial: noop */ }
  return null;
}
function callSvcToggle(id: string): void {
  const f = coFn('toggleService');
  if (f) f(id);
}

function callPanelBtn(name: ActName, ...args: unknown[]): void {
  try {

    const f = coFn(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

function abreFicha(id: string): void {
  const b = bizById(id);
  if (!b) return;
  const f = resolveAct('openPlaceCard');
  if (typeof f === 'function') f(b as unknown);
}

export interface WeekInfo {
id?: string | null;
touches?: number;
target?: number;
props?: number;
won?: number;
}

export interface MondayCard {
id?: string;
name?: string;
desc?: string;
price?: number;
}

export function WeekStrip({ w, due, sell }: { w: WeekInfo; due: number; sell: boolean }): React.JSX.Element {
  return (
    <>
<div>
<b>Semana {w.id}</b>
<span>
{w.touches}/{w.target} toques · {w.props} propuestas · {w.won} cierres
        </span>
</div>
<div className="week-actions">
<button type="button" className="btn btn-mini btn-primary" data-act="showView" data-arg="agenda">
Hoy · {due} atrasados
        </button>
<button type="button" className="btn btn-mini" onClick={() => callPanelBtn('toggleWorkMode')}>
{sell ? 'Modo completo' : 'Solo vender'}
</button>
</div>
</>
  );
}

export function MondayGrid({ cards }: { cards: MondayCard[] }): React.JSX.Element {
  return (
    <>
{cards.map((s, i) => (
        <div key={i} className="monday-card">
<div><b>{s.name}</b><p>{s.desc}</p></div>
<span>{eur(s.price)}</span>
<button type="button" data-arg={s.id} onClick={() => { const f = coFn('mondayUsePack'); if (f) f(s.id); }}>
Usar en pack
          </button>
</div>
      ))}
</>
  );
}

export interface KpiData {
n: number;
high: number;
phone: number;
prop: number;
won: number;
mrr: number;
pct: number;
closed: number;
target: number;
ia: number;
}

export function PanelKpis({ k }: { k: KpiData }): React.JSX.Element {
  return (
    <>
      <div className="sales-total">
        <strong>Cartera</strong>
        <b>{k.n}</b>
        <span>{k.n === 1 ? 'negocio visible' : 'negocios visibles'}</span>
      </div>
      <dl className="sales-breakdown">
        <div><dt>Con teléfono</dt><dd>{k.phone}</dd></div>
        <div><dt>Con consenso IA</dt><dd>{k.ia}</dd></div>
        <div><dt title="Contacto real sin web">Calientes</dt><dd>{k.high}</dd></div>
      </dl>
      <dl className="sales-breakdown">
        <div><dt>En propuesta</dt><dd>{k.prop}</dd></div>
        <div><dt>Ganados</dt><dd>{k.won}</dd></div>
        <div><dt>MRR</dt><dd>{eur(k.mrr)}</dd></div>
      </dl>
      <div className="sales-goal">
        <div className="sales-dial">
          <svg viewBox="0 0 80 80" aria-hidden="true" fill="none" strokeWidth="5">
            <circle cx="40" cy="40" r="36" stroke="var(--edge)" />
            <circle cx="40" cy="40" r="36" pathLength="100" stroke="var(--aqua)"
              strokeDasharray={`${k.pct} 100`} transform="rotate(-90 40 40)" />
          </svg>
          <b>{k.pct}%</b>
        </div>
        <div><strong>Objetivo</strong><b>{eur(k.closed)}</b><span>de {eur(k.target)}</span></div>
      </div>
</>
  );
}

export interface PanelBiz {
id?: string;
name?: string;
sector?: string;
city?: string;
country?: string;
rating?: number | null;
reviews?: number | null;
dist?: number | null;
stage?: string;
score?: unknown;
scoreSource?: unknown;
}

export type HeroState = { kind: 'empty' } | { kind: 'hot'; top: PanelBiz } | { kind: 'warm'; pend: PanelBiz } | { kind: 'idle' };

export function Hero({ state }: { state: HeroState }): React.JSX.Element {
  if (state.kind === 'empty') {
    return (
      <div className="card hero panel-hero">
<div>
<b>Cartera vacía</b>
<p>Importa negocios reales sin web desde Overpass o lanza el Radar para empezar a trabajar.</p>
</div>
<div className="hero-btns">
<button className="btn btn-primary" data-act="showView" data-arg="radar">
Lanzar Radar
          </button>
<button className="btn" data-act="showView" data-arg="datos">
Importar datos
          </button>
</div>
</div>
    );
  }
  if (state.kind === 'hot') {
    const top = state.top;
    return (
      <div className="card hero panel-hero panel-hero-hot">
<div>
<b>Siguiente acción: envía propuesta a {top.name}</b>
<p>{top.sector} en {top.city} · contacto real y sin web detectada. Es tu oportunidad más caliente ahora mismo.</p>
</div>
<div className="hero-btns">
<button className="btn btn-primary" data-arg={top.id} onClick={() => { const f = coFn('goProposalFor'); if (f) f(top.id); }}>
Enviar propuesta
          </button>
</div>
</div>
    );
  }
  if (state.kind === 'warm') {
    const pend = state.pend;
    return (
      <div className="card hero panel-hero panel-hero-warm">
<div>
<b>Siguiente acción: seguimiento a {pend.name}</b>
<p>Tienes una propuesta en curso. Un seguimiento a tiempo multiplica el cierre.</p>
</div>
<div className="hero-btns">
<button className="btn btn-primary" data-arg={pend.id} onClick={() => { const f = coFn('goProposalFor'); if (f) f(pend.id); }}>
Hacer seguimiento
          </button>
</div>
</div>
    );
  }
  return (
    <div className="card hero panel-hero">
<div>
<b>Sin acciones urgentes</b>
<p>Lanza el Radar para detectar nuevos negocios sin web y llenar tu cartera.</p>
</div>
<div className="hero-btns">
<button className="btn btn-primary" data-act="showView" data-arg="radar">
Lanzar Radar
        </button>
</div>
</div>
  );
}

export function insightCard(color: string, label: string, title: string, desc: string, btnHtml: string): string {
  return '<div class="card insight"><span class="micro-label u-m0" data-dyn="color:' + color + '">' + label + '</span><b>' + title + '</b><p>' + desc + '</p>' + (btnHtml || '') + '</div>';
}

export interface InsightBtn {
act: ActName;
arg: string;
label: string;
primary?: boolean;
}

export interface InsightData {
color: string;
label: string;
title: string;
desc: string;
btn: InsightBtn | null;
}

export function Insights({ cards }: { cards: InsightData[] }): React.JSX.Element {
  return (
    <>
{cards.map((c, i) => (
        <div key={i} className="card insight">
<span className="micro-label u-m0" data-dyn={'color:' + c.color}>
{c.label}
</span>
<b>{c.title}</b>
<p>{c.desc}</p>
{c.btn ? (
            <button className={'btn btn-mini' + (c.btn.primary ? ' btn-primary' : '')} data-arg={c.btn.arg} onClick={() => callPanelBtn(c.btn!.act, c.btn!.arg)}>
{c.btn.label}
</button>
          ) : null}
</div>
      ))}
</>
  );
}

function webPill(b: PanelBiz): React.JSX.Element {
  return hasRealWeb(b) ? (
    <span className="pill pill-media">con web</span>
  ) : (
    <span className="pill pill-baja">sin web</span>
  );
}

function iaPill(b: PanelBiz, withNa: boolean): React.JSX.Element | null {
  const ia = consensusOf(b);
  if (ia) {
    return <span className="pill pill-ia" title={'Consenso IA' + (ia.src ? ' (' + ia.src + ')' : '')}>{ia.n % 1 ? ia.n.toFixed(1) : ia.n}/100</span>;
  }
  return withNa ? <span className="pill pill-nd" title="Sin medición real disponible">N/A</span> : null;
}

export function PanelTop({ list }: { list: PanelBiz[] }): React.JSX.Element {
  return (
    <>
{list.map((b, i) => (
        <div key={i} className="opp-row">
<span className="opp-rank">{i + 1}</span>
<div className="opp-main">
<button type="button" className="opp-name" data-arg={b.id} title={'Abrir ficha de ' + String(b.name || 'el negocio')} onClick={() => { if (b.id) abreFicha(b.id); }}>
{b.name}
            </button>
<span>
{b.sector} · {b.city} <FlagCc cc={b.country} />
</span>
</div>
<div className="opp-meta">
<span>
{b.rating ? b.rating.toFixed(1) + ' ★ · ' : ''}
{String(b.reviews)} reseñas
            </span>
<span>{b.dist != null ? String(b.dist) + ' km' : '—'}</span>
</div>
{hasRealWeb(b) ? <span className="pill pill-media">con web</span> : <span className="pill pill-baja">sin web</span>}
{iaPill(b, false)}
<div className="opp-actions">
<button type="button" className="btn btn-mini btn-primary" data-arg={b.id} aria-label={'Abrir ficha de ' + String(b.name || 'el negocio')} onClick={() => { if (b.id) abreFicha(b.id); }}>
Ficha
            </button>
<button className="btn btn-mini" data-arg={b.id} onClick={() => callPanelBtn('goWebsFor', b.id)}>
Generar web
            </button>
<button className="btn btn-mini" data-args={JSON.stringify([b.id, 'analisis'])} onClick={() => callPanelBtn('showBiz', b.id, 'analisis')}>
Análisis 360
            </button>
<button className="btn btn-mini btn-primary" data-arg={b.id} onClick={() => { const f = coFn('goProposalFor'); if (f) f(b.id); }}>
Propuesta
            </button>
</div>
</div>
      ))}
</>
  );
}

export function PanelProb({ list }: { list: PanelBiz[] }): React.JSX.Element {
  return (
    <div className="tbl-scroll" tabIndex={0} role="region" aria-label="Tabla de negocios">
<table className="tbl">
<thead>
<tr>
<th>#</th>
<th>Negocio</th>
<th>Ciudad</th>
<th>Reseñas</th>
<th>★</th>
<th>Dist.</th>
<th>Estado</th>
<th>Web</th>
<th>IA</th>
</tr>
</thead>
<tbody>
{list.map((b, i) => (
            <tr key={i}>
<td className="mono">{i + 1}</td>
<td>
<b>{b.name}</b>
</td>
<td>{b.city} <FlagCc cc={b.country} /></td>
<td className="mono">{String(b.reviews)}</td>
<td className="mono">{b.rating ? b.rating.toFixed(1) : '—'}</td>
<td className="mono">{b.dist != null ? String(b.dist) + ' km' : '—'}</td>
<td>
<span className="stage-chip">{stageLabel(b.stage)}</span>
</td>
<td>{webPill(b)}</td>
<td>{iaPill(b, true)}</td>
</tr>
          ))}
</tbody>
</table>
</div>
  );
}

export interface MarketCard {
cc: string;
name: string;
color: string;
n: number;
avg: number;
won: number;
top: string;
filterable: boolean;
}

export function PanelMarkets({ cards }: { cards: MarketCard[] }): React.JSX.Element {
  return (
    <div className="grid g3">
{cards.map((d, i) => (
        <div key={i} className="card insight" data-dyn={'border-top:2px solid ' + d.color}>
<span className="micro-label u-m0" data-dyn={'color:' + d.color}>{d.name}</span>
<b>
{d.n} negocio{d.n === 1 ? '' : 's'}
</b>
<p>
Reseñas medias {d.avg} · Ganados {d.won}
</p>
<p>Top: {d.top}</p>
{d.filterable ? (
            <button className="btn btn-mini" data-arg={d.cc} onClick={() => callPanelBtn('setMarket', d.cc)}>
Filtrar mercado
            </button>
          ) : null}
</div>
      ))}
</div>
  );
}

export interface DemandRow {
name: string;
price: number;
count: number;
pct: number;
}

export function PanelDemand({ rows }: { rows: DemandRow[] }): React.JSX.Element {
  return (
    <>
{rows.map((r, i) => (
        <div key={i} className="demand-row">
<div className="demand-name">{r.name} <span>{eur(r.price)}/mes</span></div>
<div className="bar">
<i data-dyn={'width:' + r.pct + '%'}></i>
</div>
<span className="mono demand-count">{r.count} negocios</span>
</div>
      ))}
</>
  );
}

export interface UpsellItem {
biz: string;
desc: string;
svc: string;
price: number;
svcId: string;
}

export function PanelUpsell({ items, emptyInner }: { items: UpsellItem[]; emptyInner: string }): React.JSX.Element {
  if (!items.length) {
    return <p className="empty">{emptyInner}</p>;
  }
  return (
    <>
{items.map((it, i) => (
        <div key={i} className="opp-row">
<div className="opp-main">
<b>{it.biz}</b>
<span>{it.desc}</span>
</div>
<span className="chip">{it.svc}{' · ' + eur(it.price)}/mes</span>
<button className="btn btn-mini btn-primary" data-arg={it.svcId} onClick={() => callSvcToggle(it.svcId)}>
Añadir al pack
          </button>
</div>
      ))}
</>
  );
}
