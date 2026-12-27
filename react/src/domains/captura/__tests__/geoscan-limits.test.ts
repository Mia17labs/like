import { describe, expect, it, vi, beforeEach } from 'vitest';

vi.mock('../../../lib/supabase', () => ({
  supabaseReady: () => false,
  supabase: () => null,
  supabaseCfg: () => null,
}));

vi.mock('../../../lib/utils', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../../lib/utils')>();
  return { ...orig, fetchWithTimeout: vi.fn() };
});
vi.mock('../ds-async', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../ds-async')>();
  return { ...orig, resolveScanCoordsAsync: async () => ({ lat: 40.4, lon: -3.7, cc: 'ES' }) };
});

import { fetchWithTimeout as fetchStub } from '../../../lib/utils';
import { fetchGooglePlaces, fetchOverpass, googleSearchNearby, isQuotaError, placesErrorKind, isPlacesReferrerError } from '../geoscan';

type JsonObj = Record<string, unknown>;
function okJson(payload: JsonObj) {
  return { ok: true, status: 200, json: async () => payload };
}
function errJson(status: number, message: string) {
  return { ok: false, status, json: async () => ({ error: { message } }) };
}
function stub() {
  return fetchStub as unknown as ReturnType<typeof vi.fn>;
}

describe('isQuotaError', () => {
it('429 / quota / billing / key → true; timeout/red → false', () => {
expect(isQuotaError(new Error('HTTP 429'))).toBe(true);
expect(isQuotaError(new Error('RESOURCE_EXHAUSTED: quota exceeded'))).toBe(true);
expect(isQuotaError(new Error('PERMISSION_DENIED: billing not enabled'))).toBe(true);
expect(isQuotaError(new Error('API key not valid'))).toBe(true);
expect(isQuotaError(new Error('Timeout'))).toBe(false);
expect(isQuotaError(new Error('Failed to fetch'))).toBe(false);
expect(isQuotaError()).toBe(false);
  });
});

describe('fetchGooglePlaces sin límites', () => {
beforeEach(() => {
stub().mockReset();
  });
it('stop-on-429: conserva lo hallado y no sigue quemando cuota', async () => {
stub()
      .mockResolvedValueOnce(okJson({ places: [{ id: 'a' }] }))
      .mockResolvedValue(errJson(429, 'RESOURCE_EXHAUSTED: Quota exceeded for quota metric'));
    const attempts: string[] = [];
    const out = await fetchGooglePlaces('TestCity', 1000, 'K', 8, (m: string) => attempts.push(m), undefined, 0);
expect(out.map((p) => p.id)).toEqual(['a']);

expect(stub().mock.calls.length).toBe(3);
expect(attempts.some((m) => /Cuota Google agotada/.test(m))).toBe(true);
  });
it('403 esporádico (flake/propagación): reintento OK y sigue', async () => {
stub()
      .mockResolvedValueOnce(errJson(403, 'PERMISSION_DENIED: The caller does not have permission'))
      .mockResolvedValue(okJson({ places: [{ id: 'f' }] }));
    const attempts: string[] = [];
    const out = await fetchGooglePlaces('TestCity', 1000, 'K', 8, (m: string) => attempts.push(m), undefined, 0);
expect(out.map((p) => p.id)).toEqual(['f']);
expect(attempts.some((m) => /Reintento OK/.test(m))).toBe(true);
expect(attempts.some((m) => /detenido/.test(m))).toBe(false);
  });
it('depth 48 usa 48 tipos (12 grupos × 1 punto), sin clamp a 20', async () => {
stub().mockResolvedValue(okJson({ places: [] }));
    await fetchGooglePlaces('TestCity', 1000, 'K', 48);
expect(stub().mock.calls.length).toBe(12);
  });
it('error transitorio (timeout) en un grupo no detiene el resto', async () => {
stub()
      .mockRejectedValueOnce(new Error('Timeout'))
      .mockResolvedValue(okJson({ places: [{ id: 'b' }] }));
    const out = await fetchGooglePlaces('TestCity', 1000, 'K', 8);
expect(out.map((p) => p.id)).toEqual(['b']);
expect(stub().mock.calls.length).toBe(2);
  });
it('mismo 400 3 veces seguidas detiene con el mensaje exacto', async () => {
stub().mockResolvedValue(errJson(400, 'INVALID_ARGUMENT: Invalid includedTypes'));
    const attempts: string[] = [];
    
    await expect(fetchGooglePlaces('TestCity', 1000, 'K', 12, (m: string) => attempts.push(m))).rejects.toThrow('Invalid includedTypes');
expect(stub().mock.calls.length).toBe(3);
expect(attempts.some((m) => /persistente/.test(m) && /Invalid includedTypes/.test(m))).toBe(true);
  });
});

describe('placesErrorKind', () => {
beforeEach(() => {
stub().mockReset();
  });
it('key / billing / quota / net', () => {
expect(placesErrorKind(new Error('API_KEY_INVALID'))).toBe('key');
expect(placesErrorKind(new Error('REQUEST_DENIED: API not enabled'))).toBe('key');
expect(placesErrorKind(new Error('PERMISSION_DENIED: billing disabled'))).toBe('billing');
expect(placesErrorKind(new Error('RESOURCE_EXHAUSTED: quota'))).toBe('quota');
expect(placesErrorKind(new Error('Timeout'))).toBe('net');
  });
it('stop-on-auth: 403 en el primer grupo detiene sin quemar', async () => {
stub().mockResolvedValue(errJson(403, 'API_KEY_INVALID: key not valid'));
    const attempts: string[] = [];
    
    await expect(fetchGooglePlaces('TestCity', 1000, 'K', 8, (m: string) => attempts.push(m), undefined, 0)).rejects.toThrow('API_KEY_INVALID');

expect(stub().mock.calls.length).toBe(2);
expect(attempts.some((m) => /inválida/.test(m))).toBe(true);
  });
it('403 por restricción de origen → key (no billing) + flag referrer', () => {
    const e = new Error('HTTP 403 · PERMISSION_DENIED · Referer not allowed');
expect(placesErrorKind(e)).toBe('key');
expect(isPlacesReferrerError(e)).toBe(true);
expect(isPlacesReferrerError(new Error('HTTP 403 · PERMISSION_DENIED · Billing disabled'))).toBe(false);
expect(placesErrorKind(new Error('HTTP 403 · PERMISSION_DENIED · Billing disabled'))).toBe('billing');
  });
it('googleSearchNearby conserva HTTP + status de Google', async () => {
stub().mockResolvedValueOnce({
ok: false,
status: 403,
json: async () => ({ error: { message: 'Referer not allowed', status: 'PERMISSION_DENIED' } }),
    });
    await expect(googleSearchNearby('K', 40.4, -3.7, 1000, ['restaurant'])).rejects.toThrow(/HTTP 403.*PERMISSION_DENIED.*Referer/);
  });
});

describe('googleSearchNearby sin paginación', () => {
beforeEach(() => {
stub().mockReset();
  });
it('1 llamada, mask sin nextPageToken (da 400)', async () => {
stub().mockResolvedValueOnce(okJson({ places: [{ id: 'p1' }] }));
    const out = await googleSearchNearby('K', 40.4, -3.7, 1000, ['restaurant']);
expect(out.map((p) => p.id)).toEqual(['p1']);
expect(stub().mock.calls.length).toBe(1);
    const opts = (stub().mock.calls[0] as unknown[])[1] as { headers?: Record<string, string>; body?: string };
expect(opts.headers && opts.headers['X-Goog-FieldMask']).not.toContain('nextPageToken');
expect(JSON.parse(String(opts.body || '{}'))).not.toHaveProperty('pageToken');
  });
});

describe('fetchOverpass: una query unificada', () => {
  beforeEach(() => {
    stub().mockReset();
  });
  it('una sola peticion con TODA la taxonomia (no 46 por categoria)', async () => {
    let n = 0;
    stub().mockImplementation((() => {
      n++;
      return okJson({ elements: [{ tags: { name: 'BIZ' + n }, lat: 1, lon: 2 }] });
    }) as () => void);
    const out = await fetchOverpass('TestCity', 1000, undefined, 0);
    expect(out.length).toBe(1);
    const urls = stub().mock.calls.map((c) => String(c[0]));
    expect(urls.length).toBe(1);
    
    const opts = (stub().mock.calls[0] as unknown[])[1] as { method?: string; body?: string };
    expect(opts.method).toBe('POST');
    expect(String(opts.body || '')).toContain('shop');
    expect(String(opts.body || '')).toContain('leisure');
  });
  it('red muerta -> [] sin moler mirrors', async () => {
    stub().mockRejectedValue(new Error('Failed to fetch'));
    const out = await fetchOverpass('TestCity', 1000, undefined, 0);
    expect(out).toEqual([]);
    expect(stub().mock.calls.length).toBeLessThanOrEqual(12);
  });
});
