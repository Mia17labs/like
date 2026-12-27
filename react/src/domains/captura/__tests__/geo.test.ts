import { describe, expect, it } from 'vitest';
import { haversineKm } from '../geo';

describe('geo puro', () => {
it('haversineKm: Madrid-Barcelona ~505km, mismo punto 0', () => {
    const d = haversineKm(40.4168, -3.7038, 41.3874, 2.1686);
expect(d).toBeGreaterThan(490);
expect(d).toBeLessThan(520);
expect(haversineKm(40, -3, 40, -3)).toBe(0);
  });
});
