import { describe, expect, it, beforeEach } from 'vitest';
import { getPropUi, setPropUiSlice, resetPropUiSlice, __resetPropUiForTests } from './propUi';

describe('propUi slice', () => {
beforeEach(() => {
__resetPropUiForTests();
  });
it('defaults en reposo', () => {
expect(getPropUi()).toEqual({ trBusy: false, trStatus: '', genBusy: false, aiSubject: '' });
  });
it('set parcial + reset', () => {
setPropUiSlice({ trBusy: true, trStatus: 'Traduciendo con IA…' });
expect(getPropUi().trBusy).toBe(true);
resetPropUiSlice();
expect(getPropUi()).toEqual({ trBusy: false, trStatus: '', genBusy: false, aiSubject: '' });
  });
it('aiSubject notifica y resetea', () => {
setPropUiSlice({ aiSubject: 'Asunto IA' });
expect(getPropUi().aiSubject).toBe('Asunto IA');
resetPropUiSlice();
expect(getPropUi().aiSubject).toBe('');
  });
});
