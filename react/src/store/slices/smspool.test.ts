import { describe, expect, it, beforeEach } from 'vitest';
import {
getSmspool, setSmspoolSlice, pushSmspoolOrderSlice, subscribeSmspool,
syncSmspoolFromS, __resetSmspoolForTests,
} from './smspool';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('smspool slice', () => {
beforeEach(() => {
seedS({});
__resetSmspoolForTests();
  });
it('defaults sin S', () => {
expect(getSmspool()).toEqual({ key: '', balance: null, countries: [], services: [], orders: [] });
  });
it('patch fusiona + espejo conserva _polls', () => {
seedS({ smspool: { _polls: { x: 1 } } });
__resetSmspoolForTests();
setSmspoolSlice({ key: 'k', balance: 5 });
expect(getSmspool().key).toBe('k');
expect((mirrorS()?.smspool as Record<string, unknown> | undefined)?.key).toBe('k');
expect((mirrorS()?.smspool as Record<string, unknown> | undefined)?._polls).toEqual({ x: 1 });
  });
it('push orden al frente + cap 300', () => {
seedS({});
pushSmspoolOrderSlice({ order_id: 'a' });
expect(getSmspool().orders.map((o: any) => o.order_id)).toEqual(['a']);
    const big = Array.from({ length: 300 }, (_, i) => ({ order_id: 'm' + i }));
setSmspoolSlice({ orders: big });
pushSmspoolOrderSlice({ order_id: 'z' });
expect(getSmspool().orders.length).toBe(300);
expect(getSmspool().orders[0].order_id).toBe('z');
  });
it('sync adopta S ignorando _polls + notifica', () => {
seedS({ smspool: { key: '', balance: null, countries: [], services: [], orders: [] } });
    let n = 0;
    const off = subscribeSmspool(() => { n++; });
seedSField('smspool', { key: 'k2', _polls: {} });
    const v = syncSmspoolFromS();
expect(v.key).toBe('k2');
expect((v as any)._polls).toBe(undefined);
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
setSmspoolSlice({ countries: ['ES'] });
    const a = getSmspool();
a.countries.push('XX');
expect(getSmspool().countries).toEqual(['ES']);
  });
});
