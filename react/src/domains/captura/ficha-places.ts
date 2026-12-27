
import { provJson, sbOn } from '../../lib/prov-fetch';
import { fetchWithTimeout } from '../../lib/utils';
import { accessKeyForData } from '../../lib/access';

export interface PlaceCandidate {
  id?: string;
  name?: string;
  formattedAddress?: string;
  rating?: number;
  reviews?: number;
}

export const RESOLVE_MASK = 'places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount';

interface _RawPlace {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
}

export function toCandidates(raw: unknown): PlaceCandidate[] {
  const list = (raw as { places?: unknown[] } | null)?.places || [];
  if (!Array.isArray(list)) return [];
  return list.slice(0, 5).map(function (p: unknown) {
    const r = (p || {}) as _RawPlace;
    return {
      id: r.id || '',
      name: (r.displayName && r.displayName.text) || '',
      formattedAddress: r.formattedAddress || '',
      rating: typeof r.rating === 'number' ? r.rating : undefined,
      reviews: typeof r.userRatingCount === 'number' ? r.userRatingCount : undefined,
    };
  }).filter(function (c: PlaceCandidate) {
    return !!c.id && !!c.name;
  });
}

export function buildResolveText(name?: string, city?: string, address?: string): string {
  return [String(name || '').trim(), String(address || city || '').trim()].filter(Boolean).join(', ');
}

export function resolvePlacesCandidates(text?: string, lat?: number | null, lng?: number | null): Promise<PlaceCandidate[]> {
  const q = String(text || '').trim();
  if (!q) return Promise.reject(new Error('Sin nombre para buscar'));
  const body: { textQuery?: string; maxResultCount?: number; locationBias?: { circle: { center: { latitude: number; longitude: number }; radius: number } } } = {
    textQuery: q,
    maxResultCount: 5,
  };
  if (lat != null && lng != null) {
    body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 3000 } };
  }
  if (sbOn()) {
    return (provJson({ provider: 'places', method: 'POST', path: '/v1/places:searchText', query: { _mask: RESOLVE_MASK }, data: body }) as Promise<unknown>)
      .then(function (d) {
        return toCandidates(d);
      });
  }
  let key = '';
  try {
    const k = accessKeyForData('places');
    key = k === 'vault' ? '' : k;
  } catch {
    key = '';
  }
  if (!key) return Promise.reject(new Error('Sin Google Places key (Conexiones 3·Datos)'));
  return fetchWithTimeout('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': RESOLVE_MASK,
    },
    body: JSON.stringify(body),
  }).then(function (r) {
    if (!r.ok) return r.json().catch(function () { return null; }).then(function (e: { error?: { message?: string } } | null) {
      throw new Error((e && e.error && e.error.message) || 'HTTP ' + r.status);
    });
    return r.json() as Promise<unknown>;
  }).then(function (d) {
    return toCandidates(d);
  });
}
