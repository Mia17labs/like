import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { seedS } from '../../../store/testSeed';
import { AIP } from '../../../core/catalog';
import { firstReadyModelIdData } from '../ai-base';

const OR_ROW = ['openai/gpt-4o-mini', 'openrouter', 'OpenRouter', 'GPT 4o mini', 0, 0, 'sk-or-…', 'paid'];
const GG_ROW = ['gemini-2.0-flash', 'google', 'Google AI Studio', 'Gemini Flash', 0, 0, 'AI Studio', 'paid'];

beforeEach(() => {
seedS({ conn: {}, aiKeys: {}, admin: {} });
  delete (globalThis as Record<string, unknown>).puter;
});

afterEach(() => {
  for (let i = AIP.length - 1; i >= 0; i--) {
    const id = String((AIP[i] as unknown[])[0] || '');
    if (id === OR_ROW[0] || id === GG_ROW[0]) AIP.splice(i, 1);
  }
  delete (globalThis as Record<string, unknown>).puter;
});

function pushRows(): void {
  (AIP as unknown[]).push(OR_ROW, GG_ROW);
}

describe('firstReadyModelIdData', () => {
it('preferido listo → preferido', () => {
seedS({ conn: {}, aiKeys: { openrouter: 'k' }, admin: {} });
pushRows();
expect(firstReadyModelIdData('openai/gpt-4o-mini')).toBe('openai/gpt-4o-mini');
  });
it('puter-auto sin login + openrouter con key → openrouter (Puter destronado)', () => {
seedS({ conn: { puterEnabled: true }, aiKeys: { openrouter: 'k' }, admin: {} });
pushRows();
expect(firstReadyModelIdData('puter-auto')).toBe('openai/gpt-4o-mini');
  });
it('nada listo → preferido intacto (avisos honestos)', () => {
seedS({ conn: {}, aiKeys: {}, admin: {} });
expect(firstReadyModelIdData('puter-auto')).toBe('puter-auto');
expect(firstReadyModelIdData('mi-modelo')).toBe('mi-modelo');
  });
it('puter logueado y preferido → puter (sigue valiendo si está listo)', () => {
seedS({ conn: { puterEnabled: true }, aiKeys: {}, admin: {} });
    (globalThis as Record<string, unknown>).puter = { ai: { chat: async () => ({}) }, auth: { isSignedIn: () => true } };
expect(firstReadyModelIdData('puter-auto')).toBe('puter-auto');
  });
});
