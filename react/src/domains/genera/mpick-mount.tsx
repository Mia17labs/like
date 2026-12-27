import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type React from 'react';

import { MpickItemView, MpickGroups, MpickSlots, MpickBrands, MpickChips } from './mpick-view';
import type { MpickSeriesGroup, MpickRec, MpickBrand, MpickChip, MpickSlot } from './mpick-view';

export interface MpickFam {
name: string;
n: number;
on: boolean;
logo: string;
fbUri: string;
prov: string;
}

export interface MpickProv {
name: string;
n: number;
logo: string;
fbUri: string;
}

function CascIco({ src, alt, fb }: { src: string; alt: string; fb: string }): React.JSX.Element {
  if (src) {
    return <img className="mpick-casc-ico" src={src} width={14} height={14} alt={alt} data-img-fallback />;
  }
  return <img className="mpick-casc-ico" src={fb} width={14} height={14} alt="" />;
}

export type MpickCasc =
  | {
kind: 'fam';
headLogo: string;
headName: string;
fams: MpickFam[];
modelsHeadLogo: string;
modelsHeadName: string | null;
groups: MpickSeriesGroup[] | null;
onFam: (prov: string, fam: string) => void;
    }
  | { kind: 'provs'; provs: MpickProv[]; onProv: (prov: string) => void };

export type MpickListState =
  | { kind: 'empty'; hayCatalogo: boolean }
  | { kind: 'full'; fav?: MpickRec | null; rec: MpickRec | null; casc: MpickCasc };

export function MpickListView({ state }: { state: MpickListState }): React.JSX.Element {
  if (state.kind === 'empty') {
    return (
      <>
<div className="mpick-empty">
{state.hayCatalogo ? (
            <>
Sin coincidencias con los filtros o la búsqueda.
              <br />
<span>
Revisa los filtros o pulsa «Sincronizar modelos» en <b>Connections</b>.
              </span>
</>
          ) : (
            <>
0 modelos disponibles.
              <br />
<span>
Conecta una API o inicia sesión en Puter en <b>Connections</b>. Sin clave no se listan modelos.
              </span>
</>
          )}
</div>
</>
    );
  }
  const casc = state.casc;
  return (
    <>
{state.fav ? (
        <>
<div className="mpick-rec-block">
<div className="mpick-brand-head mpick-rec-head">
<span className="mpick-brand-name">{state.fav.head}</span>
<em>{state.fav.n}</em>
</div>
<div className="mpick-rec-items">
{state.fav.items.map((p) => (
                <MpickItemView key={p.id} p={p} />
              ))}
</div>
</div>
<div className="mpick-rec-sep" aria-hidden="true"></div>
</>
      ) : null}
{state.rec ? (
        <>
<div className="mpick-rec-block">
<div className="mpick-brand-head mpick-rec-head">
<span className="mpick-brand-name">{state.rec.head}</span>
<em>{state.rec.n}</em>
</div>
<div className="mpick-rec-items">
{state.rec.items.map((p) => (
                <MpickItemView key={p.id} p={p} />
              ))}
</div>
</div>
<div className="mpick-rec-sep" aria-hidden="true"></div>
</>
      ) : null}
<div className="mpick-casc">
{casc.kind === 'fam' ? (
          <>
<div className="mpick-casc-col mpick-casc-fam">
<div className="mpick-casc-head">
{casc.headLogo ? <img src={casc.headLogo} width={14} height={14} alt="" /> : null}
<b>{casc.headName}</b>
</div>
{casc.fams.map((f) => (
                <button
key={f.prov + '|' + f.name}
type="button"
className={'mpick-casc-item' + (f.on ? ' on' : '')}
data-mp-fam={f.name}
data-mp-prov={f.prov}
onClick={(e) => {
e.preventDefault();
e.stopPropagation();
casc.onFam(f.prov, f.name);
                  }}
                >
<CascIco src={f.logo} alt={f.name} fb={f.fbUri} />
<span className="mpick-casc-lab">{f.name}</span>
<em className="mpick-casc-n">{f.n}</em>
<span className="mpick-casc-arrow">▸</span>
</button>
              ))}
</div>
<div className="mpick-casc-col mpick-casc-models">
{casc.groups !== null && casc.modelsHeadName !== null ? (
                <>
<div className="mpick-casc-head">
{casc.modelsHeadLogo ? <img src={casc.modelsHeadLogo} width={14} height={14} alt="" /> : null}
<b>{casc.modelsHeadName}</b>
</div>
<MpickGroups groups={casc.groups} />
</>
              ) : (
                <div className="mpick-casc-placeholder">
Elige un fabricante <span>▸</span>
</div>
              )}
</div>
</>
        ) : (
          <>
<div className="mpick-casc-col mpick-casc-fam">
<div className="mpick-casc-head mpick-casc-prov-all">
<b>Proveedores</b>
</div>
{casc.provs.map((p) => (
                <button
key={p.name}
type="button"
className="mpick-casc-item"
data-mp-prov-only={p.name}
onClick={(e) => {
e.preventDefault();
e.stopPropagation();
casc.onProv(p.name);
                  }}
                >
<CascIco src={p.logo} alt={p.name} fb={p.fbUri} />
<span className="mpick-casc-lab">{p.name}</span>
<em className="mpick-casc-n">{p.n}</em>
<span className="mpick-casc-arrow">▸</span>
</button>
              ))}
</div>
<div className="mpick-casc-col mpick-casc-models">
<div className="mpick-casc-placeholder">
Elige proveedor <span>▸</span>
</div>
</div>
</>
        )}
</div>
</>
  );
}

import { createPortal } from 'react-dom';
import { useSyncExternalStore } from 'react';

import { setMpickListViewSlice, useMpickListView, setMpickBrandsViewSlice, useMpickBrandsView, setMpickChipsViewSlice, useMpickChipsView } from '../../store/slices/misc';
export function uidOf(root?: Element | null): string {
  if (!root) return 'x';
  return (root as HTMLElement).dataset ? (root as HTMLElement).dataset.mpick || 'x' : 'x';
}

export { uidOf as mpickUidOf };
function searchVal(root?: Element | null): string {

  try {
    return getMpickQ(uidOf(root));
  } catch {
    return '';
  }
}

import { setMpickNav, getMpickNav } from '../../store/slices/mpickUi';

import {
getMpickQ, setMpickQ,
useMpickFilters, useMpickQ,
useMpickSelected, useMpickOpen, useMpickCount, setMpickCount, useMpickSaved,
} from '../../store/slices/mpickUi';
function _navUid(root?: Element | null): string {
  try {
    return ((root as HTMLElement | null)?.dataset?.mpick) || 'x';
  } catch {
    return 'x';
  }
}
export function onFam(root?: HTMLElement | null): (prov: string, fam: string) => void {
  return (prov: string, fam: string) => {
setMpickNav(_navUid(root), { prov: prov || '', fam: fam || '' });
fillMpickList(root as unknown as HTMLElement, searchVal(root));
  };
}
export function onProv(root?: HTMLElement | null): (prov: string) => void {
  return (prov: string) => {
setMpickNav(_navUid(root), { prov: prov || '', fam: '' });
fillMpickList(root as unknown as HTMLElement, searchVal(root));
  };
}
function withNav(state: MpickListState, root?: HTMLElement | null): MpickListState {
  if (state.kind !== 'full') return state;
  const casc = state.casc;
  if (casc.kind === 'fam') {
    return { kind: 'full', fav: state.fav, rec: state.rec, casc: { ...casc, onFam: onFam(root) } };
  }
  return { kind: 'full', fav: state.fav, rec: state.rec, casc: { ...casc, onProv: onProv(root) } };
}
export function showMpickBrands(root: HTMLElement | null, total: number, allOn: boolean, items: MpickBrand[]): void {
  if (!root) return;

setMpickBrandsViewSlice({ [uidOf(root)]: { total, allOn, items: items.filter((b) => !!b && typeof b === 'object') } });
}
export function showMpickChips(root: HTMLElement | null, chips: MpickChip[]): void {
  if (!root) return;

setMpickChipsViewSlice({ [uidOf(root)]: Array.isArray(chips) ? chips.filter((c) => !!c && typeof c === 'object') : [] });
}
export function showMpickList(root: HTMLElement | null, state: MpickListState): void {
  if (!root) return;

setMpickListViewSlice({ [uidOf(root)]: state });
}

const mpickShellReg = new Map<string, { el: Element; d: MpickShellData }>();
const mpickSlotsReg = new Map<string, { el: Element; gridCls: string | null; slots: MpickSlot[] }>();
let mpickMountVer = 0;
const mpickMountSubs = new Set<() => void>();
function mpickMountBump(): void {
mpickMountVer++;
mpickMountSubs.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}
function useMpickMountVer(): number {
  return useSyncExternalStore(
    (fn) => {
mpickMountSubs.add(fn);
      return () => {
mpickMountSubs.delete(fn);
      };
    },
    () => mpickMountVer,
    () => mpickMountVer,
  );
}
function mpickLive(el: Element): boolean {
  try {
    return el.isConnected !== false;
  } catch {
    return false;
  }
}
export function MpickShellHost(): React.JSX.Element | null {
useMpickMountVer();
  if (typeof document === 'undefined') return null;
  const out: React.ReactNode[] = [];
mpickShellReg.forEach((v, key) => {
    if (!mpickLive(v.el)) return;
out.push(<MpickShellLive key={key} boxKey={key} boxEl={v.el} uid={v.d.uid} d={v.d} />);
  });
  return <>{out}</>;
}

export function MpickShellDirect({ uid, d, inner }: { uid: string; d: MpickShellData; inner?: { chips?: React.ReactNode; brands?: React.ReactNode; list?: React.ReactNode } }): React.JSX.Element {
  const filters = useMpickFilters(uid);
  const q = useMpickQ(uid);
  const sel = useMpickSelected(uid);
  const open = useMpickOpen() === uid;

  const vistaWin = useBodyFlag('mpick-win98');
  const count = useMpickCount(uid);

  const saved = useMpickSaved(uid);
  const railFilled = mpickBrandsState(mpickUidMap(useMpickBrandsView())[uid]) !== null;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dropRef = useRef<HTMLDivElement | null>(null);
useEffect(() => {

    const root = rootRef.current;
    const drop = dropRef.current;
    try {
      if (!root || !drop) return;
      if (open) {
        (drop as unknown as Record<string, unknown>).__mpickRoot = root;
        if (drop.parentElement !== document.body) document.body.appendChild(drop);
drop.classList.add('open');
root.classList.add('open');
        try {
          const si = drop.querySelector('.mpick-search') as HTMLInputElement | null;
          if (si) si.focus();
        } catch {
          /* noop */
        }
      } else {
drop.classList.remove('open');
root.classList.remove('open');
        try {
          if (drop.parentElement !== root) root.appendChild(drop);
        } catch {
          /* noop */
        }
      }
    } catch {
      /* noop */
    }

    return () => {
      try {
        if (drop) drop.classList.remove('open');
        if (root) {
root.classList.remove('open');
          if (drop && drop.parentElement !== root) root.appendChild(drop);
        }
      } catch {
        /* noop */
      }
    };
  }, [open, uid]);
  const uiSel = sel.id ? sel : { id: d.selected, label: d.label };
  return (
    <MpickShell
d={d}
inner={inner ?? mpickInner(uid)}
uiRootRef={rootRef as unknown as React.Ref<HTMLDivElement>}
uiDropRef={dropRef as unknown as React.Ref<HTMLDivElement>}
ui={{
open: open,
q: q,
works: filters.work,
tiers: filters.tier,
brands: filters.brand,
selId: uiSel.id,
label: uiSel.label,
vistaWin: vistaWin,
count: count,
saved: saved,
railFilled: railFilled,
onSearch: (v: string) => {

          try {
setMpickQ(uid, v);
          } catch {
            /* noop */
          }
        },
      }}
    />
  );
}

function MpickShellLive({ boxKey, boxEl, uid, d }: { boxKey: string; boxEl: Element; uid: string; d: MpickShellData }): React.JSX.Element {
  return createPortal(
    <MpickShellDirect uid={uid} d={d} inner={mpickInner(uid)} />,
boxEl,
boxKey,
  );
}
export function MpickSlotsHost(): React.JSX.Element | null {
useMpickMountVer();
  if (typeof document === 'undefined') return null;
  const out: React.ReactNode[] = [];
mpickSlotsReg.forEach((v, key) => {
    if (!mpickLive(v.el)) return;
out.push(createPortal(<MpickSlots gridCls={v.gridCls} slots={v.slots} />, v.el, key));
  });
  return <>{out}</>;
}
export function showMpickShell(host: Element | null, d: MpickShellData): void {
  if (!host) return;
mpickShellReg.set('mpickShell:' + d.uid, { el: host, d });
mpickMountBump();
}

export function mpickInner(uid: string): { chips: React.JSX.Element; brands: React.JSX.Element; list: React.JSX.Element } {
  return { chips: <MpickChipsHost uid={uid} />, brands: <MpickBrandsHost uid={uid} />, list: <MpickListHost uid={uid} /> };
}
export function showMpickSlots(box: Element | null, key: string, gridCls: string | null, slots: MpickSlot[]): void {
  if (!box) return;
mpickSlotsReg.set(key, { el: box, gridCls, slots });
mpickMountBump();
}

function mpickUidMap(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  return v as Record<string, unknown>;
}
function mpickBrandsState(v: unknown): { total: number; allOn: boolean; items: MpickBrand[] } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { total?: unknown; allOn?: unknown; items?: unknown };
  if (typeof o.total !== 'number' || !Array.isArray(o.items)) return null;
  return {
total: o.total,
allOn: o.allOn === true,
items: o.items.filter((b): b is MpickBrand => !!b && typeof b === 'object' && typeof (b as MpickBrand).brand === 'string'),
  };
}
export function MpickBrandsHost({ uid }: { uid: string }): React.JSX.Element {
  const st = mpickBrandsState(mpickUidMap(useMpickBrandsView())[uid]);
  return (
    <div className="mpick-brands mpick-brand-filters">
{st ? <MpickBrands total={st.total} allOn={st.allOn} items={st.items} /> : null}
</div>
  );
}
function mpickChipsState(v: unknown): MpickChip[] | null {
  if (!Array.isArray(v)) return null;
  return v.filter((c): c is MpickChip => !!c && typeof c === 'object');
}
export function MpickChipsHost({ uid }: { uid: string }): React.JSX.Element {
  const chips = mpickChipsState(mpickUidMap(useMpickChipsView())[uid]);
  return (
    <div className="mpick-active-filters" data-mpick-active>
{chips ? <MpickChips chips={chips} /> : null}
</div>
  );
}
function mpickListState(v: unknown): MpickListState | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; hayCatalogo?: unknown; fav?: unknown; rec?: unknown; casc?: unknown };
  if (o.kind === 'empty') return { kind: 'empty', hayCatalogo: o.hayCatalogo === true };
  if (o.kind !== 'full' || !o.casc || typeof o.casc !== 'object') return null;
  const ck = (o.casc as { kind?: unknown }).kind;
  if (ck !== 'fam' && ck !== 'provs') return null;
  return { kind: 'full', fav: (o.fav && typeof o.fav === 'object' ? o.fav : null) as MpickRec | null, rec: (o.rec && typeof o.rec === 'object' ? o.rec : null) as MpickRec | null, casc: o.casc as MpickCasc };
}
export function MpickListHost({ uid }: { uid: string }): React.JSX.Element {
  const ref = useRef<HTMLDivElement | null>(null);
  const [root, setRoot] = useState<HTMLElement | null>(null);
useLayoutEffect(() => {
    let el: HTMLElement | null = null;
    try {
el = ref.current && ref.current.closest ? (ref.current.closest('[data-mpick]') as HTMLElement | null) : null;
    } catch {
el = null;
    }
    if (el !== root) setRoot(el);
  }, [root]);
  const st = mpickListState(mpickUidMap(useMpickListView())[uid]);
  if (!st) return <div className="mpick-list" ref={ref} />;
  const shown = root ? withNav(st, root) : st;
  return (
    <div className="mpick-list" ref={ref}>
<MpickListView state={shown} />
</div>
  );
}

import { resolveFamGroupsData, mpickActiveChipsData, mpickBrandCountsData, mpickFilterRowsData, mpickRecData, mpickFavData, mpickTreeData, mpickProvKeysData } from './models-run';
import { getMultiVals } from './models';

import { AIP as AIP_CATALOG } from '../../core/catalog';

export const AIP: AipRow[] = AIP_CATALOG as unknown as AipRow[];
import type { AipRow } from '../../store/types';
import { brandLogo, logoFallbackDataUri } from '../sistema/brands';
import { safeCatch } from '../../lib/utils';

import { useBodyFlag } from '../../store/slices/bodyFlags';
import { MpickShell, type MpickShellData } from './mpickshell';
import { WORK_ROLES } from './workroles';
import { isProviderReadyData as isProviderReady } from './ai-run';

export function fillMpickBrandFilters(root?: HTMLElement | null) {
    if (!root)
        return;
    const scope = mpickDropEl(root) || root;
    const box = scope.querySelector('.mpick-brand-filters');
    if (!box)
        return;
    const d = mpickBrandCountsData({
onlyReady: root.dataset.onlyready !== '0',

tierFilter: getMultiVals(root as unknown as HTMLElement, 'tier').join(',') || 'all',
workFilter: getMultiVals(root as unknown as HTMLElement, 'work').join(',') || 'all',
chatOnly: root.dataset.mpick === 'term',
    });
    const cur = getMultiVals(root as unknown as HTMLElement, 'brand').join(',') || '';
    const items = d.keys.map(function (b: string) {
        return { brand: b, n: (d.brands as Record<string, unknown>)[b] as number, on: cur === b, logo: brandLogo(b) || '' };
    });
showMpickBrands(root, d.total, !cur, items);

}

export function updateMpickActiveFilters(root?: HTMLElement | null) {
    if (!root)
        return;
    const scope = mpickDropEl(root) || root;
    const el = scope.querySelector('[data-mpick-active]');
    if (!el)
        return;
showMpickChips(root, mpickActiveChipsData({
works: getMultiVals(root, 'work'),
tiers: getMultiVals(root, 'tier'),
brands: getMultiVals(root, 'brand'),
    }));
}
export function mpickDropEl(root?: Element | null) {
    if (!root)
        return null;
    const d = root.querySelector('.mpick-drop');
    if (d)
        return d;
    const all = document.querySelectorAll('body > .mpick-drop');
    for (let i = 0; i < all.length; i++) {
        const cand = all[i] as Element & { __mpickRoot?: unknown };
        if (cand.__mpickRoot === root)
            return cand;
    }
    return null;
}

export function resolveFamGroups(seriesMap?: Record<string, unknown[]>, selected?: string, workFilter?: string) {
    return resolveFamGroupsData(seriesMap as unknown, selected as unknown, workFilter as unknown);
}

export function fillMpickList(root?: HTMLElement | null, q?: string) {
    if (!root)
        return;
    const scope = mpickDropEl(root) || root;
    const list = scope.querySelector('.mpick-list');
    if (!list)
        return;
    const onlyReady = root.dataset.onlyready !== '0';
    const selected = root.dataset.value || '';

    const tierFilter = getMultiVals(root as unknown as HTMLElement, 'tier').join(',') || 'all';
    const brandFilter = getMultiVals(root as unknown as HTMLElement, 'brand').join(',') || '';
    const workFilter = getMultiVals(root as unknown as HTMLElement, 'work').join(',') || 'all';
    const chatOnly = root.dataset.mpick === 'term';
updateMpickActiveFilters(root);
    const matched = mpickFilterRowsData({ q: q, onlyReady: onlyReady, tierFilter: tierFilter, brandFilter: brandFilter, workFilter: workFilter, chatOnly: chatOnly });
    try {
        const ag = scope.querySelector('[data-mpick-agent]') as HTMLElement | null;
        if (ag)
ag.hidden = !((isProviderReady('puter') || isProviderReady('openrouter')));
    }
    catch (e) {
safeCatch(e, "models");
    }
    if (!matched.length) {

        const hayCatalogo = AIP.length > 3;
showMpickList(root, { kind: 'empty', hayCatalogo: hayCatalogo });

setMpickCount(uidOf(root), '0 modelos');
        return;
    }
    let _n = 0;

    let rec = null;
    const recItems = mpickRecData(matched, workFilter, tierFilter, selected);
    if (recItems.length) {
        const wlab = (WORK_ROLES.find(function (x) {
            return x.id === workFilter;
        }) || {}).label || 'esta tarea';
rec = { head: '★ Recomendados' + (workFilter !== 'all' ? ' · ' + wlab : ' · Free'), n: recItems.length, items: recItems };
_n += recItems.length;
    }

    
    let fav: MpickRec | null = null;
    try {
      const favItems = mpickFavData(matched, selected);
      if (favItems.length) {
        const favIds = favItems.map(function (it) {
          return String(it.id);
        });
        if (rec && rec.items) {
          const kept = rec.items.filter(function (it) {
            return favIds.indexOf(String(it.id)) < 0;
          });
          rec = kept.length ? { head: rec.head, n: kept.length, items: kept } : null;
          _n -= recItems.length - (kept.length);
        }
        fav = { head: '★ Favoritos', n: favItems.length, items: favItems };
        _n += favItems.length;
      }
    } catch (e) {
safeCatch(e, "models");
    }

    const tree = mpickTreeData(matched);
    const provKeys = mpickProvKeysData(tree);

    try {
fillMpickBrandFilters(root as unknown as HTMLElement);
    }
    catch (e) {
safeCatch(e, "models");
    }

    const _nav = getMpickNav(_navUid(root));
    let navProv = _nav.prov || '';
    let navFam = _nav.fam || '';

    const brandF = (getMultiVals(root as unknown as HTMLElement, 'brand').join(',') || '').trim();
    if (brandF) {
        const match = provKeys.find(function (p: string) {
            return p.toLowerCase() === brandF.toLowerCase() || p.toLowerCase().indexOf(brandF.toLowerCase()) >= 0;
        });
        if (match)
navProv = match;
    }
    if (!navProv && provKeys.length === 1)
navProv = provKeys[0];
    if (navProv && provKeys.indexOf(navProv) < 0) {
navProv = provKeys[0] || '';
navFam = '';
    }

    let casc: MpickCasc;

    if (navProv) {
        const famMap = tree[navProv] || {};
        const famKeys = Object.keys(famMap).sort(function (a: string, b: string) {
            if (a === 'Otros' || a === 'Puter')
                return 1;
            if (b === 'Otros' || b === 'Puter')
                return -1;
            return a.localeCompare(b);
        });
        let plg = '';
        try {
plg = typeof brandLogo === 'function' ? brandLogo(navProv) : '';
        }
        catch (e) {
safeCatch(e, "models");
        }
        const fams = famKeys.map(function (fam: string) {
            let fc = 0;
Object.keys(famMap[fam]).forEach(function (sk: string) {
fc += famMap[fam][sk].length;
            });
            let flg = '';
            try {
flg = typeof brandLogo === 'function' ? brandLogo(fam) : '';
            }
            catch (e) {
safeCatch(e, "models");
            }
            return { name: fam, n: fc, on: navFam === fam, logo: flg || '', fbUri: logoFallbackDataUri(fam.slice(0, 2), '#8bb6fa'), prov: navProv };
        });

        let modelsHeadLogo = '', modelsHeadName = null, groups = null;
        if (navFam && famMap[navFam]) {
            let flg2 = '';
            try {
flg2 = typeof brandLogo === 'function' ? brandLogo(navFam) : '';
            }
            catch (e) {
safeCatch(e, "models");
            }
            const _fm1 = resolveFamGroups(famMap[navFam], selected, workFilter);
_n += _fm1.count;
modelsHeadLogo = flg2 || '';
modelsHeadName = navFam;
groups = _fm1.groups;
        }
casc = { kind: 'fam', headLogo: plg || '', headName: navProv as string, fams: fams as unknown as MpickFam[], modelsHeadLogo: modelsHeadLogo, modelsHeadName: modelsHeadName as string | null, groups: groups as unknown as MpickSeriesGroup[] | null, onFam: onFam(root) };
    }
    else {

        const provs = provKeys.map(function (prov: string) {
            let pc = 0;
Object.keys(tree[prov]).forEach(function (fk: string) {
Object.keys(tree[prov][fk]).forEach(function (sk: string) {
pc += tree[prov][fk][sk].length;
                });
            });
            let lg = '';
            try {
lg = typeof brandLogo === 'function' ? brandLogo(prov) : '';
            }
            catch (e) {
safeCatch(e, "models");
            }
            return { name: prov, n: pc, logo: lg || '', fbUri: logoFallbackDataUri(prov.slice(0, 2), '#3d9bff') };
        });
casc = { kind: 'provs', provs: provs as unknown as MpickProv[], onProv: onProv(root) };
    }
showMpickList(root, { kind: 'full', fav: fav, rec: rec, casc: casc });

setMpickCount(uidOf(root), matched.length + ' modelo' + (matched.length === 1 ? '' : 's'));
}
