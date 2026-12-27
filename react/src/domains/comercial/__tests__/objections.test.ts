import { describe, expect, it } from 'vitest';
import { OBJECTIONS } from '../objections';

describe('objections puro', () => {
it('pares objeción/respuesta', () => {
expect(OBJECTIONS.length).toBeGreaterThan(0);
expect(OBJECTIONS[0][0]).toContain('caro');
expect(OBJECTIONS.every((o: any) => o.length === 2)).toBe(true);
  });
});
