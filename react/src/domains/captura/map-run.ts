import { getBiz, syncBizFromS } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';

import { cityGet as cityGetData } from './city-parts';

import { resolveAct } from '../../lib/events';
function centerMapOnView(lat: number, lon: number, z: number): void {
  try {
    const f = resolveAct('centerMapOn');
    if (typeof f === 'function') f(lat, lon, z);
  } catch { /* sin vista: noop */ }
}
function renderMapMarkersView(): void {
  try {
    const f = resolveAct('renderMapMarkers');
    if (typeof f === 'function') f();
  } catch { /* sin vista: noop */ }
}
import { getMapCountry } from '../../store/slices/mapCountry';
import { getMarket, syncMarketFromS } from '../../store/slices/market';
import { getMapQuery, syncMapQueryFromS } from '../../store/slices/mapQuery';
import { setMapCitySlice } from '../../store/slices/misc';
import { setMapSelectedSlice } from '../../store/slices/sysstate';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { esc as escDirect } from '../../lib/dom';



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



function bizList(): BizItem[] {
syncBizFromS();
  const b = getBiz();
  return Array.isArray(b) ? b : [];
}

export function visibleList(biz?: BizItem[], mapCountry?: string, market?: string): BizItem[] {
  const list = Array.isArray(biz) ? biz : bizList();
  const mc = mapCountry !== undefined ? mapCountry : getMapCountry();
  const mk = market !== undefined ? market : (() => { syncMarketFromS(); return getMarket(); })();
  const m = mc && mc !== 'ALL' ? mc : mk && mk !== 'ALL' ? mk : 'ALL';
  return m === 'ALL' ? list.slice() : list.filter((b) => b && b.country === m);
}

export function markerList(query?: string): BizItem[] {
syncMapQueryFromS();
  const q = String(query !== undefined ? query : getMapQuery() || '').toLowerCase();
  return visibleList().filter(
    (b) => !q || String((b.name || '') + (b.sector || '') + (b.city || '')).toLowerCase().indexOf(q) >= 0,
  );
}

export function countText(n: number): string {
  return n + ' negocios';
}

export type MarkerTier = 'alta' | 'media' | 'baja' | 'nd';
export function markerTier(rating?: number | null): MarkerTier {
  if (rating == null || Number.isNaN(rating)) return 'nd';
  if (rating >= 4.5) return 'alta';
  if (rating >= 4.0) return 'media';
  return 'baja';
}

export function markerDescs(list: BizItem[]): Array<{ id?: string; lat: number; lng: number; tip: string; tier: MarkerTier }> {
  return (list || [])
    .filter((b) => b && b.lat != null && b.lng != null)
    .map((b) => ({
id: b.id,
lat: b.lat ?? 0,
lng: b.lng ?? 0,
tier: markerTier(b.rating),
tip: escDirect(b.name) + ((b.reviews || 0) ? ' · ' + b.rating + '★ · ' + b.reviews + ' reseñas' : '') }));
}

export function countryPoints(country: string): Array<[number, number]> {
  return bizList()
    .filter((b) => b && b.country === country && b.lat != null && b.lng != null)
    .map((b) => [b.lat ?? 0, b.lng ?? 0]);
}

export function mapCityPicked(name: string): { ok: boolean; lat?: number | null; lon?: number | null } {
  const meta = cityGetData(name);
  const lat = meta ? meta[1] : null;
  const lon = meta ? meta[2] : null;
  const cc = meta ? meta[0] : '';
setMapCitySlice({ name, lat, lon, cc });
persistNow();
  if (lat != null && lon != null) {
    try {
centerMapOnView(lat, lon, 11);
    } catch (e) {
safeCatchDirect(e, 'map');
    }
  }
toastDirect('Map · ' + name);
  try {
renderMapMarkersView();
  } catch (e) {
safeCatchDirect(e, 'map');
  }
  return { ok: true, lat, lon };
}

export function selectMapBiz(id: string): { found: boolean } {
syncBizFromS();
  const biz = getBiz() || [];
  const b = biz.find((x) => x && x.id === id) || null;
  if (!b) return { found: false };
setMapSelectedSlice(id);
  return { found: true };
}
