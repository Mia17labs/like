import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getChat, setChatSlice, subscribeChat, syncChatFromS, __resetChatForTests,
} from './chat';
import { mirrorS } from '../../lib/utils';

describe('chat slice', () => {
beforeEach(() => {
seedS({});
__resetChatForTests();
  });
it('defaults sin S', () => {
expect(getChat()).toEqual({ learning: { version: 1, entries: [] } });
  });
it('set + espejo (copias)', () => {
seedS({});
    const v = setChatSlice({ learning: { version: 1, entries: [{ q: 1 }] } });
expect(v.learning.entries.length).toBe(1);
expect((((mirrorS()?.chat as Record<string, unknown> | undefined)?.learning) as Record<string, unknown> | undefined)?.entries).not.toBe(v.learning.entries);
  });
it('sync adopta S + notifica', () => {
seedS({ chat: { learning: { version: 1, entries: [] } } });
    let n = 0;
    const off = subscribeChat(() => { n++; });
seedSField('chat', { learning: { version: 1, entries: [{ q: 2 }] } });
expect(syncChatFromS().learning.entries.length).toBe(1);
expect(n).toBe(1);
off();
  });
it('normaliza parciales', () => {
expect(setChatSlice({} as any)).toEqual({ learning: { version: 1, entries: [] } });
  });
it('get devuelve copia', () => {
setChatSlice({ learning: { version: 1, entries: [{ q: 1 }] } });
    const a = getChat();
a.learning.entries.push({ q: 2 });
expect(getChat().learning.entries.length).toBe(1);
  });
});
