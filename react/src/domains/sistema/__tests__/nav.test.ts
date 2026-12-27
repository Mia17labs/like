import { describe, expect, it } from 'vitest';
import { SELL_NAV, HUB_NAV, HUB_SHARED } from '../nav';

describe('nav pura', () => {
it('listas estáticas intactas', () => {
expect(SELL_NAV).toContain('panel');
expect(HUB_NAV.marketing).toContain('radar');
expect(HUB_SHARED).toEqual(['connect', 'guia']);
  });
});
