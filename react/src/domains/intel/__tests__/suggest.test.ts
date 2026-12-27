import { describe, expect, it } from 'vitest';
import { bandOf, calcProb, suggest, potMRR } from '../suggest';

describe('suggest puro', () => {
it('bandOf por umbrales', () => {
expect(bandOf(80)).toBe('alta');
expect(bandOf(50)).toBe('media');
expect(bandOf(10)).toBe('baja');
  });
it('stubs DATA TRUTH', () => {
expect(calcProb({})).toBeNull();
expect(potMRR({})).toBeNull(); 
  });
it('suggest: base + booking + top4', () => {
    const s = suggest({ website: '', sector: 'Peluquería', reviews: 90, rating: 4.5 });
expect(s[0][0]).toBe('booking-setup');
expect(s.length).toBeLessThanOrEqual(4);
expect(suggest({ website: 'x.com', sector: 'SEO', reviews: 0, rating: 3 }).map((x: any) => x[0])).toContain('gbp');
  });
});
