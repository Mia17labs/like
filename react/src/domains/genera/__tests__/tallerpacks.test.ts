import { describe, expect, it } from 'vitest';
import { TALLER_PACKS, svcHasBuilder } from '../tallerpacks';

describe('tallerpacks puro', () => {
it('catálogo con svc y builder-check', () => {
expect(TALLER_PACKS.length).toBeGreaterThan(0);
expect(svcHasBuilder('ficha-vende')).toBe(true);
expect(svcHasBuilder('no-existe')).toBe(false);
  });
});
