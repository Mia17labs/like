import { describe, expect, it, beforeEach } from 'vitest';
import {
getWorkMode, setWorkModeSlice, subscribeWorkMode,
syncWorkModeFromS, __resetWorkModeForTests,
} from './workMode';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('workMode slice', () => {
beforeEach(() => {
seedS({});
__resetWorkModeForTests();
  });
it('default full sin S', () => {
expect(getWorkMode()).toBe('full');
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setWorkModeSlice('sell')).toBe('sell');
expect(mirrorS()?.workMode).toBe('sell');
  });
it('sync adopta S tras load directo + notifica', () => {
seedS({ workMode: 'full' });
setWorkModeSlice('sell');
    let n = 0;
    const off = subscribeWorkMode(() => { n++; });
seedSField('workMode', 'full');
expect(syncWorkModeFromS()).toBe('full');
expect(n).toBe(1);
off();
  });
it('set con mismo valor espeja igual (= seed de boot)', () => {
seedS({});
expect(setWorkModeSlice('full')).toBe('full');
expect(mirrorS()?.workMode).toBe('full');
  });
it('entrada inválida conserva', () => {
setWorkModeSlice('sell');
expect(setWorkModeSlice('')).toBe('sell');
  });
});
