// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { googleReviewUrl, qrImgUrl } from '../urls';

describe('urls puras', () => {
it('googleReviewUrl: placeId manda; si no, búsqueda por nombre+ciudad', () => {
expect(googleReviewUrl({ placeId: 'ChIJ"x' })).toBe('https://search.google.com/local/writereview?placeid=' + encodeURIComponent('ChIJ"x'));
expect(googleReviewUrl({ name: 'B1', city: 'C3' })).toBe('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('B1 C3'));
expect(googleReviewUrl({})).toBe('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('mi negocio'));
expect(googleReviewUrl(null)).toBe('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('mi negocio'));
  });
it('qrImgUrl: QR local en data-URL (sin PII a tercero)', () => {
    const a = qrImgUrl('https://wa.me/34600000000', 120);
    expect(a.startsWith('data:image/svg+xml')).toBe(true);
    expect(a.indexOf('qrserver')).toBe(-1);
    expect(a.indexOf('34600000000')).toBe(-1);
    expect(qrImgUrl('')).toBe('');
  });
});
