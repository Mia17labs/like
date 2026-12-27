import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';
import {
getMedia, setMediaSlice, subscribeMedia, syncMediaFromS, __resetMediaForTests,
} from './media';

describe('media slice', () => {
beforeEach(() => {
seedS({});
__resetMediaForTests();
  });
it('defaults sin S', () => {
expect(getMedia()).toEqual({ mode: 'image', model: '', items: [], busy: false, prompt: '' });
  });
it('patch fusiona + espejo', () => {
seedS({});
setMediaSlice({ mode: 'video', model: 'm1' });
expect(getMedia().mode).toBe('video');
expect((mirrorS()?.media as { model?: unknown } | undefined)?.model).toBe('m1');
  });
it('sync adopta S + notifica', () => {
seedS({ media: { mode: 'image', model: '', items: [], busy: false, prompt: '' } });
    let n = 0;
    const off = subscribeMedia(() => { n++; });
seedSField('media', { mode: 'video', model: 'm', items: [], busy: false, prompt: '' });
expect(syncMediaFromS().mode).toBe('video');
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
setMediaSlice({ items: [{ id: 1 }] });
    const a = getMedia();
a.items.push({ id: 2 });
expect(getMedia().items.length).toBe(1);
  });
});
