import { describe, expect, it } from 'vitest';
import { _roiPack, ROI, PUTER_PRIORITY } from '../roi';

describe('roi puro', () => {
it('packs desde catálogo + fallbacks', () => {
expect(_roiPack('web-es', 690, 29)).toEqual([690, 29]);
expect(_roiPack('no-existe', 1, 2)).toEqual([1, 2]);
expect(ROI.esencial).toEqual([690, 29]);
expect(PUTER_PRIORITY.length).toBeGreaterThan(0);
  });
});
