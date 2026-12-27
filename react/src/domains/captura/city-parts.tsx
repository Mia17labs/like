import { type CountryMeta, type SavedCity, type CityListState, type GeoRow } from './city-types';

import { registerAct } from '../../lib/events';
import { debounce } from '../../lib/debounce';

import { autoLocateZone } from './gps-locate';
import { getRadar } from '../../store/slices/radar';
import type { ActName } from '../../lib/actNames';

let __cityGeoAbort: AbortController | null = null;

async function autoLocateCity(uid?: string, ev?: Event): Promise<void> {
  if (ev) {
    try {
      (ev as Event).preventDefault();
      (ev as Event).stopPropagation();
    } catch { /* noop */ }
  }
  try {
    await autoLocateZone(ev);
    let z = '';
    try {
      const r = getRadar() || {};
z = r.zone || '';
    } catch {
z = '';
    }
    if (z) cityPickerSet(uid, z);
  } catch { /* sin auto: noop */ }
}

import {
cityGetData as _cityGetData,
cityConnFlags as _cityConnFlags,
cascData as _cascData,
runCitySearch as _runCitySearch,
pickerSetData as _pickerSetData,
addCustomData as _addCustomData,
decodeCityGeo as _decodeCityGeo,
} from './city-run';
import { haversineKm as _haversineKm } from './geo';
import { getCustomCities as _getCustomCities, syncCustomCitiesFromS as _syncCustomCitiesFromS } from '../../store/slices/commerce';
import { getMapCity as _getMapCity, syncMapCityFromS as _syncMapCityFromS } from '../../store/slices/misc';

import { resolveAct as _resolveAct } from '../../lib/events';
import type React from 'react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useSyncExternalStore } from 'react';

import { getCityUi, setCityUiSlice, useCityUi } from '../../store/slices/cityUi';
import { useZone } from '../../store/slices/zone';

import { setCityBtnViewSlice as _setCityBtnViewSlice, setCityShellViewSlice as _setCityShellViewSlice, setCityGeoViewSlice as _setCityGeoViewSlice, setCityAddViewSlice as _setCityAddViewSlice, setCityListViewSlice as _setCityListViewSlice, useCityBtnView as _useCityBtnView, useCityShellView as _useCityShellView, useCityGeoView as _useCityGeoView, useCityAddView as _useCityAddView, useCityListView as _useCityListView } from '../../store/slices/misc';

import { safeCatch as _safeCatchDirect } from '../../lib/utils';

import { getCityPick as _getCityPick } from '../../store/slices/cityPick';

function _geoPickAndSetCity(...a: unknown[]): unknown {
  try {

    const f = _resolveAct('geoPickAndSetCity');
    if (typeof f === 'function') return f(...a);
  } catch { /* sin vista */ }
  return undefined;
}

function _qs(sel: string): HTMLInputElement | null {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) as HTMLInputElement | null : null;
  } catch {
    return null;
  }
}

function _safe(e: unknown, ctx = 'city'): void {
  try {
_safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

function showCityBtn(uid: string, name: string, cm: CountryMeta): void {
  if (!_qs('.city-pick[data-uid="' + uid + '"] .city-pick-btn')) return;
_setCityBtnViewSlice({ [uid]: { name, cm } });
}
function mountId(uid: string): string {
  return uid === 'ov' ? 'ovCityMount' : uid === 'gp' ? 'gpCityMount' : 'cityMount_' + uid;
}
function showCityMount(uid: string, selected: string, cm: CountryMeta): void {

_setCityBtnViewSlice({ [uid]: null });

cityMountReg.set('mount:' + uid, { uid, selected, cm });
cityMountBump();
}
function showCityShell(uid: string): void {

_setCityShellViewSlice({ [uid]: true });
}
function showCityGeo(uid: string, om: boolean, nom: boolean, pl: boolean, hasKey: boolean): void {
_setCityGeoViewSlice({ [uid]: { om, nom, pl, hasKey } });
}
function showCityAdd(uid: string, saved: SavedCity[]): void {
_setCityAddViewSlice({ [uid]: Array.isArray(saved) ? saved.filter((c) => !!c && typeof c === 'object') : [] });
}
function showCityList(uid: string, state: CityListState): void {

  const st = state.kind === 'failed'
? { kind: 'failed', err: String((state.err as { message?: unknown } | null)?.message ?? state.err ?? '') } as CityListState
: state;
_setCityListViewSlice({ [uid]: st });
}

export function cityGet(name?: string) {
  return _cityGetData(name ?? '');
}

export function cityPickerValue(uid?: string): string {
  const h =
_qs('#cityVal_' + uid) ||
    (() => {
      try {
        return document.getElementById(uid === 'ov' ? 'ovCity' : uid === 'gp' ? 'gpCity' : 'cityVal_' + uid) as HTMLInputElement | null;
      } catch {
        return null;
      }
    })();
  return h ? h.value : '';
}
export function cityCloseCasc(uid?: string): void {

  try {
    const cur = getCityUi().openUid;
    if (!uid || cur === uid) setCityUiSlice({ openUid: null });
  } catch (e) {
_safe(e, 'cityCloseCasc');
  }

}

const __cityPickHandlers: Record<string, (name?: string) => void> = {};
export function registerCityPickHandler(key: string, fn: (name?: string) => void): void {
__cityPickHandlers[key] = fn;
}
let __cityGeoReq = 0;
const debouncedCitySearch = debounce(function (uid?: string, q?: string) {
cityRenderCasc(uid, q);
}, 280);
export function cityPickerSet(uid?: string, name?: string, silent?: boolean): void {
  const d = _pickerSetData(name ?? '');
  let hidden: HTMLInputElement | null = null;
  try {
hidden = document.getElementById(uid === 'ov' ? 'ovCity' : uid === 'gp' ? 'gpCity' : 'cityVal_' + uid) as HTMLInputElement | null;
  } catch {
hidden = null;
  }
  if (hidden) hidden.value = d.value;
  const btn = _qs('.city-pick[data-uid="' + uid + '"] .city-pick-btn');
  if (btn) {
showCityBtn(uid ?? '', d.btnName, d.cm);
  }
  try {
cityCloseCasc(uid);
  } catch {
    try {
cityCloseCasc();
    } catch (e2) {
_safe(e2, 'city');
    }
  }
  try {
    const hs = __cityPickHandlers;
    if (!silent && hs && hs[uid ?? '']) {
      try {
hs[uid ?? ''](name);
      } catch (e) {
_safe(e, 'city');
      }
    }
  } catch {
    /* noop */
  }
}
export function cityPickerMount(uid?: string, selected?: string): void {
  let mount: HTMLElement | null = null;
  try {
mount = document.getElementById(uid === 'ov' ? 'ovCityMount' : uid === 'gp' ? 'gpCityMount' : 'cityMount_' + uid);
  } catch {
mount = null;
  }
  if (!mount) return;
  if (!selected) selected = cityPickerValue(uid) || '';

  if (!selected && (uid === 'ov' || uid === 'gp')) {
    const saved = _getCityPick();
selected = (uid === 'ov' ? saved.ov : saved.gp) || '';
  }
  const meta = selected ? cityGet(selected) : null;
  const cc = meta ? meta[0] : '';

  const cm = { name: cc || '', flag: '' };
showCityMount(uid ?? '', selected ?? '', cm);
  if (selected) cityPickerSet(uid, selected, true);
}
export function cityToggleCasc(uid?: string, ev?: Event): void {
  if (ev) {
    try {
ev.preventDefault();
ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    } catch (eEv) {
_safe(eEv, 'city');
    }
  }

  try {
    const cur = getCityUi().openUid ?? '';
    const id = uid ?? '';
    if (cur === id) {
cityCloseCasc(uid);
      return;
    }
    try {
cityCloseCasc();
    } catch (e0) {
_safe(e0, 'city');
    }
setCityUiSlice({ openUid: id, q: '' });
cityRenderCasc(uid, '');
  } catch (eT) {
_safe(eT, 'city');
  }
}
export function cityRenderCasc(uid?: string, q?: string, country?: unknown): void {
  void country;
uid = uid ?? '';

  try {
    if ((getCityUi().openUid ?? '') !== uid) return;
  } catch {
    return;
  }
q = String(q ?? getCityUi().q ?? '').trim();
_syncCustomCitiesFromS();
  const saved = _getCustomCities() || [];
  const flags = _cityConnFlags();
showCityShell(uid);

showCityGeo(uid, flags.om, flags.nom, flags.pl, flags.hasKey);
showCityAdd(uid, saved);
  const dec = _cascData(q);
  if (dec.kind === 'short') {
showCityList(uid, { kind: 'short', any: dec.any });
    return;
  }
  if (dec.kind === 'nosource') {
showCityList(uid, { kind: 'nosource' });
    return;
  }
showCityList(uid, { kind: 'searching' });
  let reqId = 0;
  try {
reqId = __cityGeoReq = __cityGeoReq + 1;
    if (__cityGeoAbort) {
      try {
__cityGeoAbort.abort();
      } catch {
        /* noop */
      }
    }
    const ctrl = new AbortController();
__cityGeoAbort = ctrl;
    const qSnap = q;
    const uidSnap = uid;
_runCitySearch(q, ctrl.signal).then(function (rows: GeoRow[] | undefined) {
      if (reqId !== __cityGeoReq) return;

      try {
        if ((getCityUi().openUid ?? '') !== uidSnap) return;
      } catch {
        return;
      }
      if (!rows || !rows.length) {
showCityList(uid, { kind: 'noresults', q: qSnap });
        return;
      }
showCityList(uid, { kind: 'rows', rows: rows, uid: uid });
    }).catch(function (err: unknown) {
      try {
        if ((getCityUi().openUid ?? '') !== uidSnap) return;
      } catch {
        return;
      }
showCityList(uid, { kind: 'failed', err: err });
    });
  } catch {
    /* noop */
  }
}
export function cityPickGeo(this: unknown, uid?: string): void {
  const el = this as Element | null;
  if (!el || !el.getAttribute) return;
  const obj = _decodeCityGeo(el.getAttribute('data-geo'));
  if (!obj) return;
  try {
_geoPickAndSetCity(uid, obj);
  } catch (err) {
_safe(err, 'city');
  }
}
function callCity(name: ActName, ...args: unknown[]): void {
  try {
    const f = _resolveAct(name);
    if (typeof f === 'function') f(...args);
  } catch {
    /* noop */
  }
}

function GlobeSvg(): React.JSX.Element {
  return (
    <svg className="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
<circle cx="12" cy="12" r="9" />
<path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
</svg>
  );
}

function cityUidMap(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  return v as Record<string, unknown>;
}
function cityBtnState(v: unknown): { name: string; cm: CountryMeta } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { name?: unknown; cm?: unknown };
  if (typeof o.name !== 'string' || !o.cm || typeof o.cm !== 'object') return null;
  const cm = o.cm as { flag?: unknown; name?: unknown };
  return { name: o.name, cm: { flag: typeof cm.flag === 'string' ? cm.flag : '', name: typeof cm.name === 'string' ? cm.name : '' } };
}
export function CityBtnHost({ uid, selected, cm }: { uid: string; selected: string; cm: CountryMeta }): React.JSX.Element {
  const st = cityBtnState(cityUidMap(_useCityBtnView())[uid]);
  if (st) return <CityBtnContent name={st.name} cm={st.cm} />;
  return (
    <>
<span className="city-pick-flag">{selected ? cm.flag || <GlobeSvg /> : <GlobeSvg />}</span>
<span className="city-pick-txt">
<b>{selected || 'Select city'}</b>
<em>{selected ? cm.name || '' : 'Search maps API'}</em>
</span>
<span className="city-pick-chev" aria-hidden="true">▾</span>
</>
  );
}
export function CityShellHost({ uid }: { uid: string }): React.JSX.Element | null {
  const m = cityUidMap(_useCityShellView());
  if (!m[uid]) return null;
  return <CityShell uid={uid} />;
}
function cityGeoState(v: unknown): { om: boolean; nom: boolean; pl: boolean; hasKey: boolean } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.om !== 'boolean' || typeof o.nom !== 'boolean' || typeof o.pl !== 'boolean' || typeof o.hasKey !== 'boolean') return null;
  return { om: o.om, nom: o.nom, pl: o.pl, hasKey: o.hasKey };
}
export function CityGeoHost({ uid }: { uid: string }): React.JSX.Element | null {
  const st = cityGeoState(cityUidMap(_useCityGeoView())[uid]);
  if (!st) return null;
  return <CityGeo uid={uid} om={st.om} nom={st.nom} pl={st.pl} hasKey={st.hasKey} />;
}
function cityAddState(v: unknown): SavedCity[] | null {
  if (!Array.isArray(v)) return null;
  return v.filter((c): c is SavedCity => !!c && typeof c === 'object');
}
export function CityAddHost({ uid }: { uid: string }): React.JSX.Element | null {
  const saved = cityAddState(cityUidMap(_useCityAddView())[uid]);
  if (!saved) return null;
  return <CityAdd uid={uid} saved={saved} />;
}
function cityListState(v: unknown): CityListState | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; any?: unknown; q?: unknown; rows?: unknown; uid?: unknown; err?: unknown };
  if (o.kind === 'short') return { kind: 'short', any: o.any === true };
  if (o.kind === 'nosource') return { kind: 'nosource' };
  if (o.kind === 'searching') return { kind: 'searching' };
  if (o.kind === 'noresults' && typeof o.q === 'string') return { kind: 'noresults', q: o.q };
  if (o.kind === 'failed') return { kind: 'failed', err: typeof o.err === 'string' ? o.err : '' };
  if (o.kind === 'rows' && Array.isArray(o.rows) && typeof o.uid === 'string') {
    return { kind: 'rows', rows: o.rows.filter((r): r is GeoRow => !!r && typeof r === 'object'), uid: o.uid };
  }
  return null;
}
export function CityListHost({ uid }: { uid: string }): React.JSX.Element | null {
  const st = cityListState(cityUidMap(_useCityListView())[uid]);
  if (!st) return null;
  return <CityList uid={uid} state={st} />;
}

export function CityBtnContent({ name, cm }: { name: string; cm: CountryMeta }): React.JSX.Element {
  return (
    <>
<span className="city-pick-flag">{cm.flag || <GlobeSvg />}</span>
<span className="city-pick-txt">
<b>{name || 'Select city'}</b>
<em>{cm.name || ''}</em>
</span>
<span className="city-pick-chev" aria-hidden="true">▾</span>
</>
  );
}

function SearchSvg(): React.JSX.Element {
  return (
    <svg className="ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
  );
}

export function CityMountShell({ uid, selected, cm }: { uid: string; selected: string; cm: CountryMeta }): React.JSX.Element {

  const open = (useCityUi().openUid ?? '') === uid;
  return (
    <div className="city-pick" data-uid={uid}>
<div className="city-pick-row">
<button type="button" className="city-pick-btn" data-arg={uid} onClick={(e) => cityToggleCasc(uid, e as unknown as Event)}>
<CityBtnHost uid={uid} selected={selected} cm={cm} />
</button>
<button type="button" className="city-act city-act-search" title="Open city search" aria-label="Open city search" data-arg={uid} onClick={(e) => cityToggleCasc(uid, e as unknown as Event)}><SearchSvg /></button>
</div>
<div className="city-casc" id={'cityCasc_' + uid} hidden={!open}><CityShellHost uid={uid} /></div>
</div>
  );
}

const cityMountReg = new Map<string, { uid: string; selected: string; cm: CountryMeta }>();
let cityMountVer = 0;
const cityMountSubs = new Set<() => void>();
function cityMountBump(): void {
cityMountVer++;
cityMountSubs.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}
export function CityMountHost(): React.JSX.Element | null {
useSyncExternalStore(
    (fn) => {
cityMountSubs.add(fn);
      return () => {
cityMountSubs.delete(fn);
      };
    },
    () => cityMountVer,
    () => cityMountVer,
  );
  if (typeof document === 'undefined') return null;
  const out: React.ReactNode[] = [];
cityMountReg.forEach((m, key) => {
    let anchor: Element | null = null;
    try {
      const a = document.getElementById(mountId(m.uid));
anchor = a && a.isConnected ? a : null;
    } catch {
anchor = null;
    }
    if (!anchor) return;
out.push(createPortal(<CityMountShell uid={m.uid} selected={m.selected} cm={m.cm} />, anchor, key));
  });
  return <>{out}</>;
}

function LocateSvg(): React.JSX.Element {
  return (
    <svg className="ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2" /></svg>
  );
}

function PinSvg(): React.JSX.Element {
  return (
    <svg className="ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2" /></svg>
  );
}

export function CityShell({ uid }: { uid: string }): React.JSX.Element {

  const q = useCityUi().q;

  const locBusy = useZone().locateBusy === true;
  const inputRef = useRef<HTMLInputElement | null>(null);
useEffect(() => {
    const t = setTimeout(function () {
      try {
inputRef.current?.focus();
      } catch {
        /* noop */
      }
    }, 30);
    return () => clearTimeout(t);
  }, []);
  const clearSearch = () => {
setCityUiSlice({ q: '' });
cityRenderCasc(uid, '');
    try {
inputRef.current?.focus();
    } catch {
      /* noop */
    }
  };

  return (
    <div className="city-casc-inner city-casc-fan">
<div className="city-casc-head">
<div className="city-casc-head-title">Select city</div>
<button type="button" className="city-casc-x" data-arg={uid} onClick={() => cityCloseCasc(uid)} aria-label="Cerrar">
✕
        </button>
</div>
<div className="city-casc-actions">
<button type="button" className="zfan-chip zfan-chip-locate" data-arg={uid} disabled={locBusy} onClick={(e) => { void autoLocateCity(uid, e as unknown as Event); }}><LocateSvg /> Auto-locate</button>
<button type="button" className="zfan-chip" data-arg={uid} onClick={clearSearch}>
Clear
        </button>
</div>
<div className="city-casc-search">
<input
type="search"
id={'cityCascInput_' + uid}
ref={inputRef}
className="input"
placeholder="Search city (e.g. Madrid)…"
aria-label="Search city (e.g. Madrid)…"
autoComplete="off"
data-arg={uid}
value={q}
onChange={(e) => {
            const v = (e.target as HTMLInputElement).value;
setCityUiSlice({ q: v });
debouncedCitySearch(uid, v);
          }}
        />
</div>
<div className="zfan-geo-connect city-geo-connect" id={'cityGeoConnect_' + uid}><CityGeoHost uid={uid} /></div>
<div className="city-casc-body u-block-maxh220-scrl ">
<div className="city-casc-list" id={'cityCascList_' + uid}><CityListHost uid={uid} /></div>
</div>
<div className="city-casc-add" id={'cityCascAdd_' + uid}><CityAddHost uid={uid} /></div>
</div>
  );
}

export function CityGeo({ uid, om, nom, pl, hasKey }: { uid: string; om: boolean; nom: boolean; pl: boolean; hasKey: boolean }): React.JSX.Element {
  return (
    <>
<div className="zfan-geo-row">
<div className="zfan-geo-name"><b>Open-Meteo</b><em>Free · no key</em></div>
<button type="button" className={'btn btn-mini ' + (om ? 'btn-primary' : '')} data-args={'["openmeteo",' + !om + ',"' + uid + '"]'} onClick={() => callCity('cityToggleSourceRefresh', 'openmeteo', !om, uid)}>
{om ? 'Conectado' : 'Conectar'}
</button>
</div>
<div className="zfan-geo-row">
<div className="zfan-geo-name"><b>Nominatim (OSM)</b><em>OpenStreetMap · no key</em></div>
<button type="button" className={'btn btn-mini ' + (nom ? 'btn-primary' : '')} data-args={'["nominatim",' + !nom + ',"' + uid + '"]'} onClick={() => callCity('cityToggleSourceRefresh', 'nominatim', !nom, uid)}>
{nom ? 'Conectado' : 'Conectar'}
</button>
</div>
<div className="zfan-geo-row">
<div className="zfan-geo-name"><b>Google Places</b><em>{hasKey ? 'Key saved' : 'Necesita clave en Conexiones'}</em></div>
<button type="button" className={'btn btn-mini ' + (pl ? 'btn-primary' : '')} data-arg={!pl} onClick={() => callCity('connectPlacesOrOpen', !pl)}>
{pl ? 'Conectado' : hasKey ? 'Conectar' : 'Añadir clave'}
</button>
</div>
</>
  );
}

export function CityList({ uid, state }: { uid: string; state: CityListState }): React.JSX.Element {
  if (state.kind === 'short') {
    return (
      <div className="zfan-empty zfan-empty-compact">
<p>{state.any ? 'Type the city to search' : 'Connect a source first'}</p>
<span>{state.any ? 'Write the zone or city in the box above (min. 2 characters) and results will appear here' : 'Open-Meteo or OSM → Connect'}</span>
</div>
    );
  }
  if (state.kind === 'nosource') {
    return (
      <div className="zfan-empty">
<p>No source connected</p>
<span>Press Connect on Open-Meteo or OSM above</span>
</div>
    );
  }
  if (state.kind === 'searching') {
    return (
      <div className="zfan-empty">
<p>Searching…</p>
</div>
    );
  }
  if (state.kind === 'noresults') {
    return (
      <div className="zfan-empty">
<p>No results</p>
<span>Try another spelling for “{state.q}”</span>
</div>
    );
  }
  if (state.kind === 'failed') {
    return (
      <div className="zfan-empty">
<p>Search failed</p>
<span>{String(((state.err as Record<string, unknown>)?.message as string | undefined) || state.err)}</span>
</div>
    );
  }
  return (
    <>
{state.rows.map((x, i) => {
        const meta = [x.source, x.country || x.cc].filter(Boolean).join(' · ');
        return (
          <button key={i} type="button" className="city-casc-item" data-geo={encodeURIComponent(JSON.stringify(x))} data-arg={uid} onClick={(e) => cityPickGeo.call(e.currentTarget as Element, uid)}>
<span><PinSvg /></span>
<span className="city-casc-item-name">{x.label || x.name}</span>
<em>{meta}</em>
</button>
        );
      })}
</>
  );
}

export function CityAdd({ uid, saved }: { uid: string; saved: SavedCity[] }): React.JSX.Element {
  return (
    <>
<div className="city-casc-add-title">Saved · {saved.length}</div>
{saved.length ? (
        <>
{saved.slice(0, 40).map((c, i) => (
            <button key={i} type="button" className="city-casc-item" data-args={JSON.stringify([uid, c.name])} onClick={() => cityPickerSet(uid, c.name)}>
<b>{c.name}</b>
<em>{c.source || c.cc || ''}</em>
</button>
          ))}
</>
      ) : (
        <p className="empty u-pad8">No saved cities yet</p>
      )}
</>
  );
}

registerAct('cityRenderCasc', (a) => cityRenderCasc(a as string | undefined));
