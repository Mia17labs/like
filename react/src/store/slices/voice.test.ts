import { describe, expect, it, beforeEach } from 'vitest';
import {
getVoice, setVoiceSlice, subscribeVoice, syncVoiceFromS, __resetVoiceForTests,
getVoiceMedia, setVoiceMedia,
} from './voice';
import { seedS, seedSField } from '../testSeed';
import { mirrorS } from '../../lib/utils';

describe('voice slice', () => {
beforeEach(() => {
seedS({});
__resetVoiceForTests();
  });
it('defaults sin S', () => {
expect(getVoice()).toEqual({ provider: 'eleven', voiceId: '21m00Tcm4TlvDq8ikWAM' });
  });
it('set + espejo sin transitorio (va por API del slice)', () => {
seedS({ voice: { lastBlob: 'B', lastUrl: 'U' } });
__resetVoiceForTests();
setVoiceSlice({ provider: 'openai', voiceId: 'v2' });
expect((mirrorS()?.voice as Record<string, unknown> | undefined)?.provider).toBe('openai');
expect((mirrorS()?.voice as Record<string, unknown> | undefined)?.lastBlob).toBeUndefined();
expect(getVoiceMedia()).toEqual({ lastBlob: null, lastUrl: '' });
  });
it('media transitoria por API (roundtrip + reset)', () => {
setVoiceMedia({ lastBlob: 'B', lastUrl: 'U' });
expect(getVoiceMedia()).toEqual({ lastBlob: 'B', lastUrl: 'U' });
    const m = getVoiceMedia();
m.lastUrl = 'X';
expect(getVoiceMedia().lastUrl).toBe('U');
__resetVoiceForTests();
expect(getVoiceMedia()).toEqual({ lastBlob: null, lastUrl: '' });
  });
it('sync adopta S + notifica', () => {
seedS({ voice: { provider: 'eleven', voiceId: 'v1' } });
    let n = 0;
    const off = subscribeVoice(() => { n++; });
seedSField('voice', { provider: 'openai', voiceId: 'v2' });
expect(syncVoiceFromS()).toEqual({ provider: 'openai', voiceId: 'v2' });
expect(n).toBe(1);
off();
  });
it('get devuelve copia', () => {
    const a = getVoice();
a.provider = 'x';
expect(getVoice().provider).toBe('eleven');
  });
});
