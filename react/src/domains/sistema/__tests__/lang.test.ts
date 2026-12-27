import { describe, expect, it } from 'vitest';
import { bizLang, bizLocale } from '../lang';

describe('lang puro', () => {
it('bizLang: matriz por país + defecto ES', () => {
expect(bizLang({ country: 'IT' })).toBe('it');
expect(bizLang({ country: 'PT' })).toBe('pt');
expect(bizLang({ country: 'US' })).toBe('en');
expect(bizLang({ country: 'GB' })).toBe('en');
expect(bizLang({ country: 'UK' })).toBe('en');
expect(bizLang({ country: 'ES' })).toBe('es');
expect(bizLang({})).toBe('es');
expect(bizLang(null)).toBe('es');
  });
it('bizLocale: mapea a locale + defecto es-ES', () => {
expect(bizLocale({ country: 'IT' })).toBe('it-IT');
expect(bizLocale({ country: 'PT' })).toBe('pt-PT');
expect(bizLocale({ country: 'US' })).toBe('en-US');
expect(bizLocale({})).toBe('es-ES');
  });
});
