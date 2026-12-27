
import { googlePhotoUrl, googlePlacePhotoB64 } from './fuentes-places';
import { sbOn } from '../../lib/prov-fetch';

const cache = new Map<string, Promise<string>>();

export function bizPhotoName(b?: { photos?: unknown } | null): string {
  const arr = b && Array.isArray(b.photos) ? b.photos : null;
  const p: unknown = arr && arr.length ? arr[0] : null;
  if (p && typeof p === 'object') {
    const n = (p as { name?: unknown }).name;
    if (typeof n === 'string' && n) return n;
  }
  return '';
}

export function placeIdOf(b?: { placeId?: unknown; photos?: unknown } | null): string {
  const own = b && typeof b.placeId === 'string' ? b.placeId : '';
  if (own) return own;
  const m = /^places\/([^/]+)\/photos\//.exec(bizPhotoName(b));
  return m ? m[1] : '';
}

export function photoNames(list: unknown, max = 10): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((p: unknown) => (p && typeof p === 'object' ? (p as { name?: unknown }).name : ''))
    .filter((n): n is string => typeof n === 'string' && !!n)
    .slice(0, max);
}

export function placePhotoDirect(name: string, w: number): string {
  if (!name || sbOn()) return '';
  return googlePhotoUrl(name, w);
}

export function placePhotoProxied(name: string, w: number): Promise<string> {
  if (!name || !sbOn()) return Promise.resolve('');
  const k = name + '|' + w;
  const hit = cache.get(k);
  if (hit) return hit;
  const p = googlePlacePhotoB64(name, w)
    .then((x) => (x && x.b64 ? 'data:' + (x.mime || 'image/jpeg') + ';base64,' + x.b64 : ''))
    .catch(() => '');
  cache.set(k, p);
  void p.then((s) => {
    if (!s) cache.delete(k);
  });
  return p;
}

export function __resetPlacePhotoCacheForTests(): void {
  cache.clear();
}
