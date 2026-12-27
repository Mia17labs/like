import { describe, expect, it } from 'vitest';
import { MONDAY_PACKS, APP_CATALOG } from '../apps';

describe('apps puro', () => {
it('packs y catálogo intactos', () => {
expect(MONDAY_PACKS).toContain('ficha-vende');
expect(APP_CATALOG.find((a) => a.id === 'canva')?.name).toBe('Canva');
  });
});
