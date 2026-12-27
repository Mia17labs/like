import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getTaller,
setTallerSlice,
resetTallerSlice,
syncTallerFromS,
__resetTallerForTests,
} from './taller';

beforeEach(() => {
seedS({ taller: null });
__resetTallerForTests({ pack: null, biz: null, hist: [], step: 1, catFilter: [], lang: 'auto', tone: 'profesional' });
});

describe('taller slice', () => {
it('set fusiona por campo y espeja', () => {
setTallerSlice({ step: 2, pack: 'pack-ficha' });
expect(getTaller().step).toBe(2);
expect(getTaller().step).toBe(2);
expect(getTaller().lang).toBe('auto');
  });

it('reset vacía el estado como `{}`', () => {
resetTallerSlice();
expect(getTaller()).toEqual({});
expect(getTaller()).toEqual({});
  });

it('sync adopta asignaciones directas a S (load)', () => {
seedSField('taller', { step: 2, lang: 'en' });
syncTallerFromS();
expect(getTaller().step).toBe(2);
expect(getTaller().lang).toBe('en');
  });
});
