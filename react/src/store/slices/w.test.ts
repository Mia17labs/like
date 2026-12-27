import { describe, expect, it, beforeEach } from 'vitest';
import {
getW, setWSlice, subscribeW, syncWFromS, __resetWForTests,
} from './w';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('w slice', () => {
beforeEach(() => {
seedS({});
__resetWForTests();
  });
it('defaults de seed sin S', () => {
expect(getW()).toEqual({ resenas: 25, cercania: 20, ficha: 20, social: 20, demanda: 15 });
  });
it('patch fusiona + espejo', () => {
seedS({});
expect(setWSlice({ resenas: 30 })).toEqual({ resenas: 30, cercania: 20, ficha: 20, social: 20, demanda: 15 });
expect((mirrorS()?.w as Record<string, unknown> | undefined)?.resenas).toBe(30);
  });
it('sync adopta merge de S + notifica', () => {
seedS({ w: { resenas: 25, cercania: 20, ficha: 20, social: 20, demanda: 15 } });
    let n = 0;
    const off = subscribeW(() => { n++; });
seedSField('w', { resenas: 1, cercania: 2, ficha: 3, social: 4, demanda: 5 });
expect(syncWFromS()).toEqual({ resenas: 1, cercania: 2, ficha: 3, social: 4, demanda: 5 });
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
    const a = getW();
a.resenas = 99;
expect(getW().resenas).toBe(25);
  });
});
