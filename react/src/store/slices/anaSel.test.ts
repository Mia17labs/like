import { describe, expect, it, beforeEach } from 'vitest';
import {
getAnaSel, setAnaSelSlice, subscribeAnaSel,
syncAnaSelFromS, __resetAnaSelForTests,
} from './anaSel';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('anaSel slice', () => {
beforeEach(() => {
seedS({});
__resetAnaSelForTests();
  });
it('default null sin S', () => {
expect(getAnaSel()).toBe(null);
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setAnaSelSlice('b1')).toBe('b1');
expect(mirrorS()?.anaSel).toBe('b1');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeAnaSel(() => { n++; });
expect(setAnaSelSlice(null)).toBe(null);
expect(mirrorS()?.anaSel).toBe(null);
expect(n).toBe(0);
off();
  });
it('sync adopta S tras load + notifica', () => {
seedS({ anaSel: null });
setAnaSelSlice('b1');
    let n = 0;
    const off = subscribeAnaSel(() => { n++; });
seedSField('anaSel', 'b2');
expect(syncAnaSelFromS()).toBe('b2');
expect(n).toBe(1);
off();
  });
});
