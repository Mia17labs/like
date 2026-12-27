import { describe, expect, it, beforeEach } from 'vitest';
import {
getWeek, setWeekSlice, bumpWeekSlice, subscribeWeek,
syncWeekFromS, __resetWeekForTests,
} from './week';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('week slice', () => {
beforeEach(() => {
seedS({});
__resetWeekForTests();
  });
it('defaults sin S', () => {
expect(getWeek()).toEqual({ id: null, touches: 0, target: 30, props: 0, won: 0 });
  });
it('set + espejo', () => {
seedS({});
setWeekSlice({ id: 'w1', touches: 1, target: 30, props: 0, won: 0 });
expect((mirrorS()?.week as Record<string, unknown> | undefined)?.id).toBe('w1');
  });
it('bump suma + notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeWeek(() => { n++; });
bumpWeekSlice('won');
expect(getWeek().won).toBe(1);
expect(n).toBe(1);
bumpWeekSlice('nope');
expect(n).toBe(1);
off();
  });
it('sync adopta S + notifica', () => {
seedS({ week: { id: null, touches: 0, target: 30, props: 0, won: 0 } });
    let n = 0;
    const off = subscribeWeek(() => { n++; });
seedSField('week', { id: 'w9', touches: 2, target: 30, props: 1, won: 3 });
expect(syncWeekFromS().won).toBe(3);
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
    const a = getWeek();
a.won = 99;
expect(getWeek().won).toBe(0);
  });
});
