import { describe, expect, it } from 'vitest';
import { toolMatches } from '../toolsview';

const T = (o: any) => ({ name: 'Google Ads', cat: 'Ads', what: 'campañas de pago', mods: ['campanas'], purpose: ['captar'], cost: 'pay', ...o });
const F = (o: any) => ({ q: '', cat: '', purpose: '', cost: '', state: '', ...o });

describe('toolMatches', () => {
it('multi-término AND + trim', () => {
expect(toolMatches(T({}), 'X', F({ q: 'google ads' }))).toBe(true);
expect(toolMatches(T({}), 'X', F({ q: '  google   ads  ' }))).toBe(true);
expect(toolMatches(T({}), 'X', F({ q: 'ads captar' }))).toBe(true);
expect(toolMatches(T({}), 'X', F({ q: 'google tiktok' }))).toBe(false);
  });
it('facetas', () => {
expect(toolMatches(T({}), 'X', F({ cat: 'Ads' }))).toBe(true);
expect(toolMatches(T({}), 'X', F({ cat: 'SEO' }))).toBe(false);
expect(toolMatches(T({}), 'Conectada', F({ state: 'Conectada' }))).toBe(true);
expect(toolMatches(T({}), 'X', F({ state: 'Conectada' }))).toBe(false);
  });
});
