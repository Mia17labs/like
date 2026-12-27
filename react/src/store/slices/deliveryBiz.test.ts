import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getDeliveryBiz, setDeliveryBizSlice, subscribeDeliveryBiz,
syncDeliveryBizFromS, __resetDeliveryBizForTests,
} from './deliveryBiz';

describe('deliveryBiz slice', () => {
beforeEach(() => {
seedS({});
__resetDeliveryBizForTests();
  });
it('default null sin S', () => {
expect(getDeliveryBiz()).toBe(null);
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setDeliveryBizSlice('b1')).toBe('b1');
expect(mirrorS()?.deliveryBiz).toBe('b1');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeDeliveryBiz(() => { n++; });
expect(setDeliveryBizSlice(null)).toBe(null);
expect(mirrorS()?.deliveryBiz).toBe(null);
expect(n).toBe(0);
off();
  });
it('sync adopta S tras load + notifica', () => {
seedS({ deliveryBiz: null });
setDeliveryBizSlice('b1');
    let n = 0;
    const off = subscribeDeliveryBiz(() => { n++; });
seedSField('deliveryBiz', 'b2');
expect(syncDeliveryBizFromS()).toBe('b2');
expect(n).toBe(1);
off();
  });
});
