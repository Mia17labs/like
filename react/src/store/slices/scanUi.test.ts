import { describe, expect, it, beforeEach } from 'vitest';
import { getScanUi, setScanUiSlice, resetScanUiSlice, __resetScanUiForTests } from './scanUi';

describe('scanUi slice', () => {
beforeEach(() => {
__resetScanUiForTests();
  });
it('defaults en reposo', () => {
expect(getScanUi()).toEqual({
badge: 'STANDBY',
btnText: 'Scan zone',
btnDis: false,
stopDis: true,
stopHid: true,
title: 'Ready',
hint: 'Idle — configure zone and press Scan',
done: '0/0',
pct: 5,
loadOn: false,
    });
  });
it('set parcial + reset', () => {
setScanUiSlice({ badge: 'SCANNING', btnDis: true });
expect(getScanUi().badge).toBe('SCANNING');
expect(getScanUi().btnDis).toBe(true);
resetScanUiSlice();
expect(getScanUi().badge).toBe('STANDBY');
  });
});
