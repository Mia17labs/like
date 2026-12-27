import { describe, expect, it, beforeEach } from 'vitest';
import {
getPropBiz, setPropBizSlice, subscribePropBiz,
syncPropBizFromS, __resetPropBizForTests,
} from './propBiz';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('propBiz slice', () => {
beforeEach(() => {
seedS({});
__resetPropBizForTests();
  });
it('default null sin S', () => {
expect(getPropBiz()).toBe(null);
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setPropBizSlice('b1')).toBe('b1');
expect(mirrorS()?.propBiz).toBe('b1');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribePropBiz(() => { n++; });
expect(setPropBizSlice(null)).toBe(null);
expect(mirrorS()?.propBiz).toBe(null);
expect(n).toBe(0);
off();
  });
it('sync adopta S tras load + notifica', () => {
seedS({ propBiz: null });
setPropBizSlice('b1');
    let n = 0;
    const off = subscribePropBiz(() => { n++; });
seedSField('propBiz', 'b2');
expect(syncPropBizFromS()).toBe('b2');
expect(n).toBe(1);
off();
  });
});
