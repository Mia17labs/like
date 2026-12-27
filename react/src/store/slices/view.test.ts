import { describe, expect, it, beforeEach } from 'vitest';
import {
getView, setViewSlice, subscribeView, __resetViewForTests, isKnownView,
} from './view';
import { seedS } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('view slice', () => {
beforeEach(() => {
seedS({});
__resetViewForTests();
  });
it('default connect sin S', () => {
expect(getView()).toBe('connect');
  });
it('set/get + espejo en S', () => {
seedS({});
expect(setViewSlice('radar')).toBe('radar');
expect(mirrorS()?.view).toBe('radar');
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeView(() => { n++; });
expect(setViewSlice('connect')).toBe('connect');
expect(mirrorS()?.view).toBe('connect');
expect(n).toBe(0);
off();
  });
it('entrada inválida conserva', () => {
setViewSlice('radar');
expect(setViewSlice('')).toBe('radar');
  });
it('vista inexistente se ignora sin notificar', () => {
seedS({});
    let n = 0;
    const off = subscribeView(() => { n++; });
expect(setViewSlice('foo')).toBe('connect');
expect(mirrorS()?.view).toBe('connect');
expect(n).toBe(0);
expect(isKnownView('term')).toBe(true);
expect(isKnownView('foo')).toBe(false);
off();
  });
it('cuenta es vista conocida y pega', () => {
seedS({});
expect(isKnownView('cuenta')).toBe(true);
expect(setViewSlice('cuenta')).toBe('cuenta');
expect(getView()).toBe('cuenta');
expect(mirrorS()?.view).toBe('cuenta');
  });
});
