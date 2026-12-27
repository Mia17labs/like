import { describe, expect, it, beforeEach } from 'vitest';
import {
getBots, setBotsSlice, subscribeBots, syncBotsFromS, __resetBotsForTests,
} from './bots';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('bots slice', () => {
beforeEach(() => {
seedS({});
__resetBotsForTests();
  });
it('defaults sin S', () => {

expect(getBots()).toEqual({ list: [], activeId: null, testMsgs: [], rulesView: null, testView: null });
  });
it('patch fusiona + espejo', () => {
seedS({});
setBotsSlice({ activeId: 'b1' });
expect(getBots().activeId).toBe('b1');
expect((mirrorS()?.bots as Record<string, unknown> | undefined)?.activeId).toBe('b1');
expect((mirrorS()?.bots as Record<string, unknown> | undefined)?.list).toEqual([]);
  });
it('sync adopta S + notifica', () => {
seedS({ bots: { list: [], activeId: null, testMsgs: [] } });
    let n = 0;
    const off = subscribeBots(() => { n++; });
seedSField('bots', { list: [{ id: 'x' }], activeId: 'x', testMsgs: [] });
expect(syncBotsFromS().activeId).toBe('x');
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
setBotsSlice({ list: [{ id: 'a' }] });
    const a = getBots();
a.list.push({ id: 'z' });
expect(getBots().list.length).toBe(1);
  });
});
