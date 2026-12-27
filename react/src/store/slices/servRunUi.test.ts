import { describe, expect, it, beforeEach } from 'vitest';
import { getServRunUi, setServRunUiSlice, __resetServRunUiForTests } from './servRunUi';

describe('servRunUi slice', () => {
beforeEach(() => {
__resetServRunUiForTests();
  });
it('defaults en reposo', () => {
expect(getServRunUi()).toEqual({ done: 0, total: 0 });
  });
it('set parcial', () => {
setServRunUiSlice({ done: 2, total: 5 });
expect(getServRunUi()).toEqual({ done: 2, total: 5 });
setServRunUiSlice({ done: 3 });
expect(getServRunUi()).toEqual({ done: 3, total: 5 });
  });
});
