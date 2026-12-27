import { safeUrl } from '../../lib/dom';
import { registerAct } from '../../lib/events';
import { stageLabel } from '../sistema/stages';

import { BizThumb, } from './bizthumb';
import { bizPhotoName } from './place-photo';
import { PhoneKind } from '../sistema/phonekind';

export interface MapBiz {
id?: string;
name?: string;
sector?: string;
city?: string;
country?: string;
cc?: string;
prob?: number | null;
rating?: number | null;
reviews?: number | null;
dist?: number | null;
phone?: string;
priceLevel?: number;
openNow?: boolean | null;
source?: string;
stage?: string;
mapsUri?: string;
website?: string;
photos?: unknown[];
}

interface _LeafletMap {
setView(center: unknown, zoom?: number): unknown;
fitBounds(bounds: unknown, opts?: unknown): unknown;
remove(): void;
invalidateSize(redraw?: boolean): void;
clearLayers(): void;
}

let __leafletLoading: Promise<void> | null = null;

interface _LeafletLayer { addTo: (target: unknown) => unknown; clearLayers: () => void }
interface _LeafletMarker { addTo: (target: unknown) => unknown; bindTooltip: (tip: unknown) => unknown; on: (ev: string, fn: () => void) => unknown }
interface _LeafletVendor {
map: (...a: unknown[]) => _LeafletMap;
tileLayer: (...a: unknown[]) => _LeafletLayer;
layerGroup: (...a: unknown[]) => _LeafletLayer;
circleMarker: (...a: unknown[]) => _LeafletMarker;
}

export function getLeaflet(): _LeafletVendor | undefined {
  try {
    return (globalThis as unknown as Record<string, unknown>).L as _LeafletVendor | undefined;
  } catch {
    return undefined;
  }
}

export function MapCountryOpts({ codes, labels }: { codes: Record<string, unknown>; labels?: Record<string, string>; cur?: string }): React.JSX.Element {
  return (
    <>
<option value="ALL">All countries</option>
{Object.keys(codes)
        .sort()
        .map((c) => (
          <option key={c} value={c}>
{(labels && labels[c]) || c}
</option>
        ))}
</>
  );
}

function Flag({ cc }: { cc?: string }): React.JSX.Element {
  return <span className="flag">{cc || '?'}</span>;
}

function BizRow({ b, onSelect }: { b: MapBiz; onSelect?: (id: string) => void }): React.JSX.Element {
  const hasPhoto = !!bizPhotoName(b);
  return (
    <div className="opp-row u-cursor-ptr-p94 mv-card" data-arg={b.id} onClick={onSelect && b.id ? () => onSelect(b.id as string) : undefined} onKeyDown={onSelect && b.id ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(b.id as string); } } : undefined} role="button" tabIndex={0}>
      <div className="mv-photo" aria-hidden="true">
        {hasPhoto ? <BizThumb biz={b} className="mv-photo-img" /> : <span>{String(b.name || '?').charAt(0).toUpperCase()}</span>}
      </div>
      <div className="opp-main mv-main">
        <b>{b.name}</b>
        <span>{b.sector} · {b.city} <Flag cc={b.country} /></span>
        {b.phone ? <span className="mv-tel">{b.phone} <PhoneKind phone={b.phone} cc={b.cc || b.country || null} /></span> : null}
      </div>
      {}
    </div>
  );
}

export function BizList({ list, onSelect }: { list: MapBiz[]; onSelect?: (id: string) => void }): React.JSX.Element {
  if (!list.length) {
    return <p className="empty"><b>Cartera vacía</b>Lanza el Radar para detectar<br />negocios y llenar tu cartera</p>;
  }
  return (
    <>
<div className="micro-label u-mb10">Cartera · {list.length} negocios · haz clic en uno</div>
<div className="mv-cards">
{list.map((b, i) => (
          <BizRow key={i} b={b} onSelect={onSelect} />
        ))}
</div>
</>
  );
}

function attrUrl(escaped: string): string {
  return String(escaped)
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function srcTxtOf(b: MapBiz): string {
  return b.source === 'google' ? 'Google Places' : b.source === 'google-manual' ? 'Google Maps (manual)' : 'OpenStreetMap';
}

export function BizDetail({ b, onBack, onWebs, onAnalisis, onProposal, onFicha }: {
b: MapBiz;
onBack?: () => void;
onWebs?: (id: string) => void;
onAnalisis?: (id: string) => void;
onProposal?: (id: string) => void;
onFicha?: (id: string) => void;
}): React.JSX.Element {
  const ratingTxt = Number(b.rating) ? Number(b.rating).toFixed(1) + ' ★' : 'Sin datos';
  const phoneTxt = b.phone ? b.phone : '—';
  const priceTxt = b.priceLevel ? '€'.repeat(b.priceLevel) : '—';
  const openTxt = b.openNow == null ? '—' : b.openNow ? 'Abierto ahora' : 'Cerrado ahora';
  return (
    <>
<button className="btn btn-mini u-mb12" onClick={onBack ? () => onBack() : undefined}>
← Volver a la lista
      </button>
<div className="biz-head">
<b>{b.name}</b>
<Flag cc={b.country} />
</div>
<div className="biz-sub">
<span>{b.sector}{' · ' + b.city + ' · '}<span className="mono dim">{srcTxtOf(b)}</span></span>
</div>
<div className="biz-stats">
<div>
<span>Valoración</span>
<b>{ratingTxt}</b>
</div>
<div>
<span>Reseñas</span>
<b>{String(b.reviews)}</b>
</div>
<div>
<span>Distancia</span>
<b>{String(b.dist) + ' km'}</b>
</div>
<div>
<span>Teléfono</span>
<b>{phoneTxt}</b>
</div>
<div>
<span>Precio</span>
<b>{priceTxt}</b>
</div>
<div>
<span>Ahora</span>
<b>{openTxt}</b>
</div>
<div>
<span>Estado</span>
<span className="stage-chip">{stageLabel(b.stage)}</span>
</div>
</div>
{b.mapsUri ? (
        <a href={attrUrl(safeUrl(b.mapsUri))} target="_blank" rel="noopener" className="chip u-mb10-inlineflex">
Ver en Google Maps ↗
        </a>
      ) : null}
<div className="biz-actions">
<button className="btn btn-mini btn-primary" data-arg={b.id} onClick={onFicha && b.id ? () => (onFicha as (id: string) => void)(b.id as string) : undefined} aria-label={'Abrir ficha de ' + String(b.name || 'el negocio')}>
Ficha Google
        </button>
<button className="btn btn-mini" data-arg={b.id} onClick={onWebs && b.id ? () => (onWebs as (id: string) => void)(b.id as string) : undefined}>
Generar web
        </button>
<button className="btn btn-mini" data-args={'["' + b.id + '","analisis"]'} onClick={onAnalisis && b.id ? () => (onAnalisis as (id: string) => void)(b.id as string) : undefined}>
Análisis 360
        </button>
<button className="btn btn-mini btn-primary" data-arg={b.id} onClick={onProposal && b.id ? () => (onProposal as (id: string) => void)(b.id as string) : undefined}>
Propuesta
        </button>
</div>
</>
  );
}

import {
markerList as _markerList,
markerDescs as _markerDescs,
countryPoints as _countryPoints,
mapCityPicked as _mapCityPicked,
selectMapBiz as _selectMapBiz,
} from './map-run';
import { getMapSelected as _getMapSelected, setMapSelectedSlice as _setMapSelectedSlice, syncMapSelectedFromS as _syncMapSelectedFromS } from '../../store/slices/sysstate';

import { getMapQuery } from '../../store/slices/mapQuery';
import { getMapCountry } from '../../store/slices/mapCountry';
import { getMapCity as _getMapCity, syncMapCityFromS as _syncMapCityFromS } from '../../store/slices/misc';

import { cityPickerMount as _cityPickerMount, registerCityPickHandler as _registerCityPickHandler } from './city-parts';

let _mapObj: _LeafletMap | null = null;
let _markerLayer: _LeafletLayer | null = null;

function _qs(sel: string): Element | null {
  try {
    return typeof document !== 'undefined' ? document.querySelector(sel) : null;
  } catch {
    return null;
  }
}

import { safeCatch as _safeCatchDirect } from '../../lib/utils';
import { toast as _toastDirect } from '../../lib/dom';
import { bizById as _bizById } from '../intel/domain';

function _safe(e: unknown, ctx = 'map'): void {
  try {
_safeCatchDirect(e, ctx);
  } catch {
    /* noop */
  }
}

export function buildMapCountryOptions(): void {
  /* */
}
export function mountMapCityPicker(): void {
  try {
    const host = _qs('#mapCityPickerMount') as HTMLElement | null;
    if (!host) return;
host.id = 'cityMount_map';
    let hasHidden = false;
    try {
hasHidden = !!document.getElementById('cityVal_map');
    } catch {
hasHidden = false;
    }
    if (!hasHidden) {
      const h= document.createElement('input');
h.type = 'hidden';
h.id = 'cityVal_map';
_syncMapCityFromS();
      const mc = _getMapCity() || {};
h.value = (mc && mc.name) || '';
host.parentNode!.insertBefore(h, host);
    }

_registerCityPickHandler('map', function (name?: string) {
_mapCityPicked(name as string);
    });
_cityPickerMount('map', ((_getMapCity() || {}).name) || '');
  } catch (e) {
    try {
      if ((globalThis as unknown as { __DEV__?: unknown }).__DEV__) console.warn('[map] mountMapCityPicker', e);
    } catch {
      /* noop */
    }
  }
}
export function centerMapOn(lat?: number, lng?: number, zoom?: number): void {
  try {
    if (_mapObj && _mapObj.setView) _mapObj.setView([lat, lng], zoom || 5);
  } catch (e) {
_safe(e, 'map');
  }
}
export function centerMap(country?: string): void {
  if (!_mapObj) return;
  const pts = _countryPoints(country as string);
  if (pts.length === 1) _mapObj.setView(pts[0], 13);
  else if (pts.length > 1) _mapObj.fitBounds(pts, { padding: [40, 40], maxZoom: 12 });
  else _mapObj.setView([25, 5], 2);
}
export function ensureLeaflet(): Promise<void> {
  try {
    const Lany = getLeaflet();
    if (typeof Lany !== 'undefined') return Promise.resolve();
  } catch {
    /* noop */
  }
  try {
    if (__leafletLoading) return __leafletLoading;
    const loading = new Promise<void>(function (resolve, reject) {
      try {
        if (!document.querySelector('link[href*="leaflet.css"]')) {
          const link= document.createElement('link');
link.rel = 'stylesheet';
link.href = 'assets/vendor/leaflet/leaflet.css';
document.head.appendChild(link);
        }
        const s= document.createElement('script');
s.src = 'assets/vendor/leaflet/leaflet.js';
s.integrity = 'sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH';
s.crossOrigin = 'anonymous';
s.onload = function () {
resolve();
        };
s.onerror = function (e) {
__leafletLoading = null;
_toastLeaflet('Mapa: fallo carga Leaflet — reintenta abrir el mapa', 'err');
reject(e);
        };
document.head.appendChild(s);
      } catch (e) {
__leafletLoading = null;
reject(e);
      }
    });
__leafletLoading = loading;
loading.catch(function () {
__leafletLoading = null;
    });
    return loading;
  } catch {
    return Promise.reject(new Error('leaflet'));
  }
}
function _toastLeaflet(msg: string, type?: string): void {
  try {
_toastDirect(msg, type);
  } catch {
    /* noop */
  }
}

export function getMapObj(): _LeafletMap | null {
  return _mapObj;
}
export function initMap(): void {
  const el = _qs('#mapa');
  if (!el) return;
  let Lany: _LeafletVendor | undefined = undefined;
  try {
Lany = getLeaflet();
  } catch {
Lany = undefined;
  }
  if (typeof Lany === 'undefined' || !Lany) {
ensureLeaflet().then(function () {
initMap();
renderMapMarkers();
    }).catch(function (e?) {
_safe(e, 'map-leaflet');
    });
    return;
  }
  if (_mapObj) {
    try {
_mapObj.remove();
    } catch (e) {
_safe(e, 'map');
    }
_mapObj = null;
_markerLayer = null;
  }

_mapObj = Lany.map(el, { zoomControl: true, preferCanvas: false });
_mapObj.setView([41.0, 3.0], 5);

Lany.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
attribution: '© OpenStreetMap contributors',
maxZoom: 19,
  }).addTo(_mapObj);

_markerLayer = Lany.layerGroup();
_markerLayer.addTo(_mapObj);
setTimeout(function () {
    try {
      if (_mapObj && _mapObj.invalidateSize) _mapObj.invalidateSize(true);
    } catch (eInv) {
_safe(eInv, 'map');
    }
  }, 80);
setTimeout(function () {
    try {
      if (_mapObj && _mapObj.invalidateSize) _mapObj.invalidateSize(true);
    } catch (eInv2) {
_safe(eInv2, 'map');
    }
  }, 300);
}

let __markersKey = '\0';
let __markersT: ReturnType<typeof setTimeout> | null = null;
export function renderMapMarkersSoon(): void {
  try {
    if (__markersT) clearTimeout(__markersT);
  } catch { /* noop */ }
  try {
__markersT = setTimeout(function () {
__markersT = null;
      try {
renderMapMarkers();
      } catch { /* noop */ }
    }, 250);
  } catch { /* noop */ }
}
export function renderMapMarkers(): void {
  try {

    const _kq = String(getMapQuery() || '');
    const _km = String(getMapCountry() || '');
    const _kl = _markerList();
    const _kk = _kq + '\0' + _km + '\0' + _kl.map(function (b) { return (b && b.id) || ''; }).join(',');
    if (_kk === __markersKey) return;
__markersKey = _kk;
  } catch { /* sin slices: pintar siempre */ }
  try {
buildMapCountryOptions();
  } catch (e) {
_safe(e, 'map');
  }
  if (!_mapObj || !_markerLayer) return;
_markerLayer.clearLayers();
  const list = _markerList();

  const pts: [number, number][] = [];

  const Lany = getLeaflet();
  if (!Lany) return;
_markerDescs(list).forEach(function (d) {

    const mc = d.tier === 'alta' ? '#34d399' : d.tier === 'media' ? '#fbbf24' : d.tier === 'baja' ? '#f87171' : '#9ca3af';
    const m = Lany.circleMarker([d.lat, d.lng], {
radius: 7,
color: mc,
weight: 2,
fillColor: mc,
fillOpacity: 0.55,
    });
m.addTo(_markerLayer);
m.bindTooltip(d.tip);
m.on('click', function () {
selectBiz(d.id);
    });
pts.push([d.lat, d.lng]);
  });
  if (pts.length === 1) _mapObj.setView(pts[0], 13);
  else if (pts.length > 1) _mapObj.fitBounds(pts, { padding: [40, 40], maxZoom: 13 });

  try {
_syncMapSelectedFromS();
    const ms = _getMapSelected();
    if (!ms || !_bizById(ms)) _setMapSelectedSlice(null);
  } catch {
    /* noop */
  }

}
export function renderBizSidebarList(): void {
  /* */
}
export function selectBiz(id?: unknown): void {
  const card = _qs('#bizCard');
  if (!card) return;
  const r = _selectMapBiz(id as string);
  if (!r.found) {
renderBizSidebarList();
  }
}

registerAct('selectBiz', selectBiz);
registerAct('centerMapOn', (...a: unknown[]) => { centerMapOn(typeof a[0] === 'number' ? a[0] : undefined, typeof a[1] === 'number' ? a[1] : undefined, typeof a[2] === 'number' ? a[2] : undefined); });
registerAct('renderMapMarkers', () => { renderMapMarkers(); });
