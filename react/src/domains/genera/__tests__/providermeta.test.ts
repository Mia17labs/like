import { describe, expect, it } from 'vitest';
import { BEDROCK_FALLBACK, PROVIDER_META } from '../providermeta';

describe('providermeta puro', () => {
it('fallbacks y meta intactos', () => {
expect(BEDROCK_FALLBACK.length).toBeGreaterThan(0);
expect(BEDROCK_FALLBACK[0].modelId).toContain('nova');
expect(PROVIDER_META.openai).toBeTruthy();
  });
});
