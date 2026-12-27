import type React from 'react';
import { BrandImg } from '../sistema/icons';
import { useConn } from '../../store/slices/conn';
import { useServerKey } from '../../lib/use-server-key';
import type { SideData, ZoneRow, GeoRowData, GeoPanelData, ZoneBox } from './zone-types';

function SrcSvg(): React.JSX.Element {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2v4" /><path d="M8 6a4 4 0 0 0-4 4v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 2v-2a4 4 0 0 0 2-2v-2a4 4 0 0 0-4-4" /><path d="M8 12v4a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4v-4" /><path d="M9 20h6" /></svg>
  );
}

function SideBtn({ cc, flagHtml, name, n, on }: { cc: string; flagHtml: string; name: string; n: number | null; on: boolean }): React.JSX.Element {
  return (
    <button type="button" className={'zfan-side-item' + (on ? ' on' : '')} data-cc={cc} data-act="pickZoneSide" data-arg-this data-stop>
{flagHtml && flagHtml !== name ? <span className="zfan-side-flag">{flagHtml}</span> : null}
<span className="zfan-side-name">{name}</span>
<span className="zfan-side-n">{n}</span>
</button>
  );
}

export function ZoneSide({ d }: { d: SideData }): React.JSX.Element {
  return (
    <>
<SideBtn cc="__recent" flagHtml="" name="Recent" n={d.recentN} on={d.activeCc === '__recent'} />
<SideBtn cc="__results" flagHtml="" name="Results" n={d.hitsN} on={d.activeCc === '__results'} />
<SideBtn cc="__saved" flagHtml="" name="Saved" n={d.savedN} on={d.activeCc === '__saved'} />
<button type="button" className={'zfan-side-item' + (d.activeCc === '__src' ? ' on' : '')} data-cc="__src" data-act="pickZoneSide" data-arg-this data-stop>
<span className="zfan-side-flag"><SrcSvg /></span>
<span className="zfan-side-name">Sources</span>
{d.anySrc ? <span className="zfan-side-n">ON</span> : null}
</button>
{d.countries.map((c) => (
        <SideBtn key={c.cc} cc={c.cc} flagHtml={c.flagHtml} name={c.name} n={c.n} on={c.on} />
      ))}
</>
  );
}

export function ZoneRowBtn({ r }: { r: ZoneRow }): React.JSX.Element {
  const cls = 'zfan-row' + (r.on ? ' on' : '');
  const inner = (
    <>
<span className="zfan-row-flag">{r.flagHtml}</span>
<span className="zfan-row-name">{r.name}</span>
{r.meta ? <span className="zfan-row-meta">{r.meta}</span> : null}
</>
  );
  if (r.act === 'pickZoneRow') {
    return (
      <button type="button" className={cls} data-zval={r.zval} data-geo={r.geo} data-act="pickZoneRow" data-arg-this data-stop>
{inner}
</button>
    );
  }
  return (
    <button type="button" className={cls} data-act="pickRadarZone" data-arg={r.zval} data-stop>
{inner}
</button>
  );
}

export function ZoneBoxView({ state }: { state: ZoneBox }): React.JSX.Element {
  if (state.kind === 'src') {
    return <GeoPanel d={state.panel} />;
  }
  if (state.kind === 'empty') {
    return (
      <div className="zfan-empty">
<p>{state.title}</p>
<span>{state.sub}</span>
</div>
    );
  }
  if (state.kind === 'searching') {
    return (
      <div className="zfan-empty">
<p>Searching…</p>
<span>{state.label}</span>
</div>
    );
  }
  if (state.kind === 'search-error') {
    return (
      <div className="zfan-empty">
<p>Search error</p>
<span>{state.message}</span>
</div>
    );
  }
  return (
    <>
{state.rows.map((r, i) => (
        <ZoneRowBtn key={i} r={r} />
      ))}
</>
  );
}

export function GeoPanel({ d }: { d: GeoPanelData }): React.JSX.Element {
  
  const conn = useConn();
  const placesOnServer = useServerKey('places');
  const placesLive = conn.geoPlaces === true && placesOnServer;
  const rowsA = d.rowsA.map(function (r) {
    if (r.brand !== 'google') return r;
    return {
      ...r,
      connected: placesLive,
      sub: placesOnServer ? 'Key saved in Connections' : 'Needs key in Connections',
      argBool: !placesLive,
    };
  });
  const row = (r: GeoRowData, i: number): React.JSX.Element => (
    <div key={i} className="zfan-geo-row">
<div className="zfan-geo-name">
<span>
<BrandImg brand={r.brand} size={16} className="zfan-geo-ico" />
</span>
<div>
<b>{r.title}</b>
<em>{r.sub}</em>
</div>
</div>
<button
type="button"
className={'btn btn-mini ' + (r.connected ? 'btn-primary' : '')}
data-act={r.act}
        {...(r.argsJson !== undefined ? { 'data-args': r.argsJson } : {})}
        {...(r.argBool !== undefined ? { 'data-arg': r.argBool ? 'true' : 'false' } : {})}
data-stop
      >
{r.connected ? 'Connected' : 'Connect'}
</button>
</div>
  );
  return (
    <div className="zfan-empty zfan-empty-scroll">
<p>Map sources</p>
<span className="zfan-hint-strong">① Connect a source → ② Type zone or city above</span>
<div className="zfan-geo-connect">{rowsA.map(row)}</div>
<p className="u-mt14">Discovery / BI APIs</p>
<span className="zfan-hint-strong">Keys in Connections · used by Radar scan &amp; Client Finder</span>
<div className="zfan-geo-connect">{d.rowsB.map(row)}</div>
<div className="zfan-empty-acts">
<button type="button" className="btn btn-primary btn-mini" data-act="autoLocateZone" data-arg-event data-stop>
Localizar por GPS
        </button>
<button type="button" className="btn btn-mini" data-act="openMapConnections" data-stop>
Open Connections
        </button>
</div>
</div>
  );
}

import {
filterZone as _filterZone,
runZoneSearch as _runZoneSearch,
searchView as _searchView,
searchErrorView as _searchErrorView,
emptySearchView as _emptySearchView,
connSources as _connSources,
pickSideTarget as _pickSideTarget,
decodeRowTarget as _decodeRowTarget,
setZone as _setZone,
pushRecent as _pushRecent,
} from './zone-run';
import { setZoneSlice as _setZoneSlice, getZone as _getZone } from '../../store/slices/zone';
import { getRadar as _getRadar, syncRadarFromS as _syncRadarFromS } from '../../store/slices/radar';
import { syncCustomCitiesFromS as _syncCustomCitiesFromS } from '../../store/slices/commerce';
import { setBodyFlag as _setBodyFlag } from '../../store/slices/bodyFlags';
import { debounce } from '../../lib/debounce';

import type { RadarZoneEntry } from '../../store/slices/radar';

let __zonePanelLock = false;
export function setZonePanelLock(v: boolean): void {
__zonePanelLock = !!v;
}

let __zonePanelLockT: ReturnType<typeof setTimeout> | undefined;
let __zoneBtnDirectBound = 0;
let __zoneFanOutsideBound = 0;
let __geoReqId = 0;

const debouncedFilterRadarZones = debounce(function (q?: unknown) {
filterRadarZones(q);
}, 280);
let __radarGeoAbort: AbortController | null = null;
interface _ZoneBoundEl extends HTMLElement { __zoneBound?: number; __forceClearBound?: number }
type _ZoneSearchEl = HTMLInputElement & { __forceClearBound?: number };

function _qs(sel: string) {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) : null;
  } catch {
    return null;
  }
}

function _safe(e: unknown, ctx = 'radar'): void {
  try {
_safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

import { setZoneSideViewSlice as _setZoneSideViewSlice, setZoneBoxViewSlice as _setZoneBoxViewSlice } from '../../store/slices/misc';

import { safeCatch as _safeCatchDirect } from '../../lib/utils';

import { setCityUiSlice as _setCityUi } from '../../store/slices/cityUi';
export function showZoneSide(d: SideData): void {
_setZoneSideViewSlice(d);
}
export function showZoneBox(state: ZoneBox): void {
_setZoneBoxViewSlice(state);
}

export function closeZoneDd(): void {
  try {
    if (__zonePanelLock) return;
  } catch {
    /* noop */
  }

  try {
_setZoneSlice({ open: false });
  } catch (eS) {
_safe(eS, 'radar');
  }
_setBodyFlag('zone-fan-open', false);
  try {
_setCityUi({ openUid: null });
  } catch (eCasc) {
_safe(eCasc, 'radar');
  }
}

export function lockZonePanel(ms?: number): void {
  try {
__zonePanelLock = true;
  } catch {
    /* noop */
  }
  try {
keepZonePanelOpen();
  } catch (e) {
_safe(e, 'radar');
  }
  try {
clearTimeout(__zonePanelLockT);
  } catch {
    /* noop */
  }
  try {
__zonePanelLockT = setTimeout(function () {
      try {
__zonePanelLock = false;
      } catch {
        /* noop */
      }
    }, ms || 450);
  } catch {
    /* noop */
  }
}

export function toggleZoneDd(ev?: unknown): void {
  const event = ev as Event | undefined;
  if (event && event.preventDefault) {
    try {
event.preventDefault();
event.stopPropagation();
    } catch (e) {
_safe(e, 'radar');
    }
  }

  let isOpen = false;
  try {
isOpen = _getZone().open === true;
  } catch {
isOpen = false;
  }
  if (isOpen) {
closeZoneDd();
    return;
  }
  try {
    const p0 = _qs('#radarZonePanel');
    if (p0 && p0.parentNode !== document.body) document.body.appendChild(p0);
  } catch {
    /* noop */
  }
  try {
_setZoneSlice({ open: true });
  } catch (eO) {
_safe(eO, 'radar');
  }
_setBodyFlag('zone-fan-open', true);
  const s = _qs('#radarZoneSearch') as _ZoneSearchEl | null;
  if (s && !s.__forceClearBound) {
s.__forceClearBound = 1;
s.addEventListener('input', function () {

      try {
        const z = _getZone();
        if (z.activeCc === '__src') _setZoneSlice({ activeCc: '__results', forceSrc: false });
        else if (z.forceSrc) _setZoneSlice({ forceSrc: false });
      } catch {
        /* noop */
      }
      try {
debounceFilterRadarZones(s.value);
      } catch (eIn) {
_safe(eIn, 'radar');
      }
    });
s.addEventListener('keydown', function (ev2: KeyboardEvent) {
      if (ev2.key === 'Enter') {
ev2.preventDefault();
        try {
_setZoneSlice({ forceSrc: false, activeCc: '__results' });
        } catch {
          /* noop */
        }
        try {
filterRadarZones(s.value);
        } catch (eEn) {
_safe(eEn, 'radar');
        }
      }
    });
  }
  try {
filterRadarZones(s ? s.value : '');
  } catch (e) {
_safe(e, 'radar:filter');
  }
}

export function debounceFilterRadarZones(q?: unknown): void {
debouncedFilterRadarZones(q);
}

export function pushRadarRecent(item?: RadarZoneEntry | null): void {
_pushRecent(item);
}

export function filterRadarZones(q?: unknown): void {
  const input = _qs('#radarZoneSearch') as HTMLInputElement | null;
  const query = String((q == null || q === undefined ? (input ? input.value : '') : q) || '').trim();
  const hid = _qs('#radarZone') as HTMLInputElement | null;
_syncRadarFromS();
  const cur = _getRadar().zone || '';
  if (hid) hid.value = cur;
_syncCustomCitiesFromS();

  let fsrc = false;
  try {
fsrc = _getZone().forceSrc === true;
  } catch {
fsrc = false;
  }
  const out = _filterZone(query, { forceSrc: fsrc });
  try {
_setZoneSlice({ activeCc: out.activeCc, forceSrc: out.forceSrc });
  } catch {
    /* noop */
  }
showZoneSide(out.side);
  if (out.kind === 'search') {
showZoneBox({ kind: 'searching', label: out.label });
    try {
_setZoneSlice({ count: out.count });
    } catch {
      /* noop */
    }
    let reqId = 0;
    try {
reqId = __geoReqId = __geoReqId + 1;
      if (__radarGeoAbort) {
        try {
__radarGeoAbort.abort();
        } catch {
          /* noop */
        }
      }
      const ctrlR = new AbortController();
__radarGeoAbort = ctrlR;
_runZoneSearch(query, ctrlR.signal).then(function (rows) {
        if (reqId !== __geoReqId) return;
        let lbl = out.label;
        try {
          const srcNow = _connSources();
          if (srcNow && srcNow.srcLabel) lbl = srcNow.srcLabel;
        } catch {
          /* noop */
        }
        if (!rows || !rows.length) {
          const em = _emptySearchView(query, lbl);
showZoneBox(em.box);

          try {
_setZoneSlice({ count: em.count });
          } catch {
            /* noop */
          }
          return;
        }
        const vw = _searchView(rows);
        try {
_setZoneSlice({ activeCc: '__results' });
        } catch {
          /* noop */
        }
showZoneSide(vw.side);
showZoneBox(vw.box);

        try {
_setZoneSlice({ activeCc: '__results', count: vw.count });
        } catch {
          /* noop */
        }
        try {
keepZonePanelOpen();
        } catch (eK) {
_safe(eK, 'radar');
        }
      }).catch(function (err: unknown) {
        if (reqId !== __geoReqId) return;
        const ev2 = _searchErrorView(err);
showZoneBox(ev2.box);

        try {
_setZoneSlice({ count: ev2.count });
        } catch {
          /* noop */
        }
        try {
keepZonePanelOpen();
        } catch (eK2) {
_safe(eK2, 'radar');
        }
      });
    } catch {
      /* noop */
    }
    return;
  }
showZoneBox(out.box);

  try {
_setZoneSlice({ count: out.count });
  } catch {
    /* noop */
  }
}

export function pickZoneSide(el?: unknown): void {
lockZonePanel(500);

  let node: Element | null = el as Element | null;
  if (!node || !node.getAttribute) {
    try {
      const evT = typeof event !== 'undefined' && event ? (event as unknown as { target?: unknown }).target : null;
node = evT ? (evT as Element).closest('.zfan-side-item') : null;
    } catch {
node = null;
    }
  }
  if (node && node.getAttribute && !node.getAttribute('data-cc')) {
    try {
node = node.closest('.zfan-side-item');
    } catch (e2) {
_safe(e2, 'radar');
    }
  }
  const cc = _pickSideTarget(node && node.getAttribute ? node.getAttribute('data-cc') : null);

  try {
_setZoneSlice({ activeCc: cc, forceSrc: cc === '__src' });
  } catch {
    /* noop */
  }
  let input: HTMLInputElement | null = null;
  try {
input = document.getElementById('radarZoneSearch') as HTMLInputElement | null;
  } catch {
input = null;
  }
  const qq = cc === '__src' ? '' : input ? String(input.value || '') : '';
  try {
filterRadarZones(qq);
  } catch (eF) {
_safe(eF, 'radar');
  }
lockZonePanel(500);
}

export function pickZoneRow(el?: unknown): void {
  if (!el) return;
  const node = el as Element;
  const t = _decodeRowTarget(node.getAttribute('data-geo'), node.getAttribute('data-zval'));
  if (t.kind === 'geo') {
    try {

      const f = resolveAct('geoPickAndSetZone');
      if (typeof f === 'function') {
        void (f as (...a: unknown[]) => unknown)(t.obj);
        return;
      }
    } catch (err) {
_safe(err, 'radar');
    }
pickRadarZone(node.getAttribute('data-zval'));
    return;
  }
pickRadarZone(t.val);
}

export function pickRadarZone(val?: unknown): void {
  if (!val) return;
  const v = String(val);
  const r = _setZone(v);
  if (!r.ok) return;
  const hid = _qs('#radarZone') as HTMLInputElement | null;
  if (hid) hid.value = v;
closeZoneDd();

_setZoneSlice({ btnLabel: r.label || v });
}

export function setRadarZone(city?: string): void {
  const r = _setZone(city as string);
  if (!r.ok) return;
  const c = city == null ? '' : String(city).trim();
  let sel: HTMLInputElement | null = null;
  try {
sel = document.getElementById('radarZone') as HTMLInputElement | null;
  } catch {
sel = null;
  }
  if (sel) sel.value = c;

_setZoneSlice({ btnLabel: r.label || c });
}

export function keepZonePanelOpen(): void {

  try {
    const p = _qs('#radarZonePanel');
    if (p && p.parentNode !== document.body) document.body.appendChild(p);
  } catch (e) {
_safe(e, 'radar');
  }
  try {
_setZoneSlice({ open: true });
  } catch (eS) {
_safe(eS, 'radar');
  }
_setBodyFlag('zone-fan-open', true);
}

function bindZoneButtonsDirect(): void {
  try {
    if (__zoneBtnDirectBound) return;
__zoneBtnDirectBound = 1;
  } catch {
    return;
  }
  function bind(id: string, fn: (e: Event) => unknown): void {
    let el: _ZoneBoundEl | null = null;
    try {
el = document.getElementById(id) as _ZoneBoundEl | null;
    } catch {
el = null;
    }
    if (!el || el.__zoneBound) return;
el.__zoneBound = 1;
el.addEventListener('click', function (e: Event) {
e.preventDefault();
e.stopPropagation();
fn(e);
    });
  }
bind('radarZoneBtn', toggleZoneDd);
  let searchBtn: _ZoneBoundEl | null = null;
  try {
searchBtn = document.querySelector('.city-act-search[data-act="toggleZoneDd"]') as _ZoneBoundEl | null;
  } catch {
searchBtn = null;
  }
  if (searchBtn && !searchBtn.__zoneBound) {
searchBtn.__zoneBound = 1;
searchBtn.addEventListener('click', function (e: Event) {
e.preventDefault();
e.stopPropagation();
toggleZoneDd(e);
    });
  }
}

try {
  if (typeof document !== 'undefined' && document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', bindZoneButtonsDirect);
  } else if (typeof document !== 'undefined') {
setTimeout(bindZoneButtonsDirect, 0);
  }
} catch {
  /* noop */
}

try {
  if (typeof document !== 'undefined' && !__zoneFanOutsideBound) {
__zoneFanOutsideBound = 1;
document.addEventListener(
'click',
      function (e: Event) {
        try {
          if (__zonePanelLock) return;

          let open = false;
          try {
open = _getZone().open === true;
          } catch {
open = false;
          }
          if (!open) return;
          const tgt = e.target as Element | null;
          if (!tgt || !tgt.closest) return;
          if (tgt.closest('#radarZonePanel')) return;
          if (tgt.closest('#radarZoneBtn') || tgt.closest('[data-act="toggleZoneDd"]')) return;
          if (tgt.closest('.toast') || tgt.closest('#toasts')) return;
closeZoneDd();
        } catch {
          /* noop */
        }
      },
false,
    );
  }
} catch {
  /* noop */
}

import { registerAct, resolveAct } from '../../lib/events';
registerAct('closeZoneDd', closeZoneDd);
registerAct('toggleZoneDd', toggleZoneDd);
registerAct('debounceFilterRadarZones', debounceFilterRadarZones);
registerAct('pickZoneSide', pickZoneSide);
registerAct('pickRadarZone', pickRadarZone);
registerAct('pickZoneRow', pickZoneRow);
