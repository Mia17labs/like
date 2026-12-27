import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getOffer, setOfferSlice, subscribeOffer, syncOfferFromS, __resetOfferForTests,
} from './offer';

describe('offer slice', () => {
beforeEach(() => {
seedS({});
__resetOfferForTests();
  });
it('default null sin S', () => {
expect(getOffer()).toBe(null);
  });
it('set/get + espejo', () => {
seedS({});
expect(setOfferSlice({ title: 'O' })).toEqual({ title: 'O' });
expect(mirrorS()?.offer).toEqual({ title: 'O' });
  });
it('sync adopta S + notifica', () => {
seedS({ offer: null });
setOfferSlice({ title: 'O' });
    let n = 0;
    const off = subscribeOffer(() => { n++; });
seedSField('offer', { title: 'P' });
expect(syncOfferFromS()).toEqual({ title: 'P' });
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
setOfferSlice({ title: 'O' });
    const a: any = getOffer();
a.title = 'x';
expect((getOffer() as any).title).toBe('O');
  });
});
