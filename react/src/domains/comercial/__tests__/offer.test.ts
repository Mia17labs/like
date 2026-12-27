import { describe, expect, it } from 'vitest';
import { MIALIKE_STANDARD_OFFER } from '../offer';

describe('offer puro', () => {
it('oferta estándar intacta', () => {
expect(MIALIKE_STANDARD_OFFER.setup).toBe(249);
expect(MIALIKE_STANDARD_OFFER.mrr).toBe(99);
expect(MIALIKE_STANDARD_OFFER.includes).toHaveLength(4);
  });
});
