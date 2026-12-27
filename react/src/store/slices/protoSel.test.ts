import { describe, expect, it, beforeEach } from 'vitest';
import {
getProtoSel, setProtoSelSlice, subscribeProtoSel,
syncProtoSelFromS, __resetProtoSelForTests,
} from './protoSel';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('protoSel slice', () => {
beforeEach(() => {
seedS({});
__resetProtoSelForTests();
  });
it('default null sin S', () => {
expect(getProtoSel()).toBe(null);
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setProtoSelSlice('b1')).toBe('b1');
expect(mirrorS()?.protoSel).toBe('b1');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeProtoSel(() => { n++; });
expect(setProtoSelSlice(null)).toBe(null);
expect(mirrorS()?.protoSel).toBe(null);
expect(n).toBe(0);
off();
  });
it('sync adopta S tras load + notifica', () => {
seedS({ protoSel: null });
setProtoSelSlice('b1');
    let n = 0;
    const off = subscribeProtoSel(() => { n++; });
seedSField('protoSel', 'b2');
expect(syncProtoSelFromS()).toBe('b2');
expect(n).toBe(1);
off();
  });
});
