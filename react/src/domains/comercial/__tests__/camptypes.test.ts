import { describe, expect, it } from 'vitest';
import { CAMP_TYPES, campTypeById, campTypeLogoHtml } from '../camptypes';

describe('camptypes puros', () => {
it('CAMP_TYPES: catálogo estático no vacío con ids únicos', () => {
expect(Array.isArray(CAMP_TYPES)).toBe(true);
expect(CAMP_TYPES.length).toBeGreaterThan(0);
    const ids = CAMP_TYPES.map((c: any) => c.id);
expect(new Set(ids).size).toBe(ids.length);
  });
it('campTypeById: encuentra por id; desconocido → undefined', () => {
expect(campTypeById('gads-search')?.name).toContain('Google Ads');
expect(campTypeById('no-existe')).toBeUndefined();
  });
it('campTypeLogoHtml: logo directo o <img> fallback', () => {
expect(campTypeLogoHtml({ logo: 'https://x/y.png' })).toContain('src="https://x/y.png"');
expect(campTypeLogoHtml({ platform: 'Google Ads' })).toContain('<img class="camp-type-logo"');
  });
});
