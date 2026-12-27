import { describe, expect, it, vi, beforeEach } from 'vitest';

const prov = vi.hoisted(() => ({ paths: [] as string[], sb: false }));

vi.mock('../../../lib/prov-fetch', async (importOriginal) => {
  const m = await importOriginal<Record<string, unknown>>();
  return {
    ...m,
    sbOn: () => prov.sb,
    provB64: (o: { path?: string }) => {
      prov.paths.push(String(o && o.path ? o.path : ''));
      return Promise.resolve({ b64: 'QUJD', mime: 'image/jpeg' });
    },
    provJson: () => Promise.resolve({}),
  };
});

import { googlePhotoUrl, googlePlacePhotoB64 } from '../fuentes-places';
import { seedS } from '../../../store/testSeed';

const NAME = 'places/ChIJG5h4uIpHQg0RgI0v9WXQq9o/photos/Aa-ngMYtIBoH4QuJpbboD7QkEcNQfkm9zhugg34UldXBMijHi4iYe7Yism1FYp2ATxbUXGVC3L4GEelBkxJtMCJAyaTwuvxDi1nDo3NEoIXU6ZbnvgF';

describe('la ruta del recurso de foto', () => {
  beforeEach(() => {
    prov.paths = [];
    prov.sb = false;
    seedS({ aiKeys: { places: 'AIza-test' } });
  });

  it('URL local: conserva las / (sin %2F)', () => {
    const u = googlePhotoUrl(NAME, 160);
    expect(u.indexOf('%2F')).toBe(-1);
    expect(u.indexOf('/v1/places/')).toBeGreaterThan(0);
    expect(u.indexOf('/photos/')).toBeGreaterThan(0);
    expect(u.indexOf('/media?maxWidthPx=160')).toBeGreaterThan(0);
  });

  it('por el proxy: la ruta conserva las / (sin %2F)', async () => {
    prov.sb = true;
    await googlePlacePhotoB64(NAME, 160);
    expect(prov.paths.length).toBe(1);
    expect(prov.paths[0].indexOf('%2F')).toBe(-1);
    expect(prov.paths[0].indexOf('/v1/places/')).toBe(0);
    expect(prov.paths[0].indexOf('/photos/')).toBeGreaterThan(0);
  });

  it('sin nombre → nada (no inventa ruta)', () => {
    expect(googlePhotoUrl('', 160)).toBe('');
    expect(googlePhotoUrl(undefined, 160)).toBe('');
  });
});
