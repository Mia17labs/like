import { describe, expect, it, beforeEach } from 'vitest';
import { seedS } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getMapCountry, setMapCountrySlice, subscribeMapCountry,
__resetMapCountryForTests,
} from './mapCountry';

describe('mapCountry slice', () => {
beforeEach(() => {
seedS({});
__resetMapCountryForTests();
  });
it('default ALL sin S', () => {
expect(getMapCountry()).toBe('ALL');
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setMapCountrySlice('ES')).toBe('ES');
expect(mirrorS()?.mapCountry).toBe('ES');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeMapCountry(() => { n++; });
expect(setMapCountrySlice('ALL')).toBe('ALL');
expect(mirrorS()?.mapCountry).toBe('ALL');
expect(n).toBe(0);
off();
  });
it('entrada inválida conserva', () => {
setMapCountrySlice('ES');
expect(setMapCountrySlice('')).toBe('ES');
  });
});
