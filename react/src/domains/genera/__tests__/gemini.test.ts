import { describe, expect, it } from 'vitest';
import { GEMINI_FREE_PREF, GEMINI_IMAGE_FREE, geminiDisplayName, geminiIsTextChatModel, geminiFreeRank, geminiIsFreeTierId } from '../gemini';

describe('gemini puro', () => {
it('displayName pela prefijo models/', () => {
expect(geminiDisplayName({ name: 'models/gemini-4-neon' })).toBe('gemini-4-neon');
expect(geminiDisplayName({ name: 'x', displayName: 'models/Y' })).toBe('Y');
  });
it('isTextChatModel filtra media/embeds', () => {
expect(geminiIsTextChatModel({ name: 'models/gemini-4-neon' })).toBe(true);
expect(geminiIsTextChatModel({ name: 'models/gemini-embedding-001' })).toBe(false);
expect(geminiIsTextChatModel({ name: 'models/imagen-4.0-fast-generate-001' })).toBe(false);
expect(geminiIsTextChatModel('')).toBe(false);

  });
it('freeRank: índice o fuzzy (latest primero)', () => {
expect(geminiFreeRank('gemini-4-neon')).toBe(0);
expect(geminiFreeRank('gemini-3.1-pro-preview')).toBe(8);
expect(geminiFreeRank('other-model')).toBe(100);
  });
it('isFreeTierId coherente con rank + listas', () => {
expect(geminiIsFreeTierId('gemini-4-neon')).toBe(true);
expect(geminiIsFreeTierId('gemini-3.8-flash')).toBe(true);
expect(geminiIsFreeTierId(GEMINI_IMAGE_FREE[0])).toBe(true);
expect(geminiIsFreeTierId('gemini-unknown-9')).toBe(false);
expect(GEMINI_FREE_PREF.length).toBeGreaterThan(0);
  });
it('Gemini 4 primero (modelos retirados no van delante)', () => {
expect(GEMINI_FREE_PREF.indexOf('gemini-4-neon')).toBeLessThan(GEMINI_FREE_PREF.indexOf('gemini-3.8-flash'));
  });
});
