import { describe, expect, it, beforeEach } from 'vitest';
import { seedS } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getPanelTab, setPanelTabSlice, subscribePanelTab, __resetPanelTabForTests,
} from './panelTab';

describe('panelTab slice', () => {
beforeEach(() => {
seedS({});
__resetPanelTabForTests();
  });
it('default top sin S', () => {
expect(getPanelTab()).toBe('top');
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setPanelTabSlice('prob')).toBe('prob');
expect(getPanelTab()).toBe('prob');
expect(mirrorS()?.panelTab).toBe('prob');
  });
it('set sin S no revienta', () => {
expect(setPanelTabSlice('demand')).toBe('demand');
expect(getPanelTab()).toBe('demand');
  });
it('notifica solo si cambia + unsubscribe', () => {
    let n = 0;
    const off = subscribePanelTab(() => { n++; });
setPanelTabSlice('top');
expect(n).toBe(0);
setPanelTabSlice('upsell');
expect(n).toBe(1);
off();
setPanelTabSlice('top');
expect(n).toBe(1);
  });
it('entrada inválida no rompe (conserva)', () => {
setPanelTabSlice('prob');
expect(setPanelTabSlice('')).toBe('prob');
expect(setPanelTabSlice(undefined)).toBe('prob');
  });
});
