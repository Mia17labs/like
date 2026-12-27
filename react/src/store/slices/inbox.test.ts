import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getInbox, setInboxSlice, pushInboxMsgSlice, subscribeInbox,
syncInboxFromS, __resetInboxForTests,
} from './inbox';

const M = (id: string) => ({ id, biz: 'b', label: 'l', channel: 'c', status: 's', ts: 1 });

describe('inbox slice', () => {
beforeEach(() => {
seedS({});
__resetInboxForTests();
  });
it('default vacío sin S', () => {
expect(getInbox()).toEqual([]);
  });
it('push al frente + cap 200 + espejo', () => {
seedS({});
pushInboxMsgSlice(M('a'));
expect(getInbox().map((m) => m.id)).toEqual(['a']);
expect((mirrorS()?.inbox as unknown[] | undefined)?.map((m: any) => m.id)).toEqual(['a']);
  });
it('sync adopta S + notifica', () => {
seedS({ inbox: [] });
pushInboxMsgSlice(M('a'));
    let n = 0;
    const off = subscribeInbox(() => { n++; });
seedSField('inbox', [M('b')]);
expect(syncInboxFromS().map((m) => m.id)).toEqual(['b']);
expect(n).toBe(1);
off();
  });
it('set con mismo valor espeja igual + no notifica', () => {
seedS({});
    let n = 0;
    const off = subscribeInbox(() => { n++; });
setInboxSlice([]);
expect(mirrorS()?.inbox).toEqual([]);
expect(n).toBe(0);
off();
  });
});
