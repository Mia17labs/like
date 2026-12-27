import { describe, expect, it, beforeEach } from 'vitest';
import { seedS } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getLeadsMo, setLeadsMoSlice, subscribeLeadsMo,
syncLeadsMoFromS, __resetLeadsMoForTests,
} from './leadsMo';

describe('leadsMo slice', () => {
beforeEach(() => {
seedS({});
__resetLeadsMoForTests();
  });
it('default 120 sin S', () => {
expect(getLeadsMo()).toBe(120);
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setLeadsMoSlice(200)).toBe(200);
expect(mirrorS()?.leadsMo).toBe(200);
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeLeadsMo(() => { n++; });
expect(setLeadsMoSlice(120)).toBe(120);
expect(mirrorS()?.leadsMo).toBe(120);
expect(n).toBe(0);
off();
  });
it('no-numérico conserva + sync adopta', () => {
setLeadsMoSlice(200);
expect(setLeadsMoSlice(NaN)).toBe(200);
seedS({ leadsMo: 300 });
expect(syncLeadsMoFromS()).toBe(300);
  });
});
