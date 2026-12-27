import { describe, expect, it } from 'vitest';
import { safeMediaUrl } from '../mediaurl';

describe('mediaurl puro', () => {
it('solo esquemas seguros, sin comillas', () => {
expect(safeMediaUrl('https://x/y.png')).toBe('https://x/y.png');
expect(safeMediaUrl('blob:abc')).toBe('blob:abc');
expect(safeMediaUrl('javascript:alert(1)')).toBe('');
expect(safeMediaUrl('https://x/a"b')).toBe('https://x/ab');
expect(safeMediaUrl('')).toBe('');
  });
});
