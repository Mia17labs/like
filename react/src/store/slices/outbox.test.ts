import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getOutbox, setOutboxSlice, pushOutboxMsgSlice, subscribeOutbox,
syncOutboxFromS, __resetOutboxForTests,
} from './outbox';

const M = (id: string) => ({ id, biz: 'b', label: 'l', channel: 'c', status: 's', ts: 1 });

describe('outbox slice', () => {
beforeEach(() => {
seedS({});
__resetOutboxForTests();
  });
it('default vacío sin S', () => {
expect(getOutbox()).toEqual([]);
  });
it('push al frente + cap 200 + espejo', () => {
seedS({});
pushOutboxMsgSlice(M('a'));
expect(getOutbox().map((m) => m.id)).toEqual(['a']);
expect((mirrorS()?.outbox as unknown[] | undefined)?.map((m: any) => m.id)).toEqual(['a']);
    const big = Array.from({ length: 200 }, (_, i) => M('m' + i));
setOutboxSlice(big);
pushOutboxMsgSlice(M('z'));
expect(getOutbox().length).toBe(200);
expect(getOutbox()[0].id).toBe('z');
  });
it('sync adopta S + notifica', () => {
seedS({ outbox: [] });
pushOutboxMsgSlice(M('a'));
    let n = 0;
    const off = subscribeOutbox(() => { n++; });
seedSField('outbox', [M('b')]);
expect(syncOutboxFromS().map((m) => m.id)).toEqual(['b']);
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
pushOutboxMsgSlice(M('a'));
    const a = getOutbox();
a[0].label = 'x';
expect(getOutbox()[0].label).toBe('l');
  });
});
