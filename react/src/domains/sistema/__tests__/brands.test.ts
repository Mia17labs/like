import { describe, expect, it } from 'vitest';
import { textColorFor, logoFallbackDataUri, normalizeDomain, favUrl, favChainSrc, normalizeBrandKey, getBrandRecord, brandTileColor, getBrandIcon, getDomainFavicon, renderBrandIcon, DS_ICONS, BRAND_ICO, BRAND_ORDER, PROVIDER_ORDER, BRAND_LABEL, CALL_SCRIPT, TAGLINES, AIT, WEB_SKILL, WEB_SKILLS, brandIconHtml } from '../brands';

describe('brands puro', () => {
it('textColorFor: fondo oscuro→blanco y viceversa', () => {
expect(textColorFor('#000000')).toBe('#ffffff');
expect(textColorFor('#ffffff')).toBe('#0a0e1a');
  });
it('normalizeDomain: url→dominio', () => {
expect(normalizeDomain('https://Google.COM/search?q=1')).toBe('google.com');
expect(normalizeDomain('a@b.com')).toBe('b.com');
expect(normalizeDomain('')).toBe('');
  });
it('favChain: s2 primero', () => {
expect(favUrl('x.com', 64)).toContain('s2/favicons');
expect(favChainSrc('x.com', 0, 64)).toBe(favUrl('x.com', 64));
  });
it('brandKey/record: alias y dominio', () => {
expect(normalizeBrandKey('Google AI')).toBe('google');
    const rec: any = getBrandRecord('openai');
expect(rec && rec.domain).toBeTruthy();
expect(brandTileColor('x')).toMatch(/^hsl\(/);
  });
it('iconos: dominio conocido→favicon, resto→tile', () => {
expect(getBrandIcon('openai')).toContain('http');
expect(getDomainFavicon('https://foo.com')).toContain('http');
expect(logoFallbackDataUri('AB', '#000')).toContain('data:image/svg+xml');
expect(renderBrandIcon('openai', {})).toContain('<img');
  });
it('iconos DS/BRAND (C83)', () => {
expect(DS_ICONS.star).toContain('<svg');
expect(BRAND_ICO.pollinations).toContain('<svg');
  });
it('órdenes y labels (C96)', () => {
expect(BRAND_ORDER[0]).toBe('Puter');
expect(PROVIDER_ORDER[0]).toBe('puter');
expect(BRAND_LABEL.google).toBe('Google');
expect(CALL_SCRIPT.length).toBeGreaterThan(0);
expect(TAGLINES.Restaurante).toContain('reservas');
expect(AIT[0][1]).toBe('puter-auto');
expect(WEB_SKILL.id).toBe('frontend-design');
expect(WEB_SKILLS.length).toBeGreaterThan(0);
expect(brandIconHtml('openai')).toContain('brand-ico');
expect(brandIconHtml('zz-nope')).toContain('brand-ico-fallback');
  });
it('msbookings: favicon público inexistente (s2 → 404 en consola) → tile local sin petición', () => {
expect(getBrandIcon('msbookings').indexOf('data:image/svg+xml')).toBe(0);
expect(getDomainFavicon('https://bookings.microsoft.com', { label: 'MS Bookings' }).indexOf('data:image/svg+xml')).toBe(0);
expect(favChainSrc('bookings.microsoft.com', 0, 64).indexOf('/s2/favicons')).toBeGreaterThan(0);
  });
});
