import { describe, expect, it } from 'vitest';
import { expandPalette } from '../palette';

describe('palette puro', () => {
it('12 derivados con defaults', () => {
    const p = expandPalette(['#ff0000']);
expect(p).toHaveLength(12);
expect(p[0]).toBe('#ff0000');
expect(p[1]).not.toBe('#ff0000');
expect(expandPalette([])[0]).toBe('#0a84ff');
  });
});
