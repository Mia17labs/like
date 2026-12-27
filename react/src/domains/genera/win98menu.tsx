import type { ActName } from '../../lib/actNames';
import type React from 'react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useSyncExternalStore } from 'react';
import { BrandSvg } from '../sistema/icons';

import { termPickModelFromPlusData } from './term-run';

export interface Win98Btn {
id: string;
selected: boolean;
title: string;
free: boolean;
}

export interface Win98Series {
head: string | null;
n: number;
btns: Win98Btn[];
}

export interface Win98Fam {
fk: string;
ico: Win98Ico;
n: number;
series: Win98Series[];
}

export interface Win98Prov {
ci: string | number;
on: boolean;
prov: string;
ico: Win98Ico;
label: string;
n: number;
fams: Win98Fam[] | null;
flat: Win98Series[] | null;
}

export interface Win98Ico {
img: string;
brand: string;
}

function Win98BrandIco({ ico }: { ico: Win98Ico }): React.JSX.Element {
  if (ico.img) {
    return <img src={ico.img} width={14} height={14} alt="" className="u-r3" />;
  }
  if (ico.brand) {
    return (
      <span>
<BrandSvg name={ico.brand} />
</span>
    );
  }
  return <></>;
}

function Win98FlyHead({ ico, name }: { ico: Win98Ico; name: string }): React.JSX.Element {
  if (ico.img) {
    return (
      <div className="win98-fly-head">
<img src={ico.img} width={14} height={14} alt="" className="u-r3" /> <b>{name}</b>
</div>
    );
  }
  if (ico.brand) {
    return (
      <div className="win98-fly-head">
<BrandSvg name={ico.brand} /> <b>{name}</b>
</div>
    );
  }
  return (
    <div className="win98-fly-head">
{' '}
<b>{name}</b>
</div>
  );
}

function Win98BtnView({ b }: { b: Win98Btn }): React.JSX.Element {

  return (
    <button
type="button"
className={'win98-model' + (b.selected ? ' selected' : '')}
data-model={b.id}
onMouseDown={(e) => {
e.preventDefault();
e.stopPropagation();
pickModelRouted(b.id);
      }}
    >
<span>{b.title}</span>
{b.free ? <em className="win98-free">FREE</em> : null}
</button>
  );
}

export function pickModelRouted(id: string): void {
  const tallerOpen = (($('#tallerModelMenu') as HTMLElement | null)?.hidden === false);
  const mediaOpen = (($('#mediaModelMenu') as HTMLElement | null)?.hidden === false);

  if (mediaOpen) {
    const f = resolveAct('mediaPickModel');
    if (typeof f === 'function') { (f as (id: string) => void)(id); return; }
termPickModelFromPlus(id);
    return;
  }

  if (tallerOpen) {
    const f = resolveAct('tallerPickModel');
    if (typeof f === 'function') { (f as (id: string) => void)(id); return; }
termPickModelFromPlus(id);
    return;
  }
termPickModelFromPlus(id);
}

function Win98SeriesView({ s }: { s: Win98Series }): React.JSX.Element {
  return (
    <>
{s.head !== null ? (
        <div className="win98-series-head">
{s.head} <em>{s.n}</em>
</div>
      ) : null}
{s.btns.map((b) => (
        <Win98BtnView key={b.id} b={b} />
      ))}
</>
  );
}

export type Win98MenuState = { kind: 'empty' } | { kind: 'menu'; wrap: string | null; provs: Win98Prov[] };

export function Win98Menu({ state, boxKey }: { state: Win98MenuState; boxKey: string }): React.JSX.Element {

  const open = useWin98Open(boxKey);
  const anchors = useRef(new Map<string, Element>());
  const portals = useRef(new Map<string, HTMLElement>());
  const setAnchor = (key: string) => (el: Element | null) => {
    if (el) anchors.current.set(key, el);
    else anchors.current.delete(key);
  };
  const setPortalNode = (key: string) => (el: HTMLElement | null) => {
    if (el) portals.current.set(key, el);
    else portals.current.delete(key);
  };
useEffect(() => {

    const place = (anchorKey: string, portalKey: string, z: number) => {
      try {
        const a = anchors.current.get(anchorKey);
        const n = portals.current.get(portalKey);
        if (a && n) termPlaceFlyout(n, a.getBoundingClientRect(), z);
      } catch {
        /* noop */
      }
    };
    if (open.prov) place('item:' + open.prov, 'L1:' + open.prov, 130000);

    if (open.prov && open.fam) place('pfam:' + open.prov + '/' + open.fam, 'L2:' + open.prov + '/' + open.fam, 130001);
  });
  if (state.kind === 'empty') {
    return (
      <>
<div className="win98-empty">Conecta una API en Conexiones</div>
</>
    );
  }
  const openProv = state.kind === 'menu' ? state.provs.find((p) => p.prov === open.prov) || null : null;
  const openFam = openProv && openProv.fams ? openProv.fams.find((f) => f.fk === open.fam) || null : null;
  const openFly = (prov: string) => setWin98Open(boxKey, { prov, fam: null });
  const toggleFly = (prov: string) => {
    if (open.prov === prov) setWin98Open(boxKey, { prov: null, fam: null });
    else openFly(prov);
  };
  const onItemEnter = (prov: string) => {
openFly(prov);
  };
  const onItemClick = (e: React.MouseEvent, prov: string) => {
e.stopPropagation();
toggleFly(prov);
  };
  const body = (
    <>
{state.provs.map((p) => (
        <div
key={p.prov}
ref={setAnchor('item:' + p.prov) as unknown as React.Ref<HTMLDivElement>}
className={'win98-item' + (p.on ? ' on' : '') + (open.prov === p.prov ? ' open' : '')}
data-win98={p.ci}
data-prov={p.prov}
onMouseEnter={() => onItemEnter(p.prov)}
onClick={(e) => onItemClick(e, p.prov)}
        >
<span className="win98-brand">
<Win98BrandIco ico={p.ico} />
</span>
<span className="win98-label">
{p.label} <em className="win98-count">{p.n}</em>
</span>
<span className="win98-arrow">▸</span>
<div className="win98-flyout" hidden>
<Win98FlyHead ico={p.ico} name={p.label} />
{p.fams !== null
? p.fams.map((f) => (
                  <div
key={f.fk}
ref={setAnchor('fam:' + p.prov + '/' + f.fk) as unknown as React.Ref<HTMLDivElement>}
className={'win98-item win98-fam' + (open.prov === p.prov && open.fam === f.fk ? ' open' : '')}
data-fam={f.fk}
onMouseEnter={(e) => {
e.stopPropagation();
setWin98Open(boxKey, { prov: p.prov, fam: f.fk });
                    }}
                  >
<span className="win98-brand">
<Win98BrandIco ico={f.ico} />
</span>
<span className="win98-label">
{f.fk} <em className="win98-count">{f.n}</em>
</span>
<span className="win98-arrow">▸</span>
<div className="win98-flyout win98-flyout-l2" hidden>
<Win98FlyHead ico={f.ico} name={f.fk} />
{f.series.map((s) => (
                        <Win98SeriesView key={s.head === null ? '__single__' : s.head} s={s} />
                      ))}
</div>
</div>
                ))
: (p.flat || []).map((s) => <Win98SeriesView key={s.head === null ? '__single__' : s.head} s={s} />)}
</div>
</div>
      ))}
{openProv && typeof document !== 'undefined'
? createPortal(
            <div
ref={setPortalNode('L1:' + openProv.prov) as unknown as React.Ref<HTMLDivElement>}
className="win98-flyout-portal"
            >
<Win98FlyHead ico={openProv.ico} name={openProv.label} />
{openProv.fams !== null
? openProv.fams.map((f) => (
                    <div
key={f.fk}
ref={setAnchor('pfam:' + openProv.prov + '/' + f.fk) as unknown as React.Ref<HTMLDivElement>}
className={'win98-item win98-fam' + (open.fam === f.fk ? ' open' : '')}
data-fam={f.fk}
onMouseEnter={(e) => {
e.stopPropagation();
setWin98Open(boxKey, { prov: openProv.prov, fam: f.fk });
                      }}
                    >
<span className="win98-brand">
<Win98BrandIco ico={f.ico} />
</span>
<span className="win98-label">
{f.fk} <em className="win98-count">{f.n}</em>
</span>
<span className="win98-arrow">▸</span>
</div>
                  ))
: (openProv.flat || []).map((s) => (
                    <Win98SeriesView key={s.head === null ? '__single__' : s.head} s={s} />
                  ))}
</div>,
document.body,
boxKey + ':L1',
          )
: null}
{openProv && openFam && typeof document !== 'undefined'
? createPortal(
            <div
ref={setPortalNode('L2:' + openProv.prov + '/' + openFam.fk) as unknown as React.Ref<HTMLDivElement>}
className="win98-flyout-portal win98-flyout-portal-l2"
            >
<Win98FlyHead ico={openFam.ico} name={openFam.fk} />
{openFam.series.map((s) => (
                <Win98SeriesView key={s.head === null ? '__single__' : s.head} s={s} />
              ))}
</div>,
document.body,
boxKey + ':L2',
          )
: null}
</>
  );
  if (state.kind === 'menu' && state.wrap) {
    return <div className={state.wrap}>{body}</div>;
  }
  return body;
}

import { resolveAct } from '../../lib/events';

import { safeCatch } from '../../lib/utils';

import { $ } from '../../lib/dom';
export function mpFn(name: ActName) {
  try {
    const f = resolveAct(name);
    if (typeof f === 'function') return f;
  } catch { /* sin mpick: noop */ }
  return null;
}

export function termPickModelFromPlus(id: string) {
    const r = termPickModelFromPlusData(id);
    if (!r.ok)
        return;
    try {
        const root = document.querySelector('.mpick[data-mpick="term"]');
        if (root)
            { const f = mpFn('setMpickValue'); if (f) f(root, id, true); }
    }
    catch (e) {
safeCatch(e, "term");
    }
termCloseAllFlyouts();
    const m = $('#termPlusMenu') as HTMLElement | null;
    if (m)
m.hidden = true;
}

export function termCloseAllFlyouts(): void {

  let dirty = false;
win98Reg.forEach((v) => {
    if (v.openProv !== null || v.openFam !== null) {
v.openProv = null;
v.openFam = null;
dirty = true;
    }
  });
  if (dirty) win98Bump();
}

const win98Reg = new Map<string, { el: Element; state: Win98MenuState; openProv: string | null; openFam: string | null; menuOpen: boolean }>();
let win98Ver = 0;
const win98Subs = new Set<() => void>();
function win98Bump(): void {

win98Reg.forEach((v, k) => {
    if (!v.el) return;
    try {
      if (v.el.isConnected === false) win98Reg.delete(k);
    } catch {
win98Reg.delete(k);
    }
  });
win98Ver++;
win98Subs.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}
export function showWin98Menu(el: Element | null, state: Win98MenuState): void {
  if (!el) return;
  const id = (el as HTMLElement).id || 'win98';

win98Reg.set('win98:' + id, { el, state, openProv: null, openFam: null, menuOpen: false });
win98Bump();
}

export function setWin98Open(boxKey: string, patch: { prov?: string | null; fam?: string | null }): void {
  let v = win98Reg.get(boxKey);
  if (!v) {
v = { el: null as unknown as Element, state: { kind: 'empty' }, openProv: null, openFam: null, menuOpen: false };
win98Reg.set(boxKey, v);
  }
  const prov = patch.prov !== undefined ? patch.prov : v.openProv;
  const fam = patch.fam !== undefined ? patch.fam : v.openFam;
  if (prov === v.openProv && fam === v.openFam) return;
v.openProv = prov;
v.openFam = fam;
win98Bump();
}

export function setWin98MenuOpen(boxKey: string, open: boolean): void {
  let v = win98Reg.get(boxKey);
  if (!v) {
v = { el: null as unknown as Element, state: { kind: 'empty' }, openProv: null, openFam: null, menuOpen: false };
win98Reg.set(boxKey, v);
  }
  if (!!v.menuOpen === !!open) return;
v.menuOpen = !!open;
win98Bump();
}

export function toggleWin98MenuOpen(boxKey: string): boolean {
  const v = win98Reg.get(boxKey);
  const next = !(v && v.menuOpen);
setWin98MenuOpen(boxKey, next);
  return next;
}

export function useWin98Open(boxKey: string): { prov: string | null; fam: string | null; menu: boolean } {
useSyncExternalStore(
    (fn) => {
win98Subs.add(fn);
      return () => {
win98Subs.delete(fn);
      };
    },
    () => win98Ver,
    () => win98Ver,
  );
  const v = win98Reg.get(boxKey);
  return { prov: (v && v.openProv) || null, fam: (v && v.openFam) || null, menu: !!(v && v.menuOpen) };
}
export function Win98Host(): React.JSX.Element | null {
useSyncExternalStore(
    (fn) => {
win98Subs.add(fn);
      return () => {
win98Subs.delete(fn);
      };
    },
    () => win98Ver,
    () => win98Ver,
  );
  if (typeof document === 'undefined') return null;
  const out: React.ReactNode[] = [];
win98Reg.forEach((v, key) => {
    let live = false;
    try {
live = v.el.isConnected;
    } catch {
live = false;
    }
    if (!live) return;
out.push(createPortal(<Win98Menu state={v.state} boxKey={key} />, v.el, key));
  });
  return <>{out}</>;
}

export function termPlaceFlyout(fly: HTMLElement, anchorRect: DOMRect, z: number) {
    const pad = 8;
    const width = Math.min(280, window.innerWidth - pad * 2);
    const maxH = Math.min(400, window.innerHeight - pad * 2);
fly.style.position = 'fixed';
fly.style.visibility = 'hidden';
fly.style.display = 'block';
fly.style.width = width + 'px';
fly.style.maxHeight = maxH + 'px';
fly.style.overflow = 'auto';
fly.style.zIndex = String(z || 130000);
    const fh = Math.min(fly.scrollHeight || 220, maxH);
    let left = anchorRect.right - 2;
    if (left + width > window.innerWidth - pad)
left = Math.max(pad, anchorRect.left - width + 2);
    if (left < pad)
left = pad;
    let top = anchorRect.top - 2;
    if (top + fh > window.innerHeight - pad)
top = Math.max(pad, window.innerHeight - pad - fh);
    if (top < pad)
top = pad;
fly.style.left = left + 'px';
fly.style.top = top + 'px';
fly.style.visibility = 'visible';
}
