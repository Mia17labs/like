import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getPackBiz, setPackBizSlice, subscribePackBiz,
syncPackBizFromS, __resetPackBizForTests,
} from './packBiz';

describe('packBiz slice', () => {
beforeEach(() => {
seedS({});
__resetPackBizForTests();
  });
it('default null sin S', () => {
expect(getPackBiz()).toBe(null);
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setPackBizSlice('b1')).toBe('b1');
expect(mirrorS()?.packBiz).toBe('b1');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribePackBiz(() => { n++; });
expect(setPackBizSlice(null)).toBe(null);
expect(mirrorS()?.packBiz).toBe(null);
expect(n).toBe(0);
off();
  });
it('sync adopta S tras load + notifica', () => {
seedS({ packBiz: null });
setPackBizSlice('b1');
    let n = 0;
    const off = subscribePackBiz(() => { n++; });
seedSField('packBiz', 'b2');
expect(syncPackBizFromS()).toBe('b2');
expect(n).toBe(1);
off();
  });
});
