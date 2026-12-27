
import { accessKeyForData } from '../../lib/access';
import { provJson, provB64, sbOn } from '../../lib/prov-fetch';
import { fetchWithTimeout } from '../../lib/utils';

function _gePlacesKey() {
  try {
    const k = accessKeyForData('places');
    
    return k === 'vault' ? '' : k;
  } catch {
    return '';
  }
}

const PLACES_MASK = 'reviews,rating,userRatingCount,editorialSummary,regularOpeningHours,currentOpeningHours,websiteUri,nationalPhoneNumber,internationalPhoneNumber,businessStatus,formattedAddress,plusCode,googleMapsLinks,primaryTypeDisplayName,photos,googleMapsUri';

export { PLACES_MASK };

export function googlePlaceDetails(placeId?: string) {
  const key = _gePlacesKey();
  if (!sbOn() && !key) return Promise.reject(new Error('Sin Google Places key (Conexiones 3·Datos)'));
  
  if (sbOn()) {
    return (provJson({ provider: 'places', method: 'GET', path: '/v1/places/' + encodeURIComponent(placeId ?? ''), query: { _mask: PLACES_MASK } }) as Promise<unknown>).then(function (d) {
      return d;
    }, function (e: unknown) {
      throw new Error(String((e instanceof Error ? e.message : e) || 'Places'));
    });
  }
  return fetchWithTimeout('https://places.googleapis.com/v1/places/' + encodeURIComponent(placeId ?? ''), {
    method: 'GET',
    headers: {
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': PLACES_MASK,
    },
  }).then(function (r) {
    if (!r.ok)
      return r.json().catch(function () {
        return null;
      }).then(function (e: { error?: { message?: string } } | null) {
        throw new Error((e && e.error && e.error.message) || 'HTTP ' + r.status);
      });
    return r.json();
  });
}

export function photoResourcePath(photoName?: string): string {
  return String(photoName || '')
    .split('/')
    .filter(Boolean)
    .map((s) => encodeURIComponent(s))
    .join('/');
}

export function googlePhotoUrl(photoName?: string, maxW?: number): string {
  const key = _gePlacesKey();
  if (!photoName || !key) return '';
  return 'https://places.googleapis.com/v1/' + photoResourcePath(photoName) + '/media?maxWidthPx=' + (maxW || 800) + '&key=' + encodeURIComponent(key);
}

export function googleStreetView(lat?: number, lng?: number) {
  const key = _gePlacesKey();
  if (!key || lat == null || lng == null) return Promise.resolve('');
  const meta = 'https://maps.googleapis.com/maps/api/streetview/metadata?location=' + lat + ',' + lng + '&source=outdoor&key=' + encodeURIComponent(key);
  return fetchWithTimeout(meta)
    .then(function (r) {
      return r.json();
    })
    .then(function (j: { status?: string }) {
      return j && j.status === 'OK'
        ? 'https://maps.googleapis.com/maps/api/streetview?size=480x320&location=' + lat + ',' + lng + '&source=outdoor&key=' + encodeURIComponent(key)
        : '';
    })
    .catch(function () {
      return '';
    });
}

export function googlePlacePhotoB64(photoName?: string, maxW?: number): Promise<{ b64: string; mime: string }> {
  if (!photoName || !sbOn()) return Promise.resolve({ b64: '', mime: '' });
  return provB64({ provider: 'places', method: 'GET', path: '/v1/' + photoResourcePath(photoName) + '/media', query: { maxWidthPx: String(maxW || 800) } })
    .catch(function () { return { b64: '', mime: '' }; });
}

export function googleVisionOcr(b64?: string): Promise<string[]> {
  if (!b64 || !sbOn()) return Promise.resolve([]);
  return provJson({ provider: 'places', method: 'POST', path: '/v1/images:annotate', data: {
    requests: [{ image: { content: b64 }, features: [{ type: 'TEXT_DETECTION', maxResults: 1 }] }]
  }}).then(function (d: unknown) {
    const responses = (d as { responses?: Array<{ fullTextAnnotation?: { text?: string } }> }).responses || [];
    const text = responses[0]?.fullTextAnnotation?.text || '';
    return text ? [text] : [];
  });
}

export const gePlacesKey = _gePlacesKey;
