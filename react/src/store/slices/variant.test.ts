import { describe, expect, it, beforeEach } from 'vitest';
import {
getVariant, setVariantSlice, subscribeVariant, __resetVariantForTests,
} from './variant';
import { seedS } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('variant slice', () => {
beforeEach(() => {
seedS({});
__resetVariantForTests();
  });
it('default A sin S', () => {
expect(getVariant()).toBe('A');
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setVariantSlice('B')).toBe('B');
expect(mirrorS()?.variant).toBe('B');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeVariant(() => { n++; });
expect(setVariantSlice('A')).toBe('A');
expect(mirrorS()?.variant).toBe('A');
expect(n).toBe(0);
off();
  });
it('entrada inválida conserva', () => {
setVariantSlice('B');
expect(setVariantSlice('')).toBe('B');
  });
});
