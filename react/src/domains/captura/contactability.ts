
import { normText } from '../../lib/dom';
import { haversineKm } from './geo';
import type { BizItem } from '../../store/slices/biz';

export interface PlaceLike {
  displayName?: { text?: string } | null;
  location?: { latitude?: number; longitude?: number } | null;
}

export interface ItemPos {
  name?: string | null;
  lat?: number | null;
  lng?: number | null;
}

export function contactRoutes(b?: BizItem | null): { tel: boolean; email: boolean; web: boolean } {
  const tel = !!(b && b.phone && b.phone.replace(/\D/g, '').length >= 7);
  const email = !!(b && b.email && b.email.indexOf('@') > 0);
  const web = !!b && !!(b.website || b.websiteUri || b.web || b.url);
  return { tel, email, web };
}

export function isContactable(b?: BizItem | null): boolean {
  const r = contactRoutes(b);
  return r.tel || r.email || r.web;
}

export function placeItemsMatch(place?: PlaceLike | null, item?: ItemPos | null): boolean {
  const g = normText((place && place.displayName && place.displayName.text) || '', ' ').trim();
  const n = normText((item && item.name) || '', ' ').trim();
  if (!g || !n) return false;
  const loc = place && place.location;
  const hasPos = !!item && item.lat != null && item.lng != null && !!loc &&
    Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude);
  const near = hasPos
    ? haversineKm(Number(item.lat), Number(item.lng), Number(loc && loc.latitude), Number(loc && loc.longitude)) < 0.3
    : null;
  if (g === n) return near !== false;
  if (g.startsWith(n + ' ') || n.startsWith(g + ' ')) return near === true;
  return false;
}

export function applyPlaceContactRoute(
  b: BizItem,
  p: {
    nationalPhoneNumber?: string;
    internationalPhoneNumber?: string;
    rating?: number | null;
    userRatingCount?: number | null;
    googleMapsUri?: string;
    location?: { latitude?: number; longitude?: number } | null;
  },
): boolean {
  let recovered = false;
  if (!b.phone && (p.nationalPhoneNumber || p.internationalPhoneNumber)) {
    b.phone = p.nationalPhoneNumber || p.internationalPhoneNumber;
    recovered = true;
  }
  if (p.rating) b.rating = p.rating;
  if (p.userRatingCount != null) b.reviews = p.userRatingCount;
  if (p.googleMapsUri) b.mapsUri = p.googleMapsUri;
  if (p.location && p.location.latitude != null && p.location.longitude != null) {
    b.lat = p.location.latitude;
    b.lng = p.location.longitude;
  }
  return recovered;
}

export function mergeOsmIntoGoogle(g: BizItem, o: BizItem): void {
  if (!g.phone && o.phone) g.phone = o.phone;
  if (!g.email && o.email) g.email = o.email;
  const gs = g.sources || {};
  const osm = o.sources ? o.sources.osm : undefined;
  g.sources = {
    ...gs,
    osm: { ...((osm && typeof osm === 'object') ? (osm as Record<string, unknown>) : {}), merged: true },
  };
}

export function rescueOsmEmailOnSameName(g: BizItem, tags: Record<string, string | undefined>, osmId?: string): void {
  if (g.email) return;
  const em = (tags && (tags.email || tags['contact:email'])) || '';
  if (!em) return;
  g.email = em;
  const gs = g.sources || {};
  const osm = gs.osm;
  const prior = osm && typeof osm === 'object' ? (osm as { id?: string }).id : undefined;
  const oid = osmId && osmId.length ? osmId : prior;
  g.sources = {
    ...gs,
    osm: { ...((osm && typeof osm === 'object') ? (osm as Record<string, unknown>) : {}), id: oid, email: true },
  };
}
