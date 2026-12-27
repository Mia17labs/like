import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getMpickPrefs, setMpickPrefsSlice, subscribeMpickPrefs,
syncMpickPrefsFromS, __resetMpickPrefsForTests,
} from './mpickPrefs';

describe('mpickPrefs slice', () => {
beforeEach(() => {
seedS({});
__resetMpickPrefsForTests();
  });
it('defaults sin S', () => {
expect(getMpickPrefs()).toEqual({ work: 'all', tier: 'all', brand: '', defaults: {} });
  });
it('patch fusiona + espejo (copia profunda de defaults)', () => {
seedS({});
    const v = setMpickPrefsSlice({ work: 'chat', defaults: { term: 'm1' } });
expect(v).toEqual({ work: 'chat', tier: 'all', brand: '', defaults: { term: 'm1' } });
expect(mirrorS()?.mpickPrefs).toEqual(v);
expect((mirrorS()?.mpickPrefs as { defaults?: unknown } | undefined)?.defaults).not.toBe(v.defaults);
  });
it('sync adopta S con fill + notifica', () => {
seedS({ mpickPrefs: { work: 'all', tier: 'all', brand: '', defaults: {} } });
    let n = 0;
    const off = subscribeMpickPrefs(() => { n++; });
seedSField('mpickPrefs', { work: 'chat' });
expect(syncMpickPrefsFromS()).toEqual({ work: 'chat', tier: 'all', brand: '', defaults: {} });
expect(n).toBe(1);
off();
  });
it('get devuelve copia (inmutable desde fuera)', () => {
    const a = getMpickPrefs();
a.defaults.x = 'y';
expect(getMpickPrefs().defaults).toEqual({});
  });
});
