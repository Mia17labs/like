import { describe, expect, it } from 'vitest';
import { admMasked } from '../admkeys';

describe('admkeys puro', () => {
it('enmascara salvo 4 últimos', () => {
expect(admMasked('sk-123456')).toBe('••••3456');
expect(admMasked('')).toBe('');
expect(admMasked(null)).toBe('');
  });
});
