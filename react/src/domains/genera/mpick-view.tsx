import { Fragment } from 'react';

export interface MpickBrand {
brand: string;
n: number;
on: boolean;
logo: string;
}

export function MpickBrands({ total, allOn, items }: { total: number; allOn: boolean; items: MpickBrand[] }): React.JSX.Element {
  return (
    <>
<button type="button" className={'mpick-rail-item' + (allOn ? ' on' : '')} data-brand="">
<span className="mpick-rail-dot"></span>
<span className="mpick-rail-name">Todos</span>
<span className="mpick-n">{total}</span>
</button>
{items.map((b) =>
b.logo ? (

          <button key={b.brand} type="button" className={'mpick-rail-item' + (b.on ? ' on' : '')} data-brand={b.brand}>
<img className="mpick-rail-logo" src={b.logo} alt="" width={14} height={14} />
<span className="mpick-rail-name">{b.brand}</span>
<span className="mpick-n">{b.n}</span>
</button>
        ) : (
          <button key={b.brand} type="button" className={'mpick-rail-item' + (b.on ? ' on' : '')} data-brand={b.brand}>
<span className="mpick-rail-dot"></span>
<span className="mpick-rail-name">{b.brand}</span>
<span className="mpick-n">{b.n}</span>
</button>
        ),
      )}
</>
  );
}

export interface MpickChip {
kind: 'work' | 'tier' | 'brand';
val: string;
label: string;
}

export function MpickChips({ chips }: { chips: MpickChip[] }): React.JSX.Element {
  if (!chips.length) {
    return (
      <>
<span className="mpick-chip-dim">No filters · all ready models</span>
</>
    );
  }
  return (
    <>
{chips.map((c) => (
        <span
key={c.kind + ':' + c.val}
className="mpick-chip"
          {...(c.kind === 'work' ? { 'data-remove-work': c.val } : c.kind === 'tier' ? { 'data-remove-tier': c.val } : { 'data-remove-brand': c.val })}
        >
{c.label}
</span>
      ))}
<button type="button" className="mpick-chip-clear" data-mpick-reset>
Clear filters
      </button>
</>
  );
}

export interface MpickItem {
id: string | number;
on: boolean;
fav?: boolean;
rec: boolean;
recCls: string;
recText: string;
name: string;
tierCls: string;
tierLabel: string;
roles: string;
}

export function MpickItemView({ p }: { p: MpickItem }): React.JSX.Element {
  return (
    <div className={'mpick-item' + (p.on ? ' on' : '') + (p.rec ? ' mpick-rec' : '')} data-id={String(p.id)} role="option">
<div className="mpick-item-main">
<span className="mpick-item-name">{p.name}</span>
<span className="mpick-item-badges">
<button
type="button"
className="help-dot help-dot--sm"
data-mpick-fav
data-arg={String(p.id)}
title={p.fav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
aria-label={p.fav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
aria-pressed={p.fav}
>
{p.fav ? '★' : '☆'}
</button>
{p.rec ? <em className={'mpick-badge ' + p.recCls}>{p.recText}</em> : null}
<em className={'mpick-badge ' + p.tierCls}>{p.tierLabel}</em>
</span>
</div>
<div className="mpick-item-sub">
<span className="mpick-roles">{p.roles}</span>
<code title={String(p.id)}>{p.id}</code>
</div>
</div>
  );
}
export interface MpickSeriesGroup {
series: string | null;
n: number;
items: MpickItem[];
}

export function MpickGroups({ groups }: { groups: MpickSeriesGroup[] }): React.JSX.Element {
  if (!groups.length) {
    return (
      <>
<div className="mpick-empty">Sin modelos</div>
</>
    );
  }
  return (
    <>
{groups.map((g) => (
        <Fragment key={g.series === null ? '__single__' : g.series}>
{g.series !== null ? (
            <div className="mpick-series mpick-series-sub">
<span>{g.series}</span>
<em>{g.n}</em>
</div>
          ) : null}
{g.items.map((p) => (
            <MpickItemView key={p.id} p={p} />
          ))}
</Fragment>
      ))}
</>
  );
}
export interface MpickRec {
head: string;
n: number;
items: MpickItem[];
}
export interface MpickSlot {
wrapCls: string | null;
labelCls: string | null;
labelTag: 'div' | 'label';
label: string;
uid: string;
cur: string;
}

export function MpickSlotView({ s }: { s: MpickSlot }): React.JSX.Element {
  const lab =
s.labelTag === 'label' ? (
      <label {...(s.labelCls ? { className: s.labelCls } : {})}>{s.label}</label>
    ) : (
      <div className={s.labelCls || ''}>{s.label}</div>
    );
  const inner = (
    <>
{lab}
<div id={s.uid + 'Wrap'}></div>
<input type="hidden" id={s.uid} defaultValue={s.cur} />
</>
  );
  if (!s.wrapCls) {
    return inner;
  }
  return <div className={s.wrapCls}>{inner}</div>;
}

export function MpickSlots({ gridCls, slots }: { gridCls: string | null; slots: MpickSlot[] }): React.JSX.Element {
  const inner = slots.map((s, i) => <MpickSlotView key={i} s={s} />);
  if (!gridCls) {
    return <>{inner}</>;
  }
  return <div className={gridCls}>{inner}</div>;
}
export function OrcaBox({ n, apiTotal, freeN }: { n: number; apiTotal: number; freeN: number }): React.JSX.Element {
  return (
    <>
<b>{n}</b> modelos{apiTotal ? ' · API ' + apiTotal : ''} · <span className="u-ok-tx">{freeN} free</span> · catálogo OrcaRouter
    </>
  );
}
export interface GeminiBoxData {
added: number;
okN: number;
quotaN: number;
txtN: number;
imgN: number;
msg: string;
okIds: string[];
qIds: string[];
}

export function GeminiBox({ d }: { d: GeminiBoxData }): React.JSX.Element {
  return (
    <>
<b>{d.added} modelos</b> · <span className="u-ok-tx">{d.okN} con cuota real</span> · <span className="u-warn-tx">{d.quotaN} sin cuota</span> · texto {d.txtN} · imagen {d.imgN}
{d.msg ? ' · ' + d.msg : null}
{d.okIds.length ? (
        <>
<br />
<span className="u-ok-tx">
Usables ahora: <b>{d.okIds.slice(0, 10).join(', ')}</b>
</span>
</>
      ) : null}
{d.qIds.length ? (
        <>
<br />
<span className="u-warn-tx">Agotados (429): {d.qIds.slice(0, 8).join(', ')}</span>
</>
      ) : null}
{!d.okIds.length ? (
        <>
<br />
<span className="u-warn-tx">Ningún free respondió. En AI Studio → Rate limits verás 0/día. Espera reset o activa billing / otro proyecto.</span>
</>
      ) : null}
</>
  );
}
