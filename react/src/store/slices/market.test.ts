import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getMarket, setMarketSlice, subscribeMarket,
syncMarketFromS, __resetMarketForTests,
} from './market';

describe('market slice', () => {
beforeEach(() => {
seedS({});
__resetMarketForTests();
  });
it('default ALL sin S', () => {
expect(getMarket()).toBe('ALL');
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setMarketSlice('ES')).toBe('ES');
expect(mirrorS()?.market).toBe('ES');
  });
it('sync adopta S tras load directo + notifica', () => {
seedS({ market: 'ALL' });
setMarketSlice('ES');
    let n = 0;
    const off = subscribeMarket(() => { n++; });
seedSField('market', 'IT');
expect(syncMarketFromS()).toBe('IT');
expect(n).toBe(1);
off();
  });
it('entrada inválida conserva', () => {
setMarketSlice('ES');
expect(setMarketSlice('')).toBe('ES');
  });
});
