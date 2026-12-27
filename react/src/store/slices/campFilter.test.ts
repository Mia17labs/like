import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getCampFilter, setCampFilterSlice, subscribeCampFilter,
syncCampFilterFromS, __resetCampFilterForTests,
} from './campFilter';
import { mirrorS } from '../../lib/utils';

describe('campFilter slice', () => {
beforeEach(() => {
seedS({});
__resetCampFilterForTests();
  });
it('default all sin S', () => {
expect(getCampFilter()).toBe('all');
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setCampFilterSlice('email')).toBe('email');
expect(mirrorS()?.campFilter).toBe('email');
  });
it('sync adopta S tras load directo + notifica', () => {
seedS({ campFilter: 'all' });
setCampFilterSlice('email');
    let n = 0;
    const off = subscribeCampFilter(() => { n++; });
seedSField('campFilter', 'sms');
expect(syncCampFilterFromS()).toBe('sms');
expect(getCampFilter()).toBe('sms');
expect(n).toBe(1);
off();
  });
it('sync sin cambios no notifica', () => {
seedS({ campFilter: 'all' });
    let n = 0;
subscribeCampFilter(() => { n++; });
syncCampFilterFromS();
expect(n).toBe(0);
  });
});
